import * as THREE from 'three'
import { boxUVs, latheUVs } from './uv'
import type { VesselKind } from './scatter'
import { mulberry32 } from './textures/noise'

export interface Rect {
  x0: number
  x1: number
  y0: number
  y1: number
}

/**
 * A solid panel (outline `outer`, extruded `depth` along +Z from z = 0) with a rectangular opening.
 * Built as one piece so marble veining runs unbroken around the opening. UVs are box-projected in
 * meters, so the front face has u = x and v = y, which centres the book-match on x = 0.
 */
export function createPanelWithOpening(outer: Rect, opening: Rect, depth: number): THREE.BufferGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(outer.x0, outer.y0)
  shape.lineTo(outer.x1, outer.y0)
  shape.lineTo(outer.x1, outer.y1)
  shape.lineTo(outer.x0, outer.y1)
  shape.closePath()

  const hole = new THREE.Path()
  hole.moveTo(opening.x0, opening.y0)
  hole.lineTo(opening.x0, opening.y1)
  hole.lineTo(opening.x1, opening.y1)
  hole.lineTo(opening.x1, opening.y0)
  hole.closePath()
  shape.holes.push(hole)

  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, steps: 1, curveSegments: 1 })
  return boxUVs(geo)
}

/** Profile control points as [radius fraction, height fraction], from the base centre up to the lip. */
const VESSEL_SHAPES: Record<VesselKind, [number, number][]> = {
  amphora: [[0, 0], [0.55, 0], [0.85, 0.12], [1, 0.4], [0.8, 0.72], [0.42, 0.86], [0.36, 0.95], [0.44, 1]],
  bottle: [[0, 0], [0.7, 0], [0.95, 0.08], [1, 0.35], [0.85, 0.55], [0.3, 0.72], [0.22, 0.92], [0.27, 1]],
  jar: [[0, 0], [0.8, 0], [0.98, 0.15], [1, 0.6], [0.9, 0.88], [0.74, 0.97], [0.78, 1]],
  bowl: [[0, 0], [0.45, 0], [0.75, 0.16], [0.94, 0.55], [1, 1]],
}

/** Smooth rounded vessel outline (for LatheGeometry), `height` tall with maximum radius `radius`. */
export function vesselProfile(kind: VesselKind, height: number, radius: number, samples = 24): THREE.Vector2[] {
  const curve = new THREE.SplineCurve(VESSEL_SHAPES[kind].map(([r, y]) => new THREE.Vector2(r * radius, y * height)))
  return curve.getPoints(samples).map((p) => new THREE.Vector2(Math.max(0, p.x), Math.max(0, p.y)))
}

export function createVesselGeometry(kind: VesselKind, height: number, radius: number): THREE.LatheGeometry {
  return latheUVs(new THREE.LatheGeometry(vesselProfile(kind, height, radius), 32), radius)
}

export interface CurtainOptions {
  width: number
  height: number
  /** Number of fold waves across the width. */
  folds: number
  /** Maximum fold depth either side of the hanging plane. */
  depth: number
  seed?: number
  segmentsX?: number
  segmentsY?: number
}

/**
 * Gathered curtain panel in the XY plane, with sine folds along X pushed out in Z. Folds are
 * shallower at the track and deepen toward the hem, and wander slightly down the drop.
 */
export function createCurtainGeometry({
  width, height, folds, depth, seed = 1, segmentsX = folds * 8, segmentsY = 24,
}: CurtainOptions): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(width, height, segmentsX, segmentsY)
  const pos = geo.getAttribute('position')
  const r = mulberry32(seed)
  const phase = r() * Math.PI * 2
  const wobble = r() * Math.PI * 2
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / width + 0.5
    const t = 0.5 - pos.getY(i) / height // 0 at the track, 1 at the hem
    const amp = depth * (0.55 + 0.45 * t)
    const drift = 0.15 * Math.sin(t * 3 + wobble)
    pos.setZ(i, amp * Math.sin((u * folds + drift) * Math.PI * 2 + phase))
  }
  geo.computeVertexNormals()
  return geo
}

/**
 * Plump square cushion: a sphere squared off toward a rounded rectangle, full in the middle and
 * thinning toward the seams and corners. Front and back face ±Z.
 */
export function createPillowGeometry(width: number, height: number, thickness: number, segments = 24): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, segments * 2, segments)
  const pos = geo.getAttribute('position')
  const squash = (t: number) => Math.sign(t) * Math.pow(Math.abs(t), 0.35)
  for (let i = 0; i < pos.count; i++) {
    const sx = squash(pos.getX(i))
    const sy = squash(pos.getY(i))
    const puff = (1 - 0.55 * sx ** 4) * (1 - 0.55 * sy ** 4)
    pos.setXYZ(i, (sx * width) / 2, (sy * height) / 2, (pos.getZ(i) * thickness * puff) / 2)
  }
  geo.computeVertexNormals()
  return geo
}

/**
 * Fabric draped along a path: `path` is the cross-section in XY (from one free end to the other),
 * swept `width` along Z. Soft folds ripple across the width, growing toward the path's end.
 * UVs are in meters (u across, v along the drape).
 */
export function createDrapeGeometry(
  path: THREE.Vector2[],
  width: number,
  { segments = 48, rows = 20, folds = 3, foldDepth = 0.015, seed = 1 } = {},
): THREE.BufferGeometry {
  const curve = new THREE.SplineCurve(path)
  const length = curve.getLength()
  const phase = mulberry32(seed)() * Math.PI * 2
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const p = curve.getPointAt(t)
    const tan = curve.getTangentAt(t)
    const nx = -tan.y
    const ny = tan.x
    for (let j = 0; j <= rows; j++) {
      const s = j / rows
      const wave = Math.sin(s * folds * Math.PI * 2 + phase + t * 2) * foldDepth * (0.3 + 0.7 * t)
      positions.push(p.x + nx * wave, p.y + ny * wave, (s - 0.5) * width)
      uvs.push(s * width, t * length)
    }
  }
  const stride = rows + 1
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < rows; j++) {
      const a = i * stride + j
      const b = a + stride
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

/**
 * Barrel chair back: a ring sector `height` tall standing on y = 0, open toward -Z (the front).
 * `opening` is the angle of the gap in radians. Edges are softly bevelled.
 */
export function createBarrelGeometry(outer: number, inner: number, height: number, opening: number, bevel = 0.015): THREE.ExtrudeGeometry {
  const start = Math.PI / 2 + opening / 2
  const end = Math.PI / 2 - opening / 2 + Math.PI * 2
  const shape = new THREE.Shape()
  shape.absarc(0, 0, outer - bevel, start, end, false)
  shape.absarc(0, 0, inner + bevel, end, start, true)
  shape.closePath()
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height - 2 * bevel,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 48,
  })
  // Shape +Y becomes world -Z (the front opening); extrusion +Z becomes world +Y.
  geo.rotateX(-Math.PI / 2)
  geo.translate(0, bevel, 0)
  return geo
}

/** Round seat cushion (a soft puck) of the given radius and height, sitting on y = 0. */
export function createCushionGeometry(radius: number, height: number): THREE.LatheGeometry {
  const pts = [
    [0, 0], [0.82, 0], [0.95, 0.12], [1, 0.5], [0.95, 0.88], [0.82, 0.98], [0, 1.04],
  ].map(([r, y]) => new THREE.Vector2(r * radius, y * height))
  const profile = new THREE.SplineCurve(pts).getPoints(24).map((p) => new THREE.Vector2(Math.max(0, p.x), Math.max(0, p.y)))
  return latheUVs(new THREE.LatheGeometry(profile, 48), radius)
}

/**
 * Arc floor lamp spine: rises straight up from `base`, bends through `apex` and ends at `shade`
 * (the point the shade hangs from). A cubic Bézier, so it starts exactly at base and ends at shade.
 */
export function createArcCurve(base: THREE.Vector3, apex: THREE.Vector3, shade: THREE.Vector3): THREE.CubicBezierCurve3 {
  const rise = new THREE.Vector3(base.x, apex.y, base.z)
  return new THREE.CubicBezierCurve3(base.clone(), rise, apex.clone(), shade.clone())
}

/** Tube along `points` (a smooth curve) that tapers from `radiusStart` to `radiusEnd`, for branches. */
export function createBranchGeometry(points: THREE.Vector3[], radiusStart: number, radiusEnd: number, segments = 16, radial = 7): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points)
  const frames = curve.computeFrenetFrames(segments, false)
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const p = curve.getPointAt(t)
    const r = radiusStart + (radiusEnd - radiusStart) * t
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2
      const n = frames.normals[i].clone().multiplyScalar(Math.cos(a)).add(frames.binormals[i].clone().multiplyScalar(Math.sin(a)))
      positions.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r)
      normals.push(n.x, n.y, n.z)
      uvs.push(j / radial, t)
    }
  }
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j
      const b = a + radial + 1
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  return geo
}

/** Narrow lance-shaped olive leaf, `length` along +Y from its stalk at the origin. */
export function createLeafGeometry(length = 0.065, width = 0.013): THREE.ShapeGeometry {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.quadraticCurveTo(width, length * 0.45, 0, length)
  s.quadraticCurveTo(-width, length * 0.45, 0, 0)
  return new THREE.ShapeGeometry(s, 6)
}
