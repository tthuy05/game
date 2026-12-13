import { it, expect } from 'vitest'
import { random, smooth } from '../../src/math'
it('replays terrain samples', () => {
  const a = random(23),
    b = random(23)
  for (let i = 0; i < 100; i++) expect(a()).toBe(b())
})
it('clamps transitions', () => {
  expect(smooth(0, 1, 3)).toBe(1)
  expect(smooth(1, 0, 0.5)).toBe(0.5)
})
