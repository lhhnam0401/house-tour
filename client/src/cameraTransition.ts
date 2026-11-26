import type { Vector3 } from 'three'

/** Distance (in meters) at which a glide counts as finished and snaps to its goal. */
export const SETTLE_EPSILON = 0.001

/**
 * Frame-rate independent easing factor. Each second the remaining distance shrinks
 * to 0.1% of what it was, which matches the tour's original glide speed.
 */
export function dampFactor(delta: number): number {
  return 1 - Math.pow(0.001, delta)
}

/**
 * Moves the camera position and look target one frame closer to their goals.
 * Returns true once both are within SETTLE_EPSILON, after snapping them exactly onto the goals.
 */
export function stepTransition(
  pos: Vector3,
  look: Vector3,
  goalPos: Vector3,
  goalLook: Vector3,
  delta: number,
): boolean {
  const t = dampFactor(delta)
  pos.lerp(goalPos, t)
  look.lerp(goalLook, t)
  if (pos.distanceTo(goalPos) < SETTLE_EPSILON && look.distanceTo(goalLook) < SETTLE_EPSILON) {
    pos.copy(goalPos)
    look.copy(goalLook)
    return true
  }
  return false
}
