import { it, expect } from 'vitest'
import { collectWood, newSave, trade, toggleFire } from '../../src/game/state'
import { nearest, spots } from '../../src/game/spots'
import { spawn } from '../../src/world/layout'
it('aims from porch and cannot interact through a wall', () => {
  expect(nearest({ ...spawn(), yaw: Math.PI }, spots)?.id).toBe('door')
  expect(
    nearest(
      { ...spawn(), x: 2.8, yaw: Math.PI },
      spots.filter((t) => t.id === 'curtain'),
    ),
  ).toBeUndefined()
})
it('never spends partial ingredients', () => {
  const s = newSave()
  expect(trade(s, { wood: -1, mint: -7 })).toBe(false)
  expect(s.bag.wood).toBe(3)
  expect(trade(s, { fake: 1 })).toBe(false)
  expect(collectWood(s)).toBe(true)
  expect(collectWood(s)).toBe(false)
  expect(toggleFire(s, 'camp')).toBe(true)
  expect(s.bag.wood).toBe(6)
})
