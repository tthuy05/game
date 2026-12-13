import * as T from 'three'
import { slots, Cat, canPlace } from '../game/progress'
import { styles, type Save, type Decoration } from '../game/state'
import { cup, housePlant } from './interior'
import { group, Models, Materials } from './models'
import type { Collision, Rect } from './layout'
function model(m: Materials, id: string, v: number) {
  const root = new T.Group(),
    b = new Models(m, root),
    color = ['#a84c31', '#497a72', '#bc9148'][v]
  const dark = '#563024',
    paper = '#f3dfb8'
  switch (id) {
    case 'rug':
      b.box(0, 0, 0, 1.61, 0.027, 2.15, color, m.cloth)
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++)
          b.box(0, 0.016, s * (0.89 + i * 0.061), 1.54, 0.006, 0.027, paper, m.cloth)
      for (let i = 0; i < 5; i++)
        b.box(0, 0.017, 0.32 * (i - 2), 0.22, 0.006, 0.22, paper, m.cloth, 0, 0.785)
      break
    case 'picture':
      b.box(0, 0, 0, 0.84, 0.91, 0.078, dark)
      b.box(0, 0, 0.045, 0.75, 0.84, 0.03, paper)
      b.oval(0.11, 0.14, 0.062, 0.25, 0.25, 0.018, color)
      for (let i = -1; i < 2; i++)
        b.box(i * 0.17, -0.14, 0.072, 0.252, 0.25, 0.018, i ? color : '#374b41', m.solid, 0.78)
      break
    case 'wreath':
      for (let i = 0; i < 38; i++)
        b.oval(
          0.246 * Math.sin(i),
          0.246 * Math.cos(i),
          0.044,
          0.102,
          0.17,
          0.094,
          i % 2 ? '#63844a' : '#315232',
          m.solid,
          1 - i,
        )
      b.oval(0, -0.25, 0.116, 0.23, 0.126, 0.06, color)
      break
    case 'lamp':
    case 'candle':
      b.rod(0, 0.108, 0, 0.15, 0.216, color, m.solid)
      b.oval(0, 0.25, 0, 0.051, 0.11, 0.06, '#ffd66e', m.light)
      if (id === 'lamp') b.shape(m.log, m.light, paper, 0, 0.28, 0, 0.33, 0.19, 0.33)
      break
    case 'cushion':
      b.soft(0, 0.166, 0, 0.66, 0.34, 0.37, color, m.cloth, 0.11)
      break
    case 'pot':
      housePlant(b, 0, 0, 0, 0.77, color)
      break
    case 'books':
      for (let i = 0; i < 4; i++)
        b.box(0, 0.033 + i * 0.064, 0, 0.31, 0.06, 0.231, i % 2 ? color : paper, m.cloth, 0, i * 0.11)
      break
    case 'chair':
      b.soft(0, 0.48, 0, 0.88, 0.143, 0.79, color)
      for (const s of [-1, 1])
        for (const a of [-1, 1])
          b.box(s * 0.344, a < 0 ? 0.516 : 0.23, 0.32 * a, 0.081, a < 0 ? 1.03 : 0.46, 0.09, dark)
      b.box(0, 0.91, -0.31, 0.83, 0.26, 0.12, dark)
      break
    case 'mug':
      cup(b, 0, 0, 0, color)
      break
    case 'vase':
      b.oval(0, 0.11, 0, 0.233, 0.28, 0.233, color)
      for (let i = -2; i <= 2; i++) {
        b.beam(0, 0.15, 0, i * 0.078, 0.5 - 0.04 * Math.abs(i), 0, 0.017, '#5a743b')
        b.oval(i * 0.078, 0.5 - 0.04 * Math.abs(i), 0, 0.128, 0.108, 0.11, i % 2 ? paper : '#ffb953')
      }
      break
    case 'basket':
      for (let i = 0; i < 8; i++)
        b.rod(0, i * 0.027, 0, 0.37 + i * 0.008, 0.026, i % 2 ? color : '#d59859')
      break
  }
  b.finish()
  return root
}
export class Personal {
  cat = new Cat()
  private animal
  private head
  private legs: T.Group[] = []
  private tail
  private placed: Record<string, T.Group> = {}
  private cache = new Map<string, T.Group>()
  private marker
  private originals = new Map<T.InstancedMesh<T.BufferGeometry, T.Material>, T.Material>()
  private restorePreview() {
    for (const [mesh, original] of this.originals) {
      mesh.material.dispose()
      mesh.material = original
    }
    this.originals.clear()
  }
  dispose() {
    this.restorePreview()
    for (const obj of this.cache.values()) {
      if (!obj.parent)
        obj.traverse((child) => {
          if (child instanceof T.InstancedMesh) child.dispose()
        })
    }
    this.cache.clear()
  }
  private collider: Rect = [-3.61, 1.15, 0.46, 0.46]
  private animalLegs = 0
  constructor(
    private scene: T.Scene,
    private m: Materials,
    private world: Collision,
  ) {
    const animal = (this.animal = group(scene))
    const cream = '#fff0d6',
      orange = '#e9974d',
      chestnut = '#a9562d'
    const b = new Models(m, animal)
    b.oval(0, 0.24, 0, 0.296, 0.31, 0.522, orange)
    b.oval(0, 0.245, 0.171, 0.257, 0.3, 0.26, cream)
    for (let i = 0; i < 4; i++) b.oval(0, 0.306, 0.06 - 0.071 * i, 0.255, 0.204, 0.051, chestnut)
    b.finish()
    this.head = group(animal, 0, 0.419, 0.236)
    const face = new Models(m, this.head)
    face.oval(0, 0, 0, 0.329, 0.291, 0.289, orange)
    const ear = new T.ConeGeometry(0.072, 0.167, 6)
    for (const s of [-1, 1]) {
      face.shape(ear, m.solid, orange, s * 0.102, 0.126, 0, 1, 1, 1, 0, 0, -s * 0.28)
      face.shape(ear, m.solid, '#d08070', s * 0.105, 0.13, 0.032, 0.63, 0.69, 0.61, 0, 0, -s * 0.28)
      face.oval(s * 0.066, 0.004, 0.131, 0.052, 0.069, 0.031, '#263629')
      face.oval(s * 0.065 + 0.008, 0.019, 0.148, 0.014, 0.016, 0.008, cream, m.light)
      face.oval(s * 0.041, -0.048, 0.133, 0.097, 0.084, 0.057, cream)
      for (let j = 0; j < 3; j++)
        face.beam(s * 0.061, -0.047, 0.15, s * 0.207, -0.04 - j * 0.026, 0.196, 0.003, cream)
      for (const z of [-0.139, 0.143]) {
        const leg = group(animal, s * 0.087, 0.174, z),
          l = new Models(m, leg)
        l.oval(0, -0.05, 0, 0.102, 0.211, 0.113, orange)
        l.oval(0, -0.14, 0.023, 0.109, 0.088, 0.131, cream)
        l.finish()
        this.legs.push(leg)
      }
    }
    face.oval(0, -0.03, 0.16, 0.048, 0.031, 0.03, '#7f4543')
    face.finish()
    this.tail = group(animal, 0, 0.242, -0.18)
    const tail = new Models(m, this.tail)
    for (let i = 0; i < 12; i++)
      tail.oval(
        0.012 * i,
        0.025 * i,
        -0.12 * Math.sin(i * 0.24),
        0.066,
        0.078,
        0.079,
        i > 8 ? cream : i % 4 === 0 ? chestnut : orange,
      )
    tail.finish()
    this.marker = new T.Mesh(
      new T.RingGeometry(0.31, 0.346, 36),
      new T.MeshBasicMaterial({
        color: 0xffcd73,
        side: T.DoubleSide,
        depthTest: false,
        transparent: true,
      }),
    )
    this.marker.renderOrder = 7
    scene.add(this.marker)
    this.marker.visible = false
  }
  sync(s: Save, key = '', preview?: Decoration) {
    this.restorePreview()
    for (const obj of Object.values(this.placed)) obj.removeFromParent()
    this.placed = {}
    const i = this.world.boxes.indexOf(this.collider)
    if (i >= 0) this.world.boxes.splice(i, 1)
    if (s.decor.patio) this.world.boxes.push(this.collider)
    this.marker.visible = !!key
    for (const [name, a] of Object.entries(slots)) {
      const wall = ['entry', 'wall'].includes(name)
      if (name === key) {
        this.marker.material.color.setHex(preview && !canPlace(s, key, preview) ? 0xf25c49 : 0xffcd73)
        this.marker.position.set(a.x, a.y + 0.04, a.z + 0.08)
        this.marker.rotation.x = wall ? 0 : 1.57
      }
      const d = name === key && preview ? preview : s.decor[name]
      if (!d || !styles.includes(d.item)) continue
      const id = name + d.item + d.variant
      if (!this.cache.has(id)) this.cache.set(id, model(this.m, d.item, d.variant))
      const obj = this.cache.get(id)!
      obj.position.set(a.x, a.y, a.z)
      obj.rotation.y = wall ? 0 : d.rotation * 1.5707963
      obj.scale.setScalar(name === 'sill' ? 0.58 : 1)
      const placed = s.decor[name]
      if (
        name === key &&
        preview &&
        (d.item !== placed?.item || d.rotation !== placed.rotation || d.variant !== placed.variant)
      ) {
        for (const child of obj.children) {
          if (!(child instanceof T.InstancedMesh) || Array.isArray(child.material)) continue
          this.originals.set(child, child.material)
          child.material = child.material.clone()
          child.material.transparent = true
          child.material.opacity = 0.68
        }
      }
      this.scene.add(obj)
      this.placed[name] = obj
    }
  }
  animate(t: number) {
    const c = this.cat,
      walk = c.state === 'wander' || c.state === 'approach'
    this.animal.position.set(c.x, 1.674, c.z)
    this.animal.rotation.y = c.yaw
    this.animal.scale.y = (c.state === 'sleep' ? 0.56 : 1) + 0.02 * Math.sin(t * 3)
    this.head.rotation.x =
      c.state === 'eat'
        ? 0.77 + 0.2 * Math.sin(t * 5)
        : c.state === 'pet'
          ? -0.41
          : 0.07 * Math.sin(t * 1.7)
    this.head.rotation.y = 0.17 * Math.sin(t)
    this.tail.rotation.z = 0.5 * Math.sin(t * 2.4)
    this.animalLegs = walk ? 0.55 * Math.sin(t * 14) : 0
    this.legs.forEach((l, i) => (l.rotation.x = i === 0 || i === 3 ? this.animalLegs : -this.animalLegs))
  }
}
