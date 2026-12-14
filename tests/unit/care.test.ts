import { expect, it } from 'vitest'
import { newSave, trade } from '../../src/game/state'
import {
  adultSize,
  feedTank,
  lengthCm,
  remaining,
  renameFish,
  retrieve,
  species,
  stockTank,
  typicalLengths,
} from '../../src/game/aquarium'
import { Fishing } from '../../src/game/fishing'
import { advance, sleep, tick } from '../../src/game/time'
import { parseSave, validate } from '../../src/storage/schema'
import { aquariumPanel } from '../../src/ui/aquarium'

function aquarium() {
  const s = newSave()
  const fish = { id: 'carp', size: 54, estimated: false }
  s.tank = [{ ...fish }, { ...fish }]
  s.journal.fish.carp = 54
  return s
}
it('spends one meal gradually, pausing when frozen or previewing and never stacking food', () => {
  const s = aquarium()
  const f = s.tank[0]
  advance(s, 180)
  expect(lengthCm(f)).toBe(54)
  expect(feedTank(s)).toBe(true)
  s.clock.freeze = true
  tick(s, 30)
  s.clock.freeze = false
  tick(s, 30, true)
  expect(remaining(f)).toBe(60)
  tick(s, 30)
  expect(lengthCm(f)).toBe(55.5)
  expect(feedTank(s)).toBe(false)
  expect(remaining(f)).toBe(30)
  const copy = parseSave(JSON.stringify(s))
  sleep(copy)
  expect(lengthCm(copy.tank[0])).toBe(57)
  sleep(copy)
  expect(lengthCm(copy.tank[0])).toBe(57)
  expect(copy.journal.fish.carp).toBe(54)
  expect(feedTank(copy)).toBe(true)
  advance(copy, 20)
  expect(lengthCm(copy.tank[1])).toBe(58)
})
it('caps each species including a partial final meal, even after sleeping', () => {
  let s = aquarium()
  s.tank = species.map((id, i) => ({ id, size: typicalLengths[i], estimated: false }))
  for (let i = 0; i < 24; i++) {
    feedTank(s)
    sleep(s)
    s = validate(s)
  }
  expect(s.tank.map(lengthCm)).toEqual([42, 78, 60, 20, 54])
  expect(s.tank.map(lengthCm)).toEqual(s.tank.map(adultSize))
  expect(feedTank(s)).toBe(false)
})
it('keeps twins distinct in the bag and resumes their own meals', () => {
  const s = aquarium()
  renameFish(s.tank[0], '  Bông  ')
  renameFish(s.tank[1], 'Mưa')
  feedTank(s)
  advance(s, 20)
  retrieve(s, 1)
  advance(s, 20)
  retrieve(s, 0)
  expect(trade(s, { carp: 1 }, { id: 'carp', size: 54, estimated: false })).toBe(true)
  expect(s.fishBag).toHaveLength(3)
  sleep(s)
  const saved = validate(s)
  expect(stockTank(saved, saved.fishBag[0])).toBe(true)
  expect(saved.tank[0].name).toBe('Mưa')
  expect(remaining(saved.tank[0])).toBe(40)
  expect(saved.fishBag[0].name).toBe('Bông')
  expect(lengthCm(saved.fishBag[0])).toBe(56)
  expect(renameFish(saved.tank[0], '  ')).toBe(true)
  expect(saved.tank[0].name).toBeUndefined()
  expect(validate(saved)).toEqual(saved)
})
it('releases the selected grown fish only once without changing bag, journal or player', () => {
  const s = aquarium()
  renameFish(s.tank[1], 'Nắng')
  feedTank(s)
  advance(s, 40)
  const before = structuredClone(s)
  const f = new Fishing()
  expect(f.releaseFromTank(s, 2)).toBe(false)
  expect(f.releaseFromTank(s, 1)).toBe(true)
  expect(f.fromTank?.name).toBe('Nắng')
  expect(f.size).toBe(56)
  expect(f.releaseFromTank(s, 0)).toBe(false)
  f.step(s, 4)
  expect(f.phase).toBe('idle')
  expect(f.fromTank).toBeUndefined()
  expect(validate(s)).toEqual({ ...before, tank: [before.tank[0]] })
})
it('upgrades the exact lengths in v3, preserving estimates and starting unfed', () => {
  const s = aquarium()
  s.tank[1].estimated = true
  const copy = validate({ ...s, schemaVersion: 3, gameVersion: '1.2.0' })
  expect(copy.schemaVersion).toBe(4)
  expect(copy.tank).toEqual(s.tank)
  sleep(copy)
  expect(copy.tank.map(lengthCm)).toEqual([54, 54])
})
it('treats names as text and rejects impossible or oversized imported fields', () => {
  const s = aquarium()
  const f = s.tank[0]
  renameFish(f, '"><b>&')
  for (const tab of ['watch', 'rename', 'toLake', 'retrieve'] as const) {
    const html = aquariumPanel(s, (x) => x, tab, 0)
    expect(html).not.toContain('<b>')
    expect(html).toContain('&lt;b&gt;')
  }
  expect(renameFish(f, 'x'.repeat(21))).toBe(false)
  for (const data of [
    { name: 'x'.repeat(21) },
    { name: 1 },
    { name: '   ' },
    { care: { minutes: -1, target: 60 } },
    { care: { minutes: 15, target: 120 } },
    { care: { minutes: 90, target: 60 } },
    { care: { minutes: 500, target: 540 } },
    { care: { minutes: 0, target: 31 } },
  ]) {
    expect(() => validate({ ...s, tank: [{ ...f, ...data }] })).toThrow()
  }
})
