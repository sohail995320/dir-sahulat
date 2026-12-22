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

// Icon 7 "D Mountain": white letter D on emerald gradient, Dir peaks + gold sun inside.
function inPolygon(u, v, pts) {
  let inside = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j]
    if ((yi > v) !== (yj > v) && u < ((xj - xi) * (v - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
function pixel(u0, v0) {
  // maskable safe-zone padding
  const u = 0.5 + (u0 - 0.5) / 0.92, v = 0.5 + (v0 - 0.5) / 0.92
  const t = (u0 + v0) / 2
  let rgb = [11 + 9 * t, 61 + 61 * t, 46 + 44 * t] // emerald gradient
  const inD = (x0, stem, cy, ry, rx) => u >= x0 && v >= cy - ry && v <= cy + ry &&
    (u <= stem || ((u - stem) / rx) ** 2 + ((v - cy) / ry) ** 2 <= 1)
  if (inD(0.27, 0.42, 0.5, 0.315, 0.42)) rgb = [255, 255, 255] // white D
  if (inD(0.405, 0.48, 0.5, 0.20, 0.24)) rgb = [14, 81, 63] // inner counter
  const peaks = [[0.405, 0.70], [0.512, 0.50], [0.595, 0.615], [0.645, 0.555], [0.70, 0.70]]
  if (inPolygon(u, v, peaks)) rgb = [255, 255, 255]
  if ((u - 0.615) ** 2 + (v - 0.40) ** 2 < 0.045 ** 2) rgb = [244, 197, 66] // gold sun
  return rgb
}
function png(size) {
  const raw = Buffer.alloc(size * (size * 3 + 1))
  let o = 0
  const SS = 3 // supersampling for smooth edges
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
