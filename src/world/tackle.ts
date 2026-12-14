import * as T from 'three'
import { makeFish, patterns, wag } from './fish'
import { reelSeconds, releaseSeconds, splashSeconds, type Fishing } from '../game/fishing'
import { shoreSpot } from './layout'
import { group, Models, Materials } from './models'
import { clamp, smooth } from '../math'
import type { Sky } from '../rendering/sky'
export class Tackle {
  private root
  private rod
  private bob
  private line
  private tip = new T.Vector3()
  private hand = new T.Vector3()
  private q = new T.Quaternion()
  private rot = new T.Euler()
  private tailPhase = 0
  private lastTime = 0
  private shoal: T.Group[] = []
  private catchModels = new Map<string, T.Group>()
  private spray = new T.Points(
    new T.BufferGeometry(),
    new T.PointsMaterial({ color: 0xd8ffff, size: 0.043, transparent: true, depthWrite: false }),
  )
  constructor(
    scene: T.Scene,
    m: Materials,
    private stands: T.Group[],
  ) {
    this.root = group(scene)
    this.spray.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(25 * 3), 3))
    this.spray.frustumCulled = false
    this.root.add(this.spray)
    const kinds = Object.keys(patterns) as (keyof typeof patterns)[]
    for (const id of kinds) {
      const model = makeFish(id)
      model.visible = false
      this.catchModels.set(id, model)
      this.root.add(model)
    }
    for (let i = 0; i < 20; i++) {
      const fish = this.catchModels.get(kinds[i % 5])!.clone()
      fish.scale.setScalar([0.34, 0.64, 0.46, 0.15, 0.39, 0.31, 0.54, 0.42, 0.16, 0.32][i % 10])
      this.shoal.push(fish)
      scene.add(fish)
    }
    this.rod = group(this.root)
    this.bob = group(this.root)
    const rod = new Models(m, this.rod),
      bob = new Models(m, this.bob)
    rod.rod(0, 0.97, 0, 0.027, 1.94, '#bd8943')
    rod.rod(0, -0.11, 0, 0.062, 0.92, '#483026')
    rod.rod(0.053, 0.36, 0, 0.13, 0.076, '#a37d48', m.iron, 1.57)
    bob.rod(0, 0.079, 0, 0.067, 0.255, '#fc583a', m.light)
    bob.oval(0, 0.01, 0, 0.15, 0.161, 0.15, '#fff3c2')
    rod.finish(false)
    bob.finish(false)
    this.line = new T.Line(
      new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]),
      new T.LineBasicMaterial({ color: 0xffeed6, transparent: true, opacity: 0.69 }),
    )
    this.line.frustumCulled = false
    this.root.add(this.line)
  }
  cloneFish(id: string) {
    const fish = this.catchModels.get(id)!.clone()
    fish.visible = true
    return fish
  }
  private swim(t: number, p: T.Vector3, low: boolean) {
    for (const [i, fish] of this.shoal.entries()) {
      const bank = i >= 10,
        k = i % 10
      const cx = bank ? shoreSpot.x : 3,
        cz = bank ? shoreSpot.z + 5.4 : 39.8
      fish.visible = (!low || k < 6) && Math.hypot(cx - p.x, cz - p.z) < 22
      if (!fish.visible) continue
      const a = t * (0.24 + 0.026 * (k % 5)) * (k % 3 === 0 ? -1 : 1) + i * 2.4
      const w = 1.88 + 0.38 * (k % 6),
        d = 1.04 + 0.33 * (k % 4)
      fish.position.set(cx + w * cos(a), -0.27 - 0.095 * sin(t * 0.88 + k * 3), cz + d * sin(a))
      fish.rotation.set(
        0.26 * sin(t * 2 + i),
        Math.atan2(d * cos(a), w * sin(a)) + (k % 3 === 0 ? PI : 0),
        0.05 * sin(a),
        'YXZ',
      )
      wag(fish, t * (4.7 + k * 0.19) + i, 0.55)
    }
  }
  private splash(x: number, z: number, time: number) {
    const pos = this.spray.geometry.attributes.position
    this.spray.visible = time >= 0 && time < 0.65
    if (!this.spray.visible) return
    this.spray.material.opacity = 1 - time / 0.65
    for (let i = 0; i < pos.count; i++) {
      const v = time * (0.6 + (i % 6) * 0.21)
      pos.setXYZ(
        i,
        x + cos(i * 2.4) * v,
        Math.max(-0.1, time * (1.4 + (i % 5) * 0.54) - 5.7 * time * time),
        z + sin(i * 2.4) * v,
      )
    }
    pos.needsUpdate = true
  }
  update(f: Fishing, cam: T.PerspectiveCamera, t: number, sky: Sky, low: boolean, reduce: boolean) {
    const p = cam.position
    this.swim(t, p, low)
    this.root.visible = f.phase !== 'idle'
    this.stands[0].visible = !this.root.visible || f.bank
    this.stands[1].visible = !this.root.visible || !f.bank
    if (!this.root.visible) return
    const phase = f.phase,
      landing = phase === 'result',
      lifting = phase === 'reeling',
      released = phase === 'releasing'
    const rate = lifting || released ? 17 : landing || phase === 'bite' ? 10 : 6
    this.tailPhase += Math.min(0.125, t - this.lastTime) * rate
    this.lastTime = t
    const x = f.bank ? shoreSpot.x : 3,
      z = f.bank ? shoreSpot.z + 5 : 41
    const lift = landing || released ? 1 : lifting ? smooth(0.04, reelSeconds, f.elapsed) : 0
    const cast = phase === 'cast' ? smooth(0, 0.76, f.elapsed) : 1
    const tan = Math.tan((cam.fov * PI) / 360)
    const length = f.size / 100
    // Center the mouth under the float before the line tightens.
    const half = length * 0.5 * cos(0.32)
    const hookX = x - half * cos(0.48),
      hookZ = z - half * sin(0.48)
    const motion = reduce ? 0.28 : 1
    const angle = 0.59 + cast * (1 - lift) * 0.79
    const handX = tan * (Math.min(1.72, cam.aspect) * 0.525 + 0.046)
    this.bob.visible = this.line.visible = !released
    this.rod.visible = !released && (cam.aspect > 0.96 || lift < 0.75)
    this.rod.position.set(p.x - handX, p.y - 0.62, p.z + 0.51)
    this.rod.rotation.x = angle
    this.tip.set(0, 1.94, 0).applyEuler(this.rod.rotation).add(this.rod.position)
    this.bob.position.set(x, 0.061 + sinBob(f, t), z).lerp(this.tip, 1 - cast)
    this.bob.position.y += sin(cast * PI) * 0.67
    const b = this.bob.position
    this.spray.visible = false
    for (const [id, model] of this.catchModels) model.visible = id === f.fish && phase !== 'cast'
    const fish = this.catchModels.get(f.fish)!
    fish.scale.setScalar(length)
    const pos = this.line.geometry.attributes.position
    pos.setXYZ(0, this.tip.x, this.tip.y, this.tip.z)
    if (lifting || landing || released) {
      // Fit the catch by varying camera distance. World scale stays in metres.
      const depth = (0.177 + length * 0.62) / (tan * Math.min(cam.aspect, 1.22))
      this.hand
        .set(
          -0.072 * depth * tan * Math.min(1.52, cam.aspect),
          depth * tan * (0.09 + 0.018 * motion * sin(3 * t)),
          -depth,
        )
        .applyQuaternion(cam.quaternion)
        .add(p)
      const roll = -0.34 + motion * (0.052 * sin(t * 5) + 0.044 * sin(t * 11))
      this.q
        .setFromEuler(this.rot.set(0.15 * sin(t * 5) * motion, 0.23 * sin(t * 4) * motion, roll))
        .premultiply(cam.quaternion)
      const air = released ? clamp(f.elapsed / splashSeconds) : 0
      const swim = released ? smooth(splashSeconds, releaseSeconds, f.elapsed) : 0
      const drop = 1 - air
      const atWater = lift * drop
      const nearZ = f.bank ? shoreSpot.z + 4.8 : 40.25
      const splashZ = released ? nearZ : hookZ
      fish.position.set(
        released ? x - 0.6 * air + swim * 2 : hookX,
        -0.14 - 0.31 * swim - 2.6 * smooth(0.45, 1, swim),
        splashZ + swim * 1.2,
      )
      fish.position.lerp(this.hand, atWater)
      fish.position.y += (released ? air * (1 - air) * 2.24 : sin(lift * PI) * 0.39) * motion
      fish.rotation.set(0, PI - 0.48, -0.32 + 0.45 * swim, 'YXZ')
      fish.quaternion.slerp(this.q, atWater)
      wag(fish, this.tailPhase, motion * (landing ? 0.61 + 0.32 * cos(t * 3) : 1.07))
      b.set(-length * 0.5, 0, 0)
        .applyQuaternion(fish.quaternion)
        .add(fish.position)
      pos.setXYZ(1, b.x, b.y, b.z)
      b.lerp(this.tip, Math.min(0.14, 0.113 * depth))
      this.bob.scale.setScalar(1 - 0.77 * smooth(0, 0.4, lift))
      if (!reduce) {
        if (released) this.splash(x - 0.6, nearZ, f.elapsed - splashSeconds)
        else if (lifting) this.splash(x, z, f.elapsed - 0.17)
      }
    } else {
      this.bob.scale.setScalar(1)
      pos.setXYZ(1, b.x, b.y, b.z)
      const bite = phase === 'bite'
      const a = bite ? 0 : 1 - smooth(0.12, 1, f.elapsed / f.wait)
      fish.position.set(hookX - a * 1.34, -0.14 - 0.075 * a, hookZ - 0.7 * a)
      fish.rotation.set(0, PI - 0.48, -0.32, 'YXZ')
      wag(fish, this.tailPhase, motion * 0.73)
    }
    pos.needsUpdate = true
    if ((phase === 'waiting' || phase === 'bite') && f.elapsed < 0.07) sky.ripple(x, z)
  }
  splashRipple(f: Fishing, sky: Sky) {
    sky.ripple((f.bank ? shoreSpot.x : 3) - 0.6, f.bank ? shoreSpot.z + 4.8 : 40.25)
  }
}
const { sin, cos, PI } = Math
const sinBob = (f: Fishing, t: number) =>
  f.phase === 'bite' ? 0.15 * Math.sin(t * 19) : 0.021 * Math.sin(t * 3)
