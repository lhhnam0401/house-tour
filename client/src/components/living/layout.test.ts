import { describe, it, expect } from 'vitest'
import {
  footprintGap, forward, faceToward, FLOOR_PIECES, OBSTACLES, SOFA, COFFEE_TABLE, LOUNGE_CHAIRS, RUG,
  BACK_WALL_Z, LEFT_WALL_X, MEDIA_FRONT_Z, type Footprint,
} from './layout'

const circle = (x: number, z: number, radius: number): Footprint => ({ kind: 'circle', name: 'c', x, z, radius })
const rect = (x: number, z: number, width: number, depth: number, rotation = 0): Footprint => ({
  kind: 'rect', name: 'r', x, z, width, depth, rotation,
})

/** Plan-view extent of a footprint. */
function extent(f: Footprint) {
  if (f.kind === 'circle') return { minX: f.x - f.radius, maxX: f.x + f.radius, minZ: f.z - f.radius, maxZ: f.z + f.radius }
  const c = Math.abs(Math.cos(f.rotation))
  const s = Math.abs(Math.sin(f.rotation))
  const hx = (f.width * c + f.depth * s) / 2
  const hz = (f.width * s + f.depth * c) / 2
  return { minX: f.x - hx, maxX: f.x + hx, minZ: f.z - hz, maxZ: f.z + hz }
}

describe('footprintGap', () => {
  it('measures circles', () => {
    expect(footprintGap(circle(0, 0, 1), circle(3, 0, 1))).toBeCloseTo(1)
    expect(footprintGap(circle(0, 0, 1), circle(1, 0, 1))).toBe(0)
  })

  it('measures a circle against a rotated rectangle', () => {
    expect(footprintGap(rect(0, 0, 2, 2), circle(3, 0, 1))).toBeCloseTo(1)
    // A square turned 45° reaches √2 along the x axis.
    expect(footprintGap(rect(0, 0, 2, 2, Math.PI / 4), circle(3, 0, 1))).toBeCloseTo(2 - Math.SQRT2)
  })

  it('measures rectangles, including rotated ones', () => {
    expect(footprintGap(rect(0, 0, 2, 2), rect(4, 0, 2, 2))).toBeCloseTo(2)
    expect(footprintGap(rect(0, 0, 2, 2), rect(1.5, 0, 2, 2))).toBe(0)
    expect(footprintGap(rect(0, 0, 2, 2), rect(3, 0, 2, 2, Math.PI / 4))).toBeCloseTo(2 - Math.SQRT2)
  })
})

describe('furniture layout', () => {
  it('keeps every floor piece at least 15 cm from the walls, built-ins and curtains', () => {
    for (const piece of FLOOR_PIECES) {
      const e = extent(piece)
      expect(e.minX - LEFT_WALL_X, piece.name).toBeGreaterThanOrEqual(0.15)
      expect(e.minZ - BACK_WALL_Z, piece.name).toBeGreaterThanOrEqual(0.15)
      expect(e.maxX, piece.name).toBeLessThanOrEqual(5 - 0.15)
      expect(e.maxZ, piece.name).toBeLessThanOrEqual(5 - 0.15)
      for (const obstacle of OBSTACLES) {
        expect(footprintGap(piece, obstacle), `${piece.name} ↔ ${obstacle.name}`).toBeGreaterThanOrEqual(0.15)
      }
    }
  })

  it('never overlaps two floor pieces (the rug lies under them)', () => {
    for (let i = 0; i < FLOOR_PIECES.length; i++) {
      for (let j = i + 1; j < FLOOR_PIECES.length; j++) {
        const [a, b] = [FLOOR_PIECES[i], FLOOR_PIECES[j]]
        expect(footprintGap(a, b), `${a.name} ↔ ${b.name}`).toBeGreaterThan(0.05)
      }
    }
  })

  it('leaves 35–55 cm between the sofa front and the coffee table', () => {
    const sofa = FLOOR_PIECES.find((p) => p.name === 'sofa')!
    const table = FLOOR_PIECES.find((p) => p.name === 'coffee-table')!
    const gap = footprintGap(sofa, table)
    expect(gap).toBeGreaterThanOrEqual(0.35)
    expect(gap).toBeLessThanOrEqual(0.55)
  })

  it('puts at least the front 40 cm of the sofa on the rug', () => {
    const sofa = extent(FLOOR_PIECES.find((p) => p.name === 'sofa')!)
    const rug = { minX: RUG.x - RUG.width / 2, maxX: RUG.x + RUG.width / 2, minZ: RUG.z - RUG.depth / 2, maxZ: RUG.z + RUG.depth / 2 }
    expect(sofa.minZ).toBeGreaterThanOrEqual(rug.minZ)
    expect(Math.min(rug.maxZ, sofa.maxZ) - sofa.minZ).toBeGreaterThanOrEqual(0.4)
    expect(sofa.minX).toBeGreaterThanOrEqual(rug.minX)
    expect(sofa.maxX).toBeLessThanOrEqual(rug.maxX)
  })

  it('turns the sofa toward the fireplace and both chairs toward the coffee table', () => {
    const toFire = [0 - SOFA.x, (BACK_WALL_Z + MEDIA_FRONT_Z) / 2 - SOFA.z]
    const len = Math.hypot(toFire[0], toFire[1])
    const [fx, fz] = forward(SOFA.rotation)
    expect((fx * toFire[0] + fz * toFire[1]) / len).toBeGreaterThan(0.95)
    expect(LOUNGE_CHAIRS).toHaveLength(2)
    for (const c of LOUNGE_CHAIRS) {
      const d = [COFFEE_TABLE.x - c.x, COFFEE_TABLE.z - c.z]
      const [cx, cz] = forward(c.rotation)
      expect((cx * d[0] + cz * d[1]) / Math.hypot(d[0], d[1])).toBeGreaterThan(0.99)
    }
  })

  it('faceToward and forward agree', () => {
    for (const [dx, dz] of [[1, 0], [0, 1], [-1, -1], [0.3, -2]]) {
      const [fx, fz] = forward(faceToward(0, 0, dx, dz))
      const len = Math.hypot(dx, dz)
      expect(fx).toBeCloseTo(dx / len)
      expect(fz).toBeCloseTo(dz / len)
    }
  })
})
