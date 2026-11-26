import { describe, it, expect } from 'vitest'
import { mulberry32, valueNoise, fbm, createFbm } from './noise'
import { heightToNormal } from './heightToNormal'

describe('mulberry32', () => {
  it('repeats the same sequence for the same seed', () => {
    const a = mulberry32(42)
    const b = mulberry32(42)
    for (let i = 0; i < 20; i++) expect(a()).toBe(b())
  })

  it('gives different sequences for different seeds', () => {
    const a = mulberry32(1)
    const b = mulberry32(2)
    const same = Array.from({ length: 20 }, () => a() === b()).filter(Boolean).length
    expect(same).toBeLessThan(2)
  })

  it('stays in [0, 1)', () => {
    const r = mulberry32(7)
    for (let i = 0; i < 1000; i++) {
      const v = r()
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })
})

describe('valueNoise and fbm', () => {
  it('repeats exactly once per period', () => {
    for (const [x, y] of [[0.3, 0.7], [2.25, 5.5], [7.9, 0.1]]) {
      expect(valueNoise(x + 8, y, 8, 4, 3)).toBeCloseTo(valueNoise(x, y, 8, 4, 3), 12)
      expect(valueNoise(x, y + 4, 8, 4, 3)).toBeCloseTo(valueNoise(x, y, 8, 4, 3), 12)
    }
  })

  it('fbm tiles across the u and v edges of a tile', () => {
    const opts = { periodX: 4, periodY: 6, octaves: 4, seed: 9 }
    for (const t of [0.1, 0.37, 0.8]) {
      expect(fbm(1, t, opts)).toBeCloseTo(fbm(0, t, opts), 10)
      expect(fbm(t, 1, opts)).toBeCloseTo(fbm(t, 0, opts), 10)
    }
  })

  it('createFbm returns exactly what fbm returns', () => {
    const opts = { periodX: 3, periodY: 9, octaves: 6, seed: 31 }
    const fast = createFbm(opts)
    for (let i = 0; i < 500; i++) {
      const u = (i * 0.6180339) % 1
      const v = (i * 0.4142135) % 1
      expect(fast(u, v)).toBeCloseTo(fbm(u, v, opts), 12)
    }
    // Also outside [0, 1), as used for warped coordinates
    expect(fast(1.37, -0.2)).toBeCloseTo(fbm(1.37, -0.2, opts), 12)
  })

  it('fbm stays in [0, 1] and is not constant', () => {
    let min = 1
    let max = 0
    for (let i = 0; i < 400; i++) {
      const v = fbm((i % 20) / 20, Math.floor(i / 20) / 20, { periodX: 4, periodY: 4 })
      min = Math.min(min, v)
      max = Math.max(max, v)
    }
    expect(min).toBeGreaterThanOrEqual(0)
    expect(max).toBeLessThanOrEqual(1)
    expect(max - min).toBeGreaterThan(0.2)
  })
})

describe('heightToNormal', () => {
  it('encodes a flat height field as the flat normal (128, 128, 255)', () => {
    const n = heightToNormal(new Float32Array(16).fill(0.5), 4, 4, 5)
    for (let i = 0; i < 16; i++) {
      expect([n.data[i * 4], n.data[i * 4 + 1], n.data[i * 4 + 2], n.data[i * 4 + 3]]).toEqual([128, 128, 255, 255])
    }
  })

  it('tilts normals away from rising ground', () => {
    const w = 8
    // Height rises with x (and wraps at the edge, so look at an interior texel).
    const rampX = new Float32Array(w * w).map((_, i) => (i % w) / w)
    const nx = heightToNormal(rampX, w, w, 4)
    const ix = (3 * w + 3) * 4
    expect(nx.data[ix]).toBeLessThan(128) // normal leans toward -X
    expect(nx.data[ix + 1]).toBe(128)

    // Height rises with row index, which is +v / +Y in tangent space.
    const rampY = new Float32Array(w * w).map((_, i) => Math.floor(i / w) / w)
    const ny = heightToNormal(rampY, w, w, 4)
    expect(ny.data[ix]).toBe(128)
    expect(ny.data[ix + 1]).toBeLessThan(128) // normal leans toward -Y
  })
})
