import { landmarks, places } from './spots'
import { trade, type Save, type Decoration } from './state'
import type { Pose } from '../world/layout'
export const rewards: Record<string, string> = {
  door: 'seed-berry',
  pier: 'seed-aster',
  harvest: 'wreath',
  catch: 'basket',
  brew: 'candle',
  decorate: 'books',
  friend: 'cushion',
  meadow: 'vase',
  ridge: 'picture',
  photo: 'lamp',
  rest: 'seed-daisy',
  reader: 'mug',
  sleep: 'beans',
  sow: 'seed-mint',
  elder: 'pot',
  path: 'seed-aster',
}
export function award(s: Save, id: string) {
  const item = rewards[id]
  if (!item || s.unlocks.includes(id) || !trade(s, { [item]: 1 })) return ''
  s.unlocks.push(id)
  return item
}
export function discover(s: Save, p: Pose) {
  const i = landmarks.findIndex(([x, z]) => Math.hypot(x - p.x, z - p.z) < 4)
  if (i < 0 || s.journal.places.includes(places[i])) return ''
  s.journal.places.push(places[i])
  return places[i]
}
export type Anchor = { x: number; y: number; z: number; allowed: string[] }
const small = ['lamp', 'pot', 'books', 'mug', 'vase', 'candle', 'basket']
export const slots: Record<string, Anchor> = {
  mat: { x: 1.62, y: 1.682, z: -2.38, allowed: ['rug'] },
  wall: { x: 2.29, y: 3.92, z: -6.76, allowed: ['picture', 'wreath'] },
  tabletop: { x: 2.02, y: 2.59, z: -6.24, allowed: small },
  sill: { x: -2.79, y: 2.51, z: -0.245, allowed: small },
  patio: { x: -3.61, y: 1.65, z: 1.15, allowed: ['chair', 'pot', 'basket'] },
  pillow: { x: 3.48, y: 2.3, z: 1.3, allowed: ['cushion'] },
  rack: { x: -0.8, y: 3.858, z: -6.57, allowed: small },
  entry: { x: -1.26, y: 3.28, z: 0.22, allowed: ['wreath', 'picture'] },
}
export function canPlace(s: Save, key: string, d: Decoration) {
  return (
    !!slots[key]?.allowed?.includes(d.item) &&
    Number.isInteger(d.rotation) &&
    d.rotation >= 0 &&
    d.rotation < 4 &&
    [0, 1, 2].includes(d.variant) &&
    (s.bag[d.item] > 0 || s.decor[key]?.item === d.item)
  )
}
export function arrange(s: Save, key: string, next?: Decoration) {
  if (!Object.hasOwn(slots, key) || (next && !canPlace(s, key, next))) return false
  const old = s.decor[key]
  if (
    old?.item !== next?.item &&
    !trade(s, { ...(old ? { [old.item]: 1 } : {}), ...(next ? { [next.item]: -1 } : {}) })
  )
    return false
  if (next) s.decor[key] = { ...next }
  else delete s.decor[key]
  return true
}
export function resetDecor(s: Save) {
  const copy = structuredClone(s)
  if (!Object.keys(s.decor).every((key) => arrange(copy, key))) return false
  s.bag = copy.bag
  s.decor = {}
  return true
}
export const waypoints = [
  [-2.81, -0.81],
  [-1.51, -1.48],
  [0, -1.66],
  [0, 0.85],
  [-1.76, 1.14],
  [-1.85, -0.73],
]
export class Cat {
  x = -2.81
  z = -0.81
  yaw = 1
  state: 'sleep' | 'rest' | 'wander' | 'approach' | 'pet' | 'eat' = 'rest'
  private next = 0
  private wait = 6
  private hungry = false
  private outing = false
  reset(s: Save) {
    this.outing = s.pet.node < 3
    this.next = s.pet.node
    this.wait = 4
    this.hungry = false
    this.state = 'rest'
    ;[this.x, this.z] = waypoints[this.next]
  }
  care(s: Save, feed: boolean) {
    this.state = feed ? 'eat' : 'pet'
    this.wait = feed ? 0 : 3
    this.hungry = feed
    s.pet.friendship = Math.min(100, s.pet.friendship + 1)
  }
  tick(s: Save, p: Pose, dt: number) {
    const node = s.pet.node
    if (this.wait > 0) {
      this.wait -= dt
      return
    }
    const wet = s.sky.rain > 0.15 || s.clock.minute > 1160 || s.clock.minute < 360
    if (node === this.next) {
      const outside = node === 3 || node === 4
      const dest = this.hungry
        ? 5
        : wet
          ? 0
          : s.house.open
            ? this.outing
              ? 4
              : 0
            : outside
              ? this.outing
                ? 4
                : 3
              : this.outing
                ? s.pet.friendship > 1
                  ? 2
                  : 1
                : 0
      if (node === dest) {
        this.state = this.hungry ? 'eat' : wet ? 'sleep' : 'rest'
        if (!this.hungry && !wet) this.outing = !this.outing
        this.hungry = false
        this.wait = 5
        this.yaw = 1.78
        return
      }
      if (node === 5) this.next = 1
      else if (node === 1 && dest === 5) this.next = 5
      else this.next = node + Math.sign((dest === 5 ? 1 : dest) - node)
    }
    if (((this.next === 3 && node === 2) || (this.next === 2 && node === 3)) && !s.house.open) {
      this.next = this.z > 0 ? 3 : 2
      if (this.next === node) {
        this.wait = 2
        this.state = 'rest'
        return
      }
    }
    const [x, z] = waypoints[this.next],
      dx = x - this.x,
      dz = z - this.z,
      dist = Math.hypot(dx, dz)
    this.yaw = Math.atan2(dx, dz)
    if (dist < 0.031) {
      this.x = x
      this.z = z
      s.pet.node = this.next
      this.state = 'rest'
      return
    }
    if (Math.hypot(p.x - this.x, p.z - this.z) < 0.53) {
      this.state = 'rest'
      return
    }
    this.state = this.hungry ? 'approach' : 'wander'
    const amount = Math.min(1, (dt * 0.71) / dist)
    this.x += dx * amount
    this.z += dz * amount
  }
}
