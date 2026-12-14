import { clamp, smooth } from '../math'
export type Position = { x: number; z: number }
export type Pose = Position & { yaw: number; pitch: number }
export type Rect = [number, number, number, number]
export const spawn = (): Pose => ({ x: 0, z: 1.48, yaw: 0.05, pitch: -0.08 })
export const distance = (a: Position, b: Position) => Math.hypot(a.x - b.x, a.z - b.z)
export const plots = ['dawn', 'dew', 'sun', 'fern', 'berry', 'honey'].map((id, i) => ({
  id,
  x: 8 + (i % 3) * 1.95,
  z: i < 3 ? -1 : -4,
}))
export const shore = (x: number) =>
  26 + Math.sin(x * 0.16) * 2 - 9 * smooth(38, 80, Math.abs(x)) + Math.sin(x * 0.38) * 0.55
export const tankSite = { x: 2.35, z: -0.925, y: 3.02, width: 2.72, depth: 1.02 }
export const shoreSpot = { x: -15, z: shore(-15) - 1 }
export const trail = (z: number) =>
  3 * smooth(3, 22, z) + 2.3 * Math.sin((z - 4) * 0.28) * smooth(3, 12, z) * smooth(24, 17, z)
export const cabinArea = (x: number, z: number, p = 0) =>
  Math.abs(x) < 5.4 + p && z > -7.4 - p && z < 2.7 + p
export const inside = (x: number, z: number) => Math.abs(x) < 5 && z < 0 && z > -7
export const dock = (x: number, z: number) => Math.abs(x - 3) < 1.65 && z >= 22 && z < 37
export function terrain(x: number, z: number) {
  const coast = shore(x) - z
  const r = Math.hypot(x, z)
  const hills =
    1.8 * Math.sin(x * 0.13) * Math.cos(z * 0.1) +
    0.38 * Math.sin(z * 0.41 + x * 0.23) +
    0.12 * Math.cos(x * 0.49 - z * 0.64)
  const upland =
    smooth(14, 43, r) * (3 + hills + 14 * smooth(16, 68, -z) + 8 * smooth(42, 85, Math.abs(x)))
  return (
    (1.05 + upland) * smooth(0, Math.min(23, shore(x) - 4), coast) +
    0.17 * clamp(coast, -14, 0) +
    smooth(88, 127, z) * (10 + hills) +
    smooth(86, 134, r) * (13 + 4 * hills)
  )
}
export function floor(x: number, z: number) {
  if (Math.abs(x) < 5.16 && z > -7.12 && z <= 2.7) return 1.65
  if (Math.abs(x) < 1.54 && z > 2.7 && z < 3.9) return 1.5 - 0.15 * Math.floor((z - 2.7) / 0.4)
  if (Math.abs(x - 3) < 1.65 && z >= 21.48 && z < 22) return 0.33
  if (plots.some((p) => Math.abs(x - p.x) < 0.85 && Math.abs(z - p.z) < 0.85)) return 1.285
  return dock(x, z) ? 0.48 : terrain(x, z)
}
export const pathDistance = (x: number, z: number) =>
  Math.min(
    Math.hypot(x - trail(z), Math.min(0, z - 3), Math.max(0, z - 25)),
    Math.hypot(Math.max(0, Math.abs(x) - 11), z - 5.9 - 0.7 * Math.sin(0.5 * x)),
    Math.hypot(x - 9.9 - Math.sin(z * 0.27) * 0.6, Math.max(0, z - 5), Math.min(0, z + 14)),
    Math.hypot(x + 10 + 3 * Math.cos(z * 0.19), Math.max(0, z - 8), Math.min(0, z + 14)),
    Math.hypot(z - shore(x) + 3, Math.max(0, Math.abs(x) - 34)),
    Math.hypot(z - 14 - 0.6 * Math.sin(x * 0.6), Math.min(0, x - 3), Math.max(0, x - 13)),
    Math.hypot(Math.hypot(x * 0.93, z + 35) - 24, 0),
  )
export function clearZone(x: number, z: number) {
  return (
    cabinArea(x, z, 2) ||
    dock(x, z) ||
    z > shore(x) - 1 ||
    pathDistance(x, z) < 1.52 ||
    (x > 5 && x < 15 && z < 6 && z > -9) ||
    (Math.abs(x) < 9 && z > 0 && z < 27) ||
    Math.hypot(x - 13, z - 14) < 5 ||
    Math.hypot(x + 9, z - 4) < 3 ||
    Math.hypot(x, z + 59) < 5 ||
    Math.hypot(x + 25, z + 32) < 5
  )
}
export class Collision {
  boxes: Rect[] = []
  closed = true
  add(x: number, z: number, w: number, d: number) {
    this.boxes.push([x, z, w * 0.5, d * 0.5])
  }
  blocked(x: number, z: number, r = 0.23) {
    if (
      !Number.isFinite(x + z) ||
      Math.abs(x) > 83 ||
      z < -85 ||
      z > 37 ||
      (z > shore(x) - 0.4 && !dock(x, z))
    )
      return true
    if (!this.closed && Math.abs(x + 0.77) < 0.055 + r && z < 0 && z > -1.56 - r) return true
    if (this.closed && Math.abs(x) < 0.84 + r && Math.abs(z) < 0.08 + r) return true
    return this.boxes.some(([cx, cz, w, d]) => Math.abs(x - cx) < w + r && Math.abs(z - cz) < d + r)
  }
  safe(p: Pose) {
    return this.blocked(p.x, p.z) ? spawn() : { ...p }
  }
  move(p: Pose, dx: number, dz: number) {
    for (const axis of ['x', 'z'] as const) {
      const h = floor(p.x, p.z),
        prev = p[axis],
        step = axis === 'x' ? dx : dz
      p[axis] += step
      const delta = floor(p.x, p.z) - h
      if (this.blocked(p.x, p.z) || delta > 0.24 || delta < -0.36) p[axis] = prev
    }
  }
}
export function structure(c: Collision) {
  c.add(tankSite.x, tankSite.z, tankSite.width + 0.1, tankSite.depth + 0.09)
  c.add(-2.91, 0, 4.22, 0.24)
  c.add(2.91, 0, 4.22, 0.24)
  c.add(0, -7, 10, 0.28)
  for (const s of [-1, 1]) {
    c.add(5 * s, -3.5, 0.25, 7)
    c.add(5 * s, 1.31, 0.2, 2.62)
    c.add(3.34 * s, 2.57, 3.45, 0.19)
  }
}
