import * as T from 'three'
import { random } from '../math'
export function paint(size: number, draw: (c: CanvasRenderingContext2D, r: () => number) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d')!, random(200))
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.anisotropy = 4
  return texture
}
export function grain(kind: 'wood' | 'soil' | 'linen' | 'stone' | 'bark') {
  const tex = paint(512, (c, r) => {
    c.fillStyle = '#deddd6'
    c.fillRect(0, 0, 512, 512)
    const data = c.getImageData(0, 0, 512, 512)
    const noise = Array.from({ length: 256 * 256 }, () => r() - 0.5)
    function sample(x: number, y: number, n: number) {
      const a = Math.floor(x),
        b = Math.floor(y),
        f = x - a,
        g = y - b
      const at = (i: number, j: number) => noise[(i & (n - 1)) + ((j & (n - 1)) << 8)]
      return (
        (at(a, b) * (1 - f) + at(a + 1, b) * f) * (1 - g) +
        (at(a, b + 1) * (1 - f) + at(a + 1, b + 1) * f) * g
      )
    }
    for (let i = 0; i < 512 * 512; i++) {
      let x = i % 512,
        y = i >> 9
      if (kind === 'bark') [x, y] = [y, x]
      const nx = x / 512,
        ny = y / 512
      const field = (n: number) => sample(nx * n, ny * n, n)
      const large = field(4) * 46 + field(16) * 26 + field(32) * 21 + field(128) * 25
      let v = 212 + large + (r() - 0.5) * 55
      if (kind === 'wood' || kind === 'bark') {
        const a = ny * 128 + field(4) * 3 + field(16) * 0.32 + Math.cos(nx * 6.283) * 0.9
        v =
          211 +
          large * 0.55 +
          sample(nx * 8, a, 128) * 62 -
          48 * Math.pow(Math.cos(a * 2.5), 12) +
          (r() - 0.5) * 20
        if (kind === 'bark') v += sample(nx * 12, ny * 32, 32) * 82 - 28
      } else if (kind === 'linen') v += x % 4 < 2 === y % 4 < 2 ? 15 : -21
      for (let j = 0; j < 3; j++) data.data[4 * i + j] = v
    }
    c.putImageData(data, 0, 0)
    if (kind === 'soil' || kind === 'stone')
      for (let j = 0; j < 4200; j++) {
        c.fillStyle = r() > 0.5 ? '#55483244' : '#ffefbf70'
        c.beginPath()
        c.ellipse(r() * 512, r() * 512, r() * 5 + 0.5, r() * 2, r() * 6, 0, 7)
        c.fill()
      }
    if (kind === 'wood')
      for (let j = 0; j < 6; j++) {
        const x = 80 + r() * 350,
          y = 20 + r() * 470
        for (let k = 1; k < 13; k += 1 + r() * 2) {
          c.strokeStyle = '#43281933'
          c.lineWidth = r() * 2
          c.beginPath()
          c.ellipse(x, y, k * 2.6, k, 0, 0, 7)
          c.stroke()
        }
      }
  })
  return tex
}
export function glow() {
  return paint(128, (c) => {
    const g = c.createRadialGradient(64, 64, 1, 64, 64, 64)
    g.addColorStop(0, '#fff')
    g.addColorStop(0.23, '#ffffff75')
    g.addColorStop(1, '#ffffff00')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
}
// Draw drooping branchlets in layers to keep gaps between whorls.
export function pine(style: number) {
  return paint(1024, (c, r) => {
    c.lineCap = 'round'
    const line = (x: number, y: number, a: number, b: number, w: number) => {
      c.lineWidth = w
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(a, b)
      c.stroke()
    }
    c.strokeStyle = '#67594b'
    line(512, 24, 512, 950, 8)
    for (let i = 0; i < 74; i++) {
      const f = i / 74
      const y = 860 - f * (823 + style * 3) + (r() - 0.5) * 16
      const len = (0.54 + 0.46 * r()) * (455 * Math.pow(1 - f, 0.85 + style * 0.18) + 12)
      const side = i % 2 ? 1 : -1
      const incline = r() * 0.46 - 0.14 + 0.09 * style + f * -0.48
      const tone = 96 + r() * 64 + f * 45
      for (let part = 0; part < 2; part++) {
        const l = part ? len * r() * 0.75 : len
        const shade = tone + (part ? 19 : 0)
        c.strokeStyle = 'rgb(' + shade + ',' + shade + ',' + shade + ')'
        let ax = 512,
          ay = y
        for (let j = 0; j <= 34; j++) {
          const t = j / 34,
            x = 512 + side * t * l
          const h = y + l * (incline * t + Math.sin(t * 3.14) * 0.11) + part * 12
          line(ax, ay, x, h, 6 - 4 * t)
          ax = x
          ay = h
          const bend = (0.34 + r() * 0.85) * (1 - t * 0.7) * Math.sqrt(len) * 3.3
          const dx = (0.18 + r() * 0.82) * bend * side,
            dy = (r() < 0.27 ? -0.62 : 1) * bend * (0.3 + r() - 0.55 * f)
          line(x, h, x + dx, h + dy, 3.6)
          for (let k = 0; k < 10; k++) {
            const q = k / 10,
              bx = x + q * dx,
              by = h + q * dy
            line(bx, by, bx + side * (r() * 21 - 5) * (1 - q * 0.5), by + (r() - 0.43) * 32, 1 + r() * 3)
          }
        }
      }
    }
  })
}
