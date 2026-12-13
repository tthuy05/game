import * as T from 'three'
import type { Fishing } from '../game/fishing'
import { shoreSpot } from './layout'
import { group, Models, Materials } from './models'
import { clamp } from '../math'
import type { Sky } from '../rendering/sky'
export class Tackle {
  private root
  private rod
  private bob
  private line
  private tip = new T.Vector3()
  constructor(scene: T.Scene, m: Materials) {
    this.root = group(scene)
    this.rod = group(this.root)
    this.bob = group(this.root)
    const rod = new Models(m, this.rod),
      bob = new Models(m, this.bob)
    rod.rod(0, 0.97, 0, 0.027, 1.94, '#bd8943')
    rod.rod(0, 0.16, 0, 0.062, 0.38, '#483026')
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
  update(f: Fishing, cam: T.PerspectiveCamera, t: number, sky: Sky) {
    this.root.visible = f.phase !== 'idle'
    if (!this.root.visible) return
    const q =
      f.phase === 'cast'
        ? clamp(f.elapsed / 0.76)
        : f.phase === 'reeling'
          ? 1 - clamp(f.elapsed / 0.75)
          : f.phase === 'result'
            ? 0
            : 1
    const p = cam.position,
      x = f.bank ? shoreSpot.x : 3,
      z = f.bank ? shoreSpot.z + 5 : 41
    cam.rotation.set(-0.31, Math.PI, 0, 'YXZ')
    this.rod.position.set(p.x - 0.3, p.y - 0.61, p.z + 0.41)
    this.rod.rotation.x = 0.71 + q * 0.7
    this.tip.set(0, 1.94, 0).applyEuler(this.rod.rotation).add(this.rod.position)
    this.bob.position.set(x, 0.061 + sinBob(f, t), z).lerp(this.tip, 1 - q)
    this.bob.position.y += Math.sin(q * Math.PI) * 0.67
    const pos = this.line.geometry.attributes.position
    pos.setXYZ(0, this.tip.x, this.tip.y, this.tip.z)
    const b = this.bob.position
    pos.setXYZ(1, b.x, b.y, b.z)
    pos.needsUpdate = true
    if ((f.phase === 'waiting' || f.phase === 'bite') && f.elapsed < 0.07) sky.ripple(x, z)
  }
}
const sinBob = (f: Fishing, t: number) =>
  f.phase === 'bite' ? 0.15 * Math.sin(t * 19) : 0.021 * Math.sin(t * 3)
