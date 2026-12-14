import { clamp } from './math'
import { Collision, distance, floor, spawn, type Pose } from './world/layout'
export type Mode =
  | 'boot'
  | 'menu'
  | 'new'
  | 'play'
  | 'pause'
  | 'bag'
  | 'journal'
  | 'decor'
  | 'tank'
  | 'fish'
  | 'brew'
  | 'read'
  | 'garden'
  | 'data'
  | 'seat'
  | 'sleep'
  | 'photo'
  | 'relax'
  | 'settings'
  | 'help'
  | 'album'
  | 'dialog'
  | 'error'
export class Input {
  private keys = new Set<string>()
  private drag = -1
  private stick = -1
  private mx = 0
  private my = 0
  private sx = 0
  private sy = 0
  private vx = 0
  private vz = 0
  private signal = new AbortController()
  private locking = false
  private wasLocked = false
  sensitivity = 1
  touch = 1
  invert = false
  speed = 2.55
  pose = spawn()
  lastSafePosition = spawn()
  eye = floor(0, 1)
  moved = 0
  constructor(
    private canvas: HTMLCanvasElement,
    private world: Collision,
    private mode: () => Mode,
    action: (key: string) => void,
  ) {
    const options = { signal: this.signal.signal }
    const free = () => ['play', 'seat', 'photo', 'relax'].includes(mode())
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return
        if (e.code === 'Escape') {
          if (!e.repeat) action(e.code)
          return
        }
        if (
          e.target instanceof HTMLElement &&
          e.target.matches('input,select,textarea,[contenteditable]')
        )
          return
        if (
          (free() && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) ||
          (e.code === 'Tab' && mode() === 'play')
        )
          e.preventDefault()
        this.keys.add(e.code)
        if (!e.repeat) action(e.code)
      },
      options,
    )
    window.addEventListener('keyup', (e) => this.keys.delete(e.code), options)
    const lose = () => {
      this.clear()
      action('blur')
    }
    window.addEventListener('blur', lose, options)
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) lose()
      },
      options,
    )
    document.addEventListener(
      'pointerlockchange',
      () => {
        const locked = document.pointerLockElement === canvas
        if (this.wasLocked && !locked && mode() === 'play') action('unlock')
        this.wasLocked = locked
        this.locking = false
      },
      options,
    )
    document.addEventListener(
      'pointerlockerror',
      () => {
        this.locking = false
        action('drag')
      },
      options,
    )
    const look = (dx: number, dy: number, scale: number) => {
      if (!free()) return
      this.pose.yaw -= dx * 0.0026 * scale
      this.pose.pitch = clamp(this.pose.pitch - dy * 0.0026 * scale * (this.invert ? -1 : 1), -1.35, 1.35)
    }
    canvas.addEventListener(
      'pointerdown',
      (e) => {
        if (!free() || document.pointerLockElement) return
        canvas.setPointerCapture(e.pointerId)
        if (
          e.pointerType === 'touch' &&
          e.clientX < innerWidth * 0.4 &&
          ['photo', 'play'].includes(mode())
        ) {
          this.stick = e.pointerId
          this.sx = e.clientX
          this.sy = e.clientY
        } else {
          this.drag = e.pointerId
          this.mx = e.clientX
          this.my = e.clientY
        }
      },
      options,
    )
    document.addEventListener(
      'mousemove',
      (e) => {
        if (document.pointerLockElement === canvas) look(e.movementX, e.movementY, this.sensitivity)
      },
      options,
    )
    canvas.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerId === this.drag) {
          look(
            e.clientX - this.mx,
            e.clientY - this.my,
            e.pointerType === 'touch' ? this.touch * 2 : this.sensitivity,
          )
          this.mx = e.clientX
          this.my = e.clientY
        }
        if (e.pointerId === this.stick) {
          this.vx = clamp((e.clientX - this.sx) / 45, -1, 1)
          this.vz = clamp((this.sy - e.clientY) / 45, -1, 1)
        }
      },
      options,
    )
    canvas.addEventListener(
      'lostpointercapture',
      (e) => {
        if (this.stick === e.pointerId) {
          this.vx = this.vz = 0
          this.stick = -1
        }
        if (this.drag === e.pointerId) this.drag = -1
      },
      options,
    )
  }
  lock() {
    if (this.locking || document.pointerLockElement || !this.canvas.requestPointerLock) return
    this.locking = true
    try {
      this.canvas.requestPointerLock()?.catch(() => {
        this.locking = false
      })
    } catch {
      this.locking = false
    }
  }
  clear() {
    this.keys.clear()
    this.drag = this.stick = -1
    this.vx = this.vz = this.forward = this.side = this.moved = 0
  }
  unlock() {
    this.wasLocked = false
    if (document.pointerLockElement) document.exitPointerLock()
    this.clear()
  }
  dispose() {
    this.unlock()
    this.signal.abort()
  }
  place(p: Pose) {
    this.clear()
    this.pose = this.world.safe(p)
    this.lastSafePosition = { ...this.pose }
    this.eye = floor(this.pose.x, this.pose.z)
  }
  private forward = 0
  private side = 0
  step(dt: number, anchor?: Pose) {
    this.moved = 0
    if (!['play', 'photo'].includes(this.mode())) return
    const key = (a: string, b: string) => Number(this.keys.has(a) || this.keys.has(b))
    const f = key('KeyW', 'ArrowUp') - key('KeyS', 'ArrowDown') + this.vz
    const s = key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft') + this.vx
    const rate = (key('ShiftLeft', 'ShiftRight') ? 3.85 : this.speed) / Math.max(1, Math.hypot(s, f))
    const acc = 1 - Math.exp(-dt * 18)
    this.forward += (f * rate - this.forward) * acc
    this.side += (s * rate - this.side) * acc
    const p = this.pose,
      { x, z } = p,
      a = Math.sin(p.yaw),
      b = Math.cos(p.yaw)
    this.world.move(p, (a * this.forward - b * this.side) * dt, (b * this.forward + a * this.side) * dt)
    if (anchor && distance(p, anchor) > 5) {
      p.x = x
      p.z = z
    }
    if (!Number.isFinite(p.x + p.z)) this.place(this.lastSafePosition)
    else if (!this.world.blocked(p.x, p.z)) Object.assign(this.lastSafePosition, p)
    this.moved = Math.hypot(x - p.x, z - p.z)
    this.eye += (floor(p.x, p.z) - this.eye) * (1 - Math.exp(-dt * 20))
  }
}
