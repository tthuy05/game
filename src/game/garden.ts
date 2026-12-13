import { trade, plants, type Save, type Plot } from './state'
const now = (s: Save) => (s.clock.day - 1) * 1440 + s.clock.minute
export function sow(s: Save, p: Plot, id: string) {
  if (p.seed || !plants.includes(id) || !trade(s, { ['seed-' + id]: -1 })) return false
  Object.assign(p, { seed: id, plantedAt: now(s), watered: -1, growth: 0, variant: s.clock.day % 3 })
  return true
}
export function water(s: Save, p: Plot) {
  if (!p.seed || p.growth >= 1 || !s.bag.can || (now(s) - p.watered < 120 && p.watered >= 0)) return false
  p.watered = now(s)
  return true
}
export function grow(s: Save, minutes: number) {
  for (const p of s.garden) {
    if (!p.seed || p.growth >= 1) continue
    const watered = p.watered >= 0 && now(s) - p.watered < 720
    const factor = watered ? 1.8 : 1 + s.sky.rain * 0.83
    p.growth = Math.min(
      1,
      p.growth + (minutes * factor) / [290, 470, 650, 270, 580, 380][plants.indexOf(p.seed)],
    )
  }
}
export function harvest(s: Save, p: Plot) {
  const id = p.seed
  if (!id || p.growth < 1 || !trade(s, { [id]: 2, ['seed-' + id]: 2 })) return false
  if (!s.journal.plants.includes(id)) s.journal.plants.push(id)
  Object.assign(p, { seed: '', growth: 0, watered: -1, plantedAt: 0 })
  return true
}
export const stage = (p: Plot) =>
  !p.seed ? 0 : p.growth >= 1 ? 4 : p.growth > 0.5 ? 3 : p.growth > 0.12 ? 2 : 1
