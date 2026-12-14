import type { Save } from './state'
export const species = ['perch', 'carp', 'trout', 'silver', 'glowfin']

export type Specimen = { id: string; size: number; estimated: boolean }
export type FishStack = Specimen & { count: number }
export const capacity = 6
export const typicalLengths = [29, 58, 43, 13, 39]
export const sameFish = (a: Specimen, b: Specimen) =>
  a.id === b.id && a.size === b.size && a.estimated === b.estimated

// Older saves retained counts and records, not the length of each kept fish.
// Use a marked estimate, capped at the known record for that species.
export function legacyFish(s: Save, id: string): Specimen {
  const standard = typicalLengths[species.indexOf(id)]
  return { id, size: Math.min(standard, s.journal.fish[id] || standard), estimated: true }
}
export function changeStock(stock: FishStack[], fish: Specimen, n: number) {
  const i = stock.findIndex((x) => sameFish(x, fish))
  const count = (stock[i]?.count ?? 0) + n
  if (count < 0) return false
  if (count === 0) {
    if (i !== -1) stock.splice(i, 1)
  } else if (i === -1) stock.push({ id: fish.id, size: fish.size, estimated: fish.estimated, count })
  else stock[i].count = count
  return true
}

export function stockTank(s: Save, fish: Specimen) {
  if (s.tank.length >= capacity || !s.bag[fish.id] || !changeStock(s.fishBag, fish, -1)) return false
  s.bag[fish.id]--
  s.tank.push({ id: fish.id, size: fish.size, estimated: fish.estimated })
  return true
}
export function retrieve(s: Save, index: number) {
  const fish = s.tank[index]
  if (!fish || !Number.isInteger(index) || (s.bag[fish.id] ?? 0) >= 999999) return false
  changeStock(s.fishBag, fish, 1)
  s.bag[fish.id] = (s.bag[fish.id] ?? 0) + 1
  s.tank.splice(index, 1)
  return true
}
