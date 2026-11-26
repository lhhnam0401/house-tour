import { describe, it, expect } from 'vitest'
import {
  oakPlanks, plaster, marble, walnut, flutes, abstractArt, radialGlow, stripGlow, flame, cityNight, nightSky, CITY_HORIZON,
  boucle, rugWool, softShadow,
} from './patterns'
import { seamRatio, luminance, rowMean } from '../../../test/pixels'

const bytesEqual = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((v, i) => v === b[i])

describe('oakPlanks', () => {
  const size = 256
  const oak = oakPlanks({ size, seed: 5 })

  it('is deterministic per seed', () => {
    expect(bytesEqual(oakPlanks({ size: 64, seed: 5 }).color.data, oakPlanks({ size: 64, seed: 5 }).color.data)).toBe(true)
    expect(bytesEqual(oakPlanks({ size: 64, seed: 5 }).color.data, oakPlanks({ size: 64, seed: 6 }).color.data)).toBe(false)
  })

  it('places a gap every 20 cm across the tile, including across the wrap edge', () => {
    // 4 m tile / 0.2 m planks = 20 planks.
    expect(oak.plankPx).toBeCloseTo(size / 20)
    for (const row of [10, 77, 200]) {
      const isGap = (x: number) => oak.height[row * size + ((x + size) % size)] === 0
      const starts: number[] = []
      for (let x = 0; x < size; x++) if (isGap(x) && !isGap(x - 1)) starts.push(x)
      expect(starts.length).toBe(20)
      for (let i = 0; i < starts.length; i++) {
        const next = i + 1 < starts.length ? starts[i + 1] : starts[0] + size
        expect(Math.abs(next - starts[i] - oak.plankPx)).toBeLessThanOrEqual(1)
      }
    }
  })

  it('tiles without a seam along the planks', () => {
    expect(seamRatio(oak.color, 'v')).toBeLessThan(3)
  })

  it('varies plank tone and keeps gaps dark and rough', () => {
    const lum = (x: number, y: number) => oak.color.data[(y * size + x) * 4]
    const gapX = 0
    const plankX = Math.round(oak.plankPx / 2)
    expect(lum(gapX, 50)).toBeLessThan(lum(plankX, 50) * 0.6)
    expect(oak.roughness.data[(50 * size + gapX) * 4]).toBeGreaterThan(oak.roughness.data[(50 * size + plankX) * 4])
  })
})

describe('plaster', () => {
  const px = plaster({ size: 128, seed: 3 })

  it('tiles seamlessly in both directions', () => {
    expect(seamRatio(px.color, 'u')).toBeLessThan(2)
    expect(seamRatio(px.color, 'v')).toBeLessThan(2)
    expect(seamRatio(px.normal, 'u')).toBeLessThan(2)
    expect(seamRatio(px.normal, 'v')).toBeLessThan(2)
  })

  it('is a light grey so the material color sets the hue', () => {
    for (let i = 0; i < px.color.data.length; i += 4) {
      expect(px.color.data[i]).toBeGreaterThanOrEqual(225)
      expect(px.color.data[i]).toBe(px.color.data[i + 1])
    }
  })
})


describe('marble', () => {
  // Same proportions as the production 512 × 1536 slab, at a quarter of the resolution.
  const px = marble({ width: 128, height: 384, seed: 31 })

  it('has veins on between 2% and 25% of its pixels', () => {
    const baseLum = 0.2126 * 0xf1 + 0.7152 * 0xec + 0.0722 * 0xe4
    let veins = 0
    const n = px.color.width * px.color.height
    for (let i = 0; i < n; i++) if (luminance(px.color, i) < baseLum * 0.9) veins++
    const fraction = veins / n
    expect(fraction).toBeGreaterThan(0.02)
    expect(fraction).toBeLessThan(0.25)
  })

  it('includes gold-toned vein pixels', () => {
    let gold = 0
    for (let i = 0; i < px.color.data.length; i += 4) {
      const r = px.color.data[i]
      const b = px.color.data[i + 2]
      if (r - b > 40 && r < 225) gold++
    }
    expect(gold).toBeGreaterThan(20)
  })

  it('is deterministic per seed', () => {
    const a = marble({ width: 32, height: 96, seed: 2 }).color.data
    const b = marble({ width: 32, height: 96, seed: 2 }).color.data
    const c = marble({ width: 32, height: 96, seed: 3 }).color.data
    expect(bytesEqual(a, b)).toBe(true)
    expect(bytesEqual(a, c)).toBe(false)
  })
})

describe('walnut', () => {
  const px = walnut({ size: 128, seed: 41 })

  it('tiles seamlessly in both directions', () => {
    expect(seamRatio(px.color, 'u')).toBeLessThan(2)
    expect(seamRatio(px.color, 'v')).toBeLessThan(2)
    expect(seamRatio(px.roughness, 'u')).toBeLessThan(2)
    expect(seamRatio(px.roughness, 'v')).toBeLessThan(2)
  })

  it('is a dark wood tone', () => {
    let sum = 0
    for (let i = 0; i < px.color.width * px.color.height; i++) sum += luminance(px.color, i)
    const mean = sum / (px.color.width * px.color.height)
    expect(mean).toBeGreaterThan(40)
    expect(mean).toBeLessThan(110)
  })
})

describe('flutes', () => {
  const f = flutes({ width: 200, height: 8, count: 10 })

  it('tiles seamlessly across the reeds', () => {
    expect(seamRatio(f.normal, 'u')).toBeLessThan(2)
  })

  it('has one crest per flute', () => {
    let crests = 0
    for (let x = 0; x < 200; x++) {
      const prev = f.height[(x + 199) % 200]
      const next = f.height[(x + 1) % 200]
      if (f.height[x] >= prev && f.height[x] > next) crests++
    }
    expect(crests).toBe(10)
  })
})

describe('abstractArt', () => {
  it('paints all four colors onto the cream ground', () => {
    const px = abstractArt({ width: 160, height: 116 })
    const near = (hex: string) => {
      const n = parseInt(hex.slice(1), 16)
      const t = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
      let count = 0
      for (let i = 0; i < px.data.length; i += 4) {
        if (Math.abs(px.data[i] - t[0]) + Math.abs(px.data[i + 1] - t[1]) + Math.abs(px.data[i + 2] - t[2]) < 60) count++
      }
      return count
    }
    for (const hex of ['#e9e1d2', '#c99a3c', '#b5653f', '#2c2a28']) expect(near(hex), hex).toBeGreaterThan(20)
  })
})

describe('glow decals', () => {
  it('radial glow is brightest in the middle and black at the corners', () => {
    const px = radialGlow({ size: 64 })
    const at = (x: number, y: number) => px.data[(y * 64 + x) * 4]
    expect(at(32, 32)).toBeGreaterThan(240)
    expect(at(0, 0)).toBe(0)
    expect(at(63, 32)).toBeLessThan(5)
  })

  it('flame is a tongue: bright low in the middle, dark at the sides and the very top', () => {
    const px = flame({ width: 32, height: 64 })
    const at = (x: number, y: number, c = 0) => px.data[(y * 32 + x) * 4 + c]
    expect(at(16, 16)).toBeGreaterThan(200)
    expect(at(0, 16)).toBeLessThan(10)
    expect(at(16, 63)).toBeLessThan(10)
    // Core is yellower (more green) than the orange edge.
    expect(at(16, 12, 1)).toBeGreaterThan(at(9, 12, 1))
  })

  it('strip glow fades from the top edge down and softens at both ends', () => {
    const px = stripGlow({ size: 64 })
    const at = (x: number, y: number) => px.data[(y * 64 + x) * 4]
    expect(at(32, 63)).toBeGreaterThan(240)
    expect(at(32, 0)).toBeLessThan(3)
    expect(at(32, 40)).toBeLessThan(at(32, 60))
    expect(at(0, 63)).toBeLessThan(10)
    expect(at(63, 63)).toBeLessThan(10)
  })
})

describe('cityNight', () => {
  const px = cityNight()
  const horizonRow = Math.floor(CITY_HORIZON * px.height)

  it('has a sky that darkens from the horizon up to the top', () => {
    const top = rowMean(px, px.height - 50, px.height, 2)
    const nearHorizon = rowMean(px, horizonRow - 10, horizonRow + 30, 2)
    expect(top).toBeLessThan(nearHorizon)
  })

  it('has at least a few hundred lit window pixels and some red beacons', () => {
    let lit = 0
    let red = 0
    for (let i = 0; i < px.width * px.height; i++) {
      const [r, g, b] = [px.data[i * 4], px.data[i * 4 + 1], px.data[i * 4 + 2]]
      if (luminance(px, i) > 120) lit++
      if (r > 200 && g < 80 && b < 60) red++
    }
    expect(lit).toBeGreaterThan(300)
    expect(red).toBeGreaterThan(5)
  })

  it('matches the side-plane sky gradient at the top and bottom', () => {
    const sky = nightSky({ height: px.height })
    for (const row of [5, px.height - 5]) {
      // Column 3 is far from the moon and usually sky or ground rather than a building.
      expect(Math.abs(rowMean(sky, row, row + 1, 2) - px.data[(row * px.width + 3) * 4 + 2])).toBeLessThan(30)
    }
  })
})

describe('textiles', () => {
  it('bouclé tiles seamlessly in both directions', () => {
    const b = boucle({ size: 128, cells: 8 })
    expect(seamRatio(b.normal, 'u')).toBeLessThan(2)
    expect(seamRatio(b.normal, 'v')).toBeLessThan(2)
  })

  it('rug has a darker border band than its field', () => {
    const rug = rugWool({ width: 460, height: 380 })
    const lumAt = (u: number, v: number) => luminance(rug.color, Math.floor(v * 380) * 460 + Math.floor(u * 460))
    // Border band is 8–22 cm from the edge (about u = 0.03 on a 4.6 m rug); the field is the middle.
    let border = 0
    let field = 0
    for (let k = 0; k < 20; k++) {
      border += lumAt(0.033, 0.3 + k * 0.02)
      field += lumAt(0.5 + k * 0.003, 0.37 + k * 0.004)
    }
    expect(border).toBeLessThan(field * 0.97)
  })

  it('soft shadow is dense in the middle and clear at the edge', () => {
    const px = softShadow({ size: 64 })
    expect(px.data[(32 * 64 + 32) * 4]).toBeGreaterThan(200)
    expect(px.data[0]).toBe(0)
  })
})
