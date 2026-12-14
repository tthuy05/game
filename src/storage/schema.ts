import {
  legacyFish,
  capacity,
  stackKey,
  nameLimit,
  cleanName,
  maxMinutes,
  mealMinutes,
} from '../game/aquarium'
import { items, newSave, plants, skies, species, type Save } from '../game/state'
import { places } from '../game/spots'
import { plots, spawn, dock, shore } from '../world/layout'
import { rewards, slots, waypoints } from '../game/progress'
export const maxBytes = 256 * 1024
export function parseSave(raw: string) {
  if (raw.length > maxBytes) throw Error('oversize')
  return validate(JSON.parse(raw))
}
function assert(ok: unknown): asserts ok {
  if (!ok) throw Error('invalid')
}
const record = (o: unknown) => typeof o === 'object' && o !== null && !Array.isArray(o)
const range = (n: number, lo: number, hi: number, int = false) =>
  Number.isFinite(n) && (!int || Number.isInteger(n)) && n >= lo && n <= hi
function list(a: string[], allowed: string[]) {
  assert(
    Array.isArray(a) &&
      a.length <= allowed.length &&
      new Set(a).size === a.length &&
      a.every((id) => allowed.includes(id)),
  )
}
function checkShape(value: unknown, template: unknown) {
  if (record(template)) {
    assert(record(value))
    const v = value as Record<string, unknown>,
      t = template as Record<string, unknown>
    if (!Object.keys(t).length) return
    assert(Object.keys(v).length === Object.keys(t).length)
    for (const k of Object.keys(t)) {
      assert(Object.hasOwn(v, k))
      checkShape(v[k], t[k])
    }
  } else if (Array.isArray(template)) assert(Array.isArray(value))
  else assert(typeof template === typeof value)
}
export function validate(raw: unknown): Save {
  assert(record(raw) && JSON.stringify(raw).length <= maxBytes)
  const s = structuredClone(raw) as Save
  const ref = newSave()
  if (s.schemaVersion === 1) {
    s.schemaVersion = 2
    s.clock.freeze ??= false
    s.journal.moments ??= []
    s.house.curtain ??= false
    for (const v of Object.values(s.decor)) if (v.item === 'planter') v.item = 'pot'
  }
  if (s.schemaVersion === 2) {
    s.schemaVersion = 3
    s.gameVersion = ref.gameVersion
    s.tank = []
    s.fishBag = species
      .filter((id) => s.bag[id] > 0)
      .map((id) => ({ ...legacyFish(s, id), count: s.bag[id] }))
  }
  const legacy = s.schemaVersion === 3
  if (legacy) {
    s.schemaVersion = 4
    s.gameVersion = ref.gameVersion
  }
  // Inventory expands with every new crop, fish, drink and reward.
  // Require starter keys but validate every stack against the complete item registry below.
  checkShape(s, { ...ref, bag: {} })
  for (const id of Object.keys(ref.bag)) assert(Object.hasOwn(s.bag, id))
  assert(
    s.schemaVersion === ref.schemaVersion &&
      s.worldSeed === 727 &&
      s.gameVersion.length <= 24 &&
      s.saveId.length <= 80 &&
      s.saveId.length > 0,
  )
  for (const date of [s.createdAt, s.updatedAt])
    assert(date.length < 40 && Number.isFinite(Date.parse(date)))
  assert(
    s.pet.name.length <= 22 &&
      s.pet.name.trim() &&
      range(s.pet.friendship, 0, 100, true) &&
      range(s.pet.node, 0, waypoints.length - 1, true),
  )
  const { clock: c, sky: w, player: p } = s
  assert(
    range(c.day, 1, 1e7, true) && range(c.minute, 0, 1440) && c.minute < 1440 && range(c.speed, 0.1, 6),
  )
  assert(range(s.house.radio, 0, 2, true) && range(s.woodDay, 0, c.day, true))
  const elapsed = (c.day - 1) * 1440 + c.minute
  assert(
    skies.includes(w.id) && range(w.seed, 0, 4294967295, true) && range(w.next, elapsed, elapsed + 1440),
  )
  for (const n of [w.wind, w.rain, w.cloud, w.mist, w.wet]) assert(range(n, 0, 1))
  assert(range(p.pitch, -1.4, 1.4) && range(p.yaw, -1e8, 1e8) && Number.isFinite(p.x + p.z))
  if (Math.abs(p.x) > 83 || p.z < -85 || p.z > 37 || (p.z > shore(p.x) - 0.4 && !dock(p.x, p.z)))
    s.player = spawn()
  for (const [id, n] of Object.entries(s.bag)) assert(items.includes(id) && range(n, 0, 999999, true))
  assert(s.tank.length <= capacity)
  const totals: Record<string, number> = {}
  const keys = new Set<string>()
  for (const group of [s.tank, s.fishBag])
    for (const f of group) {
      const named = !legacy && Object.hasOwn(f, 'name')
      const raised = !legacy && Object.hasOwn(f, 'care')
      checkShape(f, {
        id: '',
        size: 0,
        estimated: false,
        ...(named && { name: '' }),
        ...(raised && { care: { minutes: 0, target: 0 } }),
        ...(group === s.fishBag && { count: 1 }),
      })
      assert(species.includes(f.id) && range(f.size, 1, 73, true))
      if (f.name !== undefined)
        assert(f.name && f.name.length <= nameLimit && cleanName(f.name) === f.name)
      if (f.care) {
        const { minutes, target } = f.care
        const max = maxMinutes(f)
        assert(range(target, 1, max, true) && (target === max || target % mealMinutes === 0))
        assert(range(minutes, Math.floor((target - 1) / mealMinutes) * mealMinutes, target))
      }
    }
  for (const f of s.fishBag) {
    const key = stackKey(f)
    assert(!keys.has(key) && range(f.count, 1, 999999, true))
    keys.add(key)
    totals[f.id] = (totals[f.id] ?? 0) + f.count
  }
  for (const id of species) assert((totals[id] ?? 0) === (s.bag[id] ?? 0))
  assert(s.garden.length === plots.length)
  s.garden.forEach((v, i) => {
    checkShape(v, ref.garden[i])
    assert(
      v.id === plots[i].id &&
        range(v.growth, 0, 1) &&
        range(v.variant, 0, 2, true) &&
        range(v.plantedAt, 0, elapsed) &&
        range(v.watered, -1, elapsed),
    )
    assert(plants.includes(v.seed) || (v.seed === '' && v.growth === 0))
  })
  for (const [id, d] of Object.entries(s.decor)) {
    checkShape(d, { item: '', variant: 0, rotation: 0 })
    assert(
      Object.hasOwn(slots, id) &&
        slots[id].allowed.includes(d.item) &&
        range(d.rotation, 0, 3, true) &&
        range(d.variant, 0, 2, true),
    )
  }
  list(s.unlocks, Object.keys(rewards))
  list(s.journal.plants, plants)
  list(s.journal.places, places)
  list(s.journal.moments, [...places, ...skies, 'cabin'])
  for (const [id, size] of Object.entries(s.journal.fish))
    assert(species.includes(id) && range(size, 1, 200, true))
  return s
}
export function recover(primary: unknown, backup: unknown) {
  if (primary === undefined) return {}
  try {
    return { save: validate(primary) }
  } catch {
    try {
      return { backup: validate(backup), corrupt: true }
    } catch {
      return { corrupt: true }
    }
  }
}
