import { presets, type Preset } from '../rendering/quality'
import { volumes } from '../audio'
import type { Language } from '../ui/text'
export const defaults = (preset: Preset = 'balanced', reduce = false) => ({
  version: 1,
  lang: 'vi' as Language,
  preset,
  ...presets[preset],
  ...volumes,
  muted: false,
  chill: true,
  fov: 69,
  sensitivity: 1,
  touch: 1,
  invert: false,
  speed: 2.55,
  sway: false,
  timescale: 1,
  reduce,
  contrast: false,
  font: 1,
  autoFish: false,
  simple: false,
  lock: false,
})
export type Settings = ReturnType<typeof defaults>
export const bounds: Partial<Record<keyof Settings, [number, number, number]>> = {
  scale: [0.5, 1.5, 0.05],
  dpr: [1, 2, 0.05],
  density: [0.15, 1, 0.01],
  range: [70, 210, 1],
  cap: [24, 120, 1],
  fov: [55, 88, 1],
  sensitivity: [0.2, 3, 0.05],
  touch: [0.3, 3, 0.05],
  speed: [2, 2.8, 0.05],
  timescale: [0.25, 3, 0.25],
  font: [0.9, 1.35, 0.05],
}
export const options: Partial<Record<keyof Settings, string[]>> = {
  preset: Object.keys(presets),
  shadows: ['0', '1024', '2048', '4096'],
  reflections: ['0', '384', '640', '960', '1280', '1792'],
  lang: ['vi', 'en'],
}
export const tabs: Record<string, (keyof Settings)[]> = {
  graphics: ['preset', 'scale', 'dpr', 'shadows', 'range', 'density', 'effects', 'reflections', 'cap'],
  sound: ['muted', 'chill', 'master', 'music', 'ambience', 'weather', 'sfx', 'ui'],
  controls: ['lang', 'sensitivity', 'touch', 'invert', 'speed', 'fov', 'sway', 'lock', 'timescale'],
  accessibility: ['font', 'contrast', 'reduce', 'autoFish', 'simple'],
}
export function validateSettings(raw: unknown, base: Settings = defaults()) {
  const s = { ...base }
  if (!raw || typeof raw !== 'object' || !('version' in raw) || raw.version !== 1) return s
  for (const key of Object.keys(s) as (keyof Settings)[]) {
    const v = (raw as Settings)[key]
    if (typeof v !== typeof s[key] || key === 'version') continue
    const choices = options[key]
    if (choices && !choices.includes(String(v))) continue
    if (typeof v === 'number' && !choices) {
      const [lo, hi] = bounds[key] ?? [0, 1]
      if (!Number.isFinite(v) || v < lo || v > hi) continue
    }
    Object.assign(s, { [key]: v })
  }
  return s
}
export const settingsKey = 'little-cabin.preferences'
