import { grow } from './garden'
import { growFish } from './aquarium'
import { mix, clamp } from '../math'
import { skies, type Save } from './state'
export const weather: Record<string, number[]> = {
  clear: [0.12, 0, 0.02, 0.15],
  clouds: [0.71, 0, 0.06, 0.52],
  fog: [0.49, 0, 0.98, 0.1],
  drizzle: [0.78, 0.42, 0.17, 0.38],
  rain: [1, 1, 0.35, 0.94],
}
export const now = (s: Save) => (s.clock.day - 1) * 1440 + s.clock.minute
export function blend(s: Save, seconds: number) {
  const sky = s.sky,
    [cloud, rain, mist, wind] = weather[sky.id]
  const k = 1 - Math.exp(-seconds * 0.34)
  sky.cloud = mix(sky.cloud, cloud, k)
  sky.rain = mix(sky.rain, rain, k)
  sky.mist = mix(sky.mist, mist, k)
  sky.wind = mix(sky.wind, wind, k)
  sky.wet = clamp(sky.wet + seconds * (sky.rain * 0.13 - 0.008))
}
export function advance(s: Save, minutes: number) {
  const { clock, sky } = s
  grow(s, minutes)
  growFish(s, minutes)
  clock.minute += minutes
  clock.day += Math.floor(clock.minute / 1440)
  clock.minute %= 1440
  while (now(s) >= sky.next) {
    sky.seed = (Math.imul(sky.seed, 1664525) + 1013904223) >>> 0
    sky.id = skies[(sky.seed >>> 6) % 5]
    sky.next += 240 + (sky.seed % 215)
  }
}
export function tick(s: Save, dt: number, preview = false) {
  if (!s.clock.freeze) {
    if (preview) s.clock.minute = (s.clock.minute + dt * s.clock.speed) % 1440
    else advance(s, dt * s.clock.speed)
  }
  blend(s, dt)
}
export function sleep(s: Save) {
  advance(s, 1830 - s.clock.minute)
  blend(s, 30)
}
