import { inside, terrain, floor, plots, tankSite, shoreSpot, type Pose } from '../world/layout'
export const seats: Record<string, Pose> = {
  porchSeat: { x: 3.48, z: 1.21, yaw: -0.05, pitch: -0.12 },
  reading: { x: -2.2, z: -3.06, yaw: -1.05, pitch: -0.19 },
  jetty: { x: 3.94, z: 33.5, yaw: 0.13, pitch: -0.11 },
  lookout: { x: 0, z: -59, yaw: 0, pitch: -0.12 },
  log: { x: 13, z: 11.8, yaw: 0, pitch: -0.22 },
}
export type Spot = { id: string; x: number; y: number; z: number }
export const spot = (id: string, x: number, z: number, height: number): Spot => ({
  id,
  x,
  z,
  y: floor(x, z) + height,
})
export const spots = [
  spot('door', 0, 0, 1.38),
  spot('porch', 1.57, 2.48, 1.51),
  spot('lamp', 2.75, -6.26, 1.4),
  spot('woodpile', -9, 4, 1),
  spot('bed', -3.43, -5.56, 0.73),
  spot('radio', 1.31, -6.4, 1.12),
  spot('shelf', -0.96, -6.55, 1.35),
  spot('kettle', 4.28, -3.5, 1.21),
  spot('fire', -4, -1.91, 0.88),
  spot('camp', 13, 14, 0.45),
  spot('tank', tankSite.x, tankSite.z - 0.49, 1.38),
  spot('curtain', 3.93, -0.33, 2.21),
  spot('desk', 2.03, -6.27, 0.68),
  spot('bowl', -1.89, -0.61, 0.18),
  spot('dockFish', 3, 36.45, 0.77),
  spot('bankFish', shoreSpot.x, shoreSpot.z, 0.78),
  ...plots.map((p) => spot(p.id, p.x, p.z, 0.4)),
  ...Object.entries(seats).map(([id, p]) => spot(id, p.x, p.z, 0.84)),
]
export const places = ['garden', 'pier', 'meadow', 'ridge', 'elder', 'path', 'shore']
export const landmarks = [
  [10, -2],
  [3, 33],
  [-25, -32],
  [0, -59],
  [25, -36],
  [-12, -14],
  [-15, 22],
]
export function nearest(p: Pose, targets: Spot[], touch = false) {
  let best = Infinity,
    current: Spot | undefined
  const eye = floor(p.x, p.z) + 1.64,
    az = Math.cos(p.yaw),
    ax = Math.sin(p.yaw)
  for (const t of targets) {
    const x = t.x - p.x,
      z = t.z - p.z,
      y = t.y - eye
    const d = Math.hypot(x, y, z)
    if (d > 2.94 || d < 0.01) continue
    if (t.id !== 'door' && inside(p.x, p.z) !== inside(t.x, t.z)) continue
    const facing = ((x * ax + z * az) * Math.cos(p.pitch) + y * Math.sin(p.pitch)) / d
    if (
      facing < (touch ? 0.39 : 0.62) &&
      !(Math.hypot(x, z) < 1.13 && y < -0.4 && p.pitch < 0.06 && x * ax + z * az >= 0)
    )
      continue
    const cost = d * 0.14 + (1 - facing)
    if (cost < best) {
      best = cost
      current = t
    }
  }
  return current
}
export function seatHeight(id: string) {
  const s = seats[id]
  return (id === 'log' || id === 'lookout' ? terrain(s.x, s.z) : floor(s.x, s.z)) + 1.17
}
