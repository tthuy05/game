import * as T from 'three'
import { group, Models, Materials } from './models'
import { plots } from './layout'
import { plants, type Save } from '../game/state'
import { stage } from '../game/garden'
import { now } from '../game/time'
const { sin, cos } = Math
function crop(m: Materials, id: string) {
  const model = new T.Group(),
    stalk = new Models(m, model)
  const top = group(model),
    flower = new Models(m, top)
  for (const [i, x, z] of [
    [0, 0, 0],
    [1, -0.41, 0.31],
    [2, 0.39, -0.32],
    [3, -0.37, -0.44],
    [4, 0.43, 0.4],
  ]) {
    const h = [0.52, 0.68, 1.38, 0.54, 0.38, 0.63][plants.indexOf(id)] * (0.86 + 0.14 * cos(i))
    stalk.rod(x, h / 2, z, 0.022, h, '#4b772a', m.solid)
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4
      stalk.oval(
        x + 0.082 * cos(a),
        z * 0 + 0.08 + j * h * 0.096,
        z + 0.082 * sin(a),
        0.114,
        0.257,
        0.057,
        j % 2 ? '#7eae36' : '#477c36',
        m.solid,
        -0.98,
        -a,
      )
    }
    if (id === 'lavender' || id === 'mint') {
      for (let j = 0; j < 10; j++)
        flower.oval(
          x + 0.022 * cos(j * 2),
          h - 0.1 + j * 0.024,
          z + 0.022 * sin(j * 2),
          0.064,
          0.075,
          0.057,
          id === 'lavender' ? '#ae7ee3' : '#9fc84d',
        )
    } else if (id === 'berry') {
      for (let j = 0; j < 3; j++)
        flower.oval(
          x + 0.09 * cos(j * 2),
          h - 0.05,
          z + 0.09 * sin(j * 2),
          0.118,
          0.148,
          0.123,
          '#d53337',
        )
    } else {
      const s = id === 'sunflower' ? 1.84 : 1
      for (let j = 0; j < 10; j++) {
        const a = j * 0.628
        flower.oval(
          x + cos(a) * 0.065 * s,
          h + sin(a) * 0.065 * s,
          z,
          0.095 * s,
          0.045 * s,
          0.035 * s,
          id === 'sunflower' ? '#ffc52d' : id === 'aster' ? '#ce8def' : '#fffde1',
          m.solid,
          a,
        )
      }
      flower.oval(
        x,
        h,
        z + 0.01,
        0.088 * s,
        0.088 * s,
        0.066 * s,
        id === 'sunflower' ? '#82380a' : '#ffb028',
      )
    }
  }
  stalk.finish()
  flower.finish()
  return model
}
export class Garden {
  private beds
  private drops
  until = 0
  constructor(scene: T.Scene, m: Materials) {
    const templates = plants.map((id) => crop(m, id))
    this.beds = plots.map((p) => {
      const g = group(scene, p.x, 1.29, p.z)
      const dirt = new T.Mesh(m.box, new T.MeshStandardMaterial({ map: m.stone.map }))
      dirt.scale.set(1.51, 0.016, 1.5)
      dirt.receiveShadow = true
      g.add(dirt)
      const models = templates.map((obj) => {
        const copy = obj.clone()
        g.add(copy)
        return copy
      })
      return { models, dirt }
    })
    this.drops = group(scene)
    const b = new Models(m, this.drops)
    for (let j = 0; j < 28; j++)
      b.oval(
        0.38 * cos(5 * j),
        0.3 * sin(j * 4),
        0.36 * sin(j * 5),
        0.02,
        0.065,
        0.024,
        '#bdefff',
        m.light,
      )
    b.finish(false)
    const can = new Models(m, scene)
    can.rod(7, 1.28, 1, 0.43, 0.46, '#659996', m.iron)
    can.rod(7.32, 1.36, 1, 0.102, 0.61, '#659996', m.iron, -0.86)
    can.rod(7.55, 1.57, 1, 0.195, 0.063, '#6c8778', m.iron, -0.86)
    can.finish()
  }
  pour(id: string, t: number) {
    const p = plots.find((p) => p.id === id)!
    this.until = t + 1.28
    this.drops.position.set(p.x, 2, p.z)
  }
  update(s: Save, t: number) {
    this.drops.visible = t < this.until
    this.drops.position.y = 1.57 + (((this.until - t) * 2.5) % 1)
    for (let i = 0; i < plots.length; i++) {
      const p = s.garden[i],
        n = stage(p),
        b = this.beds[i]
      b.dirt.material.color.set(
        (p.watered >= 0 && now(s) - p.watered < 720) || s.sky.rain > 0.2 ? '#38231d' : '#875738',
      )
      b.models.forEach((obj, j) => {
        obj.visible = p.seed === plants[j]
        if (!obj.visible) return
        obj.scale.setScalar([0, 0.14, 0.36, 0.75, 1][n])
        obj.rotation.y = p.variant * 0.51
        obj.children[0].visible = n === 4
      })
    }
  }
}
