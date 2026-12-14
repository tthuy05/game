import {
  adultSize,
  capacity,
  lengthCm,
  mealMinutes,
  nameLimit,
  remaining,
  type Specimen,
} from '../game/aquarium'
import type { Save } from '../game/state'
import { icon } from './icons'
import { escapeHtml } from './text'

type Label = (id: string) => string
export type TankTab = 'watch' | 'stock' | 'retrieve' | 'rename' | 'toLake'
const cm = (f: Specimen) => Math.floor(lengthCm(f) * 10 + 1e-7) / 10
export const fishLabel = (f: Specimen, t: Label) =>
  (f.name ? f.name + ' · ' : '') + t(f.id) + ' · ' + (f.estimated ? '≈ ' : '') + cm(f) + ' cm'

function careText(f: Specimen, t: Label) {
  const left = remaining(f)
  const original =
    cm(f) > f.size ? t('catchLength') + ' ' + (f.estimated ? '≈ ' : '') + f.size + ' cm · ' : ''
  if (left) return original + t('growing') + ' · ' + Math.ceil(left) + ' ' + t('mealLeft')
  return original + (lengthCm(f) >= adultSize(f) ? t('adult') : t('feedHint'))
}

// Update the readouts in place so growth never steals focus or a partially typed name.
export function refreshTank(ui: HTMLElement, s: Save, t: Label, selected: number) {
  ui.querySelectorAll<HTMLElement>('.tank-label button').forEach((el, i) => {
    const text = fishLabel(s.tank[i], t)
    if (el.textContent !== text) el.textContent = text
  })
  const f = s.tank[selected]
  const note = ui.querySelector('.tank-care span')
  if (!f || !note) return
  const text = careText(f, t)
  if (note.textContent !== text) note.textContent = text
  const bar = ui.querySelector('progress')
  if (bar) {
    bar.hidden = !remaining(f)
    bar.value = 1 - remaining(f) / mealMinutes
  }
}

export function aquariumPanel(s: Save, t: Label, tab: TankTab, selected: number) {
  const n = s.tank.length,
    full = n >= capacity,
    fish = s.tank[selected]
  const title = `<div class="tank-title">${icon('fish')} ${t('tank')} <span>${n} / ${capacity}</span></div>`
  const button = (action: string, text: string, disabled = false, cls = '') =>
    `<button data-act="${action}" class="${cls}" ${disabled ? 'disabled' : ''}>${t(text)}</button>`
  const pin =
    fish && tab !== 'stock'
      ? `<div class="fish-pin"><span>${escapeHtml(fish.name || t(fish.id))}</span></div>`
      : ''
  const head = title + pin
  if (tab === 'watch') {
    const label = n
      ? s.tank
          .map(
            (f, i) =>
              `<button data-act="resident:${i}" aria-pressed="${i === selected}">${escapeHtml(fishLabel(f, t))}</button>`,
          )
          .join('')
      : t('tankEmpty')
    const care = fish
      ? `<div class="tank-care"><progress aria-label="${t('growing')}" ${remaining(fish) ? '' : 'hidden'} value="${1 - remaining(fish) / mealMinutes}"></progress><span>${careText(fish, t)}</span></div>`
      : ''
    return (
      head +
      `<div class="tank-panel">
    <div class="tank-label">${label}</div>
    ${care}
    <div class="tank-buttons">
    ${button('feedFish', 'feedFish', !n, 'primary')}
    ${n ? button('rename', fish.name ? 'renameFish' : 'nameFish') + button('toLake', 'toLake') : ''}
    ${button('retrieve', 'toBag', !n)}
    ${button('stock', full ? 'tankFull' : 'toTank', full || !s.fishBag.length, n ? '' : 'primary')}
    </div></div>`
    )
  }
  const back = button('watchTank', 'cancel')
  if (tab === 'rename' || tab === 'toLake') {
    const detail = '<strong>' + escapeHtml(fishLabel(fish, t)) + '</strong>'
    const form =
      tab === 'rename'
        ? `<div class="tank-buttons"><input name="fishName" aria-label="${t('fishName')}" maxlength="${nameLimit}" placeholder="${t('nameHint')}" autocomplete="off" value="${escapeHtml(fish.name || '')}">${button('saveName', 'saveName', false, 'primary')}${back}</div>`
        : `<div>${t('lakeConfirm')}</div><div class="tank-buttons">${back}${button('releaseResident', 'confirmRelease', false, 'primary')}</div>`
    return (
      head +
      '<div class="tank-panel tank-edit" role="dialog" aria-label="' +
      t(tab === 'rename' ? 'fishName' : 'toLake') +
      '">' +
      detail +
      form +
      '</div>'
    )
  }
  const add = tab === 'stock'
  const choices = add ? s.fishBag : s.tank
  const options = choices
    .map(
      (f, i) =>
        `<option value="${i}" ${!add && i === selected ? 'selected' : ''}>${escapeHtml(fishLabel(f, t))}${add ? ' × ' + s.fishBag[i].count : ''}</option>`,
    )
    .join('')
  return (
    head +
    `<div class="tank-panel"><div class="tank-buttons">
 <select name="specimen" aria-label="${t(add ? 'fishBag' : 'inTank')}">${options}</select>
 ${button('transfer', add ? 'toTank' : 'toBag', false, 'primary')}${button('watchTank', 'back')}
 </div>${choices.some((f) => f.estimated) ? '<small>' + t('fishEstimate') + '</small>' : ''}</div>`
  )
}
