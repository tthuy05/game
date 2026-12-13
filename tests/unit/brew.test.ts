import { it, expect } from 'vitest'
import { Brew } from '../../src/game/brew'
import { newSave, recipes } from '../../src/game/state'
it.each(Object.entries(recipes))('brews %s only once and cancels safely', (recipe, item) => {
  const s = newSave(),
    b = new Brew(),
    id = recipe as keyof typeof recipes
  b.choose(s, id)
  b.next(s)
  b.cancel()
  expect(s.bag[item]).toBe(4)
  b.choose(s, id)
  b.next(s)
  expect(b.next(s)).toBe(true)
  b.next(s)
  expect(s.bag[item]).toBe(3)
  expect(s.bag[id]).toBe(1)
  s.bag[item] = 0
  expect(b.choose(s, id)).toBe(false)
})
