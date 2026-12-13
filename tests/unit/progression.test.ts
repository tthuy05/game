import { expect, it } from 'vitest'
import { newSave } from '../../src/game/state'
import { arrange, award, resetDecor, Cat, discover } from '../../src/game/progress'
it('claims every award once and discovers from nearby', () => {
  const s = newSave()
  expect(award(s, 'door')).toBe('seed-berry')
  expect(award(s, 'door')).toBe('')
  expect(discover(s, s.player)).toBe('')
  s.player.z = 34
  expect(discover(s, s.player)).toBe('pier')
  expect(discover(s, s.player)).toBe('')
})
it('rotates, replaces, rejects missing stock and returns items', () => {
  const s = newSave(),
    d = { item: 'books', variant: 0, rotation: 1 }
  expect(arrange(s, 'mat', d)).toBe(false)
  expect(arrange(s, 'rack', d)).toBe(true)
  expect(arrange(s, 'rack', { ...d, rotation: 2 })).toBe(true)
  expect(arrange(s, 'tabletop', d)).toBe(false)
  expect(arrange(s, 'rack', { ...d, item: 'lamp' })).toBe(true)
  expect(s.bag.books).toBe(1)
  expect(resetDecor(s)).toBe(true)
  expect(s.bag.lamp).toBe(1)
  expect(s.decor).toEqual({})
})
it('moves between safe waypoints and bounds friendship', () => {
  const s = newSave(),
    c = new Cat()
  for (let i = 0; i < 106; i++) c.care(s, true)
  expect(s.pet.friendship).toBe(100)
  for (let i = 0; i < 350; i++) c.tick(s, s.player, 1 / 60)
  expect(c.state).toBe('eat')
  expect(s.pet.node).toBe(5)
})

it('visits the porch, comes back inside and sleeps in rain', () => {
  const s = newSave(),
    c = new Cat()
  s.player.x = 8
  s.house.open = true
  const visited = new Set<number>()
  for (let i = 0; i < 60 * 32; i++) {
    c.tick(s, s.player, 1 / 60)
    visited.add(s.pet.node)
  }
  expect([...visited]).toEqual([0, 1, 2, 3, 4])
  s.sky.rain = 1
  for (let i = 0; i < 60 * 22; i++) c.tick(s, s.player, 1 / 60)
  expect(s.pet.node).toBe(0)
  expect(c.state).toBe('sleep')
})
