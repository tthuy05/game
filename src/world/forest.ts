import * as T from 'three'
import { grain, pine } from '../assets/paint'
import { random, smooth, clamp } from '../math'
import { cabinArea, clearZone, dock, pathDistance, shore, terrain, type Collision } from './layout'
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
      stone = new T.Color('#9a907d')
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
        .multiplyScalar(0.82 + r() * 0.31)
      if (cabinArea(x, z, 0.6)) col.multiplyScalar(0.54)
      colors.push(col.r, col.g, col.b)
    }
    ground.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    ground.computeVertexNormals()
    const floor = new T.Mesh(ground, this.terrainMat)
    floor.receiveShadow = true
    scene.add(floor)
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
          const batch = patches[j % 3],
            chance = r()
          if (chance < 0.037 || (bank < 1.35 && chance < 0.23)) {
            const size = (0.07 + r() ** 3 * (bank < 2 ? 1.4 : 0.82)) * (d < 1.35 ? 0.19 : 1)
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
          const h = (0.17 + r() * 0.36) * (bush ? 1.65 : 1) * (bank < 1 ? 2.9 : 1) * (1 + 0.14 * f)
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
