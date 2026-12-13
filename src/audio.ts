import { inside, shore, dock, pathDistance, cabinArea } from './world/layout'
import type { Save } from './game/state'
import { random, clamp } from './math'
export const volumes = { master: 0.66, ambience: 0.68, weather: 0.63, music: 0.43, sfx: 0.62, ui: 0.43 }
type Bus = keyof typeof volumes
export class Sound {
  private ctx?: AudioContext
  private buses = {} as Record<Bus, GainNode>
  private loops: { filter: BiquadFilterNode; level: GainNode }[] = []
  private r = random(83)
  private beat = 0
  private step = 0
  private next = 0
  private voices = 0
  private noise?: AudioBuffer
  muted = false
  gains = { ...volumes }
  async enable() {
    if (!window.AudioContext) return false
    if (!this.ctx) {
      const ctx = (this.ctx = new AudioContext())
      for (const k of Object.keys(volumes) as Bus[]) {
        const node = (this.buses[k] = ctx.createGain())
        node.gain.value = this.gains[k]
        node.connect(k === 'master' ? ctx.destination : this.buses.master)
      }
      const buf = (this.noise = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate))
      const data = buf.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = this.r() * 2 - 1
      for (const [index, freq] of [460, 4900, 800, 340, 1600].entries()) {
        const source = ctx.createBufferSource(),
          filter = ctx.createBiquadFilter(),
          level = ctx.createGain()
        source.buffer = buf
        source.loop = true
        filter.frequency.value = freq
        filter.type = 'lowpass'
        level.gain.value = 0
        source
          .connect(filter)
          .connect(level)
          .connect(index === 1 ? this.buses.weather : this.buses.ambience)
        source.start(0, index * 0.773)
        this.loops.push({ filter, level })
      }
    }
    await this.ctx.resume()
    return this.ctx.state === 'running'
  }
  private play(
    bus: Bus,
    hz: number,
    end: number,
    dur: number,
    gain: number,
    delay = 0,
    noise = false,
    pan = 0,
  ) {
    const c = this.ctx
    if (!c || this.voices >= 22 || c.state !== 'running' || this.muted) return
    const time = c.currentTime + delay
    const amp = c.createGain(),
      spatial = c.createStereoPanner()
    spatial.pan.value = clamp(pan, -1, 1)
    amp.connect(spatial).connect(this.buses[bus])
    amp.gain.setValueAtTime(0.00001, time)
    amp.gain.exponentialRampToValueAtTime(gain, time + Math.min(0.05, dur * 0.22))
    amp.gain.exponentialRampToValueAtTime(0.00001, time + dur)
    let node: AudioScheduledSourceNode
    if (noise) {
      const src = c.createBufferSource(),
        filter = c.createBiquadFilter()
      src.buffer = this.noise!
      filter.frequency.value = hz
      filter.frequency.exponentialRampToValueAtTime(end, time + dur)
      src.connect(filter).connect(amp)
      src.start(time, this.r() * 2)
      node = src
    } else {
      const osc = c.createOscillator()
      osc.frequency.setValueAtTime(hz, time)
      osc.frequency.exponentialRampToValueAtTime(end, time + dur)
      osc.connect(amp)
      osc.start(time)
      node = osc
    }
    this.voices++
    node.onended = () => {
      node.disconnect()
      amp.disconnect()
      spatial.disconnect()
      this.voices--
    }
    node.stop(time + dur + 0.03)
  }
  effect(id: string, pan = 0) {
    const hit = (f: number, b: number, d: number, g: number, n = false) =>
      this.play('sfx', f, b, d, g, 0, n, pan)
    if (id === 'cat' || id === 'bowl') {
      hit(490, 770, 0.23, 0.064)
      this.play('sfx', 770, 404, 0.4, 0.047, 0.18, false, pan)
      hit(92, 76, 0.82, 0.12, true)
    } else if (id === 'door') {
      hit(199, 115, 0.29, 0.052)
      hit(780, 110, 0.29, 0.48, true)
    } else if (id === 'pour' || id === 'water' || id === 'cast' || id === 'sip') {
      hit(3200, 780, 0.82, 0.28, true)
      for (let j = 0; j < 6; j++) this.play('sfx', 343 + this.r() * 210, 1100, 0.13, 0.031, j * 0.087)
    } else if (id === 'bite' || id === 'reward') {
      hit(659, 659, 0.55, 0.098)
      this.play('sfx', 988, 988, 0.61, 0.074, 0.17)
    } else if (id === 'ui') this.play('ui', 590, 409, 0.09, 0.046)
    else {
      hit(1300, 170, 0.135, 0.18, true)
      hit(313, 182, 0.12, 0.051)
    }
  }
  mix(s: Save, x: number, z: number, moved: number, active: boolean, ambientOnly = false) {
    const c = this.ctx
    if (!c) return
    const t = c.currentTime,
      indoor = inside(x, z),
      day = s.clock.minute >= 360 && s.clock.minute < 1130
    for (const key of Object.keys(this.gains) as Bus[])
      this.buses[key].gain.setTargetAtTime(
        key === 'master' && (this.muted || document.hidden)
          ? 0
          : key === 'music' && (!s.house.radio || ambientOnly)
            ? 0
            : this.gains[key],
        t,
        0.07,
      )
    const fire = Math.max(
      s.house.fire ? 1 / (1 + Math.hypot(x + 4, z + 2) * 0.52) : 0,
      s.house.camp ? 1 / (1 + Math.hypot(x - 13, z - 14) * 0.62) : 0,
    )
    this.loops[1].filter.frequency.setTargetAtTime(indoor ? 870 : 5300, t, 0.4)
    const levels = [
      (0.12 + s.sky.wind * 0.22) * (indoor ? 0.35 : 1) * (0.76 + 0.2 * Math.sin(t * 0.62)),
      s.sky.rain * (indoor ? 0.29 : 0.25),
      (0.13 + 0.049 * Math.sin(1.34 * t)) * clamp(1 - (shore(x) - z) / 19),
      0.32 * fire,
      day ? 0.017 : 0.006,
    ]
    this.loops.forEach((loop, i) => loop.level.gain.setTargetAtTime(active ? levels[i] : 0, t, 0.36))
    if (!active || document.hidden) return
    this.step += moved
    if (this.step > 0.82) {
      this.step = 0
      const wood = cabinArea(x, z) || dock(x, z)
      this.play(
        'sfx',
        wood ? 660 : pathDistance(x, z) < 1 ? 1550 : 2600,
        190,
        0.24,
        0.22 + this.r() * 0.12,
        0,
        true,
      )
      if (wood) this.play('sfx', 111 + this.r() * 31, 57, 0.147, 0.077)
    }
    if (t > this.next) {
      this.next = t + 1.8 + this.r() * 5
      if (s.sky.rain < 0.48)
        for (let i = 0; i < (day ? 3 : 7); i++)
          this.play(
            'ambience',
            day ? 1510 + this.r() * 390 : 4500,
            day ? 2560 : 4570,
            day ? 0.145 : 0.063,
            indoor ? 0.003 : day ? 0.026 : 0.008,
            i * (day ? 0.21 : 0.12),
            false,
            this.r() - 0.5,
          )
    }
    if (fire > 0.12 && this.r() < 0.043) this.play('ambience', 2200, 420, 0.115, 0.23 * fire, 0, true)
    if (s.sky.rain > 0.13 && this.r() < 0.085)
      this.play('weather', indoor ? 700 : 3800, 144, 0.111, 0.12 * s.sky.rain, 0, true, this.r() - 0.5)
    if (s.house.radio && t > this.beat && !ambientOnly) {
      this.beat = t + 1.69 + this.r() * 0.52
      const notes =
        s.house.radio === 1
          ? [146.83, 220, 277.18, 329.63, 440, 493.88]
          : [130.81, 196, 246.94, 293.66, 392, 523.25]
      const n = notes[Math.floor(this.r() * 6)]
      this.play('music', n, n * 1.001, 4.3, 0.115)
      this.play('music', notes[0] / 2, notes[0] / 2, 4, 0.08, 0.32)
    }
  }
  hush() {
    if (this.ctx) this.buses.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04)
  }
  dispose() {
    void this.ctx?.close()
  }
}
