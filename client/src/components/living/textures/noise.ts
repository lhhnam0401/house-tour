/**
 * Seeded, tileable noise used by every generated texture. Nothing here touches Math.random(),
 * so the same seed always produces the same pixels.
 */

/** Small, fast seeded PRNG. Returns floats in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Deterministic hash of an integer lattice point, in [0, 1). */
export function hash2(ix: number, iy: number, seed: number): number {
  let h = Math.imul(ix | 0, 0x27d4eb2d) ^ Math.imul(iy | 0, 0x165667b1) ^ Math.imul(seed | 0, 0x9e3779b1)
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const mod = (n: number, m: number) => ((n % m) + m) % m

/**
 * Smooth value noise in [0, 1] on a lattice that repeats every `periodX` × `periodY` cells,
 * so a texture sampled over exactly one period tiles without a seam.
 */
export function valueNoise(x: number, y: number, periodX: number, periodY: number, seed: number): number {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const fx = smooth(x - x0)
  const fy = smooth(y - y0)
  const ax = mod(x0, periodX)
  const ay = mod(y0, periodY)
  const bx = mod(x0 + 1, periodX)
  const by = mod(y0 + 1, periodY)
  const v00 = hash2(ax, ay, seed)
  const v10 = hash2(bx, ay, seed)
  const v01 = hash2(ax, by, seed)
  const v11 = hash2(bx, by, seed)
  const top = v00 + (v10 - v00) * fx
  const bottom = v01 + (v11 - v01) * fx
  return top + (bottom - top) * fy
}

export interface FbmOptions {
  /** Lattice cells across one tile at the first octave. Must be a whole number for seamless tiling. */
  periodX: number
  periodY: number
  octaves?: number
  gain?: number
  seed?: number
}

/**
 * Layered (fractal) noise in [0, 1]. `u` and `v` are tile coordinates in [0, 1); each octave
 * doubles the lattice frequency, so the result still repeats exactly once per tile.
 */
export function fbm(u: number, v: number, { periodX, periodY, octaves = 4, gain = 0.5, seed = 1 }: FbmOptions): number {
  let sum = 0
  let amp = 1
  let norm = 0
  let px = periodX
  let py = periodY
  for (let o = 0; o < octaves; o++) {
    sum += valueNoise(u * px, v * py, px, py, seed + o * 101) * amp
    norm += amp
    amp *= gain
    px *= 2
    py *= 2
  }
  return sum / norm
}

/**
 * Precomputed version of `fbm` for per-pixel use: the lattice values of every octave are hashed
 * once into tables, so sampling is a few array reads per octave. Returns exactly the same values
 * as `fbm(u, v, options)`.
 */
export function createFbm({ periodX, periodY, octaves = 4, gain = 0.5, seed = 1 }: FbmOptions): (u: number, v: number) => number {
  const tables: Float64Array[] = []
  const px: number[] = []
  const py: number[] = []
  const amps: number[] = []
  let norm = 0
  let amp = 1
  for (let o = 0; o < octaves; o++) {
    const w = periodX * 2 ** o
    const h = periodY * 2 ** o
    const table = new Float64Array(w * h)
    for (let iy = 0; iy < h; iy++) for (let ix = 0; ix < w; ix++) table[iy * w + ix] = hash2(ix, iy, seed + o * 101)
    tables.push(table)
    px.push(w)
    py.push(h)
    amps.push(amp)
    norm += amp
    amp *= gain
  }
  return (u: number, v: number) => {
    let sum = 0
    for (let o = 0; o < octaves; o++) {
      const w = px[o]
      const h = py[o]
      const x = u * w
      const y = v * h
      const x0 = Math.floor(x)
      const y0 = Math.floor(y)
      const tx = x - x0
      const ty = y - y0
      const fx = tx * tx * tx * (tx * (tx * 6 - 15) + 10)
      const fy = ty * ty * ty * (ty * (ty * 6 - 15) + 10)
      const ax = ((x0 % w) + w) % w
      const ay = ((y0 % h) + h) % h
      const bx = ax + 1 === w ? 0 : ax + 1
      const by = ay + 1 === h ? 0 : ay + 1
      const t = tables[o]
      const v00 = t[ay * w + ax]
      const v10 = t[ay * w + bx]
      const v01 = t[by * w + ax]
      const v11 = t[by * w + bx]
      const top = v00 + (v10 - v00) * fx
      const bottom = v01 + (v11 - v01) * fx
      sum += (top + (bottom - top) * fy) * amps[o]
    }
    return sum / norm
  }
}

/** Wraps a coordinate into [0, 1). */
export const wrap01 = (t: number) => t - Math.floor(t)

export const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t)

export const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}
