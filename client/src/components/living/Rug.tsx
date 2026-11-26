import { useLivingMaterials } from './materialsContext'
import { RUG, FLOOR_Y } from './layout'

/** Thick wool rug under the seating group. Default box UVs map the whole rug design onto the top once. */
export function Rug() {
  const m = useLivingMaterials()
  return (
    <mesh name="rug" position={[RUG.x, FLOOR_Y + RUG.thickness / 2, RUG.z]} material={m.rug} receiveShadow>
      <boxGeometry args={[RUG.width, RUG.thickness, RUG.depth]} />
    </mesh>
  )
}
