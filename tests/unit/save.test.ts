import { expect, it, vi } from 'vitest'
import { award } from '../../src/game/progress'
import { newSave, trade, items } from '../../src/game/state'
import { metadata, Debounce } from '../../src/storage/store'
import { validate, recover, parseSave } from '../../src/storage/schema'
it('round trips, restores the last backup and rejects corrupt versions', () => {
  const s = newSave()
  expect(parseSave(JSON.stringify(s))).toEqual(s)
  expect(recover({}, s)).toEqual({ backup: s, corrupt: true })
  expect(recover({}, null)).toEqual({ corrupt: true })
  expect(() => validate({ ...s, schemaVersion: 93 })).toThrow()
  expect(() => parseSave(' '.repeat(300000))).toThrow()
})
it('migrates a v1 clock, planter and invalid spawn', () => {
  const s = newSave()
  s.schemaVersion = 1
  Reflect.deleteProperty(s.clock, 'freeze')
  s.decor.tabletop = { item: 'planter', variant: 0, rotation: 1 }
  s.player.x = 888
  const copy = validate(s)
  expect(copy.decor.tabletop.item).toBe('pot')
  expect(copy.clock.freeze).toBe(false)
  expect(copy.player.x).toBe(0)
  expect(metadata(copy, 'pier')).toMatchObject({ day: 1, time: '08:12', sky: 'clear', spot: 'pier' })
})
it.each([
  { bag: { wood: -1 } },
  { bag: { unknown: 4 } },
  { bag: { wood: 0.5 } },
  { garden: [] },
  { unlocks: ['bogus'] },
  { decor: { sill: { item: 'chair', rotation: 0, variant: 1 } } },
])('rejects unsafe fields %o', (patch) => expect(() => validate({ ...newSave(), ...patch })).toThrow())
it('commits the latest change once per turn and honours cancellation', async () => {
  const d = new Debounce(),
    earlier = vi.fn(),
    latest = vi.fn()
  d.queue(earlier)
  d.queue(latest)
  expect(latest).not.toHaveBeenCalled()
  await Promise.resolve()
  expect(earlier).not.toHaveBeenCalled()
  expect(latest).toHaveBeenCalledOnce()
  d.queue(latest)
  d.cancel()
  await Promise.resolve()
  expect(latest).toHaveBeenCalledOnce()
})

it('saves new item types earned after the first day', () => {
  const s = newSave()
  award(s, 'door')
  award(s, 'pier')
  award(s, 'catch')
  award(s, 'harvest')
  expect(trade(s, { coffee: 1, perch: 1, berry: 2 })).toBe(true)
  s.journal.fish.perch = 18
  s.journal.plants.push('berry')
  expect(parseSave(JSON.stringify(s))).toEqual(s)
  expect(trade(s, Object.fromEntries(items.map((id) => [id, 1])))).toBe(true)
  expect(validate(s)).toEqual(s)
})
it('rejects invalid additional item counts without changing the save', () => {
  const s = newSave()
  for (const extra of [{ perch: -1 }, { tea: 1.6 }, { fishbone: 1 }, { carp: Infinity }, { mug: '2' }]) {
    expect(() => validate({ ...s, bag: { ...s.bag, ...extra } })).toThrow()
  }
  expect(validate(s)).toEqual(s)
})
