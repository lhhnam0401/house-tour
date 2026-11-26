/** RGBA8 image in DataTexture layout: row 0 is the bottom of the image (v = 0). */
export interface Pixels {
  width: number
  height: number
  data: Uint8Array
}

export function createPixels(width: number, height: number): Pixels {
  return { width, height, data: new Uint8Array(width * height * 4) }
}

/**
 * Converts a height field (values roughly 0..1, row 0 = bottom) into a tangent-space normal map.
 * +X follows +u and +Y follows +v, which matches three.js with DataTexture's flipY = false.
 * Neighbours wrap around the edges so the normal map tiles like its height field.
 * `strength` is the height difference, in texels, of a full 0→1 step.
 */
export function heightToNormal(height: Float32Array, width: number, h: number, strength: number): Pixels {
  const out = createPixels(width, h)
  for (let y = 0; y < h; y++) {
    const yUp = ((y + 1) % h) * width
    const yDown = ((y - 1 + h) % h) * width
    const row = y * width
    for (let x = 0; x < width; x++) {
      const xr = (x + 1) % width
      const xl = (x - 1 + width) % width
      const dx = (height[row + xr] - height[row + xl]) * 0.5 * strength
      const dy = (height[yUp + x] - height[yDown + x]) * 0.5 * strength
      let nx = -dx
      let ny = -dy
      let nz = 1
      const len = Math.hypot(nx, ny, nz)
      nx /= len
      ny /= len
      nz /= len
      const i = (row + x) * 4
      out.data[i] = Math.round((nx * 0.5 + 0.5) * 255)
      out.data[i + 1] = Math.round((ny * 0.5 + 0.5) * 255)
      out.data[i + 2] = Math.round((nz * 0.5 + 0.5) * 255)
      out.data[i + 3] = 255
    }
  }
  return out
}
