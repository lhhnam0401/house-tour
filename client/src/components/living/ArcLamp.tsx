import { useMemo } from 'react'
import * as THREE from 'three'
import { useToggle } from '../../store'
import { useLivingMaterials } from './materialsContext'
import { MeterBox } from './Meter'
import { ContactShadow } from './Decals'
import { createArcCurve } from './geometry'
import { ARC_LAMP, FLOOR_Y } from './layout'

/** Dome opens downward: a spherical cap from the top pole to 75° (0.42π). */
const DOME_THETA = Math.PI * 0.42

/**
 * Arc floor lamp: marble base block, brass arm and brass dome. A warm spotlight inside the dome
 * pools light on the sofa's right seat; it casts no shadow.
 */
export function ArcLamp() {
  const m = useLivingMaterials()
  const on = useToggle('living-arc-lamp')
  const { x, z, base, baseHeight, apex, shade, domeRadius, lightIntensity } = ARC_LAMP
  const { arm, dome, target } = useMemo(() => {
    const curve = createArcCurve(
      new THREE.Vector3(x, FLOOR_Y + baseHeight, z),
      new THREE.Vector3(...apex),
      new THREE.Vector3(...shade),
    )
    return {
      arm: new THREE.TubeGeometry(curve, 96, 0.016, 12),
      dome: new THREE.SphereGeometry(domeRadius, 48, 16, 0, Math.PI * 2, 0, DOME_THETA),
      // A spotlight aims at its target's world position, so the target must be in the scene.
      target: new THREE.Object3D(),
    }
  }, [x, z, baseHeight, apex, shade, domeRadius])

  const domeCenterY = shade[1] - domeRadius
  const rimY = domeCenterY + domeRadius * Math.cos(DOME_THETA)

  return (
    <group name="arc-lamp">
      <MeterBox args={[base, baseHeight, base]} position={[x, FLOOR_Y + baseHeight / 2, z]} material={m.marble} castShadow />
      <ContactShadow x={x} z={z} y={FLOOR_Y} size={[0.6, 0.6]} />
      <mesh name="arc-lamp-arm" geometry={arm} material={m.brass} castShadow />
      <group position={[shade[0], domeCenterY, shade[2]]}>
        <mesh geometry={dome} material={m.brass} castShadow />
        <mesh geometry={dome} material={m.lampInner} scale={0.985} />
        <mesh position={[0, rimY - domeCenterY + 0.05, 0]} material={m.bulb} visible={on}>
          <sphereGeometry args={[0.035, 24, 16]} />
        </mesh>
      </group>
      <primitive object={target} position={[shade[0], 0, shade[2] - 0.1]} />
      <spotLight
        name="arc-lamp-light"
        position={[shade[0], rimY + 0.02, shade[2]]}
        target={target}
        color="#ffd6a0"
        intensity={on ? lightIntensity : 0}
        angle={0.6}
        penumbra={0.8}
        distance={5}
        decay={2}
      />
    </group>
  )
}
