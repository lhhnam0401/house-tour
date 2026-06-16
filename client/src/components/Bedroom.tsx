import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export function Bedroom({ x = 0 }: { x?: number }) {
  const lampRef = useRef<THREE.PointLight>(null!)
  useFrame(({ clock }) => {
    lampRef.current.intensity = 0.8 + Math.sin(clock.getElapsedTime() * 0.5) * 0.1
  })

  return (
    <group position={[x, 0, 0]}>
      {/* Floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#6b8a9e" roughness={0.8} />
      </mesh>

      {/* Back wall */}
      <mesh receiveShadow position={[0, 2.5, -5]}>
        <boxGeometry args={[10, 5, 0.15]} />
        <meshStandardMaterial color="#b8c4cc" roughness={0.9} />
      </mesh>

      {/* Left wall */}
      <mesh receiveShadow position={[-5, 2.5, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[10, 5, 0.15]} />
        <meshStandardMaterial color="#aebdc6" roughness={0.9} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#f5f5f8" roughness={1} />
      </mesh>

      {/* Bed */}
      <group position={[0, 0, -3]}>
        {/* Base frame */}
        <mesh castShadow receiveShadow position={[0, 0.2, 0]}>
          <boxGeometry args={[2.8, 0.35, 2.2]} />
          <meshStandardMaterial color="#4a5a6a" roughness={0.6} />
        </mesh>
        {/* Mattress */}
        <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
          <boxGeometry args={[2.6, 0.22, 2]} />
          <meshStandardMaterial color="#f0f0f5" roughness={0.9} />
        </mesh>
        {/* Pillow left */}
        <mesh castShadow position={[-0.6, 0.6, -0.7]}>
          <boxGeometry args={[0.9, 0.18, 0.55]} />
          <meshStandardMaterial color="#a8d8ea" roughness={0.8} />
        </mesh>
        {/* Pillow right */}
        <mesh castShadow position={[0.6, 0.6, -0.7]}>
          <boxGeometry args={[0.9, 0.18, 0.55]} />
          <meshStandardMaterial color="#a8d8ea" roughness={0.8} />
        </mesh>
        {/* Duvet */}
        <mesh castShadow receiveShadow position={[0, 0.59, 0.2]}>
          <boxGeometry args={[2.55, 0.12, 1.55]} />
          <meshStandardMaterial color="#dde8f0" roughness={0.95} />
        </mesh>
        {/* Headboard */}
        <mesh castShadow position={[0, 1.1, -1.18]}>
          <boxGeometry args={[2.8, 1.3, 0.12]} />
          <meshStandardMaterial color="#3a4a5a" roughness={0.4} />
        </mesh>
        {/* Legs */}
        {[[-1.3, -1.0], [1.3, -1.0], [-1.3, 1.0], [1.3, 1.0]].map(([lx, lz], i) => (
          <mesh key={i} castShadow position={[lx, 0.08, lz]}>
            <cylinderGeometry args={[0.05, 0.05, 0.16, 8]} />
            <meshStandardMaterial color="#2a3a4a" roughness={0.3} metalness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Nightstand left */}
      <group position={[-1.7, 0, -3]}>
        <mesh castShadow receiveShadow position={[0, 0.3, 0]}>
          <boxGeometry args={[0.55, 0.55, 0.45]} />
          <meshStandardMaterial color="#3a4a5a" roughness={0.5} />
        </mesh>
        {/* Lamp on nightstand */}
        <group position={[0, 0.56, 0]}>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.4, 8]} />
            <meshStandardMaterial color="#a0b0c0" metalness={0.7} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.44, 0]}>
            <coneGeometry args={[0.2, 0.28, 12, 1, true]} />
            <meshStandardMaterial color="#e8f0f8" side={THREE.DoubleSide} roughness={0.5} />
          </mesh>
          <pointLight ref={lampRef} position={[0, 0.38, 0]} color="#b8d8f8" intensity={0.8} distance={4} castShadow />
        </group>
      </group>

      {/* Nightstand right */}
      <group position={[1.7, 0, -3]}>
        <mesh castShadow receiveShadow position={[0, 0.3, 0]}>
          <boxGeometry args={[0.55, 0.55, 0.45]} />
          <meshStandardMaterial color="#3a4a5a" roughness={0.5} />
        </mesh>
        {/* Book */}
        <mesh castShadow position={[0.1, 0.59, 0]}>
          <boxGeometry args={[0.25, 0.04, 0.18]} />
          <meshStandardMaterial color="#8a9aaa" roughness={0.6} />
        </mesh>
      </group>

      {/* Wardrobe */}
      <group position={[-3.5, 0, -4.5]}>
        <mesh castShadow receiveShadow position={[0, 1.5, 0]}>
          <boxGeometry args={[2.5, 3, 0.65]} />
          <meshStandardMaterial color="#2e3d4e" roughness={0.4} />
        </mesh>
        {/* Doors divider */}
        <mesh position={[0, 1.5, 0.33]}>
          <boxGeometry args={[0.04, 3, 0.04]} />
          <meshStandardMaterial color="#1a2535" roughness={0.3} />
        </mesh>
        {/* Handles */}
        {[-0.4, 0.4].map((hx, i) => (
          <mesh key={i} castShadow position={[hx, 1.5, 0.34]}>
            <boxGeometry args={[0.06, 0.35, 0.04]} />
            <meshStandardMaterial color="#8090a0" metalness={0.7} roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Window with curtains */}
      <mesh position={[-4.92, 2.5, -1]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[2.5, 1.8, 0.05]} />
        <meshStandardMaterial color="#c8e0f4" emissive="#90c0e8" emissiveIntensity={0.3} roughness={0.1} />
      </mesh>
      {/* Curtains */}
      {[-0.6, 0.6].map((cz, i) => (
        <mesh key={i} castShadow position={[-4.87, 2.5, cz - 1]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.6, 2.4]} />
          <meshStandardMaterial color="#6080a0" side={THREE.DoubleSide} roughness={0.9} />
        </mesh>
      ))}
      <rectAreaLight position={[-4.5, 2.5, -1]} rotation={[0, Math.PI / 2, 0]} width={2.5} height={1.8} color="#c8e0f4" intensity={2} />

      {/* Ceiling light */}
      <mesh position={[0, 4.98, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.08, 20]} />
        <meshStandardMaterial color="#e0e8f0" emissive="#c0d8f0" emissiveIntensity={0.5} />
      </mesh>
      <pointLight position={[0, 4.7, 0]} color="#d0e8ff" intensity={1.5} distance={8} castShadow />

      {/* Rug */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -2.5]}>
        <planeGeometry args={[3.5, 3]} />
        <meshStandardMaterial color="#7090b0" roughness={1} />
      </mesh>
    </group>
  )
}
