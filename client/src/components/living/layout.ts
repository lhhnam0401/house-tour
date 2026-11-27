/**
 * Living-room layout in room-local meters: x to the right, z toward the camera, y up.
 * The room spans x and z from -5 to 5 and y from 0 to 5.
 */

/** Inner face of the back wall. */
export const BACK_WALL_Z = -4.925
/** Inner face of the left wall. */
export const LEFT_WALL_X = -4.925
export const CEILING_Y = 5

// ---------------------------------------------------------------------------------------------
// Media wall (back wall)
// ---------------------------------------------------------------------------------------------

/** Depth of the marble chimney breast and the built-ins on either side. */
export const MEDIA_DEPTH = 0.42
export const MEDIA_FRONT_Z = BACK_WALL_Z + MEDIA_DEPTH

export const BREAST = { x0: -1.6, x1: 1.6 } as const
export const FIREBOX = { x0: -1, x1: 1, y0: 0.35, y1: 0.8 } as const
export const TV = { width: 1.66, height: 0.94, y: 1.6 } as const

export const LEFT_BUILTIN = { x0: -3.95, x1: BREAST.x0 } as const
export const RIGHT_BUILTIN = { x0: BREAST.x1, x1: 4.85 } as const

/** Floating cabinets under the shelves (left) and the artwork (right). */
export const CABINET = { y0: 0.25, y1: 0.7, top: 0.02 } as const
/** Top surface heights of the floating shelves on the left. */
export const SHELF_TOPS = [1.3, 1.9, 2.5] as const
export const SHELF_THICKNESS = 0.04
/** Walnut panel behind the left shelves. */
export const PANEL_THICKNESS = 0.02

export const ARTWORK = { x: 3.2, y: 1.9, width: 1.8, height: 1.3 } as const

/**
 * Every real light in the living room, in one place for tuning. Point and spot values are
 * candela (three.js physical units); area-light values are luminance. None cast shadows.
 */
export const LIGHTS = {
  /** Cool city light through the window wall (RectAreaLight). Kept low: it is night outside. */
  window: 0.9,
  /** Ceiling slot washing the media wall (RectAreaLight). */
  wallGrazer: 4,
  /** Fire at full flicker (PointLight). Strong near the opening, fading by 2 m. */
  fire: 1.5,
  /** Brass ring chandelier over the coffee table (PointLight). */
  chandelier: 10,
  /** Arc lamp pool on the sofa (SpotLight). */
  arcLamp: 3,
} as const

/** Linear gas fire inside the firebox. */
export const FIRE = {
  /** Fire light intensity at full flicker. */
  lightIntensity: LIGHTS.fire,
  flames: 9,
  stones: 18,
  /** Depth of the stone bed, centred a little behind the firebox middle. */
  bedDepth: 0.24,
  bedZ: (BACK_WALL_Z + MEDIA_FRONT_Z) / 2 - 0.03,
} as const

// ---------------------------------------------------------------------------------------------
// Window wall (left wall)
// ---------------------------------------------------------------------------------------------

/** Floor-to-ceiling glazing in the left wall, split into four panes with a transom. */
export const WINDOW = { z0: -3.6, z1: 2.4, height: 4.5, frameX: -5, transomY: 3.7, panes: 4 } as const

/**
 * Box of inward-facing backdrop planes outside the window. It is 3 m deep and much wider than the
 * opening, because the camera usually sees the window at a steep angle.
 */
export const VIEW_BOX = { near: -5.075, far: -8.075, z0: -14, z1: 9, y0: -4, y1: 7.5 } as const

/** Sheer curtains gathered at both ends of the window, hanging from a ceiling track. */
export const CURTAIN = {
  x: LEFT_WALL_X + 0.15,
  top: 4.95,
  drop: 4.935,
  width: 1,
  folds: 9,
  depth: 0.06,
  backZ: -3.9,
  frontZ: 2.7,
} as const

/** Ceiling LED slot that washes light down the media wall, just in front of the chimney breast. */
export const CEILING_SLOT_Z = -4.43

// ---------------------------------------------------------------------------------------------
// Seating group and floor pieces
// ---------------------------------------------------------------------------------------------

export const FLOOR_Y = 0.002
export const RUG = { x: 0, z: -1.4, width: 4.6, depth: 3.8, thickness: 0.015 } as const
export const RUG_TOP = FLOOR_Y + RUG.thickness

/**
 * Yaw that turns a piece modelled facing -Z (its front toward the fireplace at rotation 0) so its
 * front faces the point (toX, toZ).
 */
export function faceToward(fromX: number, fromZ: number, toX: number, toZ: number): number {
  return Math.atan2(-(toX - fromX), -(toZ - fromZ))
}

/** Unit vector a piece faces at the given yaw (rotation 0 faces -Z). */
export function forward(rotation: number): [number, number] {
  return [-Math.sin(rotation), -Math.cos(rotation)]
}

export const COFFEE_TABLE = { x: 0, z: -1.4, radius: 0.6, height: 0.38 } as const
export const SOFA = { x: 0, z: 0.15, width: 3, depth: 1, rotation: 0 } as const
/** Centres of the sofa's three seats along its width (local x), for a given cushion width. */
export function sofaSeatXs(cushionWidth: number): number[] {
  return [-1, 0, 1].map((i) => i * (cushionWidth + 0.01))
}
/** Cushion width of the sofa: its width less two 0.2 m arms, split three ways. */
export const SOFA_CUSHION_W = (SOFA.width - 2 * 0.2 - 0.02) / 3
export const LOUNGE_CHAIRS = [-1, 1].map((side) => {
  const x = side * 1.7
  const z = -2.2
  return { x, z, radius: 0.425, rotation: faceToward(x, z, COFFEE_TABLE.x, COFFEE_TABLE.z) }
})
/** Side tables at the sofa ends, a little below the 0.64 m arm height. */
export const SIDE_TABLES = [-1, 1].map((side) => ({ x: side * 1.85, z: 0.25, radius: 0.25, height: 0.55 }))
/**
 * Arc floor lamp behind the right end of the sofa. The arm rises from the marble base, peaks at
 * `apex` and ends at `shade`, the top of a brass dome hanging over the right-hand seat.
 */
export const ARC_LAMP = {
  x: 2.7,
  z: 0.9,
  base: 0.32,
  baseHeight: 0.12,
  apex: [1.9, 2.35, 0.55] as [number, number, number],
  shade: [1.05, 2.02, 0.1] as [number, number, number],
  domeRadius: 0.22,
  lightIntensity: LIGHTS.arcLamp,
} as const

/** Two-ring brass chandelier centred over the coffee table. */
export const CHANDELIER = {
  x: 0,
  z: -1.4,
  lower: { radius: 0.7, y: 3.3 },
  upper: { radius: 0.45, y: 3.55 },
  tube: 0.018,
} as const

/** Recessed downlight trims (glow only, no real light) around the edge of the ceiling. */
export const DOWNLIGHTS: [number, number][] = [
  [-3.2, -3], [3.2, -3], [-3.2, -0.5], [3.2, -0.5], [-3.2, 2], [3.2, 2],
]
/**
 * Olive tree in the back-left corner, between the gathered curtain and the left cabinet, with at
 * least 15 cm to each.
 */
export const OLIVE_TREE = { x: -4.22, z: -4.1, radius: 0.325 } as const
/**
 * Crown ellipsoid relative to the pot centre. It leans into the room so the leaves stay clear of
 * the curtain on the left and the shelves behind.
 */
export const OLIVE_CROWN: { center: [number, number, number]; radii: [number, number, number] } = {
  center: [0.15, 1.9, 0.15],
  radii: [0.5, 0.55, 0.45],
}
export const LEAVES_PER_CLUSTER = 58

// ---------------------------------------------------------------------------------------------
// Footprints and clearances (plan view, x/z)
// ---------------------------------------------------------------------------------------------

export type Footprint =
  | { kind: 'rect'; name: string; x: number; z: number; width: number; depth: number; rotation: number }
  | { kind: 'circle'; name: string; x: number; z: number; radius: number }

type P = [number, number]

function corners(r: Extract<Footprint, { kind: 'rect' }>): P[] {
  const c = Math.cos(r.rotation)
  const s = Math.sin(r.rotation)
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => {
    const lx = (u * r.width) / 2
    const lz = (v * r.depth) / 2
    // Three.js yaw: x' = x cos + z sin, z' = -x sin + z cos
    return [r.x + lx * c + lz * s, r.z - lx * s + lz * c] as P
  })
}

function segmentDistance(p: P, a: P, b: P): number {
  const abx = b[0] - a[0]
  const abz = b[1] - a[1]
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * abx + (p[1] - a[1]) * abz) / (abx * abx + abz * abz)))
  return Math.hypot(p[0] - (a[0] + abx * t), p[1] - (a[1] + abz * t))
}

function polygonsOverlap(a: P[], b: P[]): boolean {
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const [x1, z1] = poly[i]
      const [x2, z2] = poly[(i + 1) % poly.length]
      const nx = z2 - z1
      const nz = x1 - x2
      const project = (pts: P[]) => pts.map(([x, z]) => x * nx + z * nz)
      const pa = project(a)
      const pb = project(b)
      if (Math.max(...pa) < Math.min(...pb) || Math.max(...pb) < Math.min(...pa)) return false
    }
  }
  return true
}

/** Shortest plan-view gap between two footprints; 0 when they touch or overlap. */
export function footprintGap(a: Footprint, b: Footprint): number {
  if (a.kind === 'circle' && b.kind === 'circle') return Math.max(0, Math.hypot(a.x - b.x, a.z - b.z) - a.radius - b.radius)
  if (a.kind === 'circle' || b.kind === 'circle') {
    const circle = (a.kind === 'circle' ? a : b) as Extract<Footprint, { kind: 'circle' }>
    const rect = (a.kind === 'rect' ? a : b) as Extract<Footprint, { kind: 'rect' }>
    // Circle centre in the rectangle's local frame
    const dx = circle.x - rect.x
    const dz = circle.z - rect.z
    const c = Math.cos(rect.rotation)
    const s = Math.sin(rect.rotation)
    const lx = dx * c - dz * s
    const lz = dx * s + dz * c
    const qx = Math.max(Math.abs(lx) - rect.width / 2, 0)
    const qz = Math.max(Math.abs(lz) - rect.depth / 2, 0)
    return Math.max(0, Math.hypot(qx, qz) - circle.radius)
  }
  const ca = corners(a)
  const cb = corners(b)
  if (polygonsOverlap(ca, cb)) return 0
  let best = Infinity
  for (const [pts, poly] of [[ca, cb], [cb, ca]] as const) {
    for (const p of pts) {
      for (let i = 0; i < poly.length; i++) best = Math.min(best, segmentDistance(p, poly[i], poly[(i + 1) % poly.length]))
    }
  }
  return best
}

/** Floor pieces that must not overlap each other (the rug lies under several of them). */
export const FLOOR_PIECES: Footprint[] = [
  { kind: 'rect', name: 'sofa', x: SOFA.x, z: SOFA.z, width: SOFA.width, depth: SOFA.depth, rotation: SOFA.rotation },
  { kind: 'circle', name: 'coffee-table', x: COFFEE_TABLE.x, z: COFFEE_TABLE.z, radius: COFFEE_TABLE.radius },
  ...LOUNGE_CHAIRS.map((c, i) => ({ kind: 'circle' as const, name: `lounge-chair-${i}`, x: c.x, z: c.z, radius: c.radius })),
  ...SIDE_TABLES.map((t, i) => ({ kind: 'circle' as const, name: `side-table-${i}`, x: t.x, z: t.z, radius: t.radius })),
  { kind: 'rect', name: 'arc-lamp', x: ARC_LAMP.x, z: ARC_LAMP.z, width: ARC_LAMP.base, depth: ARC_LAMP.base, rotation: 0 },
  { kind: 'circle', name: 'olive-tree', x: OLIVE_TREE.x, z: OLIVE_TREE.z, radius: OLIVE_TREE.radius },
]

/** Fixed obstacles: the built-ins along the back wall and the gathered curtains at the window. */
export const OBSTACLES: Footprint[] = [
  { kind: 'rect', name: 'media-wall', x: (-3.95 + 4.85) / 2, z: (BACK_WALL_Z + MEDIA_FRONT_Z) / 2, width: 4.85 + 3.95, depth: MEDIA_DEPTH, rotation: 0 },
  ...[CURTAIN.backZ, CURTAIN.frontZ].map((z, i) => ({
    kind: 'rect' as const,
    name: `curtain-${i}`,
    x: CURTAIN.x,
    z,
    width: CURTAIN.depth * 2,
    depth: CURTAIN.width,
    rotation: 0,
  })),
]
