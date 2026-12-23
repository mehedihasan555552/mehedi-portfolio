/** Draws every icon in public/ from the monogram, so they always match. Run with `npm run icons`. */
import fs from 'node:fs/promises'
import sharp from 'sharp'

const mark = (size, { radius = 0, width = 0.68 } = {}) => {
  const w = size * width
  const scale = w / 44
  const x = (size - w) / 2
  const y = (size - 24 * scale) / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="#072933"/><g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(4)})"><path fill="#e6f3f4" d="M0 23V1h4.4L12 13.7 19.6 1H24v22h-4.2V8.7L13.2 19.6h-2.4L4.2 8.7V23H0ZM27 1h4.4v8.8h8.2V1H44v22h-4.4v-9H31.4v9H27V1Z"/><circle cx="35.5" cy="4" r="3" fill="#f7ca70"/></g></svg>`
}
const png = (size, options) => sharp(Buffer.from(mark(size, options))).png({ palette: true, effort: 10 }).toBuffer()

await fs.writeFile('public/favicon.svg', mark(64, { radius: 12, width: 0.74 }))
await fs.writeFile('public/icon.png', await png(512, { width: 0.6 }))
await fs.writeFile('public/icon-192.png', await png(192, { width: 0.6 }))
await fs.writeFile('public/apple-icon.png', await png(180, { width: 0.66 }))
for (const name of ['icon-32.png', 'favicon-32.png']) await fs.writeFile(`public/${name}`, await png(32, { width: 0.8 }))

// An .ico file is a small header followed by ordinary PNG images.
const sizes = [16, 32, 48]
const images = await Promise.all(sizes.map(s => png(s, { width: 0.84 })))
const header = Buffer.alloc(6 + 16 * sizes.length)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(sizes.length, 4)
let offset = header.length
images.forEach((image, i) => {
  const at = 6 + 16 * i
  header.writeUInt8(sizes[i], at)
  header.writeUInt8(sizes[i], at + 1)
  header.writeUInt16LE(1, at + 4)
  header.writeUInt16LE(32, at + 6)
  header.writeUInt32LE(image.length, at + 8)
  header.writeUInt32LE(offset, at + 12)
  offset += image.length
})
await fs.writeFile('public/favicon.ico', Buffer.concat([header, ...images]))
