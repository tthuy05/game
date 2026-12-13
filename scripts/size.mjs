import { readdirSync, statSync, readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
let total = 0
for (const path of readdirSync('dist', { recursive: true })) {
  const f = 'dist/' + path,
    s = statSync(f)
  if (!s.isFile()) continue
  if (s.size > 5000000) throw Error(f + ' exceeds 5 MB')
  total += gzipSync(readFileSync(f)).length
}
console.log('Transfer estimate (gzip)', Math.round(total / 1024), 'KiB')
if (total > 25000000) throw Error('Over 25 MB')
