import { Rug } from './Rug'
import { Sofa } from './Sofa'
import { LoungeChair } from './LoungeChair'
import { CoffeeTable } from './CoffeeTable'
import { SideTable } from './SideTable'
import { ContactShadow } from './Decals'
import { RUG_TOP, FLOOR_Y, SOFA, COFFEE_TABLE, LOUNGE_CHAIRS, SIDE_TABLES } from './layout'

/**
 * Sofa facing the fireplace, two lounge chairs angled toward the coffee table, and side tables at
 * the sofa ends, all on the wool rug. The sofa stands on the floor with its front on the rug.
 */
export function SeatingGroup() {
  return (
    <group name="seating">
      <Rug />
      <Sofa position={[SOFA.x, FLOOR_Y, SOFA.z]} rotation={[0, SOFA.rotation, 0]} />
      <ContactShadow x={SOFA.x} z={SOFA.z} y={RUG_TOP} size={[SOFA.width + 0.3, SOFA.depth + 0.35]} />

      <CoffeeTable radius={COFFEE_TABLE.radius} height={COFFEE_TABLE.height} position={[COFFEE_TABLE.x, RUG_TOP, COFFEE_TABLE.z]} />
      <ContactShadow x={COFFEE_TABLE.x} z={COFFEE_TABLE.z} y={RUG_TOP} size={[1.15, 1.15]} />

      {LOUNGE_CHAIRS.map((c, i) => (
        <group key={i}>
          <LoungeChair name={`lounge-chair-${i}`} position={[c.x, RUG_TOP, c.z]} rotation={[0, c.rotation, 0]} />
          <ContactShadow x={c.x} z={c.z} y={RUG_TOP} size={[1, 1]} />
        </group>
      ))}

      {SIDE_TABLES.map((t, i) => (
        <group key={i}>
          <SideTable name={`side-table-${i}`} radius={t.radius} height={t.height} position={[t.x, RUG_TOP, t.z]} />
          <ContactShadow x={t.x} z={t.z} y={RUG_TOP} size={[0.55, 0.55]} />
        </group>
      ))}
    </group>
  )
}
