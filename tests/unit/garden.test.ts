import { expect, it } from 'vitest'
import { newSave, plants } from '../../src/game/state'
import { sow, water, stage, harvest } from '../../src/game/garden'
import { advance, sleep } from '../../src/game/time'
it.each(plants)('sows %s, waters, sleeps, harvests once', (id) => {
  const s = newSave(),
    p = s.garden[0]
  s.bag['seed-' + id] = 0
  expect(sow(s, p, id)).toBe(false)
  s.bag['seed-' + id] = 2
  expect(sow(s, p, id)).toBe(true)
  expect(sow(s, p, id)).toBe(false)
  expect(water(s, p)).toBe(true)
  expect(water(s, p)).toBe(false)
  advance(s, 68)
  expect(stage(p)).toBeGreaterThan(1)
  sleep(s)
  expect(stage(p)).toBe(4)
  expect(harvest(s, p)).toBe(true)
  expect(harvest(s, p)).toBe(false)
  expect(s.journal.plants).toContain(id)
  expect(s.bag['seed-' + id]).toBe(3)
})
it('rain helps growth', () => {
  const s = newSave()
  sow(s, s.garden[1], 'mint')
  const copy = structuredClone(s)
  copy.sky.rain = 1
  advance(s, 60)
  advance(copy, 60)
  expect(copy.garden[1].growth).toBeGreaterThan(s.garden[1].growth)
})
