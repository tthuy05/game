import { describe, it, expect } from 'vitest'
import { fishGeometry, patterns } from '../../src/world/fish'
import { species } from '../../src/game/state'

describe('catch models', () => {
  it('covers every fish in the game', () =>
    expect(Object.keys(patterns).sort()).toEqual([...species].sort()))
  for (const id of Object.keys(patterns) as (keyof typeof patterns)[]) {
    it(id + ' has unit length and a tail that bends independently of its head', () => {
      const { body, fins } = fishGeometry(id)
      let min = Infinity,
        max = -Infinity,
        travel = 0
      for (const g of [body, fins]) {
        const points = g.getAttribute('position')
        const offset = g.morphAttributes.position!
        expect(offset).toHaveLength(2)
        for (let i = 0; i < points.count; i++) {
          const x = points.getX(i)
          min = Math.min(min, x)
          max = Math.max(max, x)
          const swing = Math.hypot(offset[0].getZ(i), offset[1].getZ(i))
          if (x < -0.32 && swing > 0) throw Error('Mouth must remain fixed')
          if (x > 0.44) travel = Math.max(travel, swing)
        }
        g.dispose()
      }
      expect(max - min).toBeCloseTo(1, 5)
      expect(travel).toBeGreaterThan(0.15)
    })
  }
})
