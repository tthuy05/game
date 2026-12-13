import './style.css'
import { Materials } from './world/models'
import { Forest } from './world/forest'
import { buildCabin } from './world/cabin'
import { Sky } from './rendering/sky'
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
  const m = new Materials(),
    sky = new Sky(engine),
    forest = new Forest(engine.scene, m, world, 727)
  buildCabin(engine.scene, m, world)
  forest.quality(0.72)
  engine.renderer.toneMappingExposure = 1.14
  let t = 0
  let frames = 0
  const started = performance.now()
  engine.start(
    (dt) => input.step(dt),
    (dt) => {
      t += dt
      const { x, z, pitch, yaw } = input.pose
      engine.camera.position.set(x, input.eye + 1.64, z)
      engine.camera.rotation.set(pitch, Math.PI + yaw, 0, 'YXZ')
      if (mode === 'menu') {
        engine.camera.position.set(-8, 3.1, 12)
        engine.camera.lookAt(-6, 3.8, 0.5)
      }
      if (import.meta.env.DEV) {
        const test = new URLSearchParams(location.search).get('cam')
        if (test) {
          const [a, b, c, d, e, f] = test.split(',').map(Number)
          engine.camera.position.set(a, b, c)
          engine.camera.lookAt(d, e, f)
        }
      }
      const p = engine.camera.position
      forest.update(t, p.x, p.z, 0.3, 150)
      sky.update(t, mode === 'menu' ? 17.3 : 8.55, 0.25, 0, 0.04)
      if (import.meta.env.DEV && ++frames === 120)
        console.info(
          '120 renders including first shader compile',
          performance.now() - started,
          engine.renderer.info.render,
        )
      if (import.meta.env.DEV) canvas.dataset.position = JSON.stringify(input.pose)
    },
  )
  window.addEventListener('pagehide', (e) => {
    if (!e.persisted) {
      input.dispose()
      sky.dispose()
      engine.dispose()
    }
  })
} catch (e) {
  console.error(e)
  recovery()
}
