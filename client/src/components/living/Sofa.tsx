import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { ThreeElements } from '@react-three/fiber'
import { useLivingMaterials } from './materialsContext'
import { MeterBox } from './Meter'
import { createPillowGeometry, createDrapeGeometry } from './geometry'
import type { LivingMaterials } from './materials'
import { sofaSeatXs } from './layout'

type GroupProps = ThreeElements['group']

/** Sofa dimensions in its own frame: width along x, front edge at z = -DEPTH / 2 facing -Z. */
const WIDTH = 3
const DEPTH = 1
const PLINTH_H = 0.08
const BASE_TOP = 0.3
const SEAT_TOP = 0.46
const ARM_W = 0.2
const ARM_TOP = 0.64
const BACK_D = 0.2
const INNER_W = WIDTH - 2 * ARM_W
const CUSHION_W = (INNER_W - 0.02) / 3

interface PillowSpec {
  x: number
  z: number
  width: number
  height: number
  thickness: number
  material: keyof LivingMaterials
  /** Casual tilt: [lean back, turn, roll] in radians. */
  tilt: [number, number, number]
}

const PILLOWS: PillowSpec[] = [
  { x: -1.08, z: 0.02, width: 0.5, height: 0.5, thickness: 0.17, material: 'velvetGold', tilt: [0.26, 0.18, 0.08] },
  { x: -0.7, z: -0.03, width: 0.45, height: 0.45, thickness: 0.15, material: 'linenOlive', tilt: [0.22, 0.08, -0.06] },
  { x: 0.05, z: -0.01, width: 0.62, height: 0.3, thickness: 0.13, material: 'velvetCognac', tilt: [0.2, 0, 0.02] },
  { x: 0.72, z: -0.03, width: 0.45, height: 0.45, thickness: 0.15, material: 'boucle', tilt: [0.22, -0.1, 0.07] },
  { x: 1.07, z: 0.02, width: 0.5, height: 0.5, thickness: 0.17, material: 'velvetCognac', tilt: [0.26, -0.18, -0.05] },
]

/**
 * Low cream bouclé sofa on a recessed walnut plinth: rounded arms, three seat and three back
 * cushions, five throw pillows and a knit throw over the right arm. Faces -Z.
 */
export function Sofa(props: GroupProps) {
  const m = useLivingMaterials()
  const cushionXs = sofaSeatXs(CUSHION_W)
  const pillows = useMemo(() => PILLOWS.map((p) => createPillowGeometry(p.width, p.height, p.thickness)), [])
  // Throw cross-section: from the seat cushion, over the right arm, hanging down its outside.
  const throwGeometry = useMemo(
    () =>
      createDrapeGeometry(
        [
          new THREE.Vector2(1.1, SEAT_TOP + 0.015),
          new THREE.Vector2(1.26, 0.6),
          new THREE.Vector2(1.4, ARM_TOP + 0.025),
          new THREE.Vector2(1.5, 0.62),
          new THREE.Vector2(1.522, 0.45),
          new THREE.Vector2(1.53, 0.17),
        ],
        0.62,
        { folds: 3, foldDepth: 0.014, seed: 5 },
      ),
    [],
  )

  return (
    <group name="sofa" {...props}>
      <MeterBox args={[WIDTH - 0.12, PLINTH_H, DEPTH - 0.12]} position={[0, PLINTH_H / 2, 0]} material={m.walnut} castShadow />
      <RoundedBox
        args={[WIDTH, BASE_TOP - PLINTH_H, DEPTH]}
        radius={0.04}
        smoothness={4}
        position={[0, (PLINTH_H + BASE_TOP) / 2, 0]}
        material={m.boucle}
        castShadow
      />
      {[-1, 1].map((side) => (
        <RoundedBox
          key={side}
          args={[ARM_W, ARM_TOP - BASE_TOP, DEPTH]}
          radius={0.08}
          smoothness={5}
          position={[side * (WIDTH / 2 - ARM_W / 2), (BASE_TOP + ARM_TOP) / 2, 0]}
          material={m.boucle}
          castShadow
        />
      ))}
      <RoundedBox
        args={[INNER_W, 0.46, BACK_D]}
        radius={0.06}
        smoothness={4}
        position={[0, BASE_TOP + 0.23, DEPTH / 2 - BACK_D / 2]}
        material={m.boucle}
        castShadow
      />
      {cushionXs.map((x) => (
        <group key={x}>
          <RoundedBox
            args={[CUSHION_W - 0.01, SEAT_TOP - BASE_TOP, DEPTH - BACK_D - 0.02]}
            radius={0.07}
            smoothness={5}
            position={[x, (BASE_TOP + SEAT_TOP) / 2, -BACK_D / 2]}
            material={m.boucle}
            castShadow
          />
          {/* Loose back cushions, leaning back slightly */}
          <RoundedBox
            args={[CUSHION_W - 0.01, 0.44, BACK_D]}
            radius={0.08}
            smoothness={5}
            position={[x, SEAT_TOP + 0.22, DEPTH / 2 - BACK_D * 1.5]}
            rotation={[0.12, 0, 0]}
            material={m.boucle}
            castShadow
          />
        </group>
      ))}
      {PILLOWS.map((p, i) => (
        <mesh
          key={i}
          geometry={pillows[i]}
          material={m[p.material]}
          position={[p.x, SEAT_TOP + p.height / 2 - 0.03, p.z]}
          rotation={p.tilt}
          castShadow
        />
      ))}
      <mesh name="sofa-throw" geometry={throwGeometry} material={m.knit} position={[0, 0, -0.06]} castShadow />
    </group>
  )
}
