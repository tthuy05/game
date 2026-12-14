import * as T from 'three'
import { random, smooth } from '../math'

// Ratios of total length. The mouth is at -0.5 m and the extended tail ends at +0.5 m.
export const patterns = {
  perch: {
    h: 0.156,
    w: 0.093,
    fork: 0.07,
    back: '#253d32',
    flank: '#b5b34e',
    fin: '#ec661f',
    underside: '#ffe6a0',
  },
  carp: {
    h: 0.18,
    w: 0.115,
    fork: 0.076,
    back: '#582f19',
    flank: '#e8a143',
    fin: '#b84c25',
    underside: '#ffe4a6',
  },
  trout: {
    h: 0.115,
    w: 0.078,
    fork: 0.045,
    back: '#1b423e',
    flank: '#96b6a2',
    fin: '#a65c42',
    underside: '#ffe7c6',
  },
  silver: {
    h: 0.096,
    w: 0.061,
    fork: 0.105,
    back: '#1b526e',
    flank: '#b5dff1',
    fin: '#487c95',
    underside: '#f0fbff',
  },
  glowfin: {
    h: 0.139,
    w: 0.086,
    fork: 0.109,
    back: '#252351',
    flank: '#4685d2',
    fin: '#3fe5e1',
    underside: '#c2ffff',
  },
}
type Pattern = keyof typeof patterns
const { sin, cos, PI } = Math
const tau = 2 * PI

function skin(id: Pattern) {
  const p = patterns[id],
    r = random(71)
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 384
  const ctx = canvas.getContext('2d')!
  const bg = ctx.createLinearGradient(0, 0, 0, 384)
  bg.addColorStop(0, p.back)
  bg.addColorStop(0.51, p.flank)
  bg.addColorStop(0.92, p.underside)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 1024, 384)
  if (id === 'trout' || id === 'silver') {
    const stripe = ctx.createLinearGradient(0, 130, 0, 239)
    stripe.addColorStop(0, 'transparent')
    stripe.addColorStop(0.55, id === 'trout' ? '#f47581cc' : '#ffffffef')
    stripe.addColorStop(1, 'transparent')
    ctx.fillStyle = stripe
    ctx.fillRect(160, 130, 840, 109)
  }
  if (id === 'perch') {
    for (let i = 0; i < 7; i++) {
      const x = 248 + 83 * i
      ctx.beginPath()
      ctx.moveTo(x - 36, 0)
      ctx.quadraticCurveTo(x - 4, 204, x + 24, 211 + 55 * r())
      ctx.quadraticCurveTo(x + 13, 100, x + 42, 0)
      ctx.fillStyle = '#172f2bbc'
      ctx.fill()
    }
  }
  const scale = id === 'carp' ? 24 : 14
  for (let row = 0; row < 384 / scale; row++) {
    for (let x = 212 + scale * (row % 2); x < 855; x += scale * 2) {
      ctx.beginPath()
      ctx.ellipse(x, row * scale, scale * 0.91, scale * 0.94, 0, -1.24, 1.24)
      ctx.strokeStyle = id === 'carp' ? '#5e331a92' : '#142f422e'
      ctx.lineWidth = id === 'carp' ? 3 : 1.4
      ctx.stroke()
      ctx.fillStyle = 'rgba(255,248,205,' + (0.02 + 0.18 * r()) + ')'
      ctx.fill()
    }
  }
  if (id === 'trout' || id === 'glowfin') {
    for (let i = 0; i < 125; i++) {
      const x = 65 + r() * 717,
        y = 28 + r() * 207
      ctx.beginPath()
      ctx.arc(x, y, r() * 5 + 2, 0, tau)
      ctx.fillStyle = id === 'glowfin' ? '#aaffff' : '#1c3137'
      ctx.fill()
      ctx.lineWidth = 1.2
      ctx.strokeStyle = '#efedc988'
      ctx.stroke()
    }
  }
  // Operculum, lateral line and the crease along the lip.
  const line = (path: string, tint: string, width: number) => {
    ctx.strokeStyle = tint
    ctx.lineWidth = width
    ctx.lineCap = 'round'
    ctx.stroke(new Path2D(path))
  }
  line('M211 205 Q550 233 825 192', '#3e322f59', 3)
  line('M157 84 Q256 222 152 286', '#231c2299', 8)
  line('M168 86 Q270 225 165 289', '#fff4c595', 5)
  line('M0 204 Q34 209 76 192', '#39201c', 7)
  line('M0 211 Q42 219 66 201', '#fff2c2', 4)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

// Two phase-shifted displacements carry a travelling wave from spine to caudal fin.
function articulated(g: T.BufferGeometry) {
  const p = g.getAttribute('position')
  g.morphTargetsRelative = true
  g.morphAttributes.position = [0, PI / 2].map((phase) => {
    const delta = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5
      const amount = smooth(0.22, 1, u)
      delta[3 * i + 1] = 0.047 * amount * sin(phase - u * 4.6)
      delta[3 * i + 2] = 0.19 * amount * amount * sin(phase - u * 5.8)
    }
    return new T.BufferAttribute(delta, 3)
  })
  g.computeVertexNormals()
  return g
}

export function fishGeometry(id: Pattern) {
  const shape = patterns[id]
  const profile = new T.SplineCurve(
    [
      [0, 0],
      [0.026, 0.25],
      [0.12, 0.57],
      [0.228, 0.88],
      [0.353, 1],
      [0.49, 0.88],
      [0.62, 0.57],
      [0.743, 0.25],
      [0.81, 0.212],
    ].map(([x, y]) => new T.Vector2(x, y)),
  )
  const points = profile.getPoints(48)
  const body = new T.BufferGeometry(),
    v: number[] = [],
    uv: number[] = [],
    ix: number[] = []
  for (const [i, pt] of points.entries()) {
    const { x: u, y: r } = pt
    for (let j = 0; j < 28; j++) {
      const a = (j * tau) / 28
      const y = shape.h * (r * cos(a) + 0.055 * sin(u * 6))
      v.push(u - 0.5, y, shape.w * r * sin(a))
      uv.push(u, 0.5 + y / (2.16 * shape.h))
      if (i) {
        const a = (i - 1) * 28 + j,
          b = (i - 1) * 28 + ((j + 1) % 28)
        ix.push(a, b, a + 28, b, b + 28, a + 28)
      }
    }
  }
  body.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  body.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  body.setIndex(ix)
  const verts: number[] = [],
    colors: number[] = [],
    faces: number[] = []
  const tint = new T.Color(shape.fin)
  const add = (x: number, y: number, z: number, c: T.Color) => {
    verts.push(x - 0.5, y, z)
    colors.push(c.r, c.g, c.b)
  }
  // A fan of tapered rays, ribbed membrane and a forked trailing edge.
  const fan = (rays: number, point: (u: number, t: number) => [number, number, number]) => {
    const start = verts.length / 3
    for (let i = 0; i <= rays; i++) {
      for (let j = 0; j <= 4; j++) {
        const t = j / 4
        const color = tint.clone().multiplyScalar((i % 2 ? 0.69 : 1.12) * (0.69 + t * 0.65))
        if (j === 4) color.lerp(new T.Color(id === 'glowfin' ? '#faffff' : '#ffdb91'), 0.22)
        add(...point(i / rays, t), color)
        const n = start + 5 * i + j
        if (i && j) faces.push(n - 6, n - 5, n, n - 6, n, n - 1)
      }
    }
  }
  fan(32, (u, t) => {
    const l = 2 * u - 1
    return [
      0.756 + t * (0.244 - shape.fork * (1 - Math.abs(l))),
      -0.006 + l * (shape.h * 0.23 + t * (id === 'glowfin' ? 0.158 : 0.107)),
      0.012 * sin(l * 6) * t,
    ]
  })
  const dorsal = (a: number, w: number, height: number) => {
    fan(24, (u, t) => {
      const x = a + u * w
      const base = points.find((p) => p.x >= x)!.y * shape.h
      return [
        x + t * 0.078,
        base * 0.82 +
          t *
            height *
            (0.21 + sin(PI * Math.pow(u, 0.65)) * 0.82) *
            (id === 'perch' && Math.round(u * 24) % 2 ? 0.76 : 1),
        0,
      ]
    })
  }
  dorsal(0.25, id === 'perch' ? 0.185 : id === 'carp' ? 0.373 : 0.24, shape.h * 0.76)
  if (id === 'perch' || id === 'trout') dorsal(0.52, 0.11, shape.h * (id === 'perch' ? 0.53 : 0.2))
  fan(14, (u, t) => [
    0.53 + 0.108 * u + 0.073 * t,
    -shape.h * (0.68 - 0.3 * u + 0.49 * t * sin(PI * u)),
    0,
  ])
  for (const s of [-1, 1]) {
    fan(16, (u, t) => [
      0.206 + 0.067 * u + t * (0.113 + 0.035 * sin(PI * u)),
      shape.h * (-0.21 - 0.21 * u - t * (0.09 + 0.37 * u)),
      s * shape.w * (0.71 + t * (0.36 + 0.31 * sin(PI * u))),
    ])
    fan(12, (u, t) => [
      0.346 + 0.067 * u + 0.069 * t,
      -shape.h * (0.78 + t * (0.3 + 0.38 * sin(PI * u))),
      s * shape.w * (0.21 + 0.49 * t),
    ])
    // Layered iris, pupil and glint are part of the same indexed mesh as the fins.
    const eye = (x: number, y: number, z: number, r: number, color: string) => {
      const c = new T.Color(color),
        base = verts.length / 3
      for (let i = 0; i <= 10; i++) {
        const lat = (PI * i) / 10
        for (let j = 0; j <= 20; j++) {
          const a = (j * tau) / 20
          add(x + r * sin(lat) * cos(a), y + r * cos(lat), z * s + r * 0.53 * sin(lat) * sin(a), c)
          const n = base + i * 21 + j
          if (i && j) faces.push(n - 22, n - 21, n, n - 22, n, n - 1)
        }
      }
    }
    const y = shape.h * 0.215,
      z = shape.w * 0.526
    eye(0.116, y, z, 0.04, '#201c1b')
    eye(0.116, y, z + 0.007, 0.035, id === 'glowfin' ? '#68fbff' : '#ffc664')
    eye(0.113, y, z + 0.016, 0.026, '#0e1621')
    eye(0.104, y + 0.009, z + 0.031, 0.008, '#ffffff')
    if (id === 'carp')
      fan(4, (u, t) => [0.032 + 0.056 * t, -0.012 - 0.046 * t + 0.004 * u, s * (0.021 + 0.032 * t)])
  }
  const fins = new T.BufferGeometry()
  fins.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  fins.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  fins.setIndex(faces)
  return { body: articulated(body), fins: articulated(fins) }
}

export function makeFish(id: Pattern) {
  const { body, fins } = fishGeometry(id)
  const root = new T.Group()
  root.name = id
  const paint = skin(id)
  const sheen = id === 'glowfin' ? 0.66 : 0.23
  root.add(
    new T.Mesh(
      body,
      new T.MeshStandardMaterial({
        map: paint,
        roughness: 0.38,
        metalness: 0.11,
        emissive: 0xffffff,
        emissiveMap: paint,
        emissiveIntensity: sheen,
      }),
    ),
    new T.Mesh(
      fins,
      new T.MeshStandardMaterial({
        side: T.DoubleSide,
        vertexColors: true,
        roughness: 0.48,
        emissive: id === 'glowfin' ? 0x06405b : 0x090502,
      }),
    ),
  )
  return root
}
export function wag(fish: T.Group, phase: number, amplitude: number) {
  const a = amplitude * sin(phase),
    b = amplitude * cos(phase)
  for (const part of fish.children) {
    const weights = (part as T.Mesh).morphTargetInfluences!
    weights[0] = a
    weights[1] = b
  }
}
