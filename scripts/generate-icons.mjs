// Generates PWA icons (192 + 512 PNG) with zero dependencies.
// Runs automatically before `npm run build`, so binary icons never need
// to be committed to git.
import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc32 = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}

// Icon 7 "D Mountain" — exact reproduction of the approved SVG design.
function inPolygon(u, v, pts) {
  let inside = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j]
    if ((yi > v) !== (yj > v) && u < ((xj - xi) * (v - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
const cubic = (p0, p1, p2, p3, n = 40) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, m = 1 - t
  return [0, 1].map((k) => m ** 3 * p0[k] + 3 * m * m * t * p1[k] + 3 * m * t * t * p2[k] + t ** 3 * p3[k])
})
const S = (pts) => pts.map(([x, y]) => [x / 512, y / 512])
// M140 96 H252 C356 96 428 168 428 256 C428 344 356 416 252 416 H140 Z
const OUTER = S([[140, 96], [252, 96],
  ...cubic([252, 96], [356, 96], [428, 168], [428, 256]),
  ...cubic([428, 256], [428, 344], [356, 416], [252, 416]),
  [140, 416]])
// Inner counter inset from the D outline so the letter reads clearly at small sizes
const INNER = S([[196, 362], [196, 150], [244, 150],
  ...cubic([244, 150], [316, 150], [372, 198], [372, 256]),
  ...cubic([372, 256], [372, 314], [316, 362], [244, 362])])
const PEAKS = S([[196, 360], [262, 250], [312, 318], [342, 278], [372, 360]])
function pixel(u, v) {
  const t = (u + v) / 2
  let rgb = [11 + 9 * t, 61 + 61 * t, 46 + 44 * t]
  if (inPolygon(u, v, OUTER)) rgb = [255, 255, 255]
  if (inPolygon(u, v, INNER)) rgb = [14, 81, 63]
  if (inPolygon(u, v, PEAKS)) rgb = [255, 255, 255]
  if ((u - 308 / 512) ** 2 + (v - 208 / 512) ** 2 < (24 / 512) ** 2) rgb = [244, 197, 66]
  return rgb
}
function png(size) {
  const raw = Buffer.alloc(size * (size * 3 + 1))
  let o = 0
  const SS = 3
  for (let y = 0; y < size; y++) {
    raw[o++] = 0
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0
      for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
        const [pr, pg, pb] = pixel((x + (sx + 0.5) / SS) / size, (y + (sy + 0.5) / SS) / size)
        r += pr; g += pg; b += pb
      }
      raw[o++] = Math.round(r / (SS * SS)); raw[o++] = Math.round(g / (SS * SS)); raw[o++] = Math.round(b / (SS * SS))
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 2
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ])
}

mkdirSync(new URL('../public/icons/', import.meta.url), { recursive: true })
for (const size of [192, 512]) {
  writeFileSync(new URL(`../public/icons/icon-${size}.png`, import.meta.url), png(size))
}
console.log('icons generated: 192, 512 (D Mountain)')
