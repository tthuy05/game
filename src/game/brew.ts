import { recipes, trade, type Drink, type Save } from './state'
export class Brew {
  id: Drink | null = null
  step = 0
  elapsed = 0
  choose(s: Save, id: Drink) {
    if (this.id || !Object.hasOwn(recipes, id) || !s.bag[recipes[id]]) return false
    this.id = id
    this.step = 1
    this.elapsed = 0
    return true
  }
  cancel() {
    this.step = 0
    this.id = null
    this.elapsed = 0
  }
  next(s: Save) {
    if (!this.id) return false
    this.elapsed = 0
    if (++this.step < 3) return false
    const id = this.id
    this.cancel()
    return trade(s, { [recipes[id]]: -1, [id]: 1 })
  }
}
