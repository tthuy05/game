import { expect, it } from 'vitest'
import { sleep, tick, blend, advance, now } from '../../src/game/time'
import { newSave, skies } from '../../src/game/state'
it('rolls once at midnight and sleeps to the following morning', () => {
  const s = newSave()
  s.clock.minute = 1439
  s.clock.speed = 2
  tick(s, 0.5)
  expect(s.clock.day).toBe(2)
  expect(s.clock.minute).toBe(0)
  sleep(s)
  expect(s.clock.day).toBe(3)
  expect(s.clock.minute).toBe(390)
})
it('freezes, pauses and restores the same schedule', () => {
  const s = newSave()
  s.clock.freeze = true
  const t = now(s)
  tick(s, 5)
  expect(now(s)).toBe(t)
  const restored = structuredClone(s)
  advance(s, 1439)
  advance(restored, 1439)
  expect(s.sky).toEqual(restored.sky)
})
it.each(skies)('blends %s and keeps visual channels bounded', (id) => {
  const s = newSave()
  s.sky.id = id
  blend(s, 0.5)
  expect(s.sky.rain).toBeLessThan(0.5)
  blend(s, 32)
  expect(s.sky.mist).toBeLessThanOrEqual(1)
  if (id === 'rain') expect(s.sky.rain).toBeGreaterThan(0.99)
})
