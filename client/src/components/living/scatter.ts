/**
 * Seeded arrangements of small objects. Every function here is pure: the same seed always gives
 * the same layout, so the room looks identical on every load.
 */
import { mulberry32 } from './textures/noise'

export type VesselKind = 'amphora' | 'bottle' | 'jar' | 'bowl'

export interface UprightBook {
  thickness: number
  height: number
  depth: number
  color: number
}

export interface FlatBook {
  width: number
  depth: number
  thickness: number
  color: number
}

interface Placed {
  /** Centre along the shelf, relative to the shelf centre. */
  x: number
  /** Footprint along the shelf. */
  width: number
}

export type DecorItem = Placed &
  (
    | { kind: 'books'; books: UprightBook[] }
    | { kind: 'stack'; rotation: number; books: FlatBook[]; topper: boolean }
    | { kind: 'vessel'; vessel: VesselKind; height: number; radius: number; color: number }
    | { kind: 'sculpture'; ringRadius: number }
  )

/** Number of book cover colours and stoneware glazes available to the generators. */
export const BOOK_COLORS = 7
export const GLAZES = 3

type Rand = () => number
const between = (r: Rand, a: number, b: number) => a + (b - a) * r()
const pick = <T>(r: Rand, list: readonly T[]) => list[Math.floor(r() * list.length)]

type DecorKind = 'books' | 'stack' | 'vessel' | 'bowl' | 'sculpture'

function makeItem(kind: DecorKind, r: Rand): DecorItem {
  switch (kind) {
    case 'books': {
      const count = 4 + Math.floor(r() * 6)
      const tall = between(r, 0.22, 0.3)
      const books = Array.from({ length: count }, () => ({
        thickness: between(r, 0.018, 0.045),
        height: tall * between(r, 0.82, 1),
        depth: between(r, 0.15, 0.21),
        color: Math.floor(r() * BOOK_COLORS),
      }))
      return { kind, x: 0, width: books.reduce((s, b) => s + b.thickness, 0), books }
    }
    case 'stack': {
      const count = 2 + Math.floor(r() * 3)
      const rotation = between(r, -0.18, 0.18)
      const books = Array.from({ length: count }, () => ({
        width: between(r, 0.2, 0.28),
        depth: between(r, 0.15, 0.2),
        thickness: between(r, 0.024, 0.045),
        color: Math.floor(r() * BOOK_COLORS),
      }))
      const width = Math.max(...books.map((b) => Math.abs(b.width * Math.cos(rotation)) + Math.abs(b.depth * Math.sin(rotation))))
      return { kind, x: 0, width, rotation, books, topper: r() > 0.4 }
    }
    case 'vessel': {
      const radius = between(r, 0.045, 0.085)
      const vessel = pick(r, ['amphora', 'bottle', 'jar'] as const)
      return { kind, x: 0, width: radius * 2, vessel, height: between(r, 0.18, 0.34), radius, color: Math.floor(r() * GLAZES) }
    }
    case 'bowl': {
      const radius = between(r, 0.08, 0.12)
      return { kind: 'vessel', x: 0, width: radius * 2, vessel: 'bowl', height: between(r, 0.05, 0.08), radius, color: Math.floor(r() * GLAZES) }
    }
    case 'sculpture': {
      const ringRadius = between(r, 0.065, 0.09)
      return { kind, x: 0, width: Math.max(0.14, ringRadius * 2 + 0.02), ringRadius }
    }
  }
}

/**
 * Styles one shelf of `width` meters: book rows, stacks, ceramics and a brass piece, placed left to
 * right with generous gaps so the shelf reads as curated rather than full. Items never overlap and
 * stay `margin` inside the shelf ends.
 */
export function arrangeShelfDecor(
  seed: number,
  width: number,
  { margin = 0.06, minGap = 0.05 }: { margin?: number; minGap?: number } = {},
): DecorItem[] {
  const r = mulberry32(seed)
  const pool: DecorKind[] = ['books', 'vessel', 'stack', 'sculpture', 'vessel', 'books', 'bowl']
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  // Every shelf gets a row of books in its first two slots.
  const firstBooks = pool.indexOf('books')
  if (firstBooks > 1) [pool[0], pool[firstBooks]] = [pool[firstBooks], pool[0]]

  const items: DecorItem[] = []
  const end = width / 2 - margin
  let cursor = -width / 2 + margin + r() * 0.12
  for (const kind of pool) {
    const item = makeItem(kind, r)
    if (cursor + item.width > end) continue
    item.x = cursor + item.width / 2
    items.push(item)
    cursor += item.width + minGap + r() * 0.28
  }
  return items
}

export interface EmberStone {
  x: number
  z: number
  radius: number
  /** Vertical squash: river stones are flatter than spheres. */
  squash: number
  rotation: number
}

/** Dark stones scattered along the fireplace bed, `width` wide and `depth` deep, centred on 0. */
export function emberStones(seed: number, count: number, width: number, depth: number): EmberStone[] {
  const r = mulberry32(seed)
  return Array.from({ length: count }, (_, i) => {
    const radius = between(r, 0.035, 0.06)
    const slot = (i + 0.5) / count
    return {
      x: (slot - 0.5) * (width - 2 * radius) + between(r, -0.02, 0.02),
      z: between(r, -depth / 2 + radius, depth / 2 - radius),
      radius,
      squash: between(r, 0.45, 0.65),
      rotation: r() * Math.PI,
    }
  })
}

export interface FlameSpec {
  x: number
  z: number
  width: number
  height: number
  seed: number
  speed: number
}

/** Flame tongues spread along a linear burner `width` meters long. */
export function layoutFlames(seed: number, count: number, width: number): FlameSpec[] {
  const r = mulberry32(seed)
  return Array.from({ length: count }, (_, i) => ({
    x: ((i + 0.5) / count - 0.5) * width + between(r, -0.03, 0.03),
    z: between(r, -0.03, 0.03),
    width: between(r, 0.2, 0.28),
    height: between(r, 0.28, 0.36),
    seed: i * 7 + Math.floor(r() * 100),
    speed: between(r, 0.8, 1.25),
  }))
}

type V3 = [number, number, number]

export interface Crown {
  center: V3
  radii: V3
}

/** True if `p` lies inside the crown ellipsoid (with a small tolerance). */
export function insideCrown(p: V3, crown: Crown, tolerance = 1e-6): boolean {
  const [cx, cy, cz] = crown.center
  const [rx, ry, rz] = crown.radii
  return ((p[0] - cx) / rx) ** 2 + ((p[1] - cy) / ry) ** 2 + ((p[2] - cz) / rz) ** 2 <= 1 + tolerance
}

/** Pulls a point that lies outside the crown back onto its surface. */
function clampToCrown(p: V3, crown: Crown): V3 {
  const [cx, cy, cz] = crown.center
  const [rx, ry, rz] = crown.radii
  const d = Math.sqrt(((p[0] - cx) / rx) ** 2 + ((p[1] - cy) / ry) ** 2 + ((p[2] - cz) / rz) ** 2)
  if (d <= 1) return p
  const k = 0.999 / d
  return [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k, cz + (p[2] - cz) * k]
}

export interface TreeBranch {
  points: V3[]
  radiusStart: number
  radiusEnd: number
}

/**
 * A multi-stem olive: `trunks` twisting stems rise from the pot to below the crown, then each
 * splits into branches ending at tips spread through the crown. Positions are relative to the
 * tree's base (pot centre on the floor).
 */
export function generateOliveTree(seed: number, { trunks = 3, branchesPerTrunk = 4, soilY = 0.52, forkY = 1.3, crown }: {
  trunks?: number; branchesPerTrunk?: number; soilY?: number; forkY?: number; crown: Crown
}): { branches: TreeBranch[]; tips: V3[] } {
  const r = mulberry32(seed)
  const branches: TreeBranch[] = []
  const tips: V3[] = []
  const [ccx, , ccz] = crown.center
  for (let t = 0; t < trunks; t++) {
    const a0 = (t / trunks) * Math.PI * 2 + r() * 0.5
    const start: V3 = [Math.cos(a0) * 0.05, soilY, Math.sin(a0) * 0.05]
    const fork: V3 = [ccx * 0.7 + Math.cos(a0 + 1.4) * 0.16, forkY + between(r, -0.1, 0.1), ccz * 0.7 + Math.sin(a0 + 1.4) * 0.16]
    // The stem twists around its neighbours on the way up.
    const mid: V3 = [Math.cos(a0 + 0.8) * 0.12, (soilY + forkY) / 2, Math.sin(a0 + 0.8) * 0.12]
    branches.push({ points: [start, mid, fork], radiusStart: between(r, 0.03, 0.04), radiusEnd: 0.022 })
    for (let b = 0; b < branchesPerTrunk; b++) {
      const theta = r() * Math.PI * 2
      const phi = between(r, 0.15, 1.2)
      const reach = between(r, 0.55, 0.9)
      const tip = clampToCrown([
        crown.center[0] + Math.cos(theta) * Math.sin(phi) * crown.radii[0] * reach,
        crown.center[1] + Math.cos(phi) * crown.radii[1] * reach * 0.6 + between(r, -0.15, 0.25),
        crown.center[2] + Math.sin(theta) * Math.sin(phi) * crown.radii[2] * reach,
      ], crown)
      const bend: V3 = [(fork[0] + tip[0]) / 2 + between(r, -0.06, 0.06), (fork[1] + tip[1]) / 2 + 0.05, (fork[2] + tip[2]) / 2 + between(r, -0.06, 0.06)]
      branches.push({ points: [fork, bend, tip], radiusStart: 0.02, radiusEnd: 0.006 })
      tips.push(tip)
    }
  }
  return { branches, tips }
}

export interface Leaf {
  position: V3
  /** Euler XYZ rotation. */
  rotation: V3
  scale: number
  /** Index into the leaf palette. */
  color: number
}

export const LEAF_COLORS = 4

/**
 * Leaf clusters around each branch tip: `leavesPerCluster` leaves scattered within 18 cm of the
 * tip, pointing outward with some droop, and kept inside the crown ellipsoid.
 */
export function generateFoliage(seed: number, branchTips: V3[], leavesPerCluster: number, crown: Crown): Leaf[] {
  const r = mulberry32(seed)
  const leaves: Leaf[] = []
  for (const tip of branchTips) {
    for (let i = 0; i < leavesPerCluster; i++) {
      // Uniform-ish point in a ball around the tip, denser toward the middle
      const u = r() * Math.PI * 2
      const v = Math.acos(2 * r() - 1)
      const d = 0.18 * Math.cbrt(r())
      const offset: V3 = [Math.sin(v) * Math.cos(u) * d, Math.cos(v) * d * 0.8, Math.sin(v) * Math.sin(u) * d]
      const position = clampToCrown([tip[0] + offset[0], tip[1] + offset[1], tip[2] + offset[2]], crown)
      leaves.push({
        position,
        rotation: [between(r, -0.4, 1.4), Math.atan2(offset[0], offset[2]) + between(r, -0.6, 0.6), between(r, -0.9, 0.9)],
        scale: between(r, 0.75, 1.2),
        color: Math.floor(r() * LEAF_COLORS),
      })
    }
  }
  return leaves
}

export interface PampasStem {
  /** Lean of the stem away from vertical, radians. */
  lean: number
  /** Direction of the lean around the vertical axis, radians. */
  heading: number
  length: number
  plume: number
}

/** Dried pampas stems fanning out of a vase. */
export function pampasStems(seed: number, count: number): PampasStem[] {
  const r = mulberry32(seed)
  return Array.from({ length: count }, (_, i) => ({
    lean: between(r, 0.08, 0.42),
    heading: (i / count) * Math.PI * 2 + between(r, -0.4, 0.4),
    length: between(r, 0.4, 0.6),
    plume: between(r, 0.14, 0.22),
  }))
}
