import type { Save } from './state'
export const species = ['perch', 'carp', 'trout', 'silver', 'glowfin']

// size is the original catch length. Only the time spent digesting in the tank
// increases the displayed length. Bringing a fish back from the bag resumes it.
export type Specimen = {
  id: string
  size: number
  estimated: boolean
  name?: string
  care?: { minutes: number; target: number }
}
export type FishStack = Specimen & { count: number }
export const capacity = 6
export const typicalLengths = [29, 58, 43, 13, 39]
export const mealMinutes = 60
export const nameLimit = 20
const limits = [42, 78, 60, 20, 54]
const gains = [2, 3, 2, 1, 2]
const gain = (f: Specimen) => gains[species.indexOf(f.id)]
export const adultSize = (f: Specimen) => Math.max(f.size, limits[species.indexOf(f.id)])
export const maxMinutes = (f: Specimen) => ((adultSize(f) - f.size) * mealMinutes) / gain(f)
export const lengthCm = (f: Specimen) => f.size + ((f.care?.minutes ?? 0) * gain(f)) / mealMinutes
export const remaining = (f: Specimen) => (f.care ? f.care.target - f.care.minutes : 0)
export const stackKey = (f: Specimen) =>
  JSON.stringify([f.id, f.size, f.estimated, f.name, f.care?.minutes, f.care?.target])
export const cleanName = (name: string) =>
  name
    .normalize('NFC')
    .replace(/[\p{Cc}\p{Cs}\u202a-\u202e\u2066-\u2069]/gu, '')
    .trim()

export function renameFish(f: Specimen, raw: string) {
  const name = cleanName(raw)
  if (name.length > nameLimit) return false
  if (name) f.name = name
  else delete f.name
  return true
}

export function feedTank(s: Save) {
  let fed = false
  for (const f of s.tank) {
    const minutes = f.care?.minutes ?? 0
    if (remaining(f) || minutes >= maxMinutes(f)) continue
    f.care = { minutes, target: Math.min(maxMinutes(f), minutes + mealMinutes) }
    fed = true
  }
  return fed
}

export function growFish(s: Save, minutes: number) {
  if (minutes <= 0) return
  for (const { care } of s.tank) {
    if (!care || care.minutes >= care.target) continue
    care.minutes = Math.min(care.minutes + minutes, care.target)
  }
}

function copyFish(f: Specimen): Specimen {
  const copy: Specimen = { id: f.id, size: f.size, estimated: f.estimated }
  if (f.name) copy.name = f.name
  if (f.care) copy.care = { ...f.care }
  return copy
}

// Older saves retained counts and records, not the length of each kept fish.
// Use a marked estimate, capped at the known record for that species.
export function legacyFish(s: Save, id: string): Specimen {
  const standard = typicalLengths[species.indexOf(id)]
  return { id, size: Math.min(standard, s.journal.fish[id] || standard), estimated: true }
}
export function changeStock(stock: FishStack[], fish: Specimen, n: number) {
  const key = stackKey(fish)
  const i = stock.findIndex((x) => stackKey(x) === key)
  const count = (stock[i]?.count ?? 0) + n
  if (count < 0) return false
  if (count === 0) {
    if (i !== -1) stock.splice(i, 1)
  } else if (i === -1) stock.push({ ...copyFish(fish), count })
  else stock[i].count = count
  return true
}

export function stockTank(s: Save, fish: Specimen) {
  if (s.tank.length >= capacity || !s.bag[fish.id] || !changeStock(s.fishBag, fish, -1)) return false
  s.bag[fish.id]--
  s.tank.push(copyFish(fish))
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
