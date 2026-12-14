import * as T from 'three'
import { tankSite as site } from './layout'
import { group, Models, Materials } from './models'
import type { Tackle } from './tackle'
import { wag } from './fish'
import { random, smooth } from '../math'
import { lengthCm, type Specimen } from '../game/aquarium'

const { sin, cos, PI } = Math
const half = site.width / 2,
  depth = site.depth / 2

// Tangent to a horizontal oval. The front of each model is local -X.
// Keep room for a fully turned adult carp at either end.
export function tankPose(slot: number, count: number, length: number, t: number) {
  const lane = slot % 3,
    paired = count > 3
  const phase = slot * 2.1 + (0.48 + 0.065 * lane) * t + (slot >= 3 ? PI : 0)
  const radius = half - 0.2 - length * 0.51
  const side = slot >= 3 ? -1 : 1
  const zRadius = 0.12 - length * 0.085
  const x = radius * cos(phase)
  const z = zRadius * sin(phase) + (paired ? -(0.065 + 0.136 * sin(phase) ** 2) * side : 0)
  const y =
    (count === 1 ? 0 : count === 2 ? (slot - 0.5) * 0.38 : (lane - 1) * 0.26) +
    0.031 * sin(phase * 2.1 + slot)
  return { x, y, z, yaw: Math.atan2(0.245 * cos(phase), radius * sin(phase)) }
}

function buildCabinet(root: T.Group, m: Materials) {
  const b = new Models(m, root),
    bronze = '#c49858',
    walnut = '#6e402a',
    border = '#213734'
  b.box(0, -1.02, 0, 2.72, 0.63, 1.01, walnut)
  for (const x of [-1.14, 1.14])
    for (const z of [-0.37, 0.37]) b.box(x, -1.29, z, 0.115, 0.16, 0.115, border)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.665
    b.soft(x, -1.01, -0.512, 0.643, 0.536, 0.047, '#a36843', m.wood)
    b.box(x, -1.01, -0.54, 0.54, 0.435, 0.013, '#874c30')
    b.rod(x, -0.867, -0.575, 0.049, 0.06, bronze, m.iron, 0, 1.57)
  }
  b.soft(0, -0.681, 0, 2.83, 0.115, 1.11, '#9e633b', m.wood)
  for (const s of [-1, 1]) {
    b.box(0, s * 0.617, 0, 2.79, 0.074, 1.076, border, m.iron)
    b.box(0, s * 0.604, -0.542, 2.78, 0.012, 0.008, bronze, m.iron)
    for (const dz of [-1, 1]) b.box(s * half, 0, dz * depth, 0.031, 1.21, 0.032, border, m.iron)
    b.box(s * half, 0, 0, 0.012, 1.19, 1.03, '#ceffff', m.glass)
  }
  b.box(0, 0, depth + 0.016, 2.73, 1.18, 0.022, '#73462b')
  b.box(0, 0.571, -0.431, 2.61, 0.022, 0.028, '#caffee', m.light)
  b.box(0, 0.537, 0, site.width, 0.008, site.depth, '#9effef', m.glass)
  b.box(0, 0.531, -0.511, site.width, 0.008, 0.004, '#83dace', m.light)
  b.box(0, -0.562, 0, site.width, 0.08, site.depth, '#b19a69', m.stone)
  b.finish(false)
}

function landscape(root: T.Group, m: Materials) {
  const r = random(742),
    b = new Models(m, root)
  const pebble = new T.MeshStandardMaterial({ roughness: 0.8, emissive: 0x102322 })
  for (let i = 0; i < 430; i++) {
    const x = (r() - 0.5) * 2.58,
      z = (r() - 0.5) * 0.92,
      w = 0.022 + r() * 0.067
    b.shape(
      m.rock,
      pebble,
      ['#ddbd85', '#cfa975', '#a3a18b', '#726e59', '#dfd2a8'][i % 5],
      x,
      -0.523 + r() * 0.016,
      z,
      w,
      w * 0.58,
      w * 0.88,
      0,
      r() * 6,
      0,
    )
  }
  for (let i = 0; i < 48; i++) {
    const side = i % 2 ? 1 : -1,
      w = 0.11 + r() * 0.26
    const x = side * (0.91 + r() * 0.26)
    b.shape(
      m.rock,
      pebble,
      i % 3 ? '#517069' : '#655b47',
      x,
      -0.506 + r() * 0.066,
      r() * 0.57 - 0.18,
      w,
      w * (0.35 + r() * 0.64),
      w,
      0.13,
      r() * 5,
      r() * 0.68,
    )
  }
  // Curved, tapered strands and leaves grouped into one mesh.
  const points: number[] = [],
    colors: number[] = [],
    faces: number[] = []
  const plant = (x: number, z: number, h: number, palette: string[]) => {
    for (let i = 0; i < 9; i++) {
      const yaw = r() * 6.28,
        w = 0.017 + r() * 0.033,
        lean = (r() - 0.5) * 0.34
      const height = h * (0.45 + r() * 0.55),
        c = new T.Color(palette[i % palette.length])
      for (let j = 0; j <= 9; j++) {
        const u = j / 9,
          b = points.length / 3
        const arc = lean * u + 0.042 * sin(u * 6 + yaw) * u
        const radius = w * Math.pow(sin(u * PI), 0.68)
        for (const f of [-1, 0, 1]) {
          points.push(
            x + arc + f * radius * cos(yaw),
            -0.54 + height * u,
            z + 0.045 * sin(yaw) * u + f * radius * sin(yaw) - (f === 0 ? 0.009 : 0),
          )
          const light = (0.28 + 0.72 * u) * (f === 0 ? 1.19 : 1)
          colors.push(c.r * light, c.g * light, c.b * light)
        }
        if (j) faces.push(b - 3, b - 2, b, b - 2, b + 1, b, b - 2, b - 1, b + 1, b - 1, b + 2, b + 1)
      }
    }
  }
  const green = ['#7dbc57', '#b3d379', '#368f6f'],
    red = ['#db7452', '#fb9a68', '#ae4b42']
  for (const side of [-1, 1]) {
    for (let i = 0; i < 12; i++)
      plant(side * (0.61 + r() * 0.56), 0.32 + r() * 0.065, 0.28 + r() * 0.68, i % 5 ? green : red)
    for (let i = 0; i < 6; i++)
      plant(side * (1.12 + r() * 0.08), -0.32 + r() * 0.56, 0.23 + r() * 0.43, i % 4 ? green : red)
  }
  for (let i = 0; i < 20; i++) plant((r() - 0.5) * 2.38, -0.38 + r() * 0.11, 0.051 + r() * 0.102, green)
  for (let i = 0; i < 11; i++) plant((r() - 0.5) * 1.37, 0.36, 0.1 + r() * 0.28, green)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(faces)
  root.add(new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })))
  b.finish(false)
}

function water(root: T.Group) {
  const time = { value: 0 }
  const shader = (front: boolean) =>
    new T.ShaderMaterial({
      transparent: front,
      depthWrite: !front,
      uniforms: { time },
      side: T.DoubleSide,
      vertexShader: `varying vec2 p;
  void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 p;uniform float time;
  void main(){
    float y=p.y,x=p.x+.11*y;
    float a=sin(x*34.+time*.39)+sin(x*47.-time*.63)+.57*cos(x*85.+time*.34);
    float beam=pow(.5+.195*a,3.)*y;
    float edge=pow(abs(p.x*2.-1.),9.);
    float top=smoothstep(.78,1.,y);
    ${
      front
        ? `float sheen=.025+edge*.087+top*.13+.094*beam;
    gl_FragColor=vec4(.40,.92,1.,sheen);`
        : `vec3 c=mix(vec3(.005,.037,.045),vec3(.018,.29,.30),pow(y,1.45));
    c+=vec3(.14,.38,.34)*(beam*.7+y*y*.12)+vec3(.13,.25,.18)*top;
    gl_FragColor=vec4(c*(1.-.48*edge),1.);`
    }
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
    })
  const pane = new T.PlaneGeometry(site.width, 1.18)
  for (const front of [false, true]) {
    const mesh = new T.Mesh(pane, shader(front))
    mesh.position.z = front ? -depth : depth
    if (front) mesh.renderOrder = 3
    root.add(mesh)
  }
  // A grazing view through water reflects the end walls. Keep the outer
  // faces clear when walking around the cabinet.
  const sidePane = new T.PlaneGeometry(site.depth, 1.18)
  const reflection = shader(false)
  reflection.side = T.FrontSide
  for (const s of [-1, 1]) {
    const side = new T.Mesh(sidePane, reflection)
    side.position.x = s * (half - 0.008)
    side.rotation.y = (-s * PI) / 2
    root.add(side)
  }
  return time
}

export class Aquarium {
  private root: T.Group
  private time
  private stock: T.Group[] = []
  private bubbles
  private crumbs
  private matrix = new T.Object3D()
  private pin = new T.Vector3()
  private fed = -Infinity
  private added = -Infinity
  constructor(
    scene: T.Scene,
    m: Materials,
    private tackle: Tackle,
  ) {
    this.root = group(scene, site.x, site.y, site.z)
    buildCabinet(this.root, m)
    landscape(this.root, m)
    this.time = water(this.root)
    this.bubbles = new T.InstancedMesh(
      m.round,
      new T.MeshBasicMaterial({ color: '#c1fff9', transparent: true, opacity: 0.44, depthWrite: false }),
      38,
    )
    this.crumbs = new T.InstancedMesh(m.rock, new T.MeshBasicMaterial({ color: '#ffbc61' }), 22)
    for (const mesh of [this.bubbles, this.crumbs]) {
      mesh.frustumCulled = false
      this.root.add(mesh)
    }
  }
  feed(t: number) {
    this.fed = t
  }
  reset() {
    this.fed = this.added = -Infinity
  }
  labelPosition(index: number, cam: T.PerspectiveCamera) {
    const model = this.stock[index]
    if (!model) return
    cam.updateMatrixWorld()
    this.pin.copy(model.position).add(this.root.position)
    this.pin.y += model.scale.x * 0.25 + 0.035
    return this.pin.project(cam)
  }
  focus(cam: T.PerspectiveCamera) {
    const halfHeight = Math.max(1.09, 1.51 / cam.aspect)
    const dist = Math.min(4.1, halfHeight * 1.97)
    const fov = (2 * Math.atan(halfHeight / dist) * 180) / PI
    if (cam.fov !== fov) {
      cam.fov = fov
      cam.updateProjectionMatrix()
    }
    // Tilt down from just above the centre so the lid stays out of view.
    const pitch = Math.atan((halfHeight * (cam.aspect < 1 ? 0.25 : 0.19) + 0.16) / (dist + 0.32))
    cam.position.set(site.x, site.y + 0.16, site.z - depth - dist)
    cam.rotation.set(-pitch, PI, 0, 'YXZ')
  }
  update(tank: Specimen[], t: number, cam: T.PerspectiveCamera) {
    this.root.visible = cam.position.distanceToSquared(this.root.position) < 18 * 18
    if (!this.root.visible) return
    if (!tank.length) this.fed = -Infinity
    if (tank.length !== this.stock.length || tank.some((fish, i) => fish.id !== this.stock[i].name)) {
      if (tank.length > this.stock.length) this.added = t
      for (const item of this.stock) this.root.remove(item)
      this.stock = tank.map((f) => {
        const model = this.tackle.cloneFish(f.id)
        this.root.add(model)
        return model
      })
    }
    this.time.value = t
    const since = t - this.fed
    const eat = smooth(0, 1.5, since) * (1 - smooth(2.1, 4.9, since))
    this.stock.forEach((model, i) => {
      model.scale.setScalar(lengthCm(tank[i]) / 100)
      const pose = tankPose(i, this.stock.length, model.scale.x, t)
      const arrive = i === this.stock.length - 1 ? 1 - smooth(0, 1.6, t - this.added) : 0
      const u = Math.max(arrive, 0.94 * eat)
      const target =
        this.stock.length === 1 ? 0 : this.stock.length === 2 ? (i - 0.5) * 0.93 : ((i % 3) - 1) * 0.78
      model.position.set(
        pose.x * (1 - u) + u * target,
        pose.y * (1 - u) + u * (i < 3 ? 0.266 : -0.064),
        pose.z,
      )
      model.rotation.set(
        sin(t * 1.5 + i) * 0.07,
        pose.yaw,
        0.054 * sin(t * 1.8 + i) + 0.16 * arrive,
        'YXZ',
      )
      wag(model, t * 5.6 + i * 2 + 0.95 * sin(t * 2 + i), 0.46 + 0.32 * u)
    })
    for (const mesh of [this.bubbles, this.crumbs]) {
      const food = mesh === this.crumbs
      mesh.visible = !food || since < 4.15
      if (!mesh.visible) continue
      for (let i = 0; i < mesh.count; i++) {
        const p = food
          ? Math.max(0, Math.min(1, (since - i * 0.012) * (0.22 + 0.024 * (i % 4))))
          : (t * (0.21 + 0.027 * (i % 4)) + i * 0.353) % 1
        const size = food ? 0.024 * (1 - smooth(0.64, 1, p)) : (0.011 + 0.006 * (i % 4)) * sin(PI * p)
        const obj = this.matrix
        obj.scale.setScalar(size)
        obj.position.set(
          food
            ? 0.86 * cos(i * 7.8) + 0.05 * sin(i + t)
            : (i % 2 ? 1 : -1) * (1.03 + 0.085 * sin(i * 3.7 + t)),
          food ? 0.51 - p * 0.61 : -0.46 + p * 0.98,
          food ? 0.21 * sin(i * 2) : -0.21 + 0.08 * cos(i * 3.3),
        )
        obj.updateMatrix()
        mesh.setMatrixAt(i, obj.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
    }
  }
}
