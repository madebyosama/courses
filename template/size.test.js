import { test } from 'node:test'
import assert from 'node:assert/strict'
import { size } from './size.js'

const b = (...parts) => Buffer.concat(parts.map(p => typeof p === 'string' ? Buffer.from(p, 'latin1') : Buffer.from(p)))
const u16le = n => [n & 255, n >> 8], u16be = n => [n >> 8, n & 255], u24le = n => [n & 255, (n >> 8) & 255, n >> 16]
const u32be = n => [n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255]

test('reads the size of every image type the course accepts', () => {
  assert.deepEqual(size(b('\x89PNG\r\n\x1a\n', [0, 0, 0, 13], 'IHDR', u32be(1200), u32be(750))), [1200, 750])
  assert.deepEqual(size(b('GIF89a', u16le(320), u16le(200))), [320, 200])
  // JPEG: an APP0 segment first, then the frame header.
  assert.deepEqual(size(b([0xff, 0xd8, 0xff, 0xe0], u16be(16), new Array(14).fill(0), [0xff, 0xc2], u16be(17), [8], u16be(480), u16be(640))), [640, 480])
  const riff = (kind, body) => b('RIFF', [0, 0, 0, 0], 'WEBP', kind, [0, 0, 0, 0], body)
  assert.deepEqual(size(riff('VP8 ', b([0, 0, 0, 0x9d, 1, 0x2a], u16le(800), u16le(600)))), [800, 600])
  const bits = (800 - 1) | ((600 - 1) << 14)
  assert.deepEqual(size(riff('VP8L', b([0x2f], [bits & 255, (bits >> 8) & 255, (bits >> 16) & 255, bits >>> 24]))), [800, 600])
  assert.deepEqual(size(riff('VP8X', b([0, 0, 0, 0], u24le(1919), u24le(1079)))), [1920, 1080])
  assert.deepEqual(size(b('<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540">')), [960, 540])
  assert.deepEqual(size(b('<svg width="64px" height="32" viewBox="0 0 10 10">')), [64, 32])
  assert.equal(size(b('not an image')), null)
})
