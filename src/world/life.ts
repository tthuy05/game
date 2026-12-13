import * as T from 'three'
import { cabinArea, terrain } from './layout'
import { group, halo, Materials, Models } from './models'
import { random } from '../math'
import type { Save } from '../game/state'
const { sin, cos } = Math
function hearth(scene: T.Scene, m: Materials, x: number, y: number, z: number, size: number) {
  const base = group(scene, x, y, z),
    light = new T.PointLight(0xff7327, 4, 7, 1.8)
  base.scale.setScalar(size)
  light.position.set(0.16, 0.39, 0)
  base.add(light)
  const flare = halo(base, m, 0.12, 0.42, 0, 2.43, 0xff7427)
  const flame = new T.SphereGeometry(0.5, 10, 12)
  const v = flame.attributes.position
  for (let i = 0; i < v.count; i++) {
    const h = v.getY(i) + 0.5,
      w = (1 - h) * 1.63
    v.setXYZ(i, v.getX(i) * w + 0.26 * h * h * h, v.getY(i), v.getZ(i) * w)
  }
  const flames = Array.from({ length: 18 }, () => {
    const f = new T.Mesh(
      flame,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: `varying float h;void main(){h=position.y+.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying float h;void main(){gl_FragColor=vec4(mix(vec3(1.,.88,.26),vec3(.99,.18,.012),smoothstep(.03,.67,h)),(.85-.66*h));}`,
      }),
    )
    base.add(f)
    return f
  })
  return (t: number, on: boolean) => {
    base.visible = on
    if (!on) return
    light.intensity = (5 + 0.42 * sin(t * 7) + 0.34 * cos(t * 19)) * size
    flare.material.opacity = 0.49 + 0.08 * sin(t * 8)
    flames.forEach((f, i) => {
      const h = 0.41 + 0.22 * sin(t * 6 + i * 13) + 0.12 * cos(t * 12 + i)
      f.scale.set(0.155, h, 0.175)
      f.position.set(0.12 * sin(i * 4) + 0.034 * cos(t * 6 + i), h * 0.48, 0.29 * cos(i * 4))
      f.rotation.z = sin(t * 4 + i) * 0.21
      f.rotation.y = i * 4.72 + t * 1.15
    })
  }
}
function dots(scene: T.Scene, m: Materials, count: number, size: number, color: number) {
  const geo = new T.BufferGeometry()
  const pos = new T.BufferAttribute(new Float32Array(count * 3), 3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position', pos)
  const mat = new T.PointsMaterial({ size, map: m.halo, color, transparent: true, depthWrite: false })
  const node = new T.Points(geo, mat)
  node.frustumCulled = false
  scene.add(node)
  return { node, pos, mat }
}
export class Life {
  private fire
  private camp
  private flies
  private smoke
  private beads
  private mist
  private rain
  private wings: T.Group[] = []
  private fish: T.Group[] = []
  private seeds = Float32Array.from({ length: 6400 }, random(241))
  steam = 0
  constructor(scene: T.Scene, m: Materials) {
    this.fire = hearth(scene, m, -3.86, 2.06, -1.94, 1.24)
    this.camp = hearth(scene, m, 13, terrain(13, 14) + 0.26, 14, 1.85)
    this.flies = dots(scene, m, 160, 0.14, 0xffed8a)
    this.smoke = dots(scene, m, 88, 0.86, 0xe3ddd3)
    this.beads = dots(scene, m, 520, 0.037, 0xe4f7ff)
    this.mist = dots(scene, m, 64, 7, 0xe0efff)
    const geo = new T.BufferGeometry()
    geo.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array(1200 * 6), 3).setUsage(T.DynamicDrawUsage),
    )
    this.rain = new T.LineSegments(
      geo,
      new T.LineBasicMaterial({ color: 0xc0dae4, transparent: true, depthWrite: false }),
    )
    this.rain.frustumCulled = false
    scene.add(this.rain)
    for (let i = 0; i < 26; i++) {
      const bird = group(scene),
        butterfly = i > 5
      const b = new Models(m, bird)
      b.oval(0, 0, 0, 0.098, 0.092, 0.33, '#423628')
      b.oval(0, 0.031, 0.124, 0.124, 0.115, 0.154, '#312a23')
      b.finish(false)
      for (const s of [-1, 1]) {
        const wing = group(bird)
        const p = new Models(m, wing)
        p.oval(
          s * 0.17,
          0,
          0,
          0.39,
          0.037,
          butterfly ? 0.37 : 0.159,
          butterfly ? (i % 2 ? '#feb553' : '#aab6ed') : '#42352f',
          m.solid,
          0,
          s * 0.16,
        )
        p.finish(false)
      }
      if (butterfly) bird.scale.setScalar(0.27)
      this.wings.push(bird)
    }
    for (let i = 0; i < 6; i++) {
      const fish = group(scene),
        b = new Models(m, fish)
      b.oval(0, 0, 0, 0.14, 0.2, 0.52, '#869b86')
      b.oval(0, 0, -0.23, 0.062, 0.22, 0.14, '#cda570')
      b.finish(false)
      this.fish.push(fish)
    }
  }
  update(s: Save, t: number, cam: T.Vector3, detail = 1) {
    this.fire(t, s.house.fire)
    this.camp(t, s.house.camp)
    const { rain, wind, mist } = s.sky,
      h = s.clock.minute / 60,
      night = h < 5.85 || h > 18.82
    const a = this.rain.geometry.attributes.position,
      r = this.seeds
    const drops = Math.floor(1200 * rain * detail)
    this.rain.visible = drops > 0
    this.rain.material.opacity = 0.18 + rain * 0.17
    this.rain.geometry.setDrawRange(0, drops * 2)
    for (let i = 0; i < drops; i++) {
      const y = cam.y + 8 - ((r[3 * i] * 12 + 13 * t) % 12)
      const x = Math.floor(cam.x) + (r[i * 3 + 1] - 0.5) * 27 + wind * 0.21 * y,
        z = Math.floor(cam.z) + (r[i * 3 + 2] - 0.5) * 27
      const safe = cabinArea(x, z, 0.41) ? -20 : y
      a.setXYZ(2 * i, x, safe, z)
      a.setXYZ(2 * i + 1, x + 0.054 * wind, safe + 0.26, z)
    }
    a.needsUpdate = !!drops
    const flies = this.flies
    flies.mat.opacity = (night ? 0.93 : 0.27) * (1 - rain * 0.83)
    flies.mat.size = night ? 0.185 : 0.062
    flies.node.geometry.setDrawRange(0, Math.floor(160 * detail))
    for (let i = 0; i < 160; i++) {
      const x = cam.x + (r[i] - 0.5) * 21 + sin(t * 0.4 + i),
        z = cam.z + (r[i + 160] - 0.5) * 21 + cos(t * 0.6 + i)
      flies.pos.setXYZ(
        i,
        x,
        cabinArea(x, z) ? -10 : terrain(x, z) + 0.74 + r[i + 320] * 2.57 + 0.45 * sin(i + t),
        z,
      )
    }
    flies.pos.needsUpdate = true
    this.beads.mat.opacity = s.sky.wet * 0.81
    this.beads.node.visible = s.sky.wet > 0.06
    if (this.beads.node.visible) {
      for (let i = 0; i < 520; i++) {
        const h = 2.52 + 1.48 * ((r[i + 520] + 123 - t * rain * r[i] * 0.046) % 1)
        const s = i % 2 ? 1 : -1
        if (i < 300) this.beads.pos.setXYZ(i, s * 4.969, h, -4.56 + r[i] * 2.12)
        else if (i < 420) this.beads.pos.setXYZ(i, s * (1.75 + 2.11 * r[i]), h, -0.028)
        else
          this.beads.pos.setXYZ(
            i,
            8 + (i % 3) * 1.95 + r[i] - 0.5,
            1.47 + r[i + 330] * 0.24,
            (i % 2 ? -1 : -4) + r[i + 390] - 0.5,
          )
      }
      this.beads.pos.needsUpdate = true
    }
    this.smoke.mat.opacity = 0.133
    for (let i = 0; i < 88; i++) {
      const q = (t * 0.26 + i * 0.056) % 1,
        w = i < 32 ? 0 : i < 62 ? 1 : 2
      const on = [s.house.fire, s.house.camp, this.steam > t][w]
      const x = [-3.61, 13, 4.05][w],
        y = [8.56, terrain(13, 14) + 0.62, 2.82][w],
        z = [-5.93, 14, -3.26][w]
      this.smoke.pos.setXYZ(
        i,
        x + (q * q * wind * 2 + 0.28 * sin(i + t)) * (w === 2 ? 0.12 : 1),
        on ? y + q * (w === 2 ? 0.69 : 4) : -50,
        z + 0.15 * sin(i * 3 + t),
      )
    }
    this.smoke.pos.needsUpdate = true
    this.mist.mat.opacity = 0.037 + mist * 0.16 + Math.max(0, 1 - Math.abs(h - 6.4)) * 0.12
    for (let i = 0; i < 64; i++)
      this.mist.pos.setXYZ(i, 65 * sin(i * 14) + 2 * sin(t * 0.08 + i), 0.84 + r[i], 39 + r[i + 50] * 43)
    this.mist.pos.needsUpdate = true
    this.wings.forEach((obj, i) => {
      obj.visible = !night && rain < 0.63
      if (!obj.visible) return
      const phase = t * 0.134 + i * 0.21
      if (i < 6) {
        obj.position.set(36 * sin(phase), 10 + 1.2 * sin(i + phase * 3), 53 + 21 * cos(phase))
        obj.rotation.y = phase + 1.57
      } else {
        const x = (i % 2 ? 10 : -25) + 2.5 * sin(phase * 4),
          z = (i % 2 ? -2 : -32) + 2 * cos(phase * 3)
        obj.position.set(x, terrain(x, z) + 1.16 + 0.34 * sin(i + t), z)
      }
      const angle = 0.8 * sin(t * (i < 6 ? 6 : 26) + i)
      obj.children.at(-1)!.rotation.z = angle
      obj.children.at(-2)!.rotation.z = -angle
    })
    this.fish.forEach((f, i) => {
      const v = t * 0.52 + i * 1.13
      f.position.set(
        3 + 3.15 * cos(v),
        -0.22 + 0.27 * Math.pow(Math.max(0, sin(i + t * 0.83)), 12),
        37 + 3 * sin(v),
      )
      f.rotation.y = -v
    })
  }
}
