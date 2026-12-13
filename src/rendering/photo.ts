import type { Engine } from '../engine'
import type { Save } from '../game/state'
import { metadata, type Photo } from '../storage/store'
import { landmarks, places } from '../game/spots'
export const filters: Record<string, string> = {
  natural: 'none',
  golden: 'sepia(.24) saturate(1.22)',
  cool: 'hue-rotate(13deg) saturate(.7) brightness(1.09)',
  warm: 'sepia(.38) contrast(1.08)',
  mono: 'grayscale(1) contrast(1.08)',
}
export function locationId(x: number, z: number) {
  const index = landmarks.findIndex(([a, b]) => Math.hypot(a - x, b - z) < 8)
  return places[index] ?? 'cabin'
}
function encode(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((yes, no) =>
    canvas.toBlob((blob) => (blob ? yes(blob) : no(Error('encoding'))), 'image/jpeg', quality),
  )
}
export async function capture(engine: Engine, s: Save, filter: string): Promise<Photo> {
  const { renderer, camera } = engine,
    source = renderer.domElement
  const spot = locationId(camera.position.x, camera.position.z)
  const details = metadata(s, spot)
  engine.render()
  const pic = document.createElement('canvas')
  pic.width = source.width
  pic.height = source.height
  const ctx = pic.getContext('2d')!
  ctx.filter = filters[filter]
  ctx.drawImage(source, 0, 0)
  const small = document.createElement('canvas')
  small.width = 280
  small.height = Math.round((280 * pic.height) / pic.width)
  small.getContext('2d')!.drawImage(pic, 0, 0, small.width, small.height)
  const [image, thumb] = await Promise.all([encode(pic, 0.94), encode(small, 0.77)])
  return { ...details, image, thumb }
}
export class ObjectUrls {
  private urls: string[] = []
  add(blob: Blob) {
    const url = URL.createObjectURL(blob)
    this.urls.push(url)
    return url
  }
  clear() {
    this.urls.forEach((url) => URL.revokeObjectURL(url))
    this.urls = []
  }
}
