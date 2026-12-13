export const presets = {
  low: {
    scale: 0.67,
    dpr: 1,
    shadows: 0,
    density: 0.26,
    range: 83,
    reflections: 0,
    effects: false,
    cap: 30,
  },
  balanced: {
    scale: 1,
    dpr: 1.35,
    shadows: 2048,
    density: 0.68,
    range: 145,
    reflections: 640,
    effects: true,
    cap: 60,
  },
  high: {
    scale: 1,
    dpr: 1.5,
    shadows: 2048,
    density: 0.84,
    range: 173,
    reflections: 960,
    effects: true,
    cap: 60,
  },
  ultra: {
    scale: 1,
    dpr: 2,
    shadows: 4096,
    density: 1,
    range: 192,
    reflections: 1280,
    effects: true,
    cap: 90,
  },
  print: {
    scale: 1.36,
    dpr: 2,
    shadows: 4096,
    density: 1,
    range: 207,
    reflections: 1792,
    effects: true,
    cap: 30,
  },
}
export type Quality = typeof presets.balanced
export type Preset = keyof typeof presets
export function economical(gl: WebGLRenderingContext | WebGL2RenderingContext) {
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  return (
    (navigator.maxTouchPoints > 0 && innerWidth < 1100) ||
    (!!info && /swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)))
  )
}
