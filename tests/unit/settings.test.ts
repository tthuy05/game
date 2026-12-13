import { it, expect } from 'vitest'
import { defaults, validateSettings, tabs } from '../../src/storage/settings'
import { presets } from '../../src/rendering/quality'
import { vi, en } from '../../src/ui/text'
import { items } from '../../src/game/state'
it('maps all controls and items to both languages', () => {
  expect(Object.keys(vi)).toEqual(Object.keys(en))
  for (const id of [
    ...Object.values(tabs).flat(),
    ...items.map((id) => id.replace('seed-', '')),
    ...Object.keys(en),
  ]) {
    expect(en[id], id).toBeTruthy()
    expect(vi[id], id).toBeTruthy()
  }
})
it('validates presets and rejects unsafe preference values', () => {
  expect(validateSettings({ ...defaults(), dpr: 90, lang: 'bad', master: -2, cap: 9999 })).toEqual(
    defaults(),
  )
  expect(presets.low.density).toBeLessThan(presets.high.density)
  expect(presets.print.scale).toBeGreaterThan(presets.balanced.scale)
})
