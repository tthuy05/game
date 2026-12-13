import { presets, economical, type Quality } from '../rendering/quality'
import { Personal } from './personal'
import { Garden } from './garden'
import { Life } from './life'
import { Vector3 } from 'three'
import { Materials } from './models'
import { buildCabin } from './cabin'
import { furniture } from './interior'
import { Forest } from './forest'
import { Sky } from '../rendering/sky'
import type { Engine } from '../engine'
import { Collision, structure, type Pose } from './layout'
import { seatHeight, seats } from '../game/spots'
import type { Save } from '../game/state'
import type { Input } from '../player'
export class View {
  world = new Collision()
  m = new Materials()
  house
  room
  sky
  forest
  life
  garden
  personal
  defaultPreset: 'low' | 'balanced' = 'balanced'
  reduced = false
  seatEase = 0
  t = 0
  q: Quality = presets.balanced
  quality(q: Quality) {
    this.q = q
    this.engine.scale = q.scale
    this.engine.dpr = q.dpr
    this.engine.resize()
    this.sky.quality(q.shadows, q.reflections, q.reflections >= 1280 ? 1 : q.reflections >= 960 ? 2 : 3)
    this.forest.quality(q.density)
    this.engine.renderer.domElement.classList.toggle('effects', q.effects)
  }
  private target = new Vector3()
  constructor(
    public engine: Engine,
    seed = 727,
  ) {
    const { scene } = engine
    structure(this.world)
    this.sky = new Sky(engine)
    this.forest = new Forest(scene, this.m, this.world, seed)
    this.house = buildCabin(scene, this.m, this.world)
    this.room = furniture(scene, this.m, this.world)
    this.personal = new Personal(scene, this.m, this.world)
    this.garden = new Garden(scene, this.m)
    this.life = new Life(scene, this.m)
    this.defaultPreset = economical(engine.renderer.getContext()) ? 'low' : 'balanced'
    this.quality(presets[this.defaultPreset])
    engine.renderer.toneMappingExposure = 1.14
  }
  toggle(open: boolean) {
    this.world.closed = !open
  }
  draw(dt: number, s: Save, input: Input, menu: boolean, seat: string) {
    const { camera } = this.engine,
      { x, z, pitch, yaw } = input.pose
    const h = s.house
    this.t += dt * (this.reduced ? 0.37 : 1)
    const speed = 1 - Math.exp(-dt * 9)
    this.house.door.rotation.y += ((h.open ? 1.57 : 0) - this.house.door.rotation.y) * speed
    this.house.porch.intensity += ((h.porch ? 14 : 0) - this.house.porch.intensity) * speed
    this.house.porchBulb.color.setScalar(0.12 + this.house.porch.intensity * 0.16)
    this.house.lights.forEach((l) => (l.material.opacity = this.house.porch.intensity * 0.024))
    const lamp = this.room.lamp
    lamp.intensity += ((h.lamp ? 18 : 0) - lamp.intensity) * speed
    this.room.glow.material.opacity = 0.022 * lamp.intensity
    this.room.bulb.color.setScalar(0.12 + lamp.intensity * 0.09)
    for (const curtain of this.room.curtains)
      curtain.scale.x += ((h.curtain ? 3.67 : 1) - curtain.scale.x) * speed
    camera.position.set(x, input.eye + 1.64, z)
    camera.rotation.set(pitch, Math.PI + yaw, 0, 'YXZ')
    if (seat) {
      const pos = seats[seat]
      this.seatEase += (1 - this.seatEase) * speed
      camera.position.lerp(this.target.set(pos.x, seatHeight(seat), pos.z), this.seatEase)
    } else this.seatEase = 0
    if (menu) {
      if (camera.aspect < 1.15) {
        camera.position.set(-6, 3.7, 17)
        camera.lookAt(-1, 0.3, 0)
      } else {
        camera.position.set(-8, 3.1, 12)
        camera.lookAt(-6 * Math.min(1.31, camera.aspect / 1.65), 3.8, 0.5)
      }
    }
    if (import.meta.env.DEV) {
      const test = new URLSearchParams(location.search).get('cam')
      if (test) {
        const [a, b, c, d, e, f] = test.split(',').map(Number)
        camera.position.set(a, b, c)
        camera.lookAt(d, e, f)
      }
    }
    this.personal.animate(this.t)
    const p = camera.position
    this.garden.update(s, this.t)
    this.life.update(s, this.t, p, this.q.density)
    this.forest.terrainMat.roughness = 0.97 - s.sky.wet * 0.52
    this.forest.terrainMat.color.setScalar(1 - s.sky.wet * 0.22)
    this.forest.update(this.t, p.x, p.z, s.sky.wind, this.q.range)
    this.sky.update(
      this.t,
      menu ? 17.3 : s.clock.minute / 60,
      s.sky.cloud,
      s.sky.rain,
      s.sky.mist,
      this.q.range,
    )
  }
  restore(p: Pose, input: Input) {
    input.place(p)
  }
  dispose() {
    this.sky.dispose()
    this.engine.dispose()
  }
}
