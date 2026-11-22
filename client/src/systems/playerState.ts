import * as THREE from 'three'
import { ROOMS, roomIndexAt } from '../rooms'
import { useGame } from '../store'

/**
 * Per-frame player data. Kept outside React so the man, the follow camera
 * and the UI can share it without re-rendering 60 times a second.
 */
export const playerState = {
  position: new THREE.Vector3(ROOMS[0].x + ROOMS[0].spawn[0], 0, ROOMS[0].spawn[1]),
  /** Direction the man faces (0 = towards +z). */
  yaw: 0,
  /** Measured ground speed in m/s, drives the walk cycle. */
  speed: 0,
  sitting: false,
  /** Horizontal orbit angle of the follow camera (0 = camera on the +z side). */
  cameraYaw: 0,
  /** Bumped on teleport so the camera can snap instead of flying through walls. */
  teleportCount: 0,
}

export function teleportToRoom(index: number) {
  const room = ROOMS[index]
  playerState.position.set(room.x + room.spawn[0], 0, room.spawn[1])
  playerState.yaw = Math.PI // face into the room, away from the open front
  playerState.cameraYaw = 0
  playerState.speed = 0
  playerState.sitting = false
  playerState.teleportCount++
  const game = useGame.getState()
  game.setSeated(false)
  game.setActiveRoom(index)
}

export function sitAt(x: number, z: number, yaw: number) {
  playerState.position.set(x, 0, z)
  playerState.yaw = yaw
  playerState.speed = 0
  playerState.sitting = true
  useGame.getState().setSeated(true)
}

export function standUp() {
  if (!playerState.sitting) return
  playerState.sitting = false
  // Step forward off the seat; collision will settle him clear of the sofa.
  playerState.position.x += Math.sin(playerState.yaw) * 0.75
  playerState.position.z += Math.cos(playerState.yaw) * 0.75
  useGame.getState().setSeated(false)
}

export function playerRoom(): number {
  return roomIndexAt(playerState.position.x)
}

/** Switch between the guided tour and walking around as the man. */
export function toggleMode() {
  const game = useGame.getState()
  if (game.mode === 'tour') {
    // Start walking in the room you were looking at.
    if (playerRoom() !== game.activeRoom) teleportToRoom(game.activeRoom)
    game.setMode('walk')
  } else {
    game.setActiveRoom(playerRoom())
    game.setMode('tour')
  }
}
