import { useLivingMaterials } from './materialsContext'
import { MeterBox, MeterPlane } from './Meter'
import { BACK_WALL_Z, LEFT_WALL_X, CEILING_SLOT_Z, LIGHTS } from './layout'

export function Shell({ leftWall = true }: { leftWall?: boolean }) {
  const m = useLivingMaterials()
  return (
    <group name="shell">
      {/* Oak floor, raised 2 mm so it doesn't flicker against the hallway plane at y = 0 */}
      <MeterPlane
        name="floor"
        args={[10, 10]}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.002, 0]}
        material={m.oakFloor}
        receiveShadow
      />

      <MeterBox name="back-wall" args={[10, 5, 0.15]} position={[0, 2.5, -5]} material={m.plaster} receiveShadow />
      {leftWall && (
        <MeterBox name="left-wall" args={[0.15, 5, 10]} position={[-5, 2.5, 0]} material={m.plaster} receiveShadow />
      )}
      <MeterPlane name="ceiling" args={[10, 10]} rotation={[Math.PI / 2, 0, 0]} position={[0, 5, 0]} material={m.ceiling} />

      {/* Painted skirting boards */}
      <MeterBox args={[9.925, 0.12, 0.018]} position={[0.0375, 0.062, BACK_WALL_Z + 0.009]} material={m.skirting} receiveShadow />
      {leftWall && (
        <MeterBox args={[0.018, 0.12, 9.925]} position={[LEFT_WALL_X + 0.009, 0.062, 0.0375]} material={m.skirting} receiveShadow />
      )}

      {/* Recessed ceiling LED slot just in front of the chimney breast: grazes the marble and washes
          the walnut panel and artwork wall on either side */}
      <MeterBox args={[9.7, 0.01, 0.12]} position={[0.05, 4.995, CEILING_SLOT_Z]} material={m.shadowGap} />
      <MeterBox args={[9.6, 0.01, 0.04]} position={[0.05, 4.988, CEILING_SLOT_Z]} material={m.ledWarm} />
      <rectAreaLight
        name="wall-grazer"
        position={[0.05, 4.95, CEILING_SLOT_Z - 0.01]}
        rotation={[-Math.PI / 2, 0, 0]}
        width={9.6}
        height={0.1}
        color="#ffd2a1"
        intensity={LIGHTS.wallGrazer}
      />
    </group>
  )
}
