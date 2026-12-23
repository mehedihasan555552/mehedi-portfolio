/**
 * Builds the small, modern copies of the two bundled photographs.
 * Run `npm run images` after replacing a source file in public/images/.
 */
import sharp from 'sharp'

const OUT = 'src/assets'

/** The portrait has no headroom, so the plain blurred backdrop above the hair is extended upward. */
async function portrait() {
  const src = 'public/images/professional-mehedi.png'
  const { width, height } = await sharp(src).metadata()
  const headroom = 190
  const strip = await sharp(src)
    .extract({ left: 0, top: 0, width, height: 6 })
    .resize(width, headroom + 6, { fit: 'fill' })
    .blur(3)
    .toBuffer()
  const tall = await sharp({ create: { width, height: height + headroom, channels: 3, background: '#dfe8ef' } })
    .composite([
      { input: await sharp(src).toBuffer(), top: headroom, left: 0 },
      { input: strip, top: 0, left: 0 },
    ])
    .png()
    .toBuffer()
  // Square crop, head and shoulders, for the round opening.
  const square = await sharp(tall).extract({ left: 0, top: 0, width, height: width }).toBuffer()
  for (const w of [420, 760, 1120]) {
    await sharp(square).resize(w).avif({ quality: 54, effort: 7 }).toFile(`${OUT}/portrait-${w}.avif`)
  }
  await sharp(square).resize(760).webp({ quality: 78 }).toFile(`${OUT}/portrait-760.webp`)
  await sharp(square).resize(112).webp({ quality: 80 }).toFile(`${OUT}/portrait-112.webp`)
}

async function campus() {
  const src = 'public/images/swpu.png'
  for (const w of [640, 1280]) {
    await sharp(src).resize(w).avif({ quality: 46, effort: 7 }).toFile(`${OUT}/campus-${w}.avif`)
  }
  await sharp(src).resize(1280).webp({ quality: 72 }).toFile(`${OUT}/campus-1280.webp`)
}

await Promise.all([portrait(), campus()])
