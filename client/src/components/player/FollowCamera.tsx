import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { playerState } from '../../systems/playerState'
import { getOccluders } from '../../systems/colliders'
import { WALL_HEIGHT } from '../../rooms'

const MIN_DIST = 1.2
const MAX_DIST = 6
const MIN_PITCH = -0.15
const MAX_PITCH = 1.0
const CEILING_CLEARANCE = 0.35
const WALL_CLEARANCE = 0.2

const raycaster = new THREE.Raycaster()
const pivotTarget = new THREE.Vector3()
const dir = new THREE.Vector3()
const finalPos = new THREE.Vector3()
const finalQuat = new THREE.Quaternion()

/**
 * Third-person camera orbiting the man. Drag to look around, scroll to zoom.
 * Pulls in when a wall or tall furniture would come between it and him.
 */
export function FollowCamera() {
  const state = useRef({
    yaw: playerState.cameraYaw,
    pitch: 0.3,
    dist: 3.4,
    curDist: 3.4,
    pivot: new THREE.Vector3(),
    teleports: playerState.teleportCount,
    blend: 0,
    startPos: new THREE.Vector3(),
    startQuat: new THREE.Quaternion(),
    started: false,
  })

  useEffect(() => {
    const s = state.current
    const onCanvas = (e: Event) => e.target instanceof HTMLCanvasElement
    let dragging = false
    let lastX = 0
    let lastY = 0

    const down = (e: PointerEvent) => {
      if (!onCanvas(e)) return
      dragging = true
      lastX = e.clientX
      lastY = e.clientY
      document.body.style.cursor = 'grabbing'
    }
    const move = (e: PointerEvent) => {
      if (!dragging) return
      s.yaw -= (e.clientX - lastX) * 0.006
      s.pitch = THREE.MathUtils.clamp(s.pitch + (e.clientY - lastY) * 0.005, MIN_PITCH, MAX_PITCH)
      lastX = e.clientX
      lastY = e.clientY
    }
    const up = () => {
      dragging = false
      document.body.style.cursor = 'grab'
    }
    const wheel = (e: WheelEvent) => {
      if (!onCanvas(e)) return
      e.preventDefault()
      s.dist = THREE.MathUtils.clamp(s.dist * (1 + e.deltaY * 0.001), MIN_DIST, MAX_DIST)
    }

    document.body.style.cursor = 'grab'
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('wheel', wheel, { passive: false })
    return () => {
      document.body.style.cursor = ''
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('wheel', wheel)
    }
  }, [])

  useFrame(({ camera }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    const s = state.current
    const ps = playerState

    if (!s.started) {
      // Fly in smoothly from wherever the tour camera was.
      s.started = true
      s.startPos.copy(camera.position)
      s.startQuat.copy(camera.quaternion)
      s.pivot.copy(ps.position).setY(1.5)
    }

    let snap = false
    if (s.teleports !== ps.teleportCount) {
      s.teleports = ps.teleportCount
      s.yaw = ps.cameraYaw
      snap = true
    }
    ps.cameraYaw = s.yaw

    // Smooth the look-at point rather than the camera, so the wall check below
    // is always done from where the camera actually aims.
    pivotTarget.copy(ps.position).setY(ps.sitting ? 1.05 : 1.5)
    if (snap) s.pivot.copy(pivotTarget)
    else s.pivot.lerp(pivotTarget, 1 - Math.exp(-12 * dt))

    dir.set(Math.sin(s.yaw) * Math.cos(s.pitch), Math.sin(s.pitch), Math.cos(s.yaw) * Math.cos(s.pitch))
    let d = s.dist
    if (dir.y > 0.01) d = Math.min(d, (WALL_HEIGHT - CEILING_CLEARANCE - s.pivot.y) / dir.y)
    if (dir.y < -0.01) d = Math.min(d, (s.pivot.y - 0.25) / -dir.y)

    raycaster.set(s.pivot, dir)
    raycaster.far = d + WALL_CLEARANCE
    const hit = raycaster.intersectObjects(getOccluders(), false)[0]
    if (hit) d = Math.max(0.3, Math.min(d, hit.distance - WALL_CLEARANCE))

    // Pull in instantly (never clip), ease back out.
    s.curDist = d < s.curDist || snap ? d : THREE.MathUtils.damp(s.curDist, d, 4, dt)

    finalPos.copy(s.pivot).addScaledVector(dir, s.curDist)
    camera.position.copy(finalPos)
    camera.lookAt(s.pivot)

    if (s.blend < 1) {
      s.blend = Math.min(1, s.blend + dt / 0.9)
      const e = THREE.MathUtils.smootherstep(s.blend, 0, 1)
      finalQuat.copy(camera.quaternion)
      camera.position.lerpVectors(s.startPos, finalPos, e)
      camera.quaternion.slerpQuaternions(s.startQuat, finalQuat, e)
    }
  })

  return null
}
