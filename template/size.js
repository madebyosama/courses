// Width and height of a PNG, JPEG, GIF, WebP or SVG file, read from its header. The build writes them on every <img>,
// so the page reserves the space before the image loads and jumps (contents, audio sync) land in the right place.
export function size(buf) {
  const text = buf.subarray(0, 4).toString('latin1')
  if (text === '\x89PNG') return [buf.readUInt32BE(16), buf.readUInt32BE(20)]
  if (text.startsWith('GIF')) return [buf.readUInt16LE(6), buf.readUInt16LE(8)]
  if (text === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') {
    const kind = buf.subarray(12, 16).toString()
    if (kind === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff]
    if (kind === 'VP8L') { const b = buf.readUInt32LE(21); return [(b & 0x3fff) + 1, ((b >> 14) & 0x3fff) + 1] }
    if (kind === 'VP8X') return [buf.readUIntLE(24, 3) + 1, buf.readUIntLE(27, 3) + 1]
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    // Walk the JPEG segments to the first frame header (SOF0 to SOF15, except the DHT, JPG and DAC markers).
    for (let i = 2; i + 8 < buf.length;) {
      const marker = buf[i + 1]
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)]
      i += 2 + buf.readUInt16BE(i + 2)
    }
  }
  const svg = buf.toString('utf8', 0, 4000).match(/<svg[^>]*>/)?.[0]
  if (svg) {
    const attr = name => +svg.match(new RegExp(`\\s${name}="([\\d.]+)(?:px)?"`))?.[1] || 0
    const box = svg.match(/viewBox="[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)[\s,]+([\d.]+)"/)
    const w = attr('width') || +box?.[1], h = attr('height') || +box?.[2]
    if (w && h) return [Math.round(w), Math.round(h)]
  }
  return null
}
