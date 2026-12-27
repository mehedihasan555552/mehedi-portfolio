export type Size = [width: number, height: number]

/** Reads width and height from the beginning of a picture file, without decoding the picture. */
export function readSize(start: Uint8Array): Size | null {
  const view = new DataView(start.buffer, start.byteOffset, start.byteLength)
  const text = (at: number, length: number) => String.fromCharCode(...start.subarray(at, at + length))
  try {
    if (text(1, 3) === 'PNG') return [view.getUint32(16), view.getUint32(20)]
    if (text(0, 3) === 'GIF') return [view.getUint16(6, true), view.getUint16(8, true)]
    if (text(0, 4) === 'RIFF' && text(8, 4) === 'WEBP') return webp(view, text(12, 4))
    if (view.getUint16(0) === 0xffd8) return jpeg(view)
    if (text(4, 4) === 'ftyp') return avif(view, text)
  } catch {
    // The file ends too early, or is not what it says.
  }
  return null
}

function webp(view: DataView, kind: string): Size | null {
  if (kind === 'VP8 ') return [view.getUint16(26, true) & 0x3fff, view.getUint16(28, true) & 0x3fff]
  if (kind === 'VP8L') {
    const bits = view.getUint32(21, true)
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1]
  }
  if (kind !== 'VP8X') return null
  const three = (at: number) => view.getUint16(at, true) + (view.getUint8(at + 2) << 16) + 1
  return [three(24), three(27)]
}

/** A JPEG is a row of parts, and one of them holds the size. */
function jpeg(view: DataView): Size | null {
  for (let at = 2; at < view.byteLength; ) {
    const mark = view.getUint8(at + 1)
    const holdsSize = mark >= 0xc0 && mark <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mark)
    if (holdsSize) return [view.getUint16(at + 7), view.getUint16(at + 5)]
    at += 2 + view.getUint16(at + 2)
  }
  return null
}

function avif(view: DataView, text: (at: number, length: number) => string): Size | null {
  for (let at = 0; at < view.byteLength - 16; at++) {
    if (view.getUint8(at) === 0x69 && text(at, 4) === 'ispe') return [view.getUint32(at + 8), view.getUint32(at + 12)]
  }
  return null
}
