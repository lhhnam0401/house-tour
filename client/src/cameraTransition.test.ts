import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { dampFactor, stepTransition, SETTLE_EPSILON } from './cameraTransition'

const FRAME = 1 / 60

describe('dampFactor', () => {
  it('is between 0 and 1 for a positive frame time', () => {
    for (const delta of [1 / 240, 1 / 60, 1 / 30, 0.25, 1]) {
      const f = dampFactor(delta)
      expect(f).toBeGreaterThan(0)
      expect(f).toBeLessThan(1)
    }
  })

  it('is 0 for a zero frame time', () => {
    expect(dampFactor(0)).toBe(0)
  })

  it('matches the original glide speed (1 - 0.001^delta)', () => {
    expect(dampFactor(0.5)).toBeCloseTo(1 - Math.pow(0.001, 0.5), 12)
  })
})

describe('stepTransition', () => {
  // Longest hop in the tour: living room (x = 0) to bathroom (x = 36).
  const startPos = () => new THREE.Vector3(0, 1.7, 5)
  const startLook = () => new THREE.Vector3(0, 1.2, 0)
  const goalPos = new THREE.Vector3(36, 1.7, 5)
  const goalLook = new THREE.Vector3(36, 1.2, 0)

  it('settles in under 3 seconds at 60 fps and lands exactly on the goal', () => {
    const pos = startPos()
    const look = startLook()
    let frames = 0
    let done = false
    while (!done && frames < 600) {
      done = stepTransition(pos, look, goalPos, goalLook, FRAME)
      frames++
    }
    expect(done).toBe(true)
    expect(frames * FRAME).toBeLessThan(3)
    expect(pos.equals(goalPos)).toBe(true)
    expect(look.equals(goalLook)).toBe(true)
  })

  it('never moves away from the goal', () => {
    const pos = new THREE.Vector3(-3, 4, 7)
    const look = new THREE.Vector3(1, 0, -2)
    let lastPos = pos.distanceTo(goalPos)
    let lastLook = look.distanceTo(goalLook)
    for (let i = 0; i < 300; i++) {
      stepTransition(pos, look, goalPos, goalLook, FRAME)
      const dPos = pos.distanceTo(goalPos)
      const dLook = look.distanceTo(goalLook)
      expect(dPos).toBeLessThanOrEqual(lastPos)
      expect(dLook).toBeLessThanOrEqual(lastLook)
      lastPos = dPos
      lastLook = dLook
    }
  })

  it('settles in one step when it starts at the goal', () => {
    const pos = goalPos.clone()
    const look = goalLook.clone()
    expect(stepTransition(pos, look, goalPos, goalLook, FRAME)).toBe(true)
  })

  it('keeps going while either vector is farther than the settle distance', () => {
    const pos = goalPos.clone()
    const look = goalLook.clone().add(new THREE.Vector3(SETTLE_EPSILON * 50, 0, 0))
    expect(stepTransition(pos, look, goalPos, goalLook, FRAME)).toBe(false)
  })
})
