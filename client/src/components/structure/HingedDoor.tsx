import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Solid } from '../common/Solid'
import { Interactable } from '../common/Interactable'
import { useToggle } from '../../store'
import { WALL_THICKNESS } from '../../rooms'

interface Props {
  /** Toggle id (open/closed). */
  id: string
  /** Doorway centre along the wall (wall-local x). */
  at: number
  width: number
  height: number
  color?: string
}

const T = WALL_THICKNESS
const OPEN_ANGLE = 1.7

/** Door panel hinged on the doorway's +x jamb, swinging into the room (+z). */
export function HingedDoor({ id, at, width, height, color = '#f1ede6' }: Props) {
  const open = useToggle(id)
  const hinge = useRef<THREE.Group>(null!)
  const pw = width - 0.04
  const ph = height - 0.02

  useFrame((_, delta) => {
    const target = open ? OPEN_ANGLE : 0
    hinge.current.rotation.y = THREE.MathUtils.damp(hinge.current.rotation.y, target, 6, delta)
  })

  return (
    <>
      <group ref={hinge} position={[at + width / 2 - 0.02, 0, T / 2 - 0.03]}>
        <group position={[-pw / 2, ph / 2 + 0.01, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[pw, ph, 0.045]} />
            <meshStandardMaterial color={color} roughness={0.45} />
          </mesh>
          {/* Raised panels on both faces */}
          {[1, -1].map((side) =>
            [0.55, -0.3].map((py, i) => (
              <mesh key={`${side}${i}`} position={[0, py * (ph / 2), side * 0.026]}>
                <boxGeometry args={[pw - 0.28, i === 0 ? ph * 0.34 : ph * 0.5, 0.012]} />
                <meshStandardMaterial color={color} roughness={0.55} />
              </mesh>
            )),
          )}
          {/* Lever handles */}
          {[1, -1].map((side) => (
            <group key={side} position={[-pw / 2 + 0.09, -0.12, side * 0.035]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.03, 0.03, 0.02, 16]} />
                <meshStandardMaterial color="#b9b2a6" metalness={0.85} roughness={0.25} />
              </mesh>
              <mesh position={[0.06, 0, side * 0.03]}>
                <boxGeometry args={[0.13, 0.018, 0.018]} />
                <meshStandardMaterial color="#b9b2a6" metalness={0.85} roughness={0.25} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* Blocks the doorway only while closed */}
      {!open && (
        <Solid>
          <mesh visible={false} position={[at, height / 2, 0]}>
            <boxGeometry args={[width, height, T]} />
          </mesh>
        </Solid>
      )}

      <Interactable id={id} position={[at, 1, 0]} labels={['Open door', 'Close door']} radius={1.5} />
    </>
  )
}
