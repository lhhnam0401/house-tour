import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export function LivingRoom({ x = 0 }: { x?: number }) {
  const lampRef = useRef<THREE.PointLight>(null!)
  useFrame(({ clock }) => {
    lampRef.current.intensity = 1.2 + Math.sin(clock.getElapsedTime() * 0.8) * 0.15
  })

  return (
    <group position={[x, 0, 0]}>
      {/* Floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#8b7355" roughness={0.8} />
      </mesh>

      {/* Back wall */}
      <mesh receiveShadow position={[0, 2.5, -5]}>
        <boxGeometry args={[10, 5, 0.15]} />
        <meshStandardMaterial color="#c8bfaf" roughness={0.9} />
      </mesh>

      {/* Left wall */}
      <mesh receiveShadow position={[-5, 2.5, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[10, 5, 0.15]} />
        <meshStandardMaterial color="#bdb3a3" roughness={0.9} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#f0ece4" roughness={1} />
      </mesh>

      {/* Sofa */}
      <group position={[0, 0, -2]}>
        {/* Base */}
        <mesh castShadow receiveShadow position={[0, 0.4, 0]}>
          <boxGeometry args={[3.2, 0.5, 1.2]} />
          <meshStandardMaterial color="#7a6652" roughness={0.9} />
        </mesh>
        {/* Back rest */}
        <mesh castShadow receiveShadow position={[0, 0.9, -0.5]}>
          <boxGeometry args={[3.2, 0.8, 0.25]} />
          <meshStandardMaterial color="#7a6652" roughness={0.9} />
        </mesh>
        {/* Cushions */}
        {[-1, 0, 1].map((i) => (
          <mesh key={i} castShadow position={[i * 1.05, 0.72, 0.1]}>
            <boxGeometry args={[0.9, 0.18, 0.95]} />
            <meshStandardMaterial color="#e8c47a" roughness={0.7} />
          </mesh>
        ))}
        {/* Arm rests */}
        {[-1, 1].map((side) => (
          <mesh key={side} castShadow position={[side * 1.6, 0.65, -0.1]}>
            <boxGeometry args={[0.15, 0.55, 1]} />
            <meshStandardMaterial color="#6b5a47" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* Coffee table */}
      <group position={[0, 0, 0.5]}>
        <mesh castShadow receiveShadow position={[0, 0.3, 0]}>
          <boxGeometry args={[1.4, 0.07, 0.8]} />
          <meshStandardMaterial color="#5a4a35" roughness={0.4} metalness={0.1} />
        </mesh>
        {[[-0.6, -0.35], [0.6, -0.35], [-0.6, 0.35], [0.6, 0.35]].map(([lx, lz], i) => (
          <mesh key={i} castShadow position={[lx, 0.14, lz]}>
            <boxGeometry args={[0.07, 0.28, 0.07]} />
            <meshStandardMaterial color="#4a3d2a" roughness={0.6} />
          </mesh>
        ))}
      </group>

      {/* TV unit on back wall */}
      <group position={[0, 0, -4.6]}>
        {/* Cabinet */}
        <mesh castShadow receiveShadow position={[0, 0.3, 0]}>
          <boxGeometry args={[3, 0.55, 0.45]} />
          <meshStandardMaterial color="#2d2d2d" roughness={0.3} />
        </mesh>
        {/* TV screen */}
        <mesh position={[0, 1.3, 0.05]}>
          <boxGeometry args={[2.6, 1.4, 0.08]} />
          <meshStandardMaterial color="#111111" roughness={0.1} metalness={0.5} />
        </mesh>
        {/* Screen glow */}
        <mesh position={[0, 1.3, 0.1]}>
          <boxGeometry args={[2.5, 1.3, 0.01]} />
          <meshStandardMaterial color="#1a2a4a" emissive="#1a3a7a" emissiveIntensity={0.6} />
        </mesh>
      </group>

      {/* Floor lamp */}
      <group position={[-2.5, 0, -3.5]}>
        <mesh castShadow position={[0, 1.5, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 3, 8]} />
          <meshStandardMaterial color="#b8a070" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 3.05, 0]}>
          <coneGeometry args={[0.35, 0.45, 16, 1, true]} />
          <meshStandardMaterial color="#e8d8a0" side={THREE.DoubleSide} roughness={0.7} />
        </mesh>
        <pointLight ref={lampRef} position={[0, 2.9, 0]} color="#ffd580" intensity={1.2} distance={6} castShadow />
      </group>

      {/* Rug */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -0.5]}>
        <planeGeometry args={[4, 3]} />
        <meshStandardMaterial color="#c8a87a" roughness={1} />
      </mesh>

      {/* Plant */}
      <group position={[3.5, 0, -3.5]}>
        <mesh castShadow position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.25, 0.2, 0.5, 12]} />
          <meshStandardMaterial color="#b06040" roughness={0.9} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} castShadow position={[
            Math.sin(i * 1.05) * 0.3,
            0.6 + i * 0.18,
            Math.cos(i * 1.05) * 0.25
          ]}>
            <sphereGeometry args={[0.22 - i * 0.02, 8, 8]} />
            <meshStandardMaterial color={`hsl(${130 + i * 5}, 50%, ${30 + i * 3}%)`} roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* Window (light portal on left wall) */}
      <mesh position={[-4.92, 2.5, -1]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[2.5, 1.8, 0.05]} />
        <meshStandardMaterial color="#d4e8f5" emissive="#a8d0f0" emissiveIntensity={0.4} roughness={0.1} />
      </mesh>
      <rectAreaLight position={[-4.5, 2.5, -1]} rotation={[0, Math.PI / 2, 0]} width={2.5} height={1.8} color="#d4e8f5" intensity={3} />

      {/* Artwork on back wall */}
      <mesh position={[-2, 2.8, -4.88]}>
        <boxGeometry args={[1.2, 0.9, 0.05]} />
        <meshStandardMaterial color="#e8c47a" roughness={0.5} />
      </mesh>
    </group>
  )
}
