import { assets } from '../src/assets/manifest.ts'
import { statSync, readFileSync } from 'node:fs'
const ids = new Set()
for (const asset of assets) {
  const url = new URL('../src/assets/' + asset.path, import.meta.url)
  if (ids.has(asset.id) || !asset.reviewed || !asset.license || !asset.origin || !statSync(url).size)
    throw Error('Invalid asset ' + asset.id)
  ids.add(asset.id)
}
const shipped = new URL('../public/three-LICENSE.txt', import.meta.url)
if (
  !readFileSync(shipped).equals(readFileSync(new URL('../node_modules/three/LICENSE', import.meta.url)))
)
  throw Error('Update the packaged Three.js notice')
console.log(ids.size, 'asset families checked')
