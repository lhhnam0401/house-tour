import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { createPanelWithOpening, vesselProfile, createCurtainGeometry, createArcCurve, createBranchGeometry } from './geometry'

describe('createPanelWithOpening', () => {
  const outer = { x0: -1.6, x1: 1.6, y0: 0, y1: 5 }
  const opening = { x0: -1, x1: 1, y0: 0.35, y1: 0.8 }
  const geo = createPanelWithOpening(outer, opening, 0.42)
  const pos = geo.getAttribute('position')
  const nor = geo.getAttribute('normal')
  const uv = geo.getAttribute('uv')

  it('spans the outline and depth', () => {
    geo.computeBoundingBox()
    const box = geo.boundingBox!
    expect(box.min.x).toBeCloseTo(-1.6)
    expect(box.min.y).toBeCloseTo(0)
    expect(box.min.z).toBeCloseTo(0)
    expect(box.max.x).toBeCloseTo(1.6)
    expect(box.max.y).toBeCloseTo(5)
    expect(box.max.z).toBeCloseTo(0.42)
  })

  it('maps the front face with u = x and v = y in meters', () => {
    let checked = 0
    for (let i = 0; i < pos.count; i++) {
      if (nor.getZ(i) > 0.99) {
        expect(uv.getX(i)).toBeCloseTo(pos.getX(i))
        expect(uv.getY(i)).toBeCloseTo(pos.getY(i))
        checked++
      }
    }
    expect(checked).toBeGreaterThan(0)
  })

  it('leaves the opening open on the front face', () => {
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3()
    for (let i = 0; i < pos.count; i += 3) {
      if (nor.getZ(i) < 0.99) continue
      a.fromBufferAttribute(pos, i); b.fromBufferAttribute(pos, i + 1); c.fromBufferAttribute(pos, i + 2)
      const cx = (a.x + b.x + c.x) / 3
      const cy = (a.y + b.y + c.y) / 3
      const inside = cx > opening.x0 && cx < opening.x1 && cy > opening.y0 && cy < opening.y1
      expect(inside).toBe(false)
    }
  })

  it('lines the opening with inward-facing faces', () => {
    // Faces on the opening's top edge (y = 0.8) must face down into the opening.
    let found = 0
    for (let i = 0; i < pos.count; i++) {
      if (Math.abs(pos.getY(i) - opening.y1) < 1e-6 && Math.abs(nor.getY(i)) > 0.99) {
        expect(nor.getY(i)).toBeLessThan(0)
        found++
      }
    }
    expect(found).toBeGreaterThan(0)
  })
})

describe('vesselProfile', () => {
  for (const kind of ['amphora', 'bottle', 'jar', 'bowl'] as const) {
    it(`${kind} starts at the base centre and stays within its height and radius`, () => {
      const pts = vesselProfile(kind, 0.3, 0.08)
      expect(pts[0].x).toBeCloseTo(0)
      expect(pts[0].y).toBeCloseTo(0)
      expect(pts[pts.length - 1].y).toBeCloseTo(0.3)
      for (const p of pts) {
        expect(p.x).toBeGreaterThanOrEqual(0)
        expect(p.x).toBeLessThanOrEqual(0.08 * 1.08)
        expect(p.y).toBeLessThanOrEqual(0.3 * 1.02)
      }
    })
  }
})

describe('createCurtainGeometry', () => {
  const opts = { width: 1, height: 4.9, folds: 9, depth: 0.06, seed: 3, segmentsX: 72, segmentsY: 24 }
  const geo = createCurtainGeometry(opts)
  const pos = geo.getAttribute('position')

  it('has one vertex per grid point', () => {
    expect(pos.count).toBe((72 + 1) * (24 + 1))
  })

  it('keeps folds within the curtain depth and deepens them toward the hem', () => {
    let topMax = 0
    let hemMax = 0
    for (let i = 0; i < pos.count; i++) {
      const z = Math.abs(pos.getZ(i))
      expect(z).toBeLessThanOrEqual(opts.depth + 1e-9)
      if (pos.getY(i) > opts.height / 2 - 1e-6) topMax = Math.max(topMax, z)
      if (pos.getY(i) < -opts.height / 2 + 1e-6) hemMax = Math.max(hemMax, z)
    }
    expect(hemMax).toBeGreaterThan(topMax * 1.4)
  })

  it('is deterministic per seed', () => {
    const a = createCurtainGeometry(opts).getAttribute('position').array
    const b = createCurtainGeometry({ ...opts, seed: 4 }).getAttribute('position').array
    expect(Array.from(createCurtainGeometry(opts).getAttribute('position').array)).toEqual(Array.from(a))
    expect(Array.from(b)).not.toEqual(Array.from(a))
  })
})

describe('createArcCurve', () => {
  const base = new THREE.Vector3(2.7, 0.12, 0.9)
  const apex = new THREE.Vector3(1.9, 2.35, 0.55)
  const shade = new THREE.Vector3(1.05, 2.02, 0.1)
  const curve = createArcCurve(base, apex, shade)

  it('starts at the base and ends at the shade', () => {
    expect(curve.getPoint(0).distanceTo(base)).toBeLessThan(1e-9)
    expect(curve.getPoint(1).distanceTo(shade)).toBeLessThan(1e-9)
  })

  it('leaves the base going straight up', () => {
    const t = curve.getTangent(0)
    expect(t.y).toBeGreaterThan(0.99)
  })

  it('rises above both ends in between', () => {
    expect(curve.getPoint(0.6).y).toBeGreaterThan(shade.y)
  })
})

describe('createBranchGeometry', () => {
  it('tapers from the start radius to the end radius', () => {
    const pts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.1, 0.5, 0), new THREE.Vector3(0, 1, 0.1)]
    const geo = createBranchGeometry(pts, 0.04, 0.01, 8, 6)
    const pos = geo.getAttribute('position')
    const ringRadius = (ring: number) => new THREE.Vector3().fromBufferAttribute(pos, ring * 7).distanceTo(new THREE.CatmullRomCurve3(pts).getPointAt(ring / 8))
    expect(ringRadius(0)).toBeCloseTo(0.04)
    expect(ringRadius(8)).toBeCloseTo(0.01)
  })
})
