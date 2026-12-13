import './style.css'
import { Color, GridHelper } from 'three'
import { Engine } from './engine'
import { Input, type Mode } from './player'
import { Collision, structure } from './world/layout'
const ui = document.querySelector('main')!
const canvas = document.createElement('canvas')
document.body.prepend(canvas)
function recovery() {
  ui.innerHTML =
    '<section>WebGL2 không khả dụng. Bật tăng tốc đồ họa rồi thử lại.<br><button>Thử lại</button></section>'
  ui.querySelector('button')!.onclick = () => location.reload()
}
try {
  const engine = new Engine(canvas, recovery)
  const world = new Collision()
  structure(world)
  let mode: Mode = 'menu'
  const input = new Input(
    canvas,
    world,
    () => mode,
    (key) => {
      if (['Escape', 'blur', 'unlock'].includes(key) && mode === 'play') panel('pause')
    },
  )
  function panel(next: Mode) {
    mode = next
    input.unlock()
    ui.innerHTML =
      mode === 'play'
        ? ''
        : `<section><h1>Little Cabin</h1><button>${mode === 'menu' ? 'Bắt đầu' : 'Tiếp tục'}</button></section>`
    const button = ui.querySelector('button')
    if (button) button.onclick = () => panel('play')
  }
  panel('menu')
  engine.scene.background = new Color('#7796a1')
  engine.scene.add(new GridHelper(150, 150, 0x446655, 0x425851))
  engine.start(
    (dt) => input.step(dt),
    () => {
      const { x, z, pitch, yaw } = input.pose
      engine.camera.position.set(x, input.eye + 1.64, z)
      engine.camera.rotation.set(pitch, Math.PI + yaw, 0, 'YXZ')
      if (import.meta.env.DEV) canvas.dataset.position = JSON.stringify(input.pose)
    },
  )
  window.addEventListener('pagehide', (e) => {
    if (!e.persisted) {
      input.dispose()
      engine.dispose()
    }
  })
} catch (e) {
  console.error(e)
  recovery()
}
