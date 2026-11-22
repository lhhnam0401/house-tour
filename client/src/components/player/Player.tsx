import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useKeyboardControls } from '@react-three/drei'
import * as THREE from 'three'
import { Man } from './Man'
import { playerRoom, playerState, standUp } from '../../systems/playerState'
import { resolveCircle } from '../../systems/colliders'
import { findNearest } from '../../systems/interactables'
import { useGame } from '../../store'
import type { Controls } from '../../controls'

const WALK_SPEED = 2.0
const RUN_SPEED = 4.6
const RADIUS = 0.28

const velocity = new THREE.Vector3()
const desired = new THREE.Vector3()
const previous = new THREE.Vector3()

function dampAngle(from: number, to: number, lambda: number, dt: number) {
  let diff = (to - from + Math.PI) % (Math.PI * 2)
  if (diff < 0) diff += Math.PI * 2
  diff -= Math.PI
  return from + diff * (1 - Math.exp(-lambda * dt))
}

/** The controllable man: input, movement, collisions and interactions. */
export function Player() {
  const root = useRef<THREE.Group>(null!)
  const [subscribeKeys, getKeys] = useKeyboardControls<Controls>()
  const lastLabel = useRef<string | null>(null)

  // E is handled as an event so a quick tap is never missed between frames.
  useEffect(
    () =>
      subscribeKeys(
        (state) => state.interact,
        (pressed) => {
          if (!pressed || useGame.getState().mode !== 'walk') return
          if (playerState.sitting) standUp()
          else findNearest(playerState.position, playerState.yaw)?.onInteract()
        },
      ),
    [subscribeKeys],
  )

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    const game = useGame.getState()
    const walking = game.mode === 'walk'
    const keys = getKeys()
    const ps = playerState

    desired.set(0, 0, 0)
    if (walking) {
      const ix = (keys.right ? 1 : 0) - (keys.left ? 1 : 0)
      const iz = (keys.forward ? 1 : 0) - (keys.back ? 1 : 0)
      const moving = ix !== 0 || iz !== 0
      if (ps.sitting && moving) standUp()
      if (!ps.sitting && moving) {
        // Move relative to where the camera looks.
        const cy = ps.cameraYaw
        desired.set(
          -Math.sin(cy) * iz + Math.cos(cy) * ix,
          0,
          -Math.cos(cy) * iz - Math.sin(cy) * ix,
        )
        desired.normalize().multiplyScalar(keys.run ? RUN_SPEED : WALK_SPEED)
      }
    }

    velocity.lerp(desired, 1 - Math.exp(-12 * dt))
    previous.copy(ps.position)
    if (ps.sitting) {
      velocity.set(0, 0, 0)
    } else {
      ps.position.addScaledVector(velocity, dt)
      resolveCircle(ps.position, RADIUS)
      ps.position.y = 0
    }
    const moved = Math.hypot(ps.position.x - previous.x, ps.position.z - previous.z)
    ps.speed = THREE.MathUtils.damp(ps.speed, dt > 0 ? moved / dt : 0, 10, dt)

    if (!ps.sitting && desired.lengthSq() > 0.01) {
      ps.yaw = dampAngle(ps.yaw, Math.atan2(desired.x, desired.z), 12, dt)
    }

    root.current.position.copy(ps.position)
    root.current.rotation.y = ps.yaw

    // Prompt for whatever he's facing.
    let label: string | null = null
    if (walking) {
      label = ps.sitting ? 'Stand up' : (findNearest(ps.position, ps.yaw)?.label() ?? null)
    }
    if (label !== lastLabel.current) {
      lastLabel.current = label
      game.setFocused(label)
    }

    if (walking) {
      const room = playerRoom()
      if (room !== useGame.getState().activeRoom) game.setActiveRoom(room)
    }
  })

  return (
    <group ref={root}>
      <Man />
    </group>
  )
}
