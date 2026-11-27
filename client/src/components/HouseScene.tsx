import { useEffect, useRef, type ComponentRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js'
import { LivingRoom } from './LivingRoom'
import { Bedroom } from './Bedroom'
import { Kitchen } from './Kitchen'
import { Bathroom } from './Bathroom'
import { HouseShell } from './structure/HouseShell'
import { Player } from './player/Player'
import { FollowCamera } from './player/FollowCamera'
import { ROOMS } from '../rooms'
import { useGame } from '../store'
import { stepTransition } from '../cameraTransition'

// rectAreaLight renders nothing in WebGLRenderer until its lookup tables are registered.
RectAreaLightUniformsLib.init()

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

/**
 * Tour mode: orbit controls around the active room. On a room change the camera glides from
 * wherever the user orbited to, moving the orbit pivot with it, then hands control back.
 */
function TourCamera() {
  const activeRoom = useGame((s) => s.activeRoom)
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null)
  const goalPos = useRef(new THREE.Vector3(...ROOMS[activeRoom].cameraPosition))
  const goalLook = useRef(new THREE.Vector3(...ROOMS[activeRoom].cameraTarget))
  const gliding = useRef(true)

  useEffect(() => {
    const room = ROOMS[activeRoom]
    goalPos.current.set(...room.cameraPosition)
    goalLook.current.set(...room.cameraTarget)
    gliding.current = true
  }, [activeRoom])

  useFrame((state, delta) => {
    const controls = controlsRef.current
    if (!gliding.current || !controls) return
    controls.enabled = false
    const done = stepTransition(state.camera.position, controls.target, goalPos.current, goalLook.current, delta)
    state.camera.lookAt(controls.target)
    if (done) {
      gliding.current = false
      controls.enabled = true
      controls.update()
    }
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      minDistance={1.5}
      maxDistance={8}
      minPolarAngle={0.3}
      maxPolarAngle={Math.PI / 2}
    />
  )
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
      {mode === 'tour' ? <TourCamera /> : <FollowCamera />}

      <Environment preset="apartment" background={false} environmentIntensity={0.6} />
    </>
  )
}
