import { it, expect } from 'vitest'
import { newSave } from '../../src/game/state'
import { Fishing, reelSeconds, releaseSeconds } from '../../src/game/fishing'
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
  expect(f.release(s)).toBe(true)
  expect(f.phase).toBe('releasing')
  expect(f.release(s)).toBe(false)
  expect(s.bag[f.fish]).toBe(0)
  f.step(s, releaseSeconds)
  expect(f.phase).toBe('idle')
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

it('reserves one species and size on approach, with no award for an interrupted reel', () => {
  const s = newSave(),
    f = new Fishing()
  f.start(s, false)
  f.step(s, 1)
  f.step(s, 7)
  const { fish, size } = f,
    count = s.bag[fish] ?? 0
  f.reel()
  f.step(s, reelSeconds * 0.65)
  expect(f.phase).toBe('reeling')
  expect([f.fish, f.size]).toEqual([fish, size])
  expect(s.bag[fish] ?? 0).toBe(count)
  f.cancel()
  f.step(s, 5)
  expect(s.bag[fish] ?? 0).toBe(count)
  expect(s.journal.fish).toEqual({})
})
