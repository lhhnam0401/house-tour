import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { LivingRoom } from './LivingRoom'
import { Bedroom } from './Bedroom'
import { Kitchen } from './Kitchen'
import { Bathroom } from './Bathroom'
import { ROOMS } from '../rooms'

interface Props {
  activeRoom: number
}


export function HouseScene({ activeRoom }: Props) {
  const { camera } = useThree()
  const camPos = useRef(new THREE.Vector3(...ROOMS[0].cameraPosition))
  const camLook = useRef(new THREE.Vector3(...ROOMS[0].cameraTarget))
  const targetPos = useRef(new THREE.Vector3(...ROOMS[0].cameraPosition))
  const targetLook = useRef(new THREE.Vector3(...ROOMS[0].cameraTarget))

  useEffect(() => {
    const room = ROOMS[activeRoom]
    targetPos.current.set(...room.cameraPosition)
    targetLook.current.set(...room.cameraTarget)
  }, [activeRoom])

  useFrame((_, delta) => {
    const speed = 1 - Math.pow(0.001, delta)
    camPos.current.lerp(targetPos.current, speed)
    camLook.current.lerp(targetLook.current, speed)
    camera.position.copy(camPos.current)
    camera.lookAt(camLook.current)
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

      <Environment preset="apartment" background={false} />
    </>
  )
}
