import { useMemo } from 'react'
import * as THREE from 'three'
import { useToggle } from '../../store'
import { useLivingMaterials } from './materialsContext'
import type { LivingMaterials } from './materials'
import { Glow } from './Decals'
import { CHANDELIER, DOWNLIGHTS, CEILING_Y, LIGHTS } from './layout'

type V3 = [number, number, number]

/** Thin cylinder between two points (cables and links). */
function Rod({ from, to, radius, material }: { from: V3; to: V3; radius: number; material: THREE.Material }) {
  const { position, rotation, length } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const dir = b.clone().sub(a)
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()))
    return { position: a.add(b).multiplyScalar(0.5).toArray() as V3, rotation: [e.x, e.y, e.z] as V3, length: dir.length() }
  }, [from, to])
  return (
    <mesh position={position} rotation={rotation} material={material}>
      <cylinderGeometry args={[radius, radius, length, 6]} />
    </mesh>
  )
}

/** One brass ring with a warm LED band on its underside. */
function Ring({ radius, y, m, on }: { radius: number; y: number; m: LivingMaterials; on: boolean }) {
  return (
    <group position={[0, y, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={m.brass} castShadow>
        <torusGeometry args={[radius, CHANDELIER.tube, 16, 160]} />
      </mesh>
      {/* Faces down: a ring plane's +Z normal turned to -Y */}
      <mesh position={[0, -CHANDELIER.tube - 0.0005, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.ledWarm} visible={on}>
        <ringGeometry args={[radius - 0.009, radius + 0.009, 160]} />
      </mesh>
    </group>
  )
}

/**
 * Two-ring brass chandelier over the coffee table, hung on three cables from a ceiling canopy,
 * plus the recessed downlight trims around the room. One warm point light; no shadows.
 */
export function Chandelier() {
  const m = useLivingMaterials()
  // Switched by the light switch by the doorway in walk mode.
  const on = useToggle('living-ceiling')
  const { x, z, lower, upper } = CHANDELIER
  const canopyY = CEILING_Y - 0.01
  const angles = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3]
  const at = (r: number, y: number, a: number): V3 => [Math.cos(a) * r, y, Math.sin(a) * r]
  const cables = angles.map((a) => ({ from: at(0.05, canopyY, a), to: at(upper.radius, upper.y + CHANDELIER.tube, a) }))
  const links = angles.map((a) => ({ from: at(upper.radius, upper.y - CHANDELIER.tube, a + Math.PI / 3), to: at(lower.radius, lower.y + CHANDELIER.tube, a + Math.PI / 3) }))

  return (
    <group name="chandelier">
      <group position={[x, 0, z]}>
        <mesh position={[0, canopyY, 0]} material={m.brass}>
          <cylinderGeometry args={[0.12, 0.12, 0.02, 48]} />
        </mesh>
        {cables.map((c, i) => (
          <Rod key={`c${i}`} from={c.from} to={c.to} radius={0.0015} material={m.blackMetal} />
        ))}
        {links.map((c, i) => (
          <Rod key={`l${i}`} from={c.from} to={c.to} radius={0.002} material={m.brass} />
        ))}
        <Ring radius={upper.radius} y={upper.y} m={m} on={on} />
        <Ring radius={lower.radius} y={lower.y} m={m} on={on} />
        {/* Soft halo the rings throw onto the ceiling */}
        <Glow size={[2.6, 2.6]} rotation={[Math.PI / 2, 0, 0]} position={[0, CEILING_Y - 0.002, 0]} intensity={0.14} visible={on} />
        <pointLight
          name="chandelier-light"
          position={[0, (lower.y + upper.y) / 2 - 0.05, 0]}
          color="#ffd6a0"
          intensity={on ? LIGHTS.chandelier : 0}
          distance={9}
          decay={2}
        />
      </group>
      {DOWNLIGHTS.map(([dx, dz], i) => (
        <group key={i} position={[dx, CEILING_Y - 0.002, dz]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh material={m.brass}>
            <ringGeometry args={[0.04, 0.056, 48]} />
          </mesh>
          <mesh position={[0, 0, -0.0005]} material={m.downlight}>
            <circleGeometry args={[0.04, 32]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
