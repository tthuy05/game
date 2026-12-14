import './style.css'
import {
  defaults,
  validateSettings,
  options,
  bounds,
  tabs,
  settingsKey,
  type Settings,
} from './storage/settings'
import { presets } from './rendering/quality'
import { fields } from './ui/fields'
import { skies } from './game/state'
import { capture, filters, ObjectUrls } from './rendering/photo'
import type { Photo } from './storage/store'
import { Store, download, Debounce } from './storage/store'
import { maxBytes, parseSave } from './storage/schema'
import { slots, award, arrange, resetDecor, canPlace, discover } from './game/progress'
import { styles, type Decoration } from './game/state'
import { escapeHtml } from './ui/text'
import { Brew } from './game/brew'
import { recipes, trade, type Drink } from './game/state'
import { water, sow, harvest } from './game/garden'
import { plants } from './game/state'
import { Fishing, splashSeconds } from './game/fishing'
import { Aquarium } from './world/aquarium'
import { capacity, feedTank, renameFish, stockTank, retrieve } from './game/aquarium'
import { aquariumPanel, fishLabel, refreshTank, type TankTab } from './ui/aquarium'
import { Tackle } from './world/tackle'
import { Sound } from './audio'
import { sleep, tick, blend, weather } from './game/time'
import { Engine } from './engine'
import { Input, type Mode } from './player'
import { View } from './world/view'
import { categories, collectWood, newSave, timeText, toggleFire, type Save } from './game/state'
import { nearest, seats, spots } from './game/spots'
import { spawn } from './world/layout'
import { label, type Language } from './ui/text'
import { icon, logo } from './ui/icons'
const ui = document.querySelector('main')!
const canvas = document.createElement('canvas')
const toast = document.createElement('output')
document.body.prepend(canvas)
document.body.append(toast)
let game: Game | undefined
function recovery() {
  game?.stop()
  ui.className = 'shade'
  ui.innerHTML = `<section>${label('error')}<p><button>${label('retry')}</button></p></section>`
  ui.querySelector('button')!.onclick = () => location.reload()
}
const touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0
class Game {
  prefs = defaults()
  tab = 'graphics'
  stride = 0
  quiet?: Save
  quietTime = 'current'
  quietOnly = true
  reduce = false
  fov = 69
  photos: Photo[] = []
  albumReturn: Mode = 'pause'
  selected = -1
  urls = new ObjectUrls()
  snapping = false
  shot = { fov: 60, exposure: 1.14, filter: 'natural', grid: false }
  fish = new Fishing()
  brew = new Brew()
  page = 1
  simple = false
  sip = 0
  stir = 0
  tackle: Tackle
  aquarium: Aquarium
  tankTab: TankTab = 'watch'
  resident = 0
  tankRefresh = 0
  autoFish = false
  slot = 'mat'
  draft: Decoration = { item: 'rug', variant: 0, rotation: 0 }
  s = newSave()
  audio = new Sound()
  walked = 0
  fade = 0
  mode: Mode = 'boot'
  lang: Language = 'vi'
  active = false
  running = false
  failure = ''
  saveTimer = 0
  pending = new Debounce()
  saving = false
  seat = ''
  filter = 'all'
  target = ''
  private catSpot = { id: 'cat', x: 0, z: 0, y: 2.02 }
  private targets = [...spots, this.catSpot]
  toastUntil = 0
  lastAction = 0
  input: Input
  handlers = new AbortController()
  constructor(
    public view: View,
    public store: Store,
    loaded?: Save,
  ) {
    if (loaded) {
      this.s = loaded
      this.active = true
    }
    this.failure = !store.db ? 'memory' : store.corrupt ? 'badSave' : ''
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden && this.running) void this.persist()
      },
      { signal: this.handlers.signal },
    )
    canvas.addEventListener(
      'pointerdown',
      () => {
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
      },
      { signal: this.handlers.signal },
    )
    this.tackle = new Tackle(view.engine.scene, view.m, view.house.rods)
    this.aquarium = new Aquarium(view.engine.scene, view.m, this.tackle)
    this.input = new Input(
      canvas,
      view.world,
      () => this.mode,
      (k) => this.key(k),
    )
    ui.addEventListener(
      'click',
      (e) => {
        const b = (e.target as Element).closest('button')
        if (b?.dataset.act) {
          void this.audio
            .enable()
            .then((ok) => {
              if (!ok) this.note(this.t('silent'))
            })
            .catch(() => this.note(this.t('silent')))
          this.audio.effect('ui')
          this.action(b.dataset.act)
        }
      },
      { signal: this.handlers.signal },
    )
    if (import.meta.env.DEV) {
      window.addEventListener(
        'dev-pose',
        (event) => {
          const [x, z, yaw, pitch] = (event as CustomEvent<number[]>).detail
          this.input.place({ x, z, yaw, pitch })
        },
        { signal: this.handlers.signal },
      )
      document.addEventListener(
        'scenario',
        (evt) => {
          const e = (evt as CustomEvent).detail
          const s = this.s
          if (e.menu) {
            this.show('menu')
            return
          }
          this.show(e.photo ? 'photo' : 'play')
          this.view.quality(presets[e.preset as keyof typeof presets])
          s.clock.minute = e.hour * 60
          s.clock.freeze = true
          s.sky.id = e.sky
          blend(s, 60)
          this.view.life.steam = this.view.t + (e.name === 'coffee' ? 30 : 0)
          if (e.name === 'garden') {
            this.s.sky.wet = 1
            s.garden.forEach((p, i) => {
              s.bag['seed-' + plants[i]] = 3
              sow(s, p, plants[i])
              p.growth = 1
            })
          }
          this.view.engine.camera.fov = e.fov
          this.view.engine.camera.updateProjectionMatrix()
          ui.classList.add('hidden')
          const frames: number[] = e.frames
          this.view.engine.probe = (ms) => {
            frames.push(ms)
            const info = this.view.engine.renderer.info
            e.stats = {
              calls: info.render.calls,
              triangles: info.render.triangles,
              geometries: info.memory.geometries,
              textures: info.memory.textures,
            }
          }
        },
        { signal: this.handlers.signal },
      )
      const q = new URLSearchParams(location.search)
      const id = q.get('sky') ?? ''
      if (Object.hasOwn(weather, id)) {
        this.s.sky.id = id
        blend(this.s, 50)
      }
    }
    ui.addEventListener('input', (e) => this.option(e.target as HTMLInputElement), {
      signal: this.handlers.signal,
    })
    canvas.addEventListener(
      'pointerup',
      () => {
        if (touch) ui.classList.remove('hidden')
      },
      { signal: this.handlers.signal },
    )
    try {
      this.prefs = validateSettings(
        JSON.parse(localStorage.getItem(settingsKey) || 'null'),
        this.baseSettings(),
      )
    } catch {
      this.prefs = this.baseSettings()
      this.note(this.t('preferencesError'))
    }
    this.applyPrefs(true, false)
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.code !== 'Tab' || !ui.querySelector('[role=dialog]')) return
        const nodes = ui.querySelectorAll<HTMLElement>('button:enabled,input:not([hidden]),select')
        if (!nodes.length) return
        if (e.shiftKey && document.activeElement === nodes[0]) {
          e.preventDefault()
          nodes[nodes.length - 1].focus()
        } else if (!e.shiftKey && document.activeElement === nodes[nodes.length - 1]) {
          e.preventDefault()
          nodes[0].focus()
        }
      },
      { signal: this.handlers.signal },
    )
    this.show('menu')
    view.engine.start(
      (dt) => this.step(dt),
      (dt) => this.draw(dt),
    )
  }
  t = (id: string) => label(id, this.lang)
  baseSettings() {
    return defaults(this.view.defaultPreset, matchMedia('(prefers-reduced-motion: reduce)').matches)
  }
  applyPrefs(graphics = false, write = true) {
    const p = this.prefs
    this.lang = p.lang
    document.documentElement.lang = p.lang
    this.input.speed = p.speed
    this.input.sensitivity = p.sensitivity
    this.input.touch = p.touch
    this.input.invert = p.invert
    this.autoFish = p.autoFish
    this.simple = p.simple
    this.reduce = p.reduce
    this.fov = p.fov
    this.s.clock.speed = p.timescale
    if (graphics) this.view.quality({ ...p })
    for (const k of Object.keys(this.audio.gains) as (keyof typeof this.audio.gains)[])
      this.audio.gains[k] = p[k]
    this.audio.muted = p.muted
    this.audio.chill = p.chill
    const root = document.documentElement
    root.style.fontSize = 100 * p.font + '%'
    root.classList.toggle('contrast', p.contrast)
    root.classList.toggle('reduce', p.reduce)
    if (write)
      try {
        localStorage.setItem(settingsKey, JSON.stringify(p))
      } catch {
        this.note(this.t('preferencesError'))
      }
  }
  option(el: HTMLInputElement) {
    const k = el.name,
      v = el.value,
      n = Number(v)
    if (this.mode === 'tank' && this.tankTab === 'retrieve' && k === 'specimen' && this.s.tank[n]) {
      this.resident = n
      const pin = ui.querySelector('.fish-pin span')
      if (pin) pin.textContent = this.s.tank[n].name || this.t(this.s.tank[n].id)
    }
    if (this.mode === 'settings') {
      const key = k as keyof Settings
      if (!tabs[this.tab].includes(key)) return
      const p = this.prefs
      Object.assign(p, {
        [key]: typeof p[key] === 'boolean' ? el.checked : typeof p[key] === 'number' ? n : v,
      })
      if (key === 'preset') Object.assign(p, presets[p.preset])
      this.prefs = validateSettings(p, this.baseSettings())
      this.applyPrefs(this.tab === 'graphics')
      if (key === 'lang' || key === 'preset') this.show('settings')
      return
    }
    if (this.mode === 'photo') {
      if (k === 'grid') this.shot.grid = el.checked
      if (k === 'filter') this.shot.filter = v
      if (k === 'fov' || k === 'exposure') this.shot[k] = n
      this.lens()
    }
    if (this.mode === 'relax' && this.quiet) {
      const q = this.quiet
      if (k === 'seat') {
        this.seat = v
        this.sit()
        this.fade = 0.67
      }
      if (k === 'time') {
        this.quietTime = v
        q.clock.minute =
          ({ morning: 390, sunset: 1072, night: 1350 } as Record<string, number>)[v] ??
          this.s.clock.minute
      }
      if (k === 'weather') q.sky.id = v
      if (k === 'freeze') q.clock.freeze = el.checked
      if (k === 'ambientOnly') this.quietOnly = el.checked
      if (k === 'master') this.audio.gains.master = n
      if (k === 'master' || k === 'reduce') {
        if (k === 'reduce') this.prefs.reduce = el.checked
        if (k === 'master') this.prefs.master = n
        this.applyPrefs()
      }
    }
  }
  sit() {
    const p = seats[this.seat]
    this.input.pose.yaw = p.yaw
    this.input.pose.pitch = p.pitch
    this.view.seatEase = 1
  }
  lens() {
    const e = this.view.engine,
      on = this.mode === 'photo'
    e.camera.fov = on ? this.shot.fov : this.fov
    e.camera.updateProjectionMatrix()
    e.renderer.toneMappingExposure = on ? this.shot.exposure : 1.14
    canvas.style.filter = on ? filters[this.shot.filter] : ''
    ui.classList.toggle('grid', on && this.shot.grid)
  }
  async take() {
    if (this.snapping) return
    this.snapping = true
    try {
      const photo = await capture(this.view.engine, this.s, this.shot.filter)
      await this.store.change(photo)
      if (!this.s.journal.moments.includes(photo.spot)) this.s.journal.moments.push(photo.spot)
      this.reward('photo')
      this.dirty()
      this.note(this.t('photoSaved'))
      this.audio.effect('shutter')
    } catch {
      this.note(this.t('photoError'))
    } finally {
      this.snapping = false
    }
  }
  async album(remove = false) {
    try {
      if (this.mode !== 'album') this.albumReturn = this.mode
      if (remove && confirm(this.t('sure'))) await this.store.change(this.photos[this.selected].id)
      this.photos = await this.store.photos()
      this.selected = -1
      this.show('album')
    } catch {
      this.note(this.t('photoError'))
    }
  }
  snapshot() {
    if (this.running && !this.seat && !['photo', 'relax', 'album'].includes(this.mode))
      this.s.player = { ...this.input.pose }
    this.s.updatedAt = new Date().toISOString()
    return this.s
  }
  dirty() {
    if (this.running && !this.failure) this.pending.queue(() => void this.persist())
  }
  async persist(manual = false) {
    this.pending.cancel()
    this.saveTimer = 0
    if (!this.active) return
    try {
      await this.store.save(this.snapshot())
      this.failure = ''
      if (manual) this.note(this.t('saved'))
    } catch {
      this.failure = this.store.conflict ? 'conflict' : 'memory'
      this.note(this.t(this.failure))
    }
  }
  async reset() {
    if (!confirm(this.t('resetConfirm'))) return
    this.pending.cancel()
    try {
      await this.store.save()
      this.active = this.running = false
      this.failure = ''
      this.s = newSave()
      this.view.personal.sync(this.s)
      this.show('menu')
    } catch {
      this.note(this.t(this.store.conflict ? 'conflict' : 'memory'))
    }
  }
  async import(file: File) {
    try {
      if (file.size > maxBytes) throw Error('size')
      const loaded = parseSave(await file.text())
      if (!confirm(this.t('overwrite'))) return
      this.start(loaded)
      await this.persist(true)
    } catch {
      this.note(this.t('badSave'))
    }
  }
  reward(id: string) {
    const item = award(this.s, id)
    if (item) {
      this.note(this.t('reward') + ' · ' + this.t(item))
      this.audio.effect('reward')
      this.dirty()
    }
  }
  decorate(key: string) {
    this.slot = key
    this.draft = { ...(this.s.decor[key] ?? { item: slots[key].allowed[0], variant: 0, rotation: 0 }) }
    this.show('decor')
  }
  note(msg: string) {
    toast.textContent = msg
    toast.classList.add('show')
    this.toastUntil = performance.now() + 2550
  }
  btn = (id: string, key = id, cls = '', disabled = false) =>
    `<button data-act="${id}" class="${cls}" ${disabled ? 'disabled' : ''} aria-label="${this.t(key)}" title="${this.t(key)}">${icon(key)}${cls.includes('round') ? '' : this.t(key)}${cls.includes('primary') ? icon('arrow') : ''}</button>`
  musicButton() {
    const key = this.prefs.chill ? 'musicOff' : 'musicOn'
    const text = this.t(key)
    return `<button data-act="chill" class="round" aria-pressed="${this.prefs.chill}" aria-label="${text}" title="${text} (M)">${icon(key)}</button>`
  }
  panel = (title: string, body: string) =>
    `<section role="dialog" aria-modal="true" aria-label="${this.t(title)}"><header><h2>${this.t(title)}</h2>${this.btn('back', 'close', 'round')}</header>${body}</section>`
  show(mode: Mode) {
    if (this.mode === 'decor' && mode !== 'decor') this.view.personal.sync(this.s)
    this.urls.clear()
    this.mode = mode
    this.input.unlock()
    if (mode === 'play' && this.prefs.lock && !touch && navigator.userActivation?.isActive)
      this.input.lock()
    const b = this.btn,
      t = this.t
    let html = ''
    ui.className = 'shade'
    this.lens()
    const { range, check, select } = fields(t)
    switch (mode) {
      case 'menu':
        ui.className = 'title'
        html = `<article>${logo}<h1>Little Cabin</h1><div class="subtitle">A Quiet Place in the Woods</div><nav>${b('new', 'start', 'primary')}${b('continue', 'continue', '', !this.active)}${b('settings')}${b('about')}</nav>${this.failure ? '<small>' + t(this.failure) + '</small>' : ''}</article><footer><button data-act="lang">${this.lang === 'vi' ? 'VI / EN' : 'EN / VI'}</button>${this.musicButton()}${b('sound', this.audio.muted ? 'mute' : 'sound', 'round')}${b('data')}${document.fullscreenEnabled ? b('full', 'full', 'round') : ''}</footer>`
        break
      case 'help':
        html = this.panel(
          'help',
          `<p>${t(touch ? 'touchGuide' : 'guide')}</p><p>${t(touch ? 'controlsHint' : 'keys')}</p><p>${t('hints')}</p><p>${t('route')}</p><p>${t('findSeeds')}</p>`,
        )
        break
      case 'settings': {
        const p = this.prefs
        html = this.panel(
          'settings',
          `<div class="row">${Object.keys(tabs)
            .map((key) => b('tab:' + key, key, this.tab === key ? 'chosen' : ''))
            .join('')}</div>${tabs[this.tab]
            .map((key) => {
              const v = p[key]
              if (options[key]) return select(key, String(v), options[key]!)
              if (typeof v === 'boolean') return check(key, v)
              const [lo, hi, step] = bounds[key] ?? [0, 1, 0.01]
              return range(key, Number(v), lo, hi, step)
            })
            .join('')}${b('defaults')}`,
        )
        break
      }
      case 'data':
        html = this.panel(
          'data',
          (this.failure ? '<p>' + t(this.failure) + '</p>' : '') +
            (this.store.backup ? b('restore') : '') +
            (this.store.corrupt ? b('raw') : '') +
            (this.active ? b('export') : '') +
            b('import') +
            '<input type="file" accept="application/json,.json" hidden>' +
            (this.active || this.store.corrupt ? b('reset') : ''),
        )
        break
      case 'new':
        html = this.panel(
          'new',
          `<label>${t('catName')}<input id="pet" maxlength="22" value="Mơ"></label>${b('enter', 'enter', 'primary')}`,
        )
        break
      case 'dialog':
        html = this.panel('about', `<p>Little Cabin · 1.3.0</p><p>${t('credits')}</p>`)
        break
      case 'photo': {
        ui.classList.remove('shade')
        ui.classList.add('camera')
        const a = this.shot
        html = `<section><header><h2>${t('photo')}</h2>${b('back', 'close', 'round')}</header>${range('fov', a.fov, 30, 90, 1)}${range('exposure', a.exposure, 0.65, 1.65, 0.05)}${select('filter', a.filter, Object.keys(filters))}${check('grid', a.grid)}${b('hide')}</section><div class="activity">${b('take', 'take', 'primary')}${b('album')}</div>`
        break
      }
      case 'album': {
        const p = this.photos[this.selected]
        const metadata = (f: Photo) =>
          t('day') +
          ' ' +
          f.day +
          ' · ' +
          f.time +
          ' · ' +
          t(f.sky) +
          ' · ' +
          t(f.spot) +
          ' · ' +
          new Date(f.date).toLocaleDateString(this.lang)
        html = this.panel(
          'album',
          p
            ? `<img src="${this.urls.add(p.image)}" alt="${metadata(p)}"><small>${metadata(p)}</small><div class="row">${b('download')}${b('delete')}${b('album', 'back')}</div>`
            : `<strong>${this.photos.length} / 36</strong><div class="album">${this.photos.map((f, i) => `<button data-act="view:${i}"><img src="${this.urls.add(f.thumb)}" alt="${metadata(f)}"><small>${metadata(f)}</small></button>`).join('') || t('empty')}</div>`,
        )
        ui.classList.add('gallery')
        break
      }
      case 'relax': {
        ui.className = 'camera'
        const q = this.quiet!
        html = `<section><header><h2>${t('relax')}</h2>${b('back', 'close', 'round')}</header><small>${t('preview')}</small>${select('seat', this.seat, Object.keys(seats))}${select('time', this.quietTime, ['current', 'morning', 'sunset', 'night'])}${select('weather', q.sky.id, skies)}${check('freeze', q.clock.freeze)}${check('ambientOnly', this.quietOnly)}${range('master', this.audio.gains.master, 0, 1, 0.01)}${check('reduce', this.reduce)}${b('hide')}</section>`
        break
      }
      case 'play':
        ui.className = 'playing'
        html = `<div class="clock">${icon('sun')}<span id="clock"></span></div><div class="bar">${this.musicButton()}${!touch ? b('lock', 'lock', 'round') : ''}${b('bag', 'bag', 'round')}${b('journal', 'journal', 'round')}${b('photo', 'photo', 'round')}${b('pause', 'pause', 'round')}</div><i class="aim"></i><button class="prompt" data-act="use" hidden></button>${touch ? '<div class="stick"></div>' : ''}${this.s.tutorial ? '<aside><span>' + t(touch ? 'touchGuide' : 'guide') + '</span>' + b('help') + b('skip') + '</aside>' : ''}`
        break
      case 'pause':
        html = this.panel(
          'pause',
          b('resume', 'resume', 'primary') +
            b('bag') +
            b('journal') +
            b('decor') +
            b('relax') +
            b('album') +
            b('settings') +
            b('help') +
            b('home') +
            b('save') +
            b('data') +
            b('menu'),
        )
        break
      case 'seat':
        ui.className = 'playing'
        html = `<div class="bar">${categories.drinks
          .filter((id) => this.s.bag[id])
          .map((id) => b('sip:' + id, id))
          .join('')}${b('stand')}</div>`
        break
      case 'read':
        html = this.panel(
          'shelf',
          [1, 2, 3].map((i) => b('read:' + i, 'book' + i, this.page === i ? 'chosen' : '')).join('') +
            '<p>' +
            t('page' + this.page) +
            '</p>',
        )
        break
      case 'brew': {
        const a = this.brew
        if (!a.id)
          html = this.panel(
            'kettle',
            Object.entries(recipes)
              .map(
                ([id, ingredient]) =>
                  `<div class="row">${b('make:' + id, id, '', !this.s.bag[ingredient])}<small>${t(ingredient)} × ${this.s.bag[ingredient] ?? 0}</small></div>`,
              )
              .join(''),
          )
        else {
          ui.className = 'playing'
          html = `<div class="activity">${t(a.id)}${b('next', a.step === 1 ? 'pour' : 'stir', 'primary')}${b('back', 'cancel')}</div>`
        }
        break
      }
      case 'garden':
        html = this.panel(
          'sow',
          plants
            .map(
              (id) =>
                `<div class="row">${b('sow:' + id, id, '', !this.s.bag['seed-' + id])} × ${this.s.bag['seed-' + id] ?? 0}</div>`,
            )
            .join(''),
        )
        break
      case 'tank':
        ui.className = 'playing aquarium'
        html =
          aquariumPanel(this.s, t, this.tankTab, this.resident) +
          '<div class="bar">' +
          this.musicButton() +
          b('back', 'close', 'round') +
          '</div>'
        break
      case 'fish': {
        ui.className = 'playing'
        ui.classList.add('fishing')
        const f = this.fish,
          done = f.phase === 'result'
        if (f.phase === 'releasing') {
          const detail = f.fromTank ? escapeHtml(fishLabel(f.fromTank, t)) + ' · ' : ''
          html = '<div class="activity" role="status">' + detail + t('releasing') + '</div>'
          break
        }
        html = `<div class="bar">${this.musicButton()}</div><div class="activity"><strong>${icon('fish')} ${done ? t(f.fish) + ' · ' + f.size + ' cm' : t(f.phase)}</strong>${done ? b('release') : f.phase === 'bite' ? b('reel', 'reel', 'primary') : ''}${done ? b('toTank', this.s.tank.length >= capacity ? 'tankFull' : 'toTank', '', this.s.tank.length >= capacity) : ''}${b('back', done ? 'keep' : 'cancel')}</div>`
        break
      }
      case 'sleep':
        html = this.panel('sleep', b('sleep', 'yes', 'primary'))
        break
      case 'decor': {
        ui.className = 'decorating'
        const s = this.s,
          d = this.draft,
          a = slots[this.slot],
          valid = canPlace(s, this.slot, d)
        this.view.personal.sync(s, this.slot, d)
        html = `<section><header><h2>${t('decor')}</h2>${b('back', 'close', 'round')}</header><div class="row">${Object.keys(
          slots,
        )
          .map((k) => b('slot:' + k, k, k === this.slot ? 'chosen' : ''))
          .join('')}</div><div class="row">${styles
          .filter((id) => a.allowed.includes(id))
          .map((id) => b('pick:' + id, id, d.item === id ? 'chosen' : ''))
          .join(
            '',
          )}</div><strong>${valid ? t(d.item) : t('locked')}</strong><div class="row">${!['entry', 'wall'].includes(this.slot) ? b('rotate') : ''}${b('variant')}${b('place', s.decor[this.slot] ? 'replace' : 'place', 'primary', !valid)}${s.decor[this.slot] ? b('remove') : ''}</div>${b('resetDecor')}</section>`
        break
      }
      case 'journal': {
        const j = this.s.journal
        const row = (id: string, ids: string[]) =>
          `<h3>${t(id)}</h3><div>${ids.map((v) => t(v) + (id === 'fish' ? ' · ' + j.fish[v] + ' cm' : '')).join(' • ') || t('empty')}</div>`
        html = this.panel(
          'journal',
          `<strong>${escapeHtml(this.s.pet.name)} ♡ ${this.s.pet.friendship}</strong><small>${t('hints')} ${t('findSeeds')}</small>${row('fish', Object.keys(j.fish))}${row('plants', j.plants)}${row('places', j.places)}${row('milestones', this.s.unlocks)}${row('moments', j.moments)}${b('album')}<p>${t('page' + ((this.s.clock.day % 3) + 1))}</p>`,
        )
        break
      }
      case 'bag': {
        const cat = categories[this.filter as keyof typeof categories]
        html = this.panel(
          'bag',
          `<div class="row">${['all', ...Object.keys(categories)].map((n) => b('cat:' + n, n, this.filter === n ? 'chosen' : '')).join('')}</div><div class="list">${
            Object.entries(this.s.bag)
              .filter(([id, n]) => n && (!cat || cat.includes(id)))
              .map(([id, n]) => `<div title="${t(id)}">${t(id)} <strong>× ${n}</strong></div>`)
              .join('') || t('empty')
          }</div>${this.filter === 'fish' ? '<p>' + t('tankHint') + '</p>' + this.s.fishBag.map((f) => escapeHtml(fishLabel(f, t)) + ' × ' + f.count).join(' • ') + (this.s.fishBag.some((f) => f.estimated) ? '<small>' + t('fishEstimate') + '</small>' : '') : ''}`,
        )
        break
      }
    }
    ui.innerHTML = html
    const name = ui.querySelector<HTMLInputElement>('input[name=fishName]')
    if (name) {
      name.focus()
      name.select()
      name.onkeydown = (e) => {
        if (e.key === 'Enter' && !e.isComposing && !e.repeat) this.action('saveName')
      }
    }
    if (mode === 'tank' && this.tankTab === 'toLake')
      ui.querySelector<HTMLButtonElement>('[data-act=watchTank]')?.focus()
    const file = ui.querySelector<HTMLInputElement>('input[type=file]')
    if (file)
      file.onchange = () => {
        if (file.files?.[0]) void this.import(file.files[0])
        file.value = ''
      }
    if (ui.classList.contains('shade')) ui.querySelector<HTMLElement>('input,button:not(.round)')?.focus()
  }
  key(key: string) {
    const mode = this.mode
    if (key === 'drag') this.note(this.t('drag'))
    if (key === 'blur') this.audio.hush()
    if (key === 'blur' || key === 'unlock') {
      if (mode === 'play') this.show('pause')
      return
    }
    if (key === 'KeyM' && ['menu', 'play', 'fish', 'tank', 'seat', 'pause', 'photo'].includes(mode)) {
      void this.audio.enable().catch(() => this.note(this.t('silent')))
      this.action('chill')
      return
    }
    if (key === 'KeyH' && ['photo', 'relax', 'seat', 'tank'].includes(mode)) {
      ui.classList.toggle('hidden')
      return
    }
    if (mode === 'photo' && key === 'KeyF') return this.action('back')
    if (mode === 'photo' && key === 'KeyE') return this.action('take')
    if (mode === 'fish' && key === 'KeyE' && this.fish.phase === 'bite') return this.action('reel')
    if (key === 'Escape') {
      this.action('back')
      return
    }
    if (mode === 'play') {
      if (key === 'KeyE') this.action('use')
      if (key === 'KeyI' || key === 'Tab') this.action('bag')
      if (key === 'KeyF') this.action('photo')
      if (key === 'KeyJ') this.action('journal')
      if (key === 'KeyB') this.action('decor')
      if (key === 'KeyH') ui.classList.toggle('hidden')
    } else if (mode === 'bag' && key === 'KeyI') this.show('play')
    else if (mode === 'seat' && key === 'KeyE') this.action('stand')
  }
  action(cmd: string): void {
    if (this.saving) return
    if (/^(use|place|remove|resetDecor|sleep|next|release|stand|home|skip|sow:.*|sip:.*)$/.test(cmd))
      this.dirty()
    switch (cmd) {
      case 'full':
        void (
          document.fullscreenElement
            ? document.exitFullscreen()
            : document.documentElement.requestFullscreen()
        ).catch(() => this.note(this.t('error')))
        break
      case 'settings':
      case 'help':
        this.show(cmd)
        break
      case 'defaults':
        this.prefs = this.baseSettings()
        this.applyPrefs(true)
        this.show('settings')
        break
      case 'photo':
        this.snapshot()
        this.show('photo')
        break
      case 'hide':
        ui.classList.add('hidden')
        break
      case 'relax':
        this.snapshot()
        this.quiet = structuredClone(this.s)
        this.quietTime = 'current'
        this.seat = 'porchSeat'
        this.sit()
        this.fade = 0.74
        this.show('relax')
        break
      case 'take':
        void this.take()
        break
      case 'album':
        void this.album()
        break
      case 'download':
        download(
          this.photos[this.selected].image,
          'little-cabin-' + this.photos[this.selected].date.slice(0, 10) + '.jpg',
        )
        break
      case 'delete':
        void this.album(true)
        break
      case 'data':
        this.show('data')
        break
      case 'save':
        void this.persist(true)
        break
      case 'reset':
        void this.reset()
        break
      case 'raw':
      case 'export':
        if (confirm(this.t(cmd) + '?'))
          download(
            new Blob([JSON.stringify(cmd === 'raw' ? this.store.raw : this.snapshot())], {
              type: 'application/json',
            }),
            'little-cabin.json',
          )
        break
      case 'restore':
        if (this.store.backup && confirm(this.t('overwrite'))) {
          this.start(this.store.backup)
          void this.persist(true)
        }
        break
      case 'import':
        ui.querySelector<HTMLInputElement>('input[type=file]')?.click()
        break
      case 'journal':
        this.audio.effect('journal')
        this.show('journal')
        break
      case 'decor':
        if (Math.hypot(this.input.pose.x, this.input.pose.z + 2) > 9) return this.note(this.t('near'))
        this.decorate(this.slot)
        break
      case 'place':
        if (
          this.slot === 'patio' &&
          Math.hypot(this.input.pose.x + 3.61, this.input.pose.z - 1.15) < 0.99
        )
          return this.note(this.t('move'))
        if (arrange(this.s, this.slot, this.draft)) {
          this.audio.effect('place')
          this.reward('decorate')
          this.show('decor')
        }
        break
      case 'remove':
        if (arrange(this.s, this.slot)) {
          this.audio.effect('place')
          this.show('play')
          this.note(this.t('bag'))
        }
        break
      case 'resetDecor':
        if (confirm(this.t('confirmDecor')) && resetDecor(this.s)) this.show('play')
        break
      case 'variant':
        this.draft.variant = (this.draft.variant + 1) % 3
        this.show('decor')
        break
      case 'rotate':
        this.draft.rotation = (this.draft.rotation + 1) % 4
        this.show('decor')
        break
      case 'chill': {
        this.prefs.chill = !this.prefs.chill
        this.applyPrefs()
        const btn = ui.querySelector<HTMLButtonElement>('[data-act=chill]')
        if (btn) btn.outerHTML = this.musicButton()
        this.note(this.t('chill') + ' · ' + this.t(this.prefs.chill ? 'on' : 'off'))
        break
      }
      case 'sound':
        this.prefs.muted = !this.prefs.muted
        this.applyPrefs()
        this.show(this.mode)
        break
      case 'sleep':
        this.audio.effect('sleep')
        sleep(this.s)
        this.reward('sleep')
        this.show('play')
        this.fade = 0.85
        this.note(this.t('day') + ' ' + this.s.clock.day)
        break
      case 'new':
        this.show('new')
        break
      case 'lang':
        this.prefs.lang = this.lang === 'vi' ? 'en' : 'vi'
        this.applyPrefs()
        this.show('menu')
        break
      case 'about':
        this.show('dialog')
        break
      case 'enter':
        if ((this.active || this.store.corrupt) && !confirm(this.t('overwrite'))) return
        this.start(newSave(ui.querySelector('input')!.value))
        void this.persist()
        break
      case 'continue':
        this.start(this.s)
        break
      case 'skip':
        this.s.tutorial = false
        ui.querySelector('aside')?.remove()
        break
      case 'lock':
        this.input.lock()
        break
      case 'pause':
      case 'bag':
        if (cmd === 'bag') this.audio.effect('bag')
        this.show(cmd)
        break
      case 'menu':
        this.saving = true
        void this.persist().then(() => {
          this.saving = false
          this.running = false
          this.show('menu')
        })
        break
      case 'resume':
        this.show('play')
        break
      case 'home':
        this.input.place(spawn())
        this.show('play')
        break
      case 'next': {
        const id = this.brew.id
        if (!id) break
        this.audio.effect(this.brew.step === 1 ? 'pour' : 'cup')
        if (this.brew.next(this.s)) {
          this.reward('brew')
          this.view.life.steam = this.view.t + 21
          this.stir = 1
          this.note(this.t(id) + ' +1')
          this.show('play')
        } else this.show('brew')
        break
      }
      case 'toTank':
        if (
          this.mode === 'fish' &&
          this.fish.phase === 'result' &&
          stockTank(this.s, this.fish.specimen)
        ) {
          this.fish.cancel()
          this.dirty()
          this.show('play')
          this.audio.effect('stock')
          this.note(this.t('tankArrival') + ' · ' + this.t('tankHint'))
        }
        break
      case 'feedFish':
        if (this.mode === 'tank' && this.s.tank.length) {
          if (feedTank(this.s)) this.dirty()
          refreshTank(ui, this.s, this.t, this.resident)
          this.aquarium.feed(this.view.t)
          this.audio.effect('feedFish')
        }
        break
      case 'saveName': {
        const input = ui.querySelector<HTMLInputElement>('[name=fishName]')
        if (this.mode !== 'tank' || !input || !renameFish(this.s.tank[this.resident], input.value)) return
        this.dirty()
        this.action('watchTank')
        break
      }
      case 'releaseResident':
        if (
          this.mode === 'tank' &&
          this.tankTab === 'toLake' &&
          this.fish.releaseFromTank(this.s, this.resident)
        ) {
          this.dirty()
          this.audio.effect('retrieve')
          this.tankTab = 'watch'
          this.resident = Math.max(0, Math.min(this.resident, this.s.tank.length - 1))
          this.show('fish')
        }
        break
      case 'rename':
      case 'toLake':
      case 'stock':
      case 'retrieve':
      case 'watchTank':
        if (this.mode !== 'tank') return
        this.tankTab = cmd === 'watchTank' ? 'watch' : cmd
        this.show('tank')
        ui.querySelector('select')?.focus()
        break
      case 'transfer': {
        const choice = ui.querySelector<HTMLSelectElement>('select[name=specimen]')
        if (this.mode !== 'tank' || !choice || !['stock', 'retrieve'].includes(this.tankTab)) return
        const i = choice.selectedIndex,
          added = this.tankTab === 'stock'
        const fish = added ? this.s.fishBag[i] : this.s.tank[i]
        if (!fish || !(added ? stockTank(this.s, fish) : retrieve(this.s, i))) return
        this.dirty()
        this.audio.effect(this.tankTab)
        this.resident = added ? this.s.tank.length - 1 : Math.max(0, Math.min(i, this.s.tank.length - 1))
        this.tankTab = 'watch'
        this.show('tank')
        this.note(fishLabel(fish, this.t) + ' · ' + this.t(added ? 'tankArrival' : 'bag'))
        break
      }
      case 'reel':
        if (this.fish.phase === 'bite') this.audio.effect('reel')
        this.fish.reel()
        this.show('fish')
        break
      case 'release':
        if (this.fish.release(this.s)) this.show('fish')
        break
      case 'back':
        if (this.mode === 'tank' && this.tankTab !== 'watch') return this.action('watchTank')
        if (this.mode === 'fish' && this.fish.fromTank) {
          this.fish.cancel()
          return this.show('tank')
        }
        if (this.mode === 'fish' && this.fish.phase === 'result') this.audio.effect('keep')
        if (this.mode === 'settings') return this.show(this.running ? 'pause' : 'menu')
        if (this.mode === 'album') return this.show(this.albumReturn)
        if (this.mode === 'photo' || this.mode === 'relax') {
          this.quiet = undefined
          this.seat = ''
          this.input.place(this.s.player)
          this.show('play')
          return
        }
        if (this.mode === 'data') return this.show(this.running ? 'pause' : 'menu')
        if (this.mode === 'brew') this.brew.cancel()
        if (this.mode === 'fish') this.fish.cancel()
        if (this.mode === 'menu') return
        if (this.mode === 'seat') return this.action('stand')
        this.show(
          this.mode === 'play' ? 'pause' : ['new', 'dialog'].includes(this.mode) ? 'menu' : 'play',
        )
        break
      case 'stand':
        this.audio.effect('stand')
        this.seat = ''
        this.input.place(this.s.player)
        this.show('play')
        break
      case 'use':
        if (this.mode === 'play' && performance.now() - this.lastAction > 240) {
          this.lastAction = performance.now()
          this.use()
        }
        break
      default:
        if (cmd.startsWith('resident:') && this.mode === 'tank') {
          const index = Number(cmd.slice(9))
          if (!this.s.tank[index]) return
          this.resident = index
          this.show('tank')
          ui.querySelector<HTMLButtonElement>('[aria-pressed=true][data-act^="resident:"]')?.focus()
        }
        if (cmd.startsWith('tab:')) {
          this.tab = cmd.slice(4)
          this.show('settings')
        }
        if (cmd.startsWith('view:')) {
          this.selected = Number(cmd.slice(5))
          this.show('album')
        }
        if (cmd.startsWith('slot:')) this.decorate(cmd.slice(5))
        if (cmd.startsWith('pick:')) {
          this.draft.item = cmd.slice(5)
          this.show('decor')
        }
        if (cmd.startsWith('sip:') && this.mode === 'seat' && trade(this.s, { [cmd.slice(4)]: -1 })) {
          this.sip = 1
          this.audio.effect('sip')
          this.note(this.t('sip'))
          this.show('seat')
        }
        if (cmd.startsWith('make:') && this.brew.choose(this.s, cmd.slice(5) as Drink)) this.show('brew')
        if (cmd.startsWith('read:')) {
          this.audio.effect('shelf')
          this.page = Number(cmd.slice(5))
          this.show('read')
        }
        if (cmd.startsWith('sow:')) {
          const p = this.s.garden.find((p) => p.id === this.target)
          if (p && sow(this.s, p, cmd.slice(4))) {
            this.audio.effect('sow')
            this.note(this.t(p.seed))
            this.reward('sow')
          }
          this.show('play')
        }
        if (cmd.startsWith('cat:')) {
          this.filter = cmd.slice(4)
          this.show('bag')
        }
    }
  }
  start(save: Save) {
    this.s = save
    this.aquarium.reset()
    this.stir = this.sip = 0
    this.s.clock.speed = this.prefs.timescale
    this.running = this.active = true
    this.seat = ''
    this.view.personal.cat.reset(save)
    this.view.personal.sync(save)
    this.view.toggle(save.house.open)
    if (import.meta.env.DEV) {
      const str = new URLSearchParams(location.search).get('pose')
      if (str) {
        const [x, z, yaw, pitch] = str.split(',').map(Number)
        save.player = { x, z, yaw, pitch }
      }
    }
    this.input.place(save.player)
    this.show('play')
  }
  focusSpot() {
    this.catSpot.x = this.view.personal.cat.x
    this.catSpot.z = this.view.personal.cat.z
    return nearest(this.input.pose, this.targets, touch)
  }
  use() {
    const spot = this.focusSpot()
    if (!spot) return
    this.target = spot.id
    const id = this.target,
      h = this.s.house,
      p = this.input.pose,
      t = this.t
    const side = (spot.z - p.z) * Math.sin(p.yaw) - (spot.x - p.x) * Math.cos(p.yaw)
    if (id !== 'dockFish' && id !== 'bankFish' && !this.s.garden.some((p) => p.id === id))
      this.audio.effect(id, Math.max(-0.8, Math.min(0.8, side / 2.94)))
    if (id === 'tank') {
      this.tankTab = 'watch'
      this.resident = 0
      return this.show('tank')
    }
    if (id === 'desk') return this.action('decor')
    if (id === 'cat' || id === 'bowl') {
      this.view.personal.cat.care(this.s, id === 'bowl')
      this.note(this.s.pet.name + ' ♡ ' + this.s.pet.friendship)
      this.reward('friend')
      return
    }
    const plot = this.s.garden.find((p) => p.id === id)
    if (plot) {
      if (!plot.seed) return this.show('garden')
      const seed = plot.seed
      if (harvest(this.s, plot)) {
        this.audio.effect('harvest')
        this.note(t(seed) + ' +2')
        this.reward('harvest')
      } else if (water(this.s, plot)) {
        this.view.garden.pour(id, this.view.t)
        this.audio.effect('water')
        this.note(t('growing'))
      } else this.note(t('wet'))
      return
    }
    if (id === 'dockFish' || id === 'bankFish') {
      this.fish.start(this.s, id === 'bankFish')
      this.audio.effect('cast')
      this.show('fish')
      return
    }
    if (id === 'kettle') return this.show('brew')
    if (id === 'shelf') {
      this.reward('reader')
      return this.show('read')
    }
    if (id === 'bed') return this.show('sleep')
    if (id === 'radio') {
      h.radio = !this.prefs.chill ? 1 : h.radio === 2 ? 0 : 2
      this.prefs.chill = !!h.radio
      this.applyPrefs()
      this.show('play')
      return this.note(t('radio') + ' · ' + (h.radio || t('off')))
    }
    if (id === 'door') {
      if (Math.abs(p.z) < 0.39 || (p.z < 0 && Math.hypot(p.x + 0.77, p.z) < 1.81))
        return this.note(t('move'))
      h.open = !h.open
      this.view.toggle(h.open)
      if (h.open) this.reward('door')
    } else if (id === 'lamp' || id === 'porch' || id === 'curtain') h[id] = !h[id]
    else if (id === 'woodpile')
      return this.note(collectWood(this.s) ? t('wood') + ' +4 · ' + t('supplies') + ' +6' : t('tomorrow'))
    else if (id === 'fire' || id === 'camp') {
      if (!toggleFire(this.s, id)) return this.note(t('missingWood'))
    } else if (seats[id]) {
      this.s.player = { ...p }
      this.seat = id
      this.reward('rest')
      p.yaw = seats[id].yaw
      p.pitch = seats[id].pitch
      this.show('seat')
    }
  }
  step(dt: number) {
    if (this.mode === 'brew' && this.brew.id && document.hasFocus()) {
      this.brew.elapsed += dt
      if (this.simple && this.brew.elapsed > 1.2) this.action('next')
    }
    if (this.mode === 'fish' && document.hasFocus()) {
      const prev = this.fish.phase,
        pet = this.fish.fromTank,
        elapsed = this.fish.elapsed
      this.fish.step(this.s, dt, this.autoFish)
      if (prev === 'releasing' && elapsed < splashSeconds && this.fish.elapsed >= splashSeconds) {
        this.tackle.splashRipple(this.fish, this.view.sky)
        this.audio.effect('splash')
      }
      if (prev !== this.fish.phase) {
        if (this.fish.phase === 'result') {
          this.audio.effect('land')
          this.reward('catch')
          this.dirty()
        }
        if (this.fish.phase === 'bite') this.audio.effect('bite')
        if (this.fish.phase === 'reeling') this.audio.effect('reel')
        if (pet && this.fish.phase === 'idle') {
          this.show('tank')
          this.note((pet.name || this.t(pet.id)) + ' · ' + this.t('lakeDone'))
        } else this.show(this.fish.phase === 'idle' ? 'play' : 'fish')
      }
    }
    const watching = this.mode === 'tank' && this.tankTab === 'watch' && document.hasFocus()
    if (
      this.running &&
      (this.mode === 'play' || watching) &&
      !this.failure &&
      (this.saveTimer += dt) > 32
    )
      void this.persist()
    if (this.quiet) tick(this.quiet, dt, true)
    this.input.step(dt, this.mode === 'photo' ? this.s.player : undefined)
    if (this.mode === 'play') {
      this.view.personal.cat.tick(this.s, this.input.pose, dt)
      const place = discover(this.s, this.input.pose)
      if (place) {
        this.note(this.t(place))
        this.reward(place)
      }
    }
    this.walked += this.input.moved
    if (this.mode === 'play' || this.mode === 'seat' || watching) tick(this.s, dt)
    if (watching && (this.tankRefresh += dt) >= 0.2) {
      refreshTank(ui, this.s, this.t, this.resident)
      this.tankRefresh = 0
    }
  }
  draw(dt: number) {
    if (this.fade > 0) {
      this.fade = Math.max(0, this.fade - dt)
      canvas.style.opacity = String(1 - this.fade)
    }
    if (performance.now() > this.toastUntil) toast.classList.remove('show')
    const menu = !this.running
    this.view.engine.cap = menu ? 24 : this.mode === 'pause' ? 12 : this.view.q.cap
    if (this.mode === 'play') {
      const clock = ui.querySelector('#clock')!,
        prompt = ui.querySelector<HTMLButtonElement>('.prompt')!
      const text = this.t('day') + ' ' + this.s.clock.day + ' · ' + timeText(this.s.clock.minute)
      if (clock.textContent !== text) clock.textContent = text
      this.target = this.focusSpot()?.id ?? ''
      const id = this.target,
        h = this.s.house
      const act = id === 'door' && h.open ? 'shut' : id
      const suffix =
        id === 'lamp' || id === 'porch' || id === 'curtain' || id === 'fire' || id === 'camp'
          ? ' · ' + this.t(h[id] ? 'off' : 'on')
          : ''
      prompt.hidden = !id
      const plot = this.s.garden.find((p) => p.id === id)
      const title =
        (touch ? '' : 'E   ') +
        (plot
          ? !plot.seed
            ? this.t('sow')
            : this.t(plot.seed) +
              ' · ' +
              (plot.growth >= 1
                ? this.t('harvest')
                : this.t('water') + ' ' + Math.floor(plot.growth * 100) + '%')
          : this.t(act) + suffix)
      if (prompt.textContent !== title) prompt.textContent = title
    }
    this.view.reduced = this.reduce
    this.view.draw(
      dt,
      this.quiet ?? this.s,
      this.input,
      menu,
      this.seat,
      this.mode === 'fish',
      !!this.fish.fromTank,
    )
    if (!this.reduce && this.prefs.sway && this.mode === 'play') {
      this.stride += this.walked * 6
      this.view.engine.camera.position.y += 0.019 * Math.sin(this.stride)
    }
    if (this.seat) {
      const a = seats[this.seat].yaw
      this.input.pose.yaw = Math.max(a - 1.86, Math.min(a + 1.86, this.input.pose.yaw))
    }
    this.stir = this.reduce || this.brew.id ? 0 : Math.max(0, this.stir - dt)
    this.view.room.pour(!this.reduce && this.brew.step === 2 ? this.brew.elapsed : 0, this.stir)
    if (this.sip > 0 && !this.reduce) {
      this.sip = Math.max(0, this.sip - dt)
      this.view.engine.camera.rotateX(0.043 * Math.sin(this.sip * 3.14))
    }
    if (this.mode === 'decor') {
      const a = slots[this.slot],
        cam = this.view.engine.camera,
        exterior = ['entry', 'patio', 'pillow'].includes(this.slot)
      const dz = exterior ? 2.6 : this.slot === 'sill' ? -2.1 : 2
      cam.position.set(a.x + (exterior ? 0.4 : 0.6), a.y + 1.07, a.z + dz)
      cam.lookAt(a.x + ((exterior ? -0.64 : dz < 0 ? 0.81 : -0.82) * cam.aspect) / 1.5, a.y + 0.25, a.z)
    }
    if (this.mode === 'tank') this.aquarium.focus(this.view.engine.camera)
    this.aquarium.update(this.s.tank, this.view.t, this.view.engine.camera)
    if (this.mode === 'tank') {
      const pin = ui.querySelector<HTMLElement>('.fish-pin')
      if (pin) {
        const point = this.aquarium.labelPosition(this.resident, this.view.engine.camera)
        if (point) {
          pin.style.left = (1 + point.x) * 50 + '%'
          pin.style.top = (1 - point.y) * 50 + '%'
        }
      }
    }
    this.tackle.update(
      this.fish,
      this.view.engine.camera,
      this.view.t,
      this.view.sky,
      this.view.q.density < 0.4,
      this.reduce,
    )
    const camera = this.view.engine.camera.position
    this.audio.mix(
      this.quiet ?? this.s,
      camera.x,
      camera.z,
      this.walked,
      !menu && this.mode !== 'pause',
      !!this.quiet && this.quietOnly,
    )
    this.walked = 0
    if (import.meta.env.DEV) canvas.dataset.position = JSON.stringify(this.input.pose)
  }
  stop() {
    this.pending.cancel()
    this.urls.clear()
    this.store.close()
    this.handlers.abort()
    this.input.dispose()
    this.audio.dispose()
    this.view.dispose()
  }
}
async function boot() {
  try {
    const progress = async (value: number) => {
      ui.innerHTML = `<div class="loader">${logo}<p>${label('loading')}</p><progress value="${value}" max="3"></progress></div>`
      await new Promise(requestAnimationFrame)
    }
    await progress(0)
    const engine = new Engine(canvas, recovery)
    await progress(1)
    const view = new View(engine)
    await progress(2)
    await engine.renderer.compileAsync(engine.scene, engine.camera)
    await progress(3)
    const store = new Store()
    let loaded: Save | undefined
    try {
      loaded = await store.open()
    } catch {
      store.close()
      store.db = undefined
    }
    game = new Game(view, store, loaded)
  } catch (error) {
    console.error(error)
    recovery()
  }
}
window.addEventListener('pagehide', (e) => {
  if (!e.persisted) game?.stop()
})
boot()
