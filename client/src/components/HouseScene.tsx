import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { LivingRoom } from './LivingRoom'
import { Bedroom } from './Bedroom'
import { Kitchen } from './Kitchen'
import { Bathroom } from './Bathroom'
import { HouseShell } from './structure/HouseShell'
import { Player } from './player/Player'
import { FollowCamera } from './player/FollowCamera'
import { ROOMS } from '../rooms'
import { useGame } from '../store'

const SUN_OFFSET = new THREE.Vector3(6, 11, 7)
const sunFocus = new THREE.Vector3()
const lookDir = new THREE.Vector3()

/** Moonlight that follows the active room so every room gets crisp shadows. */
function Sun() {
  const light = useRef<THREE.DirectionalLight>(null!)
  useFrame((_, delta) => {
    const room = ROOMS[useGame.getState().activeRoom]
    sunFocus.lerp(lookDir.set(room.x, 0, 0), 1 - Math.exp(-4 * delta))
    light.current.position.copy(sunFocus).add(SUN_OFFSET)
    light.current.target.position.copy(sunFocus)
    light.current.target.updateMatrixWorld()
  })
  return (
    <directionalLight
      ref={light}
      intensity={0.7}
      color="#ffe8c8"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
      shadow-camera-left={-9}
      shadow-camera-right={9}
      shadow-camera-top={9}
      shadow-camera-bottom={-9}
      shadow-camera-near={1}
      shadow-camera-far={40}
    />
  )
}

/** Flies the camera between rooms in Tour mode, then hands over to OrbitControls. */
function TourCamera() {
  const camera = useThree((s) => s.camera)
  const mode = useGame((s) => s.mode)
  const activeRoom = useGame((s) => s.activeRoom)
  const flying = useRef(true)
  const targetPos = useRef(new THREE.Vector3(...ROOMS[0].cameraPosition))
  const targetLook = useRef(new THREE.Vector3(...ROOMS[0].cameraTarget))
  const look = useRef(new THREE.Vector3(...ROOMS[0].cameraTarget))

  useEffect(() => {
    if (mode !== 'tour') return
    const room = ROOMS[activeRoom]
    targetPos.current.set(...room.cameraPosition)
    targetLook.current.set(...room.cameraTarget)
    // Start the look-at from wherever the camera is pointing now.
    camera.getWorldDirection(lookDir)
    look.current.copy(camera.position).addScaledVector(lookDir, 5)
    flying.current = true
  }, [activeRoom, mode, camera])

  // Priority -2: runs before OrbitControls' update (-1), so we can pause it mid-flight.
  useFrame((state, delta) => {
    if (mode !== 'tour') return
    const { camera } = state
    const controls = state.controls as unknown as { enabled: boolean } | null
    if (controls) controls.enabled = !flying.current
    if (!flying.current) return
    const t = 1 - Math.pow(0.002, delta)
    camera.position.lerp(targetPos.current, t)
    look.current.lerp(targetLook.current, t)
    camera.lookAt(look.current)
    if (camera.position.distanceTo(targetPos.current) < 0.01 && look.current.distanceTo(targetLook.current) < 0.01) {
      camera.position.copy(targetPos.current)
      camera.lookAt(targetLook.current)
      flying.current = false
    }
  }, -2)

  return null
}

export function HouseScene() {
  const mode = useGame((s) => s.mode)

  return (
    <>
      <color attach="background" args={['#0a0a0f']} />
      <fog attach="fog" args={['#0a0a0f', 20, 60]} />

      <ambientLight intensity={0.25} color="#c8d8f0" />
      <Sun />
      <Stars radius={80} depth={50} count={3000} factor={3} fade speed={0.5} />

      <HouseShell />
      <LivingRoom x={ROOMS[0].x} />
      <Bedroom x={ROOMS[1].x} />
      <Kitchen x={ROOMS[2].x} />
      <Bathroom x={ROOMS[3].x} />

      <Player />
      <TourCamera />
      {mode === 'walk' && <FollowCamera />}

      <Environment preset="apartment" background={false} environmentIntensity={0.6} />
    </>
  )
}
