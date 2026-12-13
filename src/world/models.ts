import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { grain, glow } from '../assets/paint'
export type Tint = string | number | T.Color
export class Materials {
  wood = new T.MeshStandardMaterial({ map: grain('wood'), roughness: 0.72 })
  stone = new T.MeshStandardMaterial({ map: grain('stone'), roughness: 0.96 })
  cloth = new T.MeshStandardMaterial({ map: grain('linen') })
  bark = new T.MeshStandardMaterial({ map: grain('bark') })
  solid = new T.MeshStandardMaterial()
  iron = new T.MeshStandardMaterial({ metalness: 0.62, roughness: 0.42 })
  light = new T.MeshBasicMaterial()
  glass = new T.MeshStandardMaterial({
    color: 0x9ccad0,
    roughness: 0.13,
    metalness: 0.3,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  })
  halo = glow()
  box = new T.BoxGeometry()
  soft = new RoundedBoxGeometry(1, 1, 1, 1, 0.09)
  round = new T.SphereGeometry(0.5, 16, 10)
  barrel = new T.CylinderGeometry(0.5, 0.5, 1, 16)
  log = new T.CylinderGeometry(0.42, 0.5, 1, 10)
  rock = new T.IcosahedronGeometry(0.5, 1)
  constructor() {
    for (const m of [this.wood, this.stone, this.cloth, this.bark]) {
      m.bumpMap = m.map
      m.bumpScale = m === this.wood ? 0.015 : 0.024
    }
  }
}
type Sample = [T.Matrix4, T.Color]
export class Models {
  private groups = new Map<string, { geo: T.BufferGeometry; mat: T.Material; parts: Sample[] }>()
  private temp = new T.Object3D()
  constructor(
    public m: Materials,
    public root: T.Object3D,
  ) {}
  shape(
    g: T.BufferGeometry,
    m: T.Material,
    tint: Tint,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const key = g.id + '/' + m.uuid
    if (!this.groups.has(key)) this.groups.set(key, { geo: g, mat: m, parts: [] })
    const obj = this.temp
    obj.position.set(x, y, z)
    obj.scale.set(w, h, d)
    obj.rotation.set(rx, ry, rz, 'YXZ')
    obj.updateMatrix()
    this.groups.get(key)!.parts.push([obj.matrix.clone(), new T.Color(tint)])
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: Tint,
    mat: T.Material = this.m.wood,
    rz = 0,
    ry = 0,
    rx = 0,
  ) {
    this.shape(this.m.box, mat, color, x, y, z, w, h, d, rx, ry, rz)
  }
  soft(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: Tint,
    mat: T.Material = this.m.cloth,
    rz = 0,
    ry = 0,
  ) {
    this.shape(this.m.soft, mat, color, x, y, z, w, h, d, 0, ry, rz)
  }
  oval(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: Tint,
    mat: T.Material = this.m.solid,
    rz = 0,
    ry = 0,
    rx = 0,
  ) {
    this.shape(this.m.round, mat, color, x, y, z, w, h, d, rx, ry, rz)
  }
  rod(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    color: Tint,
    mat: T.Material = this.m.wood,
    rz = 0,
    rx = 0,
  ) {
    this.shape(this.m.barrel, mat, color, x, y, z, w, h, w, rx, 0, rz)
  }
  beam(
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    width: number,
    tint: Tint,
    mat: T.Material = this.m.wood,
  ) {
    const dir = new T.Vector3(a - x, b - y, c - z)
    const rot = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize()),
      'YXZ',
    )
    this.shape(
      this.m.box,
      mat,
      tint,
      (x + a) / 2,
      (y + b) / 2,
      (z + c) / 2,
      width,
      dir.length(),
      width,
      rot.x,
      rot.y,
      rot.z,
    )
  }
  finish(shadow = true) {
    for (const { geo, mat, parts } of this.groups.values()) {
      const mesh = new T.InstancedMesh(geo, mat, parts.length)
      parts.forEach(([matrix, tint], i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, tint)
      })
      mesh.receiveShadow = true
      mesh.castShadow = shadow && mat !== this.m.glass && mat !== this.m.light
      this.root.add(mesh)
    }
    this.groups.clear()
  }
}
export function group(root: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  root.add(g)
  return g
}
export function halo(
  root: T.Object3D,
  m: Materials,
  x: number,
  y: number,
  z: number,
  size: number,
  color = 0xffaf53,
) {
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: m.halo,
      color,
      transparent: true,
      opacity: 0.32,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  sprite.scale.setScalar(size)
  sprite.position.set(x, y, z)
  root.add(sprite)
  return sprite
}
