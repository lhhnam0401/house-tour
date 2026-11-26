import type { Pixels } from '../components/living/textures/heightToNormal'

function lineDiff(px: Pixels, axis: 'u' | 'v', a: number, b: number): number {
  const { width, height, data } = px
  let sum = 0
  const n = axis === 'u' ? height : width
  for (let k = 0; k < n; k++) {
    const ia = axis === 'u' ? (k * width + a) * 4 : (a * width + k) * 4
    const ib = axis === 'u' ? (k * width + b) * 4 : (b * width + k) * 4
    for (let c = 0; c < 4; c++) sum += Math.abs(data[ia + c] - data[ib + c])
  }
  return sum / n
}

/**
 * How visible the tiling seam is: the mean difference across the wrap edge divided by the mean
 * difference between neighbouring interior lines. About 1 means seamless; a hard seam is much larger.
 */
export function seamRatio(px: Pixels, axis: 'u' | 'v'): number {
  const size = axis === 'u' ? px.width : px.height
  let interior = 0
  for (let i = 0; i < size - 1; i++) interior += lineDiff(px, axis, i, i + 1)
  interior /= size - 1
  return lineDiff(px, axis, size - 1, 0) / Math.max(interior, 1e-6)
}

/** Average of one channel over the given rows (row 0 = bottom). */
export function rowMean(px: Pixels, fromRow: number, toRow: number, channel = 0): number {
  let sum = 0
  let n = 0
  for (let y = fromRow; y < toRow; y++) {
    for (let x = 0; x < px.width; x++) {
      sum += px.data[(y * px.width + x) * 4 + channel]
      n++
    }
  }
  return sum / n
}

export function luminance(px: Pixels, i: number): number {
  const o = i * 4
  return 0.2126 * px.data[o] + 0.7152 * px.data[o + 1] + 0.0722 * px.data[o + 2]
}
