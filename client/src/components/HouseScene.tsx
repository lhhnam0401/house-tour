import { useRef, useEffect, type ComponentRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js'
import { LivingRoom } from './LivingRoom'
import { Bedroom } from './Bedroom'
import { Kitchen } from './Kitchen'
import { Bathroom } from './Bathroom'
import { ROOMS } from '../rooms'
import { stepTransition } from '../cameraTransition'

// rectAreaLight renders nothing in WebGLRenderer until its lookup tables are registered.
RectAreaLightUniformsLib.init()

interface Props {
  activeRoom: number
}

export function HouseScene({ activeRoom }: Props) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null)
  const goalPos = useRef(new THREE.Vector3(...ROOMS[0].cameraPosition))
  const goalLook = useRef(new THREE.Vector3(...ROOMS[0].cameraTarget))
  // True while the camera glides to a room preset. Orbit controls are paused during the glide
  // and hand control back to the user once it settles.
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
    // The glide starts from wherever the user orbited to, and moves the orbit pivot with it.
    const done = stepTransition(state.camera.position, controls.target, goalPos.current, goalLook.current, delta)
    state.camera.lookAt(controls.target)
    if (done) {
      gliding.current = false
      controls.enabled = true
      controls.update()
    }
  })

  return (
    <>
      <color attach="background" args={['#0a0a0f']} />
      <fog attach="fog" args={['#0a0a0f', 20, 60]} />

      <ambientLight intensity={0.3} color="#c8d8f0" />
      <directionalLight
        position={[5, 10, 5]}
        intensity={0.6}
        color="#ffe8c8"
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      <Stars radius={80} depth={50} count={3000} factor={3} fade speed={0.5} />

      {/* Rooms laid out along the X axis, 12 units apart */}
      <LivingRoom x={0} />
      <Bedroom x={12} />
      <Kitchen x={24} />
      <Bathroom x={36} />

      {/* Connecting hallway floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[18, 0, 0]}>
        <planeGeometry args={[40, 4]} />
        <meshStandardMaterial color="#333338" roughness={0.8} />
      </mesh>

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        minDistance={1.5}
        maxDistance={8}
        minPolarAngle={0.3}
        maxPolarAngle={Math.PI / 2}
      />

      <Environment preset="apartment" background={false} />
    </>
  )
}
