import * as THREE from 'three'

/** Axis-aligned footprint on the floor (XZ plane). */
export interface Rect {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

const rects = new Map<number, Rect>()
let nextId = 1

export function addCollider(rect: Rect): number {
  const id = nextId++
  rects.set(id, rect)
  return id
}

export function removeCollider(id: number) {
  rects.delete(id)
}

/** Body heights the man can bump into. Boxes fully above or below are ignored. */
const BODY_TOP = 1.7
const FLOOR_EPS = 0.05

/** Registers the XZ footprint of a world-space box if it would block a person. */
export function addColliderFromBox(box: THREE.Box3): number | null {
  if (box.isEmpty() || box.max.y <= FLOOR_EPS || box.min.y >= BODY_TOP) return null
  return addCollider({ minX: box.min.x, maxX: box.max.x, minZ: box.min.z, maxZ: box.max.z })
}

/**
 * Pushes a circle (the man's footprint) out of every collider it overlaps.
 * A few passes let it slide along walls and settle in corners.
 */
export function resolveCircle(pos: THREE.Vector3, radius: number) {
  for (let pass = 0; pass < 3; pass++) {
    let moved = false
    for (const b of rects.values()) {
      const cx = Math.min(Math.max(pos.x, b.minX), b.maxX)
      const cz = Math.min(Math.max(pos.z, b.minZ), b.maxZ)
      const dx = pos.x - cx
      const dz = pos.z - cz
      const d2 = dx * dx + dz * dz
      if (d2 >= radius * radius) continue

      if (d2 > 1e-10) {
        const d = Math.sqrt(d2)
        const push = radius - d
        pos.x += (dx / d) * push
        pos.z += (dz / d) * push
      } else {
        // Centre is inside the box: leave by the shortest side.
        const left = pos.x - b.minX
        const right = b.maxX - pos.x
        const back = pos.z - b.minZ
        const front = b.maxZ - pos.z
        const m = Math.min(left, right, back, front)
        if (m === left) pos.x = b.minX - radius
        else if (m === right) pos.x = b.maxX + radius
        else if (m === back) pos.z = b.minZ - radius
        else pos.z = b.maxZ + radius
      }
      moved = true
    }
    if (!moved) break
  }
}

/* ── Camera occluders: meshes the follow camera must not pass through ── */

const occluderSet = new Set<THREE.Object3D>()
let occluderList: THREE.Object3D[] = []
let occludersDirty = false

export function addOccluder(obj: THREE.Object3D) {
  occluderSet.add(obj)
  occludersDirty = true
}

export function removeOccluder(obj: THREE.Object3D) {
  occluderSet.delete(obj)
  occludersDirty = true
}

export function getOccluders(): THREE.Object3D[] {
  if (occludersDirty) {
    occluderList = [...occluderSet]
    occludersDirty = false
  }
  return occluderList
}
