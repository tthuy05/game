import { species, changeStock, legacyFish, type Specimen, type FishStack } from './aquarium'
import { spawn, plots, type Pose } from '../world/layout'
export { species }
export const plants = ['daisy', 'lavender', 'sunflower', 'mint', 'berry', 'aster']
export const recipes = { tea: 'mint', coffee: 'beans', cocoa: 'cacao' } as const
export type Drink = keyof typeof recipes
export const skies = ['clear', 'clouds', 'fog', 'drizzle', 'rain']
export const styles = [
  'rug',
  'picture',
  'lamp',
  'cushion',
  'pot',
  'books',
  'chair',
  'mug',
  'vase',
  'wreath',
  'candle',
  'basket',
]
export const categories = {
  supplies: ['wood', 'beans', 'cacao', 'rod', 'can'],
  seeds: plants.map((n) => 'seed-' + n),
  plants,
  fish: species,
  drinks: Object.keys(recipes),
  decor: styles,
}
export const items = Object.values(categories).flat()
export type Bag = Record<string, number>
export type Plot = {
  id: string
  seed: string
  plantedAt: number
  watered: number
  growth: number
  variant: number
}
export type Decoration = { item: string; rotation: number; variant: number }
export type Save = {
  schemaVersion: number
  gameVersion: string
  saveId: string
  createdAt: string
  updatedAt: string
  worldSeed: number
  clock: { day: number; minute: number; speed: number; freeze: boolean }
  sky: {
    id: string
    seed: number
    next: number
    cloud: number
    rain: number
    mist: number
    wind: number
    wet: number
  }
  player: Pose
  bag: Bag
  fishBag: FishStack[]
  tank: Specimen[]
  garden: Plot[]
  decor: Record<string, Decoration>
  journal: { fish: Bag; plants: string[]; places: string[]; moments: string[] }
  unlocks: string[]
  pet: { name: string; friendship: number; node: number }
  house: {
    open: boolean
    lamp: boolean
    porch: boolean
    fire: boolean
    camp: boolean
    radio: number
    curtain: boolean
  }
  tutorial: boolean
  woodDay: number
}
// Local network previews may lack randomUUID outside a secure context.
export function uniqueId(): string {
  return (
    crypto.randomUUID?.() ??
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join(
      '',
    )
  )
}
export function newSave(name = 'Mơ'): Save {
  const now = new Date().toISOString()
  return {
    schemaVersion: 3,
    gameVersion: '1.2.0',
    saveId: uniqueId(),
    createdAt: now,
    updatedAt: now,
    worldSeed: 727,
    clock: { day: 1, minute: 492, speed: 1, freeze: false },
    sky: { id: 'clear', seed: 298, next: 730, cloud: 0.16, rain: 0, mist: 0.025, wind: 0.24, wet: 0 },
    player: spawn(),
    tank: [],
    fishBag: [],
    bag: {
      wood: 3,
      beans: 4,
      cacao: 4,
      mint: 4,
      rod: 1,
      can: 1,
      ...Object.fromEntries(plants.slice(0, 4).map((n) => ['seed-' + n, 5])),
      ...Object.fromEntries(styles.slice(0, 9).map((n) => [n, 1])),
    },
    garden: plots.map(({ id }) => ({ id, seed: '', plantedAt: 0, watered: -1, growth: 0, variant: 0 })),
    decor: {},
    journal: { fish: {}, plants: [], places: [], moments: [] },
    unlocks: [],
    pet: { name: name.trim().slice(0, 22) || 'Mơ', friendship: 0, node: 0 },
    house: { open: false, lamp: true, porch: true, fire: true, camp: false, radio: 0, curtain: false },
    tutorial: true,
    woodDay: 0,
  }
}
export function trade(s: Save, delta: Bag, specimen?: Specimen) {
  let stock: FishStack[] | undefined
  for (const [id, n] of Object.entries(delta)) {
    const next = (s.bag[id] ?? 0) + n
    if (!items.includes(id) || !Number.isSafeInteger(next) || next < 0 || next > 999999) return false
    if (species.includes(id)) {
      stock ??= s.fishBag.map((x) => ({ ...x }))
      const fish = specimen ?? legacyFish(s, id)
      if (fish.id !== id || !changeStock(stock, fish, n)) return false
    }
  }
  if (stock) s.fishBag = stock
  for (const [id, n] of Object.entries(delta)) s.bag[id] = (s.bag[id] ?? 0) + n
  return true
}
export function collectWood(s: Save) {
  if (s.woodDay === s.clock.day || !trade(s, { wood: 4, beans: 2, cacao: 2, mint: 2 })) return false
  s.woodDay = s.clock.day
  return true
}
export function toggleFire(s: Save, id: 'fire' | 'camp') {
  if (!s.house[id] && !trade(s, { wood: -1 })) return false
  s.house[id] = !s.house[id]
  return true
}
export const timeText = (minute: number) =>
  [Math.floor(minute / 60), Math.floor(minute % 60)].map((v) => ('0' + v).slice(-2)).join(':')
