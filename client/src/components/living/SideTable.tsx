import type { ThreeElements } from '@react-three/fiber'
import { useLivingMaterials } from './materialsContext'
import { MeterCylinder } from './Meter'

/** Round marble-topped side table on a slim brass stem. */
export function SideTable({ radius, height, ...props }: { radius: number; height: number } & ThreeElements['group']) {
  const m = useLivingMaterials()
  const topT = 0.025
  const baseT = 0.025
  return (
    <group {...props}>
      <MeterCylinder args={[radius, radius, topT, 64]} position={[0, height - topT / 2, 0]} material={m.marble} castShadow />
      <mesh position={[0, (baseT + height - topT) / 2, 0]} material={m.brass}>
        <cylinderGeometry args={[0.02, 0.02, height - topT - baseT, 16]} />
      </mesh>
      <mesh position={[0, baseT / 2, 0]} material={m.brass} castShadow>
        <cylinderGeometry args={[radius * 0.64, radius * 0.68, baseT, 48]} />
      </mesh>
    </group>
  )
}
