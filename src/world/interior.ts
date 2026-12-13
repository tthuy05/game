import * as T from 'three'
import { random } from '../math'
import { seats } from '../game/spots'
import { floor, terrain, type Collision } from './layout'
import { group, halo, Models, Materials } from './models'
export function housePlant(b: Models, x: number, y: number, z: number, k: number, color = '#bd6747') {
  const m = b.m
  b.rod(x, y + 0.13 * k, z, 0.33 * k, 0.26 * k, color, m.solid)
  b.rod(x, y + 0.26 * k, z, 0.37 * k, 0.069 * k, color, m.solid)
  b.rod(x, y + 0.301 * k, z, 0.31 * k, 0.01 * k, '#432d23')
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4
    b.oval(
      x + 0.14 * k * Math.cos(a),
      y + k * (0.39 + i * 0.016),
      z + 0.14 * k * Math.sin(a),
      0.13 * k,
      0.45 * k,
      0.088 * k,
      i % 2 ? '#668540' : '#8ea450',
      m.solid,
      -0.97 + i * 0.045,
      -a,
    )
  }
}
export function cup(b: Models, x: number, y: number, z: number, tint = '#eacaa1') {
  b.rod(x, y + 0.074, z, 0.146, 0.148, tint, b.m.solid)
  b.rod(x, y + 0.149, z, 0.126, 0.006, '#492918')
  b.oval(x + 0.082, y + 0.086, z, 0.083, 0.082, 0.03, tint)
  b.rod(x, y + 0.01, z, 0.231, 0.012, tint, b.m.solid)
}
export function furniture(scene: T.Scene, m: Materials, c: Collision) {
  const b = new Models(m, scene),
    r = random(97),
    oak = '#99522c',
    dark = '#542f23',
    ivory = '#eed2a0',
    red = '#b94f38',
    iron = '#353237'
  // Loft ties, rafters and ridge pole
  for (let j = 0; j < 5; j++) {
    const z = -0.39 - j * 1.57
    b.box(0, 4.61, z, 10.1, 0.23, 0.2, dark)
    for (const s of [-1, 1]) b.beam(4.98 * s, 4.6, z, 0, 8.34, z, 0.22, dark)
  }
  b.box(0, 8.35, -3.5, 0.28, 0.24, 7, dark)
  b.rod(0, 4.12, -3.48, 0.035, 0.94, iron, m.iron)
  b.rod(0, 3.76, -3.48, 0.68, 0.22, ivory, m.light)
  b.rod(0, 3.87, -3.48, 0.71, 0.04, oak)
  // Bedding and woven runner
  b.soft(-3.47, 1.92, -5.54, 2.4, 0.46, 2.55, dark, m.wood)
  c.add(-3.47, -5.54, 2.41, 2.6)
  b.box(-3.47, 2.27, -6.68, 2.54, 1.22, 0.17, oak)
  b.soft(-3.47, 2.19, -5.46, 2.36, 0.29, 2.34, ivory)
  b.soft(-3.47, 2.31, -5.09, 2.42, 0.29, 1.65, '#53716b')
  for (const s of [-1, 1])
    b.soft(-3.47 + 0.58 * s, 2.46, -6.31, 1.07, 0.24, 0.61, ivory, m.cloth, 0.06 * s)
  b.soft(-3.49, 2.46, -4.69, 2.47, 0.14, 0.59, '#c4653e')
  for (let j = 0; j < 9; j++)
    b.box(-3.49, 2.532, -4.89 + 0.05 * j, 2.29, 0.008, 0.014, j % 2 ? ivory : dark)
  b.box(-1.99, 1.664, -3.17, 3.94, 0.025, 2.7, '#995139', m.cloth)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      b.box(
        -1.99,
        1.679,
        -3.17 + s * (1.09 + i * 0.088),
        3.83,
        0.012,
        0.044,
        i === 1 ? ivory : dark,
        m.cloth,
      )
    for (let i = 0; i < 29; i++)
      b.box(-1.99 + 2.01 * s, 1.668, -4.49 + 0.095 * i, 0.13, 0.012, 0.023, ivory, m.cloth)
  }
  // Stove with masonry surround
  c.add(-4.23, -1.94, 1.39, 2.21)
  b.soft(-4.18, 1.77, -1.92, 1.55, 0.24, 2.35, '#8c7870', m.stone)
  b.box(-4.54, 2.47, -1.9, 0.62, 1.34, 1.93, '#302123', m.iron)
  for (let j = 0; j < 6; j++)
    for (const s of [-1, 1])
      b.soft(
        -4.08,
        1.99 + j * 0.234,
        -1.92 + s * 0.83,
        0.92,
        0.23,
        0.45,
        j % 2 ? '#8b7364' : '#a48a77',
        m.stone,
      )
  b.box(-4.1, 3.39, -1.91, 1.19, 0.22, 2.32, oak)
  b.rod(-4.42, 4.41, -1.92, 0.44, 2.21, iron, m.iron)
  for (let j = 0; j < 4; j++) b.rod(-3.98, 2, -2.39 + j * 0.25, 0.19, 0.66, dark, m.bark, 1.4)
  housePlant(b, -4, 3.49, -1.21, 0.74)
  // Bookcase and individual books
  c.add(-1.02, -6.56, 2.25, 0.63)
  for (let i = 0; i < 5; i++) {
    b.box(-1.02, 1.78 + i * 0.51, -6.56, 2.19, 0.072, 0.58, oak)
    if (i < 4)
      for (let j = 0; j < 13; j++) {
        const h = 0.25 + r() * 0.19
        b.box(
          -1.95 + j * 0.15,
          1.82 + i * 0.51 + h / 2,
          -6.48,
          0.12,
          h,
          0.32,
          [red, ivory, '#416d67', '#b48033', dark][Math.floor(r() * 5)],
          m.cloth,
          (r() - 0.5) * 0.14,
        )
      }
  }
  for (const x of [-2.12, 0.08]) b.box(x, 2.8, -6.55, 0.094, 2.21, 0.57, dark)
  // Writing table and radio
  c.add(2.02, -6.31, 2.81, 1.03)
  b.box(2.02, 2.53, -6.31, 2.82, 0.12, 1.05, oak)
  for (const x of [0.81, 3.24]) for (const z of [-5.99, -6.67]) b.box(x, 2.07, z, 0.12, 0.86, 0.12, dark)
  b.soft(1.22, 2.83, -6.42, 0.71, 0.47, 0.36, '#996342', m.wood)
  b.box(1.1, 2.84, -6.225, 0.33, 0.28, 0.03, '#412d28', m.cloth)
  for (let j = 0; j < 7; j++) b.box(0.97 + j * 0.046, 2.84, -6.2, 0.012, 0.29, 0.013, '#b27e54')
  for (const y of [2.74, 2.94]) b.rod(1.43, y, -6.22, 0.083, 0.08, ivory, m.iron, 0, 1.57)
  const bulb = new T.MeshBasicMaterial()
  b.rod(2.75, 2.87, -6.36, 0.049, 0.54, '#ac812c', m.iron)
  b.rod(2.75, 2.62, -6.36, 0.32, 0.053, dark)
  b.shape(m.log, bulb, '#ffe3a3', 2.75, 3.15, -6.36, 0.53, 0.39, 0.53)
  const glow = halo(scene, m, 2.75, 3.15, -6.36, 1.8)
  // Coffee counter with tiled drawers and enamel pot
  c.add(4.37, -3.5, 1.03, 3.54)
  b.box(4.42, 2.11, -3.5, 0.92, 0.91, 3.54, '#41615a')
  for (let j = 0; j < 4; j++) {
    const z = -4.81 + j * 0.87
    b.box(3.94, 2.11, z, 0.084, 0.78, 0.82, '#60837b')
    b.rod(3.87, 2.31, z, 0.079, 0.091, '#ffba68', m.iron, 1.57)
  }
  b.box(4.36, 2.62, -3.5, 1.08, 0.15, 3.75, oak)
  cup(b, 4.06, 2.7, -3.26)
  cup(b, 4.42, 2.7, -2.92, '#80a4a4')
  housePlant(b, 4.38, 2.7, -2.09, 0.9)
  for (let j = 0; j < 3; j++) {
    b.rod(4.49, 2.91, -4.22 - 0.33 * j, 0.255, 0.43, j % 2 ? ivory : '#5a3627', m.solid)
    b.rod(4.49, 3.13, -4.22 - 0.33 * j, 0.27, 0.058, oak)
  }
  const kettle = group(scene, 4.29, 2.7, -3.8),
    pot = new Models(m, kettle)
  pot.oval(0, 0.22, 0, 0.51, 0.46, 0.51, '#b55539', m.iron)
  pot.rod(0, 0.45, 0, 0.31, 0.067, iron, m.iron)
  pot.rod(0, 0.486, 0, 0.083, 0.089, dark)
  pot.rod(0, 0.284, 0.252, 0.092, 0.39, red, m.iron, 0, 0.79)
  for (let i = 0; i < 18; i++)
    pot.rod(
      0,
      0.4 + 0.295 * Math.sin(i * 0.19),
      0.31 * Math.cos(i * 0.19),
      0.04,
      0.1,
      iron,
      m.iron,
      0,
      -i * 0.19,
    )
  pot.finish()
  const stream = new T.Mesh(
    new T.CylinderGeometry(0.01, 0.006, 1, 8),
    new T.MeshStandardMaterial({ color: 0xffdeab, roughness: 0.13, transparent: true, opacity: 0.8 }),
  )
  stream.visible = false
  scene.add(stream)
  const spoon = group(scene, 4.06, 2.85, -3.26)
  const utensil = new Models(m, spoon)
  utensil.rod(0.03, 0.073, 0, 0.012, 0.24, '#ded4af', m.iron, -0.28)
  utensil.oval(0, -0.032, 0, 0.03, 0.065, 0.014, '#ded4af', m.iron)
  utensil.finish(false)
  spoon.visible = false
  function pour(elapsed: number, stirring: number) {
    spoon.visible = stirring > 0
    if (spoon.visible) {
      spoon.rotation.y = stirring * 13
      spoon.position.set(
        4.06 + 0.029 * Math.cos(spoon.rotation.y),
        2.85 + Math.pow(1 - stirring, 5) * 0.15,
        -3.26 - 0.029 * Math.sin(spoon.rotation.y),
      )
    }
    if (!elapsed && !stream.visible && !kettle.rotation.x) return
    const lift = Math.sin(Math.min(Math.PI, elapsed * 2.1))
    const tilt = 0.89 * lift
    // Track the spout tip as the kettle tips toward the first cup.
    const reach = 0.421 * Math.sin(tilt) + 0.391 * Math.cos(tilt)
    kettle.rotation.x = tilt
    kettle.position.set(4.29 - lift * 0.23, 2.7 + lift * 0.48, -3.8 + lift * (0.54 - reach))
    stream.visible = lift > 0.79
    if (!stream.visible) return
    const dx = kettle.position.x - 4.06,
      dz = kettle.position.z + reach + 3.26
    const dy = kettle.position.y + 0.421 * Math.cos(tilt) - 0.391 * Math.sin(tilt) - 2.85
    stream.position.set(4.06 + dx / 2, 2.85 + dy / 2, -3.26 + dz / 2)
    stream.scale.y = Math.hypot(dx, dy, dz)
    stream.rotation.set(Math.atan2(dz, dy), 0, -Math.atan2(dx, Math.hypot(dy, dz)))
  }
  // Window drapes
  const curtains = [-1, 1].map((s) => {
    const obj = group(scene, 2.8 + 1.12 * s, 3.32, -0.235),
      cloth = new Models(m, obj)
    for (let j = 0; j < 11; j++)
      cloth.box(
        -s * j * 0.03,
        0,
        0.047 * Math.sin(j * 1.56),
        0.049,
        1.91,
        0.084,
        j % 2 ? '#daaa75' : '#ffe4b1',
        m.cloth,
      )
    cloth.finish()
    return obj
  })
  // Cat bed and bowl
  b.soft(-2.85, 1.74, -0.7, 1.17, 0.21, 0.82, '#d99660')
  b.rod(-1.9, 1.715, -0.62, 0.43, 0.13, '#588d86', m.solid)
  b.rod(-1.9, 1.79, -0.62, 0.34, 0.023, '#915836')
  for (const [id, p] of Object.entries(seats)) {
    const h = floor(p.x, p.z),
      w = id === 'lookout' || id === 'log' ? 2.5 : 1.19
    const obj = group(scene, p.x, h, p.z)
    obj.rotation.y = p.yaw
    const seat = new Models(m, obj)
    for (const s of [-1, 1])
      for (const u of [-1, 1]) seat.box(s * w * 0.41, 0.23, u * 0.34, 0.105, 0.46, 0.11, dark)
    seat.box(0, 0.45, 0, w, 0.12, 0.87, oak)
    for (let j = 0; j < 3; j++)
      seat.box(0, 0.68 + 0.19 * j, -0.42 - j * 0.038, w, 0.16, 0.13, oak, m.wood, 0, 0, -0.17)
    if (id === 'reading' || id === 'porchSeat') {
      seat.soft(0, 0.568, 0, w, 0.147, 0.88, id === 'reading' ? red : '#42716d')
      seat.soft(0, 0.89, -0.348, w, 0.68, 0.24, id === 'reading' ? red : '#42716d')
      for (const s of [-1, 1]) seat.box(w * s * 0.46, 0.81, 0, 0.13, 0.12, 0.93, oak)
    }
    c.add(p.x, p.z, w, 0.99)
    seat.finish()
  }
  for (const [x, z] of [
    [-7.04, -12],
    [25, -36],
    [-25, -32],
    [0, -59],
  ]) {
    const y = terrain(x + 2, z)
    b.rod(x + 2, y + 0.61, z, 0.15, 1.45, dark)
    b.box(x + 2, y + 1.21, z, 1.42, 0.27, 0.122, oak)
    b.beam(x + 1.94, y + 1.21, z + 0.08, x + 2.45, y + 1.21, z + 0.08, 0.033, ivory)
    for (const d of [-1, 1])
      b.beam(x + 2.45, y + 1.21, z + 0.08, x + 2.29, y + 1.21 + d * 0.091, z + 0.08, 0.034, ivory)
  }
  // Clock and a pocket of afternoon light above the bookcase.
  b.rod(-1.15, 4.25, -6.78, 0.63, 0.105, dark, m.wood, 0, Math.PI / 2)
  b.rod(-1.15, 4.25, -6.71, 0.55, 0.046, ivory, m.solid, 0, Math.PI / 2)
  b.beam(-1.15, 4.25, -6.673, -1.31, 4.35, -6.673, 0.022, dark)
  b.beam(-1.15, 4.25, -6.673, -1.06, 4.44, -6.673, 0.018, dark)
  for (let i = 0; i < 12; i++)
    b.oval(
      -1.15 + 0.233 * Math.sin(i * 0.524),
      4.25 + 0.233 * Math.cos(i * 0.524),
      -6.677,
      0.019,
      0.019,
      0.015,
      dark,
    )
  housePlant(b, -4.42, 1.65, 1.96, 1.35)
  housePlant(b, 4.51, 1.65, 1.99, 1.19, '#bf865a')
  b.finish()
  const lamp = new T.PointLight(0xffba64, 17, 9, 1.55)
  lamp.position.set(2.49, 3.29, -5.93)
  const pendant = new T.PointLight(0xffc47f, 19, 8, 1.7)
  pendant.position.set(0, 3.56, -3.5)
  scene.add(lamp, pendant)
  return { lamp, bulb, glow, curtains, pour, pendant }
}
