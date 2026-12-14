import { capacity, type Specimen } from '../game/aquarium'
import type { Save } from '../game/state'
import { icon } from './icons'

type Label = (id: string) => string
export const fishLabel = (f: Specimen, t: Label) =>
  t(f.id) + ' · ' + (f.estimated ? '≈ ' : '') + f.size + ' cm'

export function aquariumPanel(s: Save, t: Label, tab: 'watch' | 'stock' | 'retrieve') {
  const n = s.tank.length,
    full = n >= capacity
  const title = `<div class="tank-title">${icon('fish')} ${t('tank')} <span>${n} / ${capacity}</span></div>`
  const button = (action: string, text: string, disabled = false, cls = '') =>
    `<button data-act="${action}" class="${cls}" ${disabled ? 'disabled' : ''}>${t(text)}</button>`
  if (tab === 'watch') {
    const label = n ? s.tank.map((f) => '<span>' + fishLabel(f, t) + '</span>').join('') : t('tankEmpty')
    return (
      title +
      `<div class="tank-panel">
    <div class="tank-label">${label}</div>
    <div class="tank-buttons">
    ${button('feedFish', 'feedFish', !n)}
    ${button('stock', full ? 'tankFull' : 'toTank', full || !s.fishBag.length, 'primary')}
    ${button('retrieve', 'toBag', !n)}
    </div></div>`
    )
  }
  const add = tab === 'stock'
  const choices = add ? s.fishBag : s.tank
  const options = choices
    .map(
      (f, i) =>
        `<option value="${i}">${fishLabel(f, t)}${add ? ' × ' + s.fishBag[i].count : ''}</option>`,
    )
    .join('')
  return (
    title +
    `<div class="tank-panel"><div class="tank-buttons">
 <select name="specimen" aria-label="${t(add ? 'fishBag' : 'inTank')}">${options}</select>
 ${button('transfer', add ? 'toTank' : 'toBag', false, 'primary')}${button('watchTank', 'back')}
 </div>${choices.some((f) => f.estimated) ? '<small>' + t('fishEstimate') + '</small>' : ''}</div>`
  )
}
