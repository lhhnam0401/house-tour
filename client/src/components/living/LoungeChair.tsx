import { useMemo } from 'react'
import type { ThreeElements } from '@react-three/fiber'
import { useLivingMaterials } from './materialsContext'
import { createBarrelGeometry, createCushionGeometry } from './geometry'

/** Cognac leather barrel lounge chair on a brass swivel base. Faces -Z; footprint radius 0.42 m. */
export function LoungeChair(props: ThreeElements['group']) {
  const m = useLivingMaterials()
  const shell = useMemo(() => createBarrelGeometry(0.42, 0.34, 0.5, 2), [])
  const cushion = useMemo(() => createCushionGeometry(0.35, 0.11), [])
  return (
    <group {...props}>
      <mesh position={[0, 0.012, 0]} material={m.brass} castShadow>
        <cylinderGeometry args={[0.26, 0.28, 0.024, 48]} />
      </mesh>
      <mesh position={[0, 0.104, 0]} material={m.brass}>
        <cylinderGeometry args={[0.03, 0.04, 0.16, 24]} />
      </mesh>
      <mesh position={[0, 0.244, 0]} material={m.leather} castShadow>
        <cylinderGeometry args={[0.4, 0.38, 0.12, 64]} />
      </mesh>
      <mesh name="chair-shell" geometry={shell} position={[0, 0.2, 0]} material={m.leather} castShadow />
      <mesh geometry={cushion} position={[0, 0.304, -0.02]} material={m.leather} castShadow />
    </group>
  )
}
