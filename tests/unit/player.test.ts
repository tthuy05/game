import { expect, it } from 'vitest'
import { Collision, structure, spawn, floor, clearZone } from '../../src/world/layout'
it('walks to the pier without crossing a cliff or falling into water', () => {
  const c = new Collision()
  structure(c)
  const p = spawn()
  for (let i = 0; i < 900; i++) {
    const h = floor(p.x, p.z)
    c.move(p, p.z > 6 && p.x < 3 ? 0.03 : 0, 0.05)
    expect(Math.abs(h - floor(p.x, p.z))).toBeLessThan(0.25)
  }
  expect(p.z).toBeGreaterThan(36.8)
  expect(p.z).toBeLessThan(37)
})
it('protects door, path and fallback position', () => {
  const c = new Collision()
  structure(c)
  expect(c.blocked(0, 0)).toBe(true)
  c.closed = false
  expect(c.blocked(0, 0)).toBe(false)
  expect(c.safe({ ...spawn(), x: 500 })).toEqual(spawn())
  expect(clearZone(0, 4)).toBe(true)
})
