import * as THREE from 'three'

export interface InteractableDef {
  id: string
  /** World position of the thing you interact with. */
  pos: THREE.Vector3
  /** How close (metres, on the floor plane) the man must be. */
  radius: number
  label: () => string
  onInteract: () => void
}

const items = new Map<string, InteractableDef>()

export function registerInteractable(def: InteractableDef) {
  items.set(def.id, def)
}

export function unregisterInteractable(id: string, def: InteractableDef) {
  // Only remove if it wasn't already replaced by a newer registration.
  if (items.get(id) === def) items.delete(id)
}

/**
 * Closest interactable within reach that is roughly in front of the man.
 * Very close things count even if they're beside him.
 */
export function findNearest(pos: THREE.Vector3, yaw: number): InteractableDef | null {
  const fx = Math.sin(yaw)
  const fz = Math.cos(yaw)
  let best: InteractableDef | null = null
  let bestScore = Infinity
  for (const item of items.values()) {
    const dx = item.pos.x - pos.x
    const dz = item.pos.z - pos.z
    const dist = Math.hypot(dx, dz)
    if (dist > item.radius) continue
    const facing = dist > 1e-4 ? (dx * fx + dz * fz) / dist : 1
    if (facing < 0.25 && dist > 0.9) continue
    const score = dist - facing * 0.5
    if (score < bestScore) {
      bestScore = score
      best = item
    }
  }
  return best
}
