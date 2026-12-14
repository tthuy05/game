import { random } from '../math'
import { species, trade, type Save } from './state'
import { lengthCm, typicalLengths, type Specimen } from './aquarium'
import { now } from './time'
export const reelSeconds = 1.28
export const releaseSeconds = 1.85
export const splashSeconds = 0.88
type Phase = 'idle' | 'cast' | 'waiting' | 'bite' | 'reeling' | 'result' | 'releasing'
export class Fishing {
  phase: Phase = 'idle'
  elapsed = 0
  wait = 0
  bank = false
  fish = ''
  size = 0
  fromTank?: Specimen
  private draw = random(2)
  start(s: Save, bank: boolean) {
    if (this.phase !== 'idle') return
    this.bank = bank
    this.elapsed = 0
    this.phase = 'cast'
    this.draw = random(s.worldSeed + Math.floor(now(s) * 1000) + (bank ? 341 : 0))
    this.wait = 2.2 + this.draw() * 3.4
    // Reserve one catch for the whole animation. Credit it only once it lands.
    const night = s.clock.minute < 375 || s.clock.minute > 1095
    const weights = [bank ? 5 : 2, 3 + s.sky.rain * 4, bank ? 1 : 4, 3, night ? 4 : 1.4]
    let roll = this.draw() * weights.reduce((a, b) => a + b)
    const index = weights.findIndex((w) => (roll -= w) < 0)
    this.fish = species[index]
    this.size = Math.floor((0.52 + this.draw() * 0.74) * typicalLengths[index])
  }
  get specimen() {
    return { id: this.fish, size: this.size, estimated: false }
  }
  cancel() {
    this.fromTank = undefined
    this.phase = 'idle'
    this.elapsed = 0
  }
  reel() {
    if (this.phase === 'bite') {
      this.phase = 'reeling'
      this.elapsed = 0
    }
  }
  step(s: Save, dt: number, auto = false) {
    if (this.phase === 'idle' || this.phase === 'result' || dt <= 0) return
    this.elapsed += dt
    if (this.phase === 'cast' && this.elapsed > 0.76) {
      this.phase = 'waiting'
      this.elapsed = 0
    }
    if (this.phase === 'waiting' && this.elapsed > this.wait) {
      this.phase = 'bite'
      this.elapsed = 0
    }
    if (this.phase === 'bite' && auto && this.elapsed > 0.88) this.reel()
    if (this.phase === 'releasing' && this.elapsed >= releaseSeconds) this.cancel()
    if (this.phase === 'reeling' && this.elapsed >= reelSeconds) {
      if (!trade(s, { [this.fish]: 1 }, this.specimen)) {
        this.cancel()
        return
      }
      const book = s.journal.fish
      book[this.fish] = Math.max(book[this.fish] || 0, this.size)
      this.elapsed = 0
      this.phase = 'result'
    }
  }
  release(s: Save) {
    if (this.phase !== 'result' || !trade(s, { [this.fish]: -1 }, this.specimen)) return false
    this.phase = 'releasing'
    this.elapsed = 0
    return true
  }
  releaseFromTank(s: Save, index: number) {
    if (this.phase !== 'idle' || !Number.isInteger(index) || !s.tank[index]) return false
    const [fish] = s.tank.splice(index, 1)
    this.fromTank = fish
    this.fish = fish.id
    this.size = lengthCm(fish)
    this.bank = false
    this.phase = 'releasing'
    this.elapsed = -0.85
    return true
  }
}
