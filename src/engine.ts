import { PerspectiveCamera, Scene, WebGLRenderer, ACESFilmicToneMapping, PCFShadowMap } from 'three'
export class Engine {
  readonly scene = new Scene()
  readonly camera = new PerspectiveCamera(69, 1, 0.045, 310)
  readonly renderer: WebGLRenderer
  private signal = new AbortController()
  private frame = 0
  private last = 0
  private lag = 0
  scale = 1
  dpr = 1.4
  cap = 60
  probe?: (ms: number) => void
  constructor(canvas: HTMLCanvasElement, loss: () => void) {
    const context = canvas.getContext('webgl2', {
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    })
    if (!context) throw Error('WebGL2')
    const opts = { signal: this.signal.signal }
    canvas.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault()
        cancelAnimationFrame(this.frame)
        loss()
      },
      opts,
    )
    this.renderer = new WebGLRenderer({ canvas, context, antialias: true })
    this.renderer.toneMapping = ACESFilmicToneMapping
    this.renderer.shadowMap.type = PCFShadowMap
    this.resize()
    window.addEventListener('resize', this.resize, opts)
  }
  resize = () => {
    this.renderer.setPixelRatio(Math.min(this.dpr, devicePixelRatio) * this.scale)
    this.renderer.setSize(innerWidth, innerHeight, false)
    this.camera.aspect = innerWidth / innerHeight
    this.camera.updateProjectionMatrix()
  }
  start(step: (dt: number) => void, draw: (dt: number) => void) {
    cancelAnimationFrame(this.frame)
    const loop = (now: number) => {
      this.frame = requestAnimationFrame(loop)
      if (document.hidden) {
        this.last = now
        return
      }
      if (now - this.last < 1000 / this.cap - 1) return
      const dt = Math.min(0.125, (now - this.last) / 1000)
      this.last = now
      this.lag += dt
      while (this.lag >= 1 / 60) {
        this.lag -= 1 / 60
        step(1 / 60)
      }
      if (import.meta.env.DEV) {
        this.renderer.info.autoReset = false
        this.renderer.info.reset()
      }
      draw(dt)
      this.render()
      if (import.meta.env.DEV) this.probe?.(performance.now())
    }
    this.frame = requestAnimationFrame(loop)
  }
  render() {
    this.renderer.render(this.scene, this.camera)
  }
  dispose() {
    cancelAnimationFrame(this.frame)
    this.signal.abort()
    this.renderer.dispose()
  }
}
