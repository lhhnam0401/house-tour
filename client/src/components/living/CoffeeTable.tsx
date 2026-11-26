import type { ThreeElements } from '@react-three/fiber'
import { useLivingMaterials } from './materialsContext'
import { MeterCylinder } from './Meter'

/** Round marble top on a fluted walnut drum, floating on a recessed shadow plinth. */
export function CoffeeTable({ radius, height, ...props }: { radius: number; height: number } & ThreeElements['group']) {
  const m = useLivingMaterials()
  const topT = 0.04
  const plinthH = 0.03
  const drumR = 0.42
  const drumH = height - topT - plinthH
  return (
    <group name="coffee-table" {...props}>
      <MeterCylinder args={[radius, radius, topT, 96]} position={[0, height - topT / 2, 0]} material={m.marble} castShadow />
      <MeterCylinder args={[drumR, drumR, drumH, 96]} position={[0, plinthH + drumH / 2, 0]} material={m.walnutDrum} castShadow />
      <MeterCylinder args={[drumR - 0.03, drumR - 0.03, plinthH, 64]} position={[0, plinthH / 2, 0]} material={m.shadowGap} />
    </group>
  )
}
