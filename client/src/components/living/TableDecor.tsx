import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useLivingMaterials } from './materialsContext'
import { BookStack, RingSculpture, Vessel } from './ShelfDecor'
import { Glow } from './Decals'
import { flicker } from './flicker'
import { pampasStems } from './scatter'
import { COFFEE_TABLE, SIDE_TABLES, RUG_TOP } from './layout'

/** Coffee-table and side-table styling: books, a brass sculpture, a candle tray and dried pampas. */
export function TableDecor() {
  const top = RUG_TOP + COFFEE_TABLE.height
  const side = SIDE_TABLES[1]
  return (
    <group name="table-decor">
      <group position={[COFFEE_TABLE.x, top, COFFEE_TABLE.z]}>
        <BookStack
          x={-0.24}
          z={-0.04}
          rotation={0.35}
          books={[
            { width: 0.34, depth: 0.26, thickness: 0.04, color: 2 },
            { width: 0.3, depth: 0.24, thickness: 0.035, color: 5 },
          ]}
          topper={false}
        />
        <group position={[-0.24, 0.075, -0.04]} rotation={[0, 0.35, 0]}>
          <RingSculpture x={0} z={0} ringRadius={0.06} />
        </group>
        <CandleTray x={0.22} z={0.12} />
        <Vessel x={0.08} z={-0.27} kind="bottle" height={0.28} radius={0.07} glaze={0} />
        <Pampas x={0.08} y={0.26} z={-0.27} />
      </group>
      <group position={[side.x, RUG_TOP + side.height, side.z]}>
        <BookStack
          x={0.02}
          z={0.03}
          rotation={-0.25}
          books={[
            { width: 0.24, depth: 0.17, thickness: 0.03, color: 0 },
            { width: 0.21, depth: 0.15, thickness: 0.025, color: 3 },
            { width: 0.2, depth: 0.14, thickness: 0.03, color: 6 },
          ]}
          topper
        />
      </group>
    </group>
  )
}

/** Round brass tray holding a lit candle and a small bowl. The flame flickers; it adds no real light. */
function CandleTray({ x, z }: { x: number; z: number }) {
  const m = useLivingMaterials()
  const flameGeometry = useMemo(() => new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), [])
  const flameRef = useRef<THREE.Mesh>(null)
  const glowRef = useRef<THREE.Mesh>(null)
  const time = useRef(0)
  const trayR = 0.17
  const candleH = 0.09

  useFrame((_, delta) => {
    time.current += delta
    const s = flicker(time.current * 1.6, 41)
    flameRef.current?.scale.set(0.02 * (0.9 + 0.1 * s), 0.045 * s, 1)
    if (glowRef.current) (glowRef.current.material as THREE.MeshBasicMaterial).opacity = s
  })

  return (
    <group name="candle-tray" position={[x, 0, z]}>
      <mesh position={[0, 0.003, 0]} material={m.brass}>
        <cylinderGeometry args={[trayR, trayR, 0.006, 48]} />
      </mesh>
      <mesh position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.brass}>
        <torusGeometry args={[trayR, 0.006, 8, 64]} />
      </mesh>
      <mesh position={[-0.05, 0.006 + candleH / 2, 0.02]} material={m.stoneCream}>
        <cylinderGeometry args={[0.035, 0.035, candleH, 32]} />
      </mesh>
      <mesh
        ref={flameRef}
        geometry={flameGeometry}
        material={m.flame}
        position={[-0.05, 0.006 + candleH + 0.004, 0.02]}
        scale={[0.02, 0.045, 1]}
        userData={{ decal: 'glow' }}
      />
      <Glow ref={glowRef} size={[0.45, 0.45]} rotation={[-Math.PI / 2, 0, 0]} position={[-0.05, 0.0075, 0.02]} intensity={0.4} />
      <Vessel x={0.07} z={-0.04} y={0.006} kind="bowl" height={0.05} radius={0.07} glaze={1} />
    </group>
  )
}

/** Dried pampas stems fanning out of a vase mouth at (x, y, z). */
function Pampas({ x, y, z }: { x: number; y: number; z: number }) {
  const m = useLivingMaterials()
  const stems = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0)
    return pampasStems(9, 7).map((s) => {
      const dir = new THREE.Vector3(Math.sin(s.lean) * Math.cos(s.heading), Math.cos(s.lean), Math.sin(s.lean) * Math.sin(s.heading))
      const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up, dir))
      return { ...s, rotation: [e.x, e.y, e.z] as [number, number, number] }
    })
  }, [])
  return (
    <group name="pampas" position={[x, y, z]}>
      {stems.map((s, i) => (
        <group key={i} rotation={s.rotation}>
          <mesh position={[0, s.length / 2, 0]} material={m.pampasStem}>
            <cylinderGeometry args={[0.0018, 0.0025, s.length, 6]} />
          </mesh>
          <mesh position={[0, s.length + s.plume * 0.35, 0]} scale={[0.028, s.plume / 2, 0.028]} material={m.pampas}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
