import { it, expect } from 'vitest'
import { newSave } from '../../src/game/state'
import { Fishing } from '../../src/game/fishing'
it.each([true, false])('casts, pauses, reels just once, releases and keeps record (bank %s)', (bank) => {
  const s = newSave(),
    f = new Fishing()
  f.start(s, bank)
  f.step(s, 1)
  f.step(s, 0)
  expect(f.phase).toBe('waiting')
  f.cancel()
  expect(s.journal.fish).toEqual({})
  f.start(s, bank)
  f.step(s, 1)
  f.step(s, 7)
  expect(f.phase).toBe('bite')
  f.reel()
  f.reel()
  f.step(s, 1)
  f.step(s, 1)
  expect(s.bag[f.fish]).toBe(1)
  f.release(s)
  f.release(s)
  expect(s.bag[f.fish]).toBe(0)
  expect(s.journal.fish[f.fish]).toBe(f.size)
})
it('can catch all five species with automatic timing', () => {
  const s = newSave(),
    f = new Fishing()
  for (let i = 0; i < 100; i++) {
    s.clock.minute += 4
    f.start(s, i % 2 === 0)
    for (let j = 0; j < 12; j++) f.step(s, 1, true)
    f.cancel()
  }
  expect(Object.keys(s.journal.fish)).toHaveLength(5)
})
