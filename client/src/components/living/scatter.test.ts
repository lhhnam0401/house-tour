import { describe, it, expect } from 'vitest'
import {
  arrangeShelfDecor, emberStones, layoutFlames, BOOK_COLORS, GLAZES, generateOliveTree, generateFoliage, insideCrown,
  LEAF_COLORS, pampasStems,
} from './scatter'
import { BOOK_KEYS, GLAZE_KEYS } from './materials'

describe('arrangeShelfDecor', () => {
  const width = 2.31
  const seeds = [101, 202, 303, 1, 2, 3, 42, 999]

  it('keeps every item on the shelf, inside the end margins', () => {
    for (const seed of seeds) {
      for (const item of arrangeShelfDecor(seed, width)) {
        expect(item.x - item.width / 2, `seed ${seed} ${item.kind}`).toBeGreaterThanOrEqual(-width / 2 + 0.06 - 1e-9)
        expect(item.x + item.width / 2, `seed ${seed} ${item.kind}`).toBeLessThanOrEqual(width / 2 - 0.06 + 1e-9)
      }
    }
  })

  it('never overlaps items and leaves at least 5 cm between them', () => {
    for (const seed of seeds) {
      const items = [...arrangeShelfDecor(seed, width)].sort((a, b) => a.x - b.x)
      for (let i = 1; i < items.length; i++) {
        const gap = items[i].x - items[i].width / 2 - (items[i - 1].x + items[i - 1].width / 2)
        expect(gap, `seed ${seed}`).toBeGreaterThanOrEqual(0.05 - 1e-9)
      }
    }
  })

  it('always includes a row of books and at least three pieces', () => {
    for (const seed of seeds) {
      const items = arrangeShelfDecor(seed, width)
      expect(items.length).toBeGreaterThanOrEqual(3)
      expect(items.some((i) => i.kind === 'books')).toBe(true)
    }
  })

  it('is deterministic per seed', () => {
    expect(arrangeShelfDecor(7, width)).toEqual(arrangeShelfDecor(7, width))
    expect(arrangeShelfDecor(7, width)).not.toEqual(arrangeShelfDecor(8, width))
  })

  it('fits objects under the next shelf', () => {
    for (const seed of seeds) {
      for (const item of arrangeShelfDecor(seed, width)) {
        if (item.kind === 'books') for (const b of item.books) expect(b.height).toBeLessThan(0.5)
        if (item.kind === 'vessel') expect(item.height).toBeLessThan(0.5)
      }
    }
  })

  it('uses only colour indices that have a material', () => {
    expect(BOOK_KEYS.length).toBe(BOOK_COLORS)
    expect(GLAZE_KEYS.length).toBe(GLAZES)
  })
})

describe('emberStones and layoutFlames', () => {
  it('keep stones inside the bed', () => {
    for (const s of emberStones(3, 18, 1.92, 0.24)) {
      expect(Math.abs(s.x) + s.radius).toBeLessThanOrEqual(0.96 + 0.02)
      expect(Math.abs(s.z) + s.radius).toBeLessThanOrEqual(0.12 + 1e-9)
    }
  })

  it('spread flames along the burner and keep them short enough for the opening', () => {
    const flames = layoutFlames(7, 9, 1.7)
    expect(flames).toHaveLength(9)
    for (const f of flames) {
      expect(Math.abs(f.x)).toBeLessThanOrEqual(0.85 + 0.03)
      // Firebox is 0.45 m tall; the bed and liner take about 2 cm.
      expect(f.height).toBeLessThan(0.4)
    }
    expect(new Set(flames.map((f) => f.seed)).size).toBe(9)
  })
})

describe('olive tree', () => {
  const crown = { center: [0.15, 1.9, 0.15] as [number, number, number], radii: [0.5, 0.55, 0.45] as [number, number, number] }
  const tree = generateOliveTree(17, { soilY: 0.52, crown })

  it('ends every branch inside the crown', () => {
    expect(tree.tips).toHaveLength(12)
    for (const tip of tree.tips) expect(insideCrown(tip, crown)).toBe(true)
  })

  it('starts the trunks in the pot', () => {
    const trunks = tree.branches.filter((b) => b.points[0][1] === 0.52)
    expect(trunks).toHaveLength(3)
    for (const t of trunks) expect(Math.hypot(t.points[0][0], t.points[0][2])).toBeLessThan(0.1)
  })

  it('places the requested number of leaves, all inside the crown', () => {
    const leaves = generateFoliage(23, tree.tips, 58, crown)
    expect(leaves).toHaveLength(12 * 58)
    for (const leaf of leaves) {
      expect(insideCrown(leaf.position, crown)).toBe(true)
      expect(leaf.color).toBeLessThan(LEAF_COLORS)
    }
  })

  it('is deterministic per seed', () => {
    expect(generateFoliage(23, tree.tips, 10, crown)).toEqual(generateFoliage(23, tree.tips, 10, crown))
    expect(generateFoliage(23, tree.tips, 10, crown)).not.toEqual(generateFoliage(24, tree.tips, 10, crown))
    expect(generateOliveTree(17, { crown })).toEqual(generateOliveTree(17, { crown }))
  })
})

describe('pampasStems', () => {
  it('fans stems outward at a gentle lean', () => {
    const stems = pampasStems(9, 7)
    expect(stems).toHaveLength(7)
    for (const s of stems) {
      expect(s.lean).toBeGreaterThan(0)
      expect(s.lean).toBeLessThan(0.5)
    }
  })
})
