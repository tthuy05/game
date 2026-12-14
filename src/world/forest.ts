import * as T from 'three'
import { grain, pine } from '../assets/paint'
import { random, smooth, clamp } from '../math'
import {
  cabinArea,
  clearZone,
  dock,
  pathDistance,
  shore,
  shoreSpot,
  terrain,
  type Collision,
} from './layout'
import { group, Materials, Models } from './models'
const { sin, cos } = Math
function tuft(r: () => number, flower = false, fern = false) {
  const pos: number[] = [],
    colors: number[] = []
  const v = (x: number, y: number, z: number, t: number) => {
    pos.push(x, y, z)
    colors.push(t, t, t)
  }
  for (let i = 0; i < (fern ? 9 : flower ? 3 : 11); i++) {
    const a = r() * 6.28,
      h = 0.38 + r() * 0.62,
      x = sin(a) * r() * 0.62,
      z = cos(a) * r() * 0.62,
      w = fern ? 0.12 : flower ? 0.02 : 0.047
    const dx = cos(a) * w,
      dz = -sin(a) * w,
      l = fern ? 2 : 1
    v(x - dx, 0, z - dz, 0.17)
    v(x + dx, 0, z + dz, 0.33)
    v(x * l + 0.13, h, z * l, 0.98)
    if (fern)
      for (let j = 1; j < 6; j++) {
        const t = j / 6
        for (const sign of [-1, 1]) {
          v(x * (1 + t) + 0.13 * t, h * t, z * (1 + t), t * 0.8)
          v(
            x * (1 + t) + 0.13 * t + dx * sign * (3 - 2 * t),
            h * t + 0.16,
            z * (1 + t) + dz * sign * (3 - 2 * t),
            1,
          )
          v(x * (1 + t) + 0.13 * t, h * t + 0.15, z * (1 + t), t)
        }
      }
    if (flower)
      for (let j = 0; j < 6; j++) {
        const b = (j * Math.PI) / 3
        v(x + 0.13, h, z, 0.5)
        v(x + 0.13 + 0.136 * sin(b), h + 0.08, z + 0.136 * cos(b), 1.6)
        v(x + 0.13 + 0.136 * sin(b + 1), h + 0.045, z + 0.136 * cos(b + 1), 1.35)
      }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const n = geo.getAttribute('normal')
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0)
  return geo
}
export class Forest {
  wind = { value: 0 }
  strength = { value: 0.05 }
  terrainMat = new T.MeshStandardMaterial({ map: grain('soil'), vertexColors: true })
  private patches: { node: T.Group; x: number; z: number; tier: number; trees: boolean }[] = []
  private density = 1
  constructor(scene: T.Scene, m: Materials, world: Collision, seed: number) {
    const r = random(seed)
    const ground = new T.PlaneGeometry(280, 280, 420, 420).rotateX(-Math.PI / 2)
    const pos = ground.attributes.position,
      uv = ground.attributes.uv
    const colors = [],
      col = new T.Color()
    const straw = new T.Color('#9eaa59'),
      moss = new T.Color('#415538'),
      sand = new T.Color('#c89c6d'),
      stone = new T.Color('#9a907d'),
      shallows = new T.Color('#347776'),
      deep = new T.Color('#103549')
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        z = pos.getZ(i),
        h = terrain(x, z),
        path = pathDistance(x, z)
      pos.setY(i, h)
      uv.setXY(i, x * 0.32, z * 0.32)
      col
        .set('#50752d')
        .lerp(straw, 0.5 + 0.25 * sin(x * 1.2 + z * 0.5) + 0.25 * cos(z * 1.6 - x * 0.2))
        .lerp(moss, smooth(7, 29, Math.hypot(x, z)) * 0.85)
        .lerp(sand, smooth(1.48, 0.64, path + (r() - 0.5) * 0.44))
        .lerp(stone, smooth(0.3, 0, h))
        .lerp(shallows, smooth(0, -0.42, h))
        .lerp(deep, smooth(-0.36, -1.65, h))
        .multiplyScalar(0.82 + r() * 0.31)
      if (cabinArea(x, z, 0.6)) col.multiplyScalar(0.54)
      colors.push(col.r, col.g, col.b)
    }
    ground.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    ground.computeVertexNormals()
    // Share vertex data and normals across tile edges, culling only the triangle lists.
    for (let z = 0; z < 420; z += 70)
      for (let x = 0; x < 420; x += 70) {
        const tile = new T.BufferGeometry()
        for (const [key, attr] of Object.entries(ground.attributes)) tile.setAttribute(key, attr)
        const indices = []
        for (let row = z; row < z + 70; row++) {
          const start = 6 * (row * 420 + x)
          for (let k = 0; k < 420; k++) indices.push(ground.index!.getX(start + k))
        }
        tile.setIndex(indices)
        tile.boundingBox = new T.Box3()
        const point = new T.Vector3()
        for (const i of indices) tile.boundingBox.expandByPoint(point.fromBufferAttribute(pos, i))
        tile.boundingSphere = tile.boundingBox.getBoundingSphere(new T.Sphere())
        const floor = new T.Mesh(tile, this.terrainMat)
        floor.receiveShadow = true
        scene.add(floor)
      }
    this.terrainMat.bumpMap = this.terrainMat.map
    this.terrainMat.bumpScale = 0.045
    const breeze = (mat: T.Material) => {
      mat.onBeforeCompile = (s) => {
        s.uniforms.breezeTime = this.wind
        s.uniforms.strength = this.strength
        s.vertexShader =
          'uniform float breezeTime,strength;\n' +
          s.vertexShader.replace(
            '#include <begin_vertex>',
            `
 vec3 transformed=position;
 float phase=instanceMatrix[3].x*.83+instanceMatrix[3].z*.51+breezeTime;
 transformed.x+=strength*position.y*(sin(phase)+.36*sin(phase*2.4))*.45;
 `,
          )
      }
      return mat
    }
    const needles = [0, 1, 2].map((n) =>
      breeze(new T.MeshLambertMaterial({ map: pine(n), alphaTest: 0.44, side: T.DoubleSide })),
    )
    const crown = new T.PlaneGeometry(1, 1, 1, 4).translate(0, 0.5, 0)
    const blade = breeze(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))
    const grass = tuft(r),
      flowers = tuft(r, true),
      fern = tuft(r, false, true),
      rocks = new T.IcosahedronGeometry(0.5, 0)
    this.understory(scene, m, world)
    const planted: { x: number; z: number }[] = []
    for (let u = -5; u < 5; u++)
      for (let v = -5; v < 5; v++) {
        const X = u * 24,
          Z = v * 24
        if (Z >= 48 && Z < 72 && Math.abs(X) < 72) continue
        const patch = (trees: boolean, tier = 0) => {
          const node = group(scene)
          this.patches.push({ node, x: X + 12, z: Z + 12, tier, trees })
          return new Models(m, node)
        }
        const p = patch(true)
        for (let j = 0; j < 47; j++) {
          const x = X + r() * 24,
            z = Z + r() * 24,
            y = terrain(x, z) - 0.19
          if (
            (clearZone(x, z) && z < 90) ||
            y < 0.06 ||
            (z > shore(x) - 1 && z < 90) ||
            planted.some((a) => (x - a.x) ** 2 + (z - a.z) ** 2 < 4.9)
          )
            continue
          if (z > -10 && z < 22 && x > -17 && x < 18 && r() > 0.26) continue
          planted.push({ x, z })
          const style = j % 3,
            h = (7 + 11 * r()) * (style === 1 ? 1.13 : 1) * (j % 8 ? 1 : 0.39)
          const w = h * (0.32 + r() * 0.23),
            a = r() * 3
          const tint = col.set(['#548258', '#43736a', '#6e8d4e'][style]).multiplyScalar(0.7 + r() * 0.78)
          const near = Math.abs(x) < 88 && z < 45 && z > -89,
            copies = near ? 3 : 2
          for (let k = 0; k < copies; k++)
            p.shape(
              crown,
              needles[style],
              tint,
              x,
              y + 0.06 * h,
              z,
              w * (0.92 + 0.16 * r()),
              h,
              w,
              0,
              a + (k * Math.PI) / copies,
            )
          if (near) {
            p.shape(m.log, m.bark, '#79604c', x, y + h * 0.317, z, h * 0.031, h * 0.68, h * 0.031)
            for (let k = 0; k < 4; k++) {
              const b = a + k * 1.57
              p.beam(
                x,
                y + 0.66,
                z,
                x + 0.69 * cos(b),
                y + 0.13,
                z + 0.69 * sin(b),
                h * 0.012,
                '#68523b',
                m.bark,
              )
            }
            world.add(x, z, h * 0.029, h * 0.029)
          }
        }
        p.finish()
        if (v >= 2 || v < -4 || Math.abs(u + 0.5) > 4) continue
        const patches = [patch(false), patch(false, 1), patch(false, 2)]
        for (let j = 0; j < 4900; j++) {
          const x = X + r() * 24,
            z = Z + r() * 24
          if (
            cabinArea(x, z, 0.1) ||
            dock(x, z) ||
            (z < 4 && Math.abs(x) < 1.7) ||
            (x > 6.8 && x < 13 && z > -5.2 && z < 0.25)
          )
            continue
          const y = terrain(x, z),
            d = pathDistance(x, z),
            bank = shore(x) - z
          if (y < -0.34) continue
          // Keep a low, tapered opening around the bank rod. Scale rather
          // than skip plants so the seeded layout elsewhere stays stable.
          const clearing =
            0.16 + 0.84 * smooth(1.5, 3.5, Math.hypot(x - shoreSpot.x, z - shoreSpot.z - 0.85))
          const batch = patches[j % 3],
            chance = r()
          if (chance < 0.037 || (bank < 1.35 && chance < 0.23)) {
            const size = (0.07 + r() ** 3 * (bank < 2 ? 1.4 : 0.82)) * (d < 1.35 ? 0.19 : 1) * clearing
            batch.shape(
              rocks,
              m.stone,
              r() < 0.42 ? '#888665' : '#888579',
              x,
              y,
              z,
              size * 1.22,
              size * (0.5 + r() * 0.7),
              size,
              0.3,
              r() * 6,
              0.4,
            )
            continue
          }
          if (bank < 0 || d < 0.87 + r() * 0.49 || (x > 1 && x < 5 && z > 21)) continue
          const f = sin(x * 1.43 + z * 0.52) + cos(z * 1.33 - x * 0.48)
          const wild = f > 1.14 || Math.hypot(x + 25, z + 32) < 4
          const flower = chance < (wild ? 0.33 : 0.057),
            bush = !flower && chance > 0.953
          const h =
            (0.17 + r() * 0.36) * (bush ? 1.65 : 1) * (bank < 1 ? 2.9 : 1) * (1 + 0.14 * f) * clearing
          const color = flower
            ? ['#fffdea', '#ffc337', '#d6b4ff', '#fff4cb'][Math.floor(r() * 4)]
            : bush
              ? '#88af46'
              : r() < 0.4
                ? '#c0b953'
                : '#87af38'
          batch.shape(
            bush ? fern : flower ? flowers : grass,
            blade,
            col.set(color).multiplyScalar(0.76 + r() * 0.65),
            x,
            y - 0.048,
            z,
            h,
            h,
            h,
            0,
            r() * 6,
          )
        }
        patches.forEach((p) => p.finish(false))
      }
  }
  private understory(scene: T.Scene, m: Materials, world: Collision) {
    const b = new Models(m, scene),
      r = random(808)
    const cap = new T.SphereGeometry(0.5, 9, 5, 0, Math.PI * 2, 0, Math.PI * 0.55)
    const leaf = new T.IcosahedronGeometry(0.5)
    for (let j = 0; j < 1000; j++) {
      const a = r() * 6.28,
        x = cos(a) * (24 + r() * 4),
        z = -35 + sin(a) * (21 + r() * 7)
      const h = terrain(x, z),
        d = pathDistance(x, z)
      if (d < 0.78) {
        b.shape(
          leaf,
          m.solid,
          j % 2 ? '#a3703d' : '#c79548',
          x,
          h + 0.031,
          z,
          0.125,
          0.021,
          0.066,
          0.15,
          r() * 6,
          0.1,
        )
      } else if (d > 1.12 && j % 8 === 0) {
        for (let k = 0; k < 3; k++) {
          const u = x + r() * 0.28,
            v = z + r() * 0.22,
            y = terrain(u, v),
            s = 0.09 + r() * 0.138
          b.rod(u, y + s * 0.28, v, s * 0.29, s * 0.78, '#eecfa2', m.solid)
          b.shape(cap, m.solid, k ? '#b95a34' : '#e29f52', u, y + s * 0.62, v, s, s * 0.83, s)
        }
      }
    }
    for (const [x, z] of [
      [-6, -9],
      [9, -15],
      [-23, -34],
      [-5, 19],
      [27, -36],
      [-4, 7],
    ]) {
      const y = terrain(x, z)
      b.rod(x, y + 0.235, z, 0.83, 0.65, '#735035', m.bark)
      b.rod(x, y + 0.566, z, 0.7, 0.024, '#c68c5b')
      world.add(x, z, 0.62, 0.62)
      for (let j = 0; j < 10; j++)
        b.shape(
          leaf,
          m.stone,
          '#6d8836',
          x + 0.34 * cos(j),
          y + 0.37 * r(),
          z + 0.34 * sin(j),
          0.25,
          0.17,
          0.22,
        )
    }
    // Twisted old tree just off the ridge loop.
    const x = 28,
      z = -34,
      h = terrain(x, z)
    b.shape(m.log, m.bark, '#685241', x, h + 3.78, z, 1.43, 8, 1.27, 0.1)
    world.add(x, z, 1.42, 1.36)
    for (let j = 0; j < 18; j++) {
      const a = j * 2.4,
        l = 2 + r() * 3,
        u = x + cos(a) * l,
        v = z + sin(a) * l,
        y = h + 6 + r() * 5
      b.beam(x, h + 4, z, u, y, v, 0.33, '#685241', m.bark)
      for (let k = 0; k < 9; k++)
        b.shape(
          m.rock,
          m.solid,
          k % 2 ? '#828641' : '#486534',
          u + r() * 2,
          y + r(),
          v + r() * 2,
          2.71,
          2,
          2.72,
          r(),
          a,
        )
    }
    b.finish()
  }
  quality(density: number) {
    this.density = density
    for (const p of this.patches)
      if (!p.trees)
        p.node.traverse((o) => {
          if (o instanceof T.InstancedMesh)
            o.count = Math.floor(o.instanceMatrix.count * clamp(density * 3 - p.tier))
        })
  }
  update(t: number, x: number, z: number, wind: number, range: number) {
    this.wind.value = t
    this.strength.value = 0.047 + wind * 0.1
    for (const p of this.patches) {
      const limit = p.trees ? range + 15 : Math.min(range, 24 + 22 * this.density)
      p.node.visible =
        Math.hypot(p.x - x, p.z - z) < limit + (p.node.visible ? 4 : 0) &&
        (p.trees || this.density * 3 > p.tier)
    }
  }
}
