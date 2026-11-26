import { useMemo } from 'react'
import * as THREE from 'three'
import type { ThreeElements } from '@react-three/fiber'
import { getLivingTextures } from './textures/textures'
import { PALETTE } from './palette'
import { useLivingMaterials } from './materialsContext'

type GlowProps = Omit<ThreeElements['mesh'], 'args' | 'material' | 'geometry'> & {
  /** Plane size in meters [width, height]. */
  size: [number, number]
  /** 'radial' fades out from the centre; 'strip' is brightest along the plane's +Y edge. */
  shape?: 'radial' | 'strip'
  color?: string
  /** Brightness multiplier of the added light. */
  intensity?: number
}

/**
 * Additive soft-light decal: a textured plane that brightens whatever is behind it, used for
 * LED washes, picture-light pools and bias lighting instead of extra real lights.
 * Place it 1–2 mm in front of the lit surface. Tests treat decals as non-solid.
 */
export function Glow({ size, shape = 'radial', color = PALETTE.ledWarm, intensity = 1, ...props }: GlowProps) {
  const material = useMemo(() => {
    const tex = getLivingTextures()
    return new THREE.MeshBasicMaterial({
      name: `glow-${shape}`,
      map: shape === 'strip' ? tex.glow.strip : tex.glow.radial,
      color: new THREE.Color(color).multiplyScalar(intensity),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  }, [shape, color, intensity])

  return (
    <mesh material={material} userData={{ decal: 'glow' }} {...props}>
      <planeGeometry args={size} />
    </mesh>
  )
}

/**
 * Soft dark patch under a piece of furniture, grounding it where the shadow map is too coarse to
 * show contact. Lies flat at height `y`, 1–2 mm above the floor or rug.
 */
export function ContactShadow({ x, z, y, size, rotation = 0 }: { x: number; z: number; y: number; size: [number, number]; rotation?: number }) {
  const m = useLivingMaterials()
  return (
    <mesh
      material={m.contactShadow}
      position={[x, y + 0.0015, z]}
      rotation={[-Math.PI / 2, 0, rotation]}
      userData={{ decal: 'shadow' }}
      renderOrder={1}
    >
      <planeGeometry args={size} />
    </mesh>
  )
}
