import { expect, it, vi } from 'vitest'
import { newSave } from '../../src/game/state'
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
it('coalesces writes', () => {
  vi.useFakeTimers()
  vi.stubGlobal('window', globalThis)
  try {
    const d = new Debounce(),
      fn = vi.fn()
    d.queue(fn)
    d.queue(fn)
    vi.advanceTimersByTime(349)
    expect(fn).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(fn).toHaveBeenCalledOnce()
  } finally {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  }
})
