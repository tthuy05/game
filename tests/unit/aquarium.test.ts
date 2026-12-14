import { it, expect } from 'vitest'
import { newSave, trade } from '../../src/game/state'
import { capacity, stockTank, retrieve } from '../../src/game/aquarium'
import { Fishing, reelSeconds } from '../../src/game/fishing'
import { parseSave, validate } from '../../src/storage/schema'
import { Collision, structure, tankSite } from '../../src/world/layout'
import { nearest, spots } from '../../src/game/spots'
import { tankPose } from '../../src/world/aquarium'

const carp = (size: number) => ({ id: 'carp', size, estimated: false })
it('keeps identical species and different lengths distinct across a catch, release, tank and export', () => {
  const s = newSave()
  const land = (length: number) => {
    const f = new Fishing()
    f.start(s, false)
    f.size = length
    f.fish = 'carp'
    f.step(s, 1)
    f.step(s, 7)
    f.reel()
    f.step(s, reelSeconds)
    return f
  }
  land(37)
  land(54)
  land(54)
  expect(land(62).release(s)).toBe(true)
  expect(s.fishBag).toEqual([
    { ...carp(37), count: 1 },
    { ...carp(54), count: 2 },
  ])
  expect(stockTank(s, carp(62))).toBe(false)
  expect(stockTank(s, carp(54))).toBe(true)
  expect(stockTank(s, carp(37))).toBe(true)
  const loaded = parseSave(JSON.stringify(s))
  expect(loaded.tank).toEqual([carp(54), carp(37)])
  expect(loaded.bag.carp).toBe(1)
  expect(retrieve(loaded, 0)).toBe(true)
  expect(loaded.fishBag).toEqual([{ ...carp(54), count: 2 }])
  expect(loaded.tank).toEqual([carp(37)])
  expect(loaded.journal.fish.carp).toBe(62)
  expect(validate(loaded)).toEqual(loaded)
})
it('does not spend stock on full, invalid or duplicate transfers', () => {
  const s = newSave()
  trade(s, { carp: 7 }, carp(41))
  for (let i = 0; i < capacity; i++) expect(stockTank(s, carp(41))).toBe(true)
  const copy = structuredClone(s)
  expect(stockTank(s, carp(41))).toBe(false)
  expect(retrieve(s, -1)).toBe(false)
  expect(retrieve(s, capacity)).toBe(false)
  expect(s).toEqual(copy)
  expect(() => validate({ ...s, tank: [...s.tank, carp(41)] })).toThrow()
  expect(() => validate({ ...s, fishBag: [] })).toThrow()
  expect(() => validate({ ...s, tank: [carp(-1)] })).toThrow()
  expect(() => validate({ ...s, fishBag: [{ ...carp(41), count: 0.5 }] })).toThrow()
  expect(() => validate({ ...s, tank: [{ ...carp(41), id: 'bad' }] })).toThrow()
})
it('migrates legacy quantities once without inventing exact lengths or stocking released fish', () => {
  const old = newSave()
  old.schemaVersion = 2
  old.gameVersion = '1.1.0'
  old.bag.carp = 2
  old.journal.fish = { carp: 44, perch: 32 }
  Reflect.deleteProperty(old, 'fishBag')
  Reflect.deleteProperty(old, 'tank')
  const s = validate(old)
  expect(s.schemaVersion).toBe(3)
  expect(s.fishBag).toEqual([{ ...carp(44), count: 2, estimated: true }])
  expect(s.tank).toHaveLength(0)
  trade(s, { carp: 1 }, carp(44))
  stockTank(s, carp(44))
  expect(s.tank).toEqual([carp(44)])
  expect(s.fishBag[0].count).toBe(2)
  expect(validate(s)).toEqual(s)
})
it('blocks the cabinet and keeps the curtain and door reachable', () => {
  const c = new Collision()
  structure(c)
  expect(c.blocked(tankSite.x, tankSite.z)).toBe(true)
  expect(c.blocked(0, -1.5)).toBe(false)
  expect(nearest({ x: 2.35, z: -3.55, yaw: 0, pitch: -0.11 }, spots)?.id).toBe('tank')
  expect(nearest({ x: 3.42, z: -1.87, yaw: 0.38, pitch: 0.43 }, spots)?.id).toBe('curtain')
  expect(nearest({ x: 0, z: -1.52, yaw: 0, pitch: 0 }, spots)?.id).toBe('door')
})
it('keeps the largest catch inside the glass through a full turn', () => {
  let boundX = 0,
    boundZ = 0
  for (let i = 0; i < capacity; i++)
    for (let n = 0; n < 600; n++) {
      const { x, z, yaw } = tankPose(i, 6, 0.73, n / 20)
      boundX = Math.max(boundX, Math.abs(x) + 0.365 * Math.abs(Math.cos(yaw)))
      boundZ = Math.max(boundZ, Math.abs(z) + 0.365 * Math.abs(Math.sin(yaw)))
    }
  expect(boundX).toBeLessThan(tankSite.width / 2)
  expect(boundZ).toBeLessThan(tankSite.depth / 2)
})
