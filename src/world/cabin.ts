import * as T from 'three'
import { random } from '../math'
import { group, halo, Models, Materials } from './models'
import { terrain, shoreSpot, plots, type Collision } from './layout'
const trim = '#513024',
  beam = '#794329',
  oak = '#b06a3e',
  iron = '#393432'
export function lantern(p: Models, x: number, y: number, z: number, lit: T.Material = p.m.light) {
  p.rod(x, y, z, 0.19, 0.33, '#ffdf93', lit)
  for (const s of [-1, 1]) {
    p.rod(x, y + s * 0.185, z, 0.25, 0.055, iron, p.m.iron)
    for (const u of [-1, 1]) p.rod(x + s * 0.084, y, z + u * 0.084, 0.019, 0.32, iron, p.m.iron)
  }
  p.rod(x, y + 0.25, z, 0.125, 0.08, '#995128', p.m.iron)
  return halo(p.root, p.m, x, y, z, 1.6)
}
export function buildCabin(scene: T.Scene, m: Materials, c: Collision) {
  const r = random(27),
    p = new Models(m, scene)
  const timber = () => new T.Color(oak).multiplyScalar(0.82 + r() * 0.33)
  p.box(0, 1.29, -2.2, 10.22, 0.48, 9.75, '#554033', m.stone)
  for (let i = 0; i < 46; i++) p.box(0, 1.57, -7.07 + i * 0.212, 10.36, 0.16, 0.209, timber())
  for (let j = 0; j < 3; j++) p.box(0, 1.42 - j * 0.15, 2.9 + 0.4 * j, 3.12, 0.16, 0.4, timber())
  for (let j = 0; j < 15; j++) {
    const y = 1.75 + j * 0.2,
      win = j >= 4 && j < 12
    p.box(0, y, -7, 10.4, 0.199, 0.25, timber())
    if (j >= 13) p.box(0, y, 0, 1.7, 0.199, 0.25, timber())
    for (const s of [-1, 1]) {
      if (win) {
        for (const a of [1.25, 4.55]) p.box(s * a, y, 0, a < 2 ? 0.9 : 1.3, 0.199, 0.25, timber())
        for (const a of [-5.88, -1.12]) p.box(5 * s, y, a, 0.24, 0.199, 2.46, timber())
      } else {
        p.box(3 * s, y, 0, 4.4, 0.199, 0.25, timber())
        p.box(5 * s, y, -3.5, 0.24, 0.199, 7.22, timber())
      }
    }
  }
  // Planked gables below the two roof planes
  for (let j = 0; j < 21; j++)
    for (const z of [0, -7])
      p.box(0, 4.745 + j * 0.19, z, Math.max(0.12, 10.45 - j * 0.505), 0.19, 0.22, timber())
  for (const s of [-1, 1]) {
    for (const z of [0, -7, 2.48]) p.box(s * 4.98, 3.08, z, 0.29, 3.19, 0.29, beam)
    for (const a of [1.58, 4.96]) {
      p.box(s * a, 2.96, 2.49, 0.22, 2.74, 0.22, beam)
      p.beam(s * a, 3.38, 2.49, s * (a + (a > 3 ? -0.79 : 0.79)), 4.21, 2.49, 0.16, beam)
    }
    for (let i = 0; i < 10; i++) p.box(s * (1.78 + i * 0.33), 2.15, 2.51, 0.095, 1, 0.095, beam)
    for (const y of [1.8, 2.63]) {
      p.box(s * 3.3, y, 2.5, 3.42, 0.135, 0.2, oak)
      p.box(s * 4.98, y, 1.28, 0.22, 0.135, 2.5, oak)
    }
    const pitch = -s * Math.atan(0.75)
    p.box(s * 2.94, 6.38, -3.5, 7.45, 0.23, 8.96, trim, m.wood, pitch)
    for (let i = 0; i < 25; i++) {
      const x = 0.12 + i * 0.239
      p.box(
        s * x,
        8.77 - 0.75 * x,
        -3.5,
        0.34,
        0.14,
        9.08,
        ['#364441', '#414344', '#424443', '#3e4842'][i % 4],
        m.wood,
        pitch,
      )
    }
    for (const z of [0.99, -7.99]) p.box(s * 2.95, 6.43, z, 7.55, 0.34, 0.21, beam, m.wood, pitch)
    for (let j = 0; j < 10; j++)
      p.box(s * 5.47, 4.37, -7.68 + j * 0.93, 0.87, 0.17, 0.17, beam, m.wood, pitch)
    p.box(s * 0.83, 2.96, 0, 0.18, 2.64, 0.39, trim)
    for (const side of [false, true]) {
      const pane = (
        x: number,
        y: number,
        z: number,
        w: number,
        h: number,
        d: number,
        t: string,
        mat: T.Material = m.wood,
      ) => {
        if (side) p.box(s * (5 + z), y, x - 3.5, d, h, w, t, mat)
        else p.box(2.8 * s + x, y, z, w, h, d, t, mat)
      }
      pane(0, 3.25, 0, 2.24, 1.6, 0.024, '#fce7ce', m.glass)
      for (const x of [-1.13, 1.13]) pane(x, 3.25, 0, 0.15, 1.87, 0.36, trim)
      for (const y of [2.42, 4.07]) pane(0, y, 0, 2.47, 0.14, 0.42, beam)
      for (const x of [-0.41, 0.41]) pane(x, 3.25, 0, 0.056, 1.6, 0.11, trim)
      pane(0, 3.25, 0, 2.3, 0.055, 0.11, trim)
    }
  }
  p.box(0, 4.24, 0, 2.02, 0.2, 0.44, beam)
  p.box(0, 4.16, 2.5, 10.5, 0.26, 0.27, trim)
  p.box(0, 4.74, 1.56, 11.3, 0.17, 3.57, '#3b4543', m.wood, 0, 0, 0.32)
  for (let i = -12; i <= 12; i++)
    p.box(i * 0.465, 4.8, 1.56, 0.063, 0.16, 3.58, '#37403d', m.iron, 0, 0, 0.32)
  for (const z of [0.17, -7.17]) {
    p.box(0, 4.65, z, 10.4, 0.24, 0.2, beam)
    p.box(0, 6.48, z, 0.2, 3.8, 0.21, trim)
    for (const s of [-1, 1]) p.beam(s * 3.87, 4.63, z, 0, 7.69, z, 0.19, beam)
  }
  // Round attic window with brass rim
  p.rod(0, 6.42, 0.24, 1.52, 0.23, trim, m.wood, 0, Math.PI / 2)
  p.rod(0, 6.42, 0.38, 1.27, 0.07, '#ffc575', m.light, 0, Math.PI / 2)
  p.box(0, 6.42, 0.44, 1.32, 0.07, 0.1, trim)
  p.box(0, 6.42, 0.44, 0.07, 1.32, 0.1, trim)
  halo(scene, m, 0, 6.42, 0.51, 3)
  for (let i = 0; i < 21; i++)
    p.box(-3.62, 4.89 + i * 0.17, -5.94, 1 + r() * 0.06, 0.166, 1.07, '#75675b', m.stone)
  p.box(-3.62, 8.51, -5.94, 1.27, 0.2, 1.27, '#49423c', m.stone)
  const door = group(scene, -0.77, 1.65, 0),
    d = new Models(m, door)
  for (let i = 0; i < 8; i++) d.box(0.096 + i * 0.192, 1.27, 0, 0.19, 2.54, 0.1, '#38605a')
  for (const y of [0.25, 1.31, 2.25]) d.box(0.77, y, 0, 1.54, 0.16, 0.146, '#27443b')
  for (const s of [-1, 1]) d.oval(1.33, 1.1, 0.115 * s, 0.116, 0.116, 0.12, '#ffbe65', m.iron)
  d.finish()
  const porchBulb = new T.MeshBasicMaterial()
  const lights = [-1, 1].map((s) => lantern(p, s * 1.55, 3.33, 2.68, porchBulb))
  for (let i = -16; i <= 16; i++) {
    const x = i * 0.29,
      y = 3.83 + 0.24 * Math.pow(Math.sin(x * 1.06), 2)
    p.rod(x, y, 2.7, 0.017, 0.17, iron)
    p.oval(x, y - 0.1, 2.7, 0.078, 0.113, 0.078, '#ffe2a1', porchBulb)
    lights.push(halo(scene, m, x, y - 0.11, 2.77, 0.63))
  }
  p.finish()
  const porch = new T.PointLight(0xffad5c, 11, 8, 1.6)
  porch.position.set(0.2, 3.55, 1.55)
  scene.add(porch)
  const rods = outdoors(scene, m, c)
  return { porch, door, porchBulb, lights, rods }
}
function outdoors(scene: T.Scene, m: Materials, c: Collision) {
  const p = new Models(m, scene),
    r = random(410)
  for (let j = 0; j < 60; j++)
    p.box(
      3,
      0.393,
      22.125 + j * 0.25,
      3.36,
      0.174,
      0.244,
      new T.Color('#a67d57').multiplyScalar(0.7 + 0.45 * r()),
    )
  p.box(3, 0.26, 21.74, 3.36, 0.14, 0.52, beam)
  for (const x of [1.43, 4.57])
    for (let j = 0; j <= 5; j++) {
      const z = 22.19 + j * 2.91
      p.rod(x, -0.84, z, 0.245, 3.51, trim, m.bark)
      p.rod(x, 0.924, z, 0.25, 0.026, oak)
      c.add(x, z, 0.18, 0.18)
      for (let i = 0; i < 4; i++) p.rod(x, 0.82 - i * 0.035, z, 0.263, 0.031, '#c6a779', m.cloth)
      if (j === 5) lantern(p, x, 1.15, z)
    }
  for (const { x, z } of plots) {
    p.box(x, 1.17, z, 1.52, 0.24, 1.5, '#614029', m.stone)
    for (const s of [-1, 1]) {
      p.box(x + s * 0.8, 1.23, z, 0.1, 0.36, 1.7, oak)
      p.box(x, 1.23, z + s * 0.8, 1.52, 0.36, 0.1, oak)
    }
  }
  for (let i = 0; i < 11; i++)
    for (const side of [true, false]) {
      const x = side ? 14 : 14 - i * 0.7,
        z = side ? 2 - i * 0.84 : -6.4
      p.box(x, 1.46, z, 0.124, 1.07, 0.126, beam)
      for (const y of [1.38, 1.81]) p.box(x, y, z, side ? 0.09 : 0.74, 0.12, side ? 0.86 : 0.09, oak)
    }
  c.add(14, -2.2, 0.14, 9)
  c.add(10.5, -6.4, 7, 0.14)
  const rods = [{ x: 3, z: 36.53 }, shoreSpot].map((pt) => {
    const stand = group(scene)
    const p = new Models(m, stand)
    const y = pt.x > 0 ? 0.48 : terrain(pt.x, pt.z)
    p.rod(pt.x + 0.26, y + 0.7, pt.z, 0.044, 2.62, '#593826', m.wood, 0, 0.82)
    p.rod(pt.x + 0.26, y + 0.23, pt.z - 0.52, 0.093, 0.75, '#362f24', m.iron, 0, 0.82)
    p.rod(pt.x + 0.19, y + 0.5, pt.z - 0.26, 0.18, 0.1, '#c6aa78', m.iron, Math.PI / 2)
    p.finish()
    return stand
  })
  for (let j = 0; j < 24; j++) {
    const a = j * 0.2618
    p.shape(
      m.rock,
      m.stone,
      '#847467',
      13 + Math.cos(a) * 0.89,
      terrain(13, 14) + 0.12,
      14 + Math.sin(a) * 0.89,
      0.37,
      0.34,
      0.42,
      a,
      0,
      r(),
    )
  }
  for (let j = 0; j < 9; j++)
    p.rod(
      12.9 + r() * 0.3,
      terrain(13, 14) + 0.17,
      13.7 + 0.08 * j,
      0.17,
      1.29,
      '#533a29',
      m.bark,
      1.46 + 0.3 * r(),
    )
  c.add(13, 14, 1.65, 1.65)
  for (const x of [-10.1, -7.9]) for (const z of [3.45, 4.55]) p.box(x, 2, z, 0.13, 1.96, 0.13, beam)
  p.box(-9, 3, 4, 2.9, 0.18, 1.7, trim, m.wood, 0, 0, 0.16)
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 9; i++) {
      const x = -10 + 0.237 * i + 0.1 * (j % 2),
        y = 1.17 + j * 0.212,
        z = 4 + r() * 0.18
      p.rod(x, y, z, 0.238, 1.12, trim, m.bark, 0, Math.PI / 2)
      p.rod(x, y, z + 0.57, 0.204, 0.025, '#d99c62', m.wood, 0, Math.PI / 2)
    }
  c.add(-9, 4, 2.4, 1.3)
  p.finish()
  return rods
}
