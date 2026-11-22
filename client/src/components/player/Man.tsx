import { useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { playerState } from '../../systems/playerState'

const SKIN = '#e2b08f'
const SHIRT = '#3f6fb5'
const PANTS = '#2e3644'
const SHOES = '#1c1c1e'
const HAIR = '#3a2a1f'

const HIP_Y = 0.95
const SEAT_DROP = -0.43 // root offset when seated (hips end up at ~0.52 m)

const { damp } = THREE.MathUtils

function Limb({ radius, length, color }: { radius: number; length: number; color: string }) {
  return (
    <mesh castShadow position={[0, -length / 2, 0]}>
      <capsuleGeometry args={[radius, Math.max(0.01, length - radius * 2), 6, 12]} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
  )
}

type GroupRef = RefObject<THREE.Group>

function Leg({ x, hipRef, kneeRef }: { x: number; hipRef: GroupRef; kneeRef: GroupRef }) {
  return (
    <group ref={hipRef} position={[x, HIP_Y, 0]}>
      <Limb radius={0.075} length={0.46} color={PANTS} />
      <group ref={kneeRef} position={[0, -0.45, 0]}>
        <Limb radius={0.062} length={0.42} color={PANTS} />
        <mesh castShadow position={[0, -0.46, 0.05]}>
          <boxGeometry args={[0.12, 0.08, 0.27]} />
          <meshStandardMaterial color={SHOES} roughness={0.6} />
        </mesh>
      </group>
    </group>
  )
}

function Arm({ side, shoulderRef, elbowRef }: { side: 1 | -1; shoulderRef: GroupRef; elbowRef: GroupRef }) {
  return (
    <group ref={shoulderRef} position={[side * 0.235, 0.4, 0]} rotation={[0, 0, side * 0.06]}>
      <mesh castShadow scale={[1, 0.9, 1]}>
        <sphereGeometry args={[0.065, 12, 10]} />
        <meshStandardMaterial color={SHIRT} roughness={0.85} />
      </mesh>
      <Limb radius={0.052} length={0.3} color={SHIRT} />
      <group ref={elbowRef} position={[0, -0.29, 0]}>
        <Limb radius={0.045} length={0.26} color={SKIN} />
        <mesh castShadow position={[0, -0.29, 0]} scale={[0.8, 1.1, 0.6]}>
          <sphereGeometry args={[0.05, 12, 10]} />
          <meshStandardMaterial color={SKIN} roughness={0.7} />
        </mesh>
      </group>
    </group>
  )
}

/** Stylised man built from primitives, animated from `playerState` each frame. */
export function Man() {
  const body = useRef<THREE.Group>(null!)
  const torso = useRef<THREE.Group>(null!)
  const head = useRef<THREE.Group>(null!)
  const hipL = useRef<THREE.Group>(null!)
  const hipR = useRef<THREE.Group>(null!)
  const kneeL = useRef<THREE.Group>(null!)
  const kneeR = useRef<THREE.Group>(null!)
  const shoulderL = useRef<THREE.Group>(null!)
  const shoulderR = useRef<THREE.Group>(null!)
  const elbowL = useRef<THREE.Group>(null!)
  const elbowR = useRef<THREE.Group>(null!)
  const phase = useRef(0)

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const t = clock.getElapsedTime()
    const { speed, sitting } = playerState
    const k = 14 // pose blending stiffness

    let hip = 0, hipOther = 0, knee = 0, kneeOther = 0
    let arm: number, armOther: number
    let elbow = -0.15, elbowOther = -0.15
    let lean = 0, bob = 0, sway = 0
    let headTurn = Math.sin(t * 0.35) * 0.25
    let breathe = Math.sin(t * 2.2) * 0.012

    if (sitting) {
      hip = hipOther = -Math.PI / 2 + 0.08
      knee = kneeOther = Math.PI / 2 - 0.05
      arm = armOther = -0.35
      elbow = elbowOther = -0.7
      lean = -0.12
      bob = SEAT_DROP
      headTurn *= 0.4
    } else if (speed > 0.15) {
      phase.current += delta * (3.4 + speed * 2.0)
      const p = phase.current
      const run = THREE.MathUtils.smoothstep(speed, 2.4, 4.2)
      const amp = THREE.MathUtils.lerp(Math.min(speed / 2, 1) * 0.55, 0.85, run)
      const s = Math.sin(p)
      hip = -s * amp
      hipOther = s * amp
      // Bend the knee while the leg swings forward through the stride.
      knee = Math.max(0, Math.cos(p)) * amp * (1.1 + run * 0.9) + 0.05
      kneeOther = Math.max(0, -Math.cos(p)) * amp * (1.1 + run * 0.9) + 0.05
      arm = s * amp * 0.9
      armOther = -s * amp * 0.9
      elbow = elbowOther = -0.25 - run * 0.9
      lean = 0.05 + run * 0.18
      bob = Math.abs(Math.cos(p)) * (0.03 + run * 0.04)
      sway = s * 0.04
      headTurn = 0
      breathe = 0
    } else {
      // Idle: gentle weight shift and arm sway.
      arm = Math.sin(t * 1.1) * 0.04
      armOther = -arm
      sway = Math.sin(t * 0.7) * 0.02
    }

    hipL.current.rotation.x = damp(hipL.current.rotation.x, hip, k, delta)
    hipR.current.rotation.x = damp(hipR.current.rotation.x, hipOther, k, delta)
    kneeL.current.rotation.x = damp(kneeL.current.rotation.x, knee, k, delta)
    kneeR.current.rotation.x = damp(kneeR.current.rotation.x, kneeOther, k, delta)
    shoulderL.current.rotation.x = damp(shoulderL.current.rotation.x, arm, k, delta)
    shoulderR.current.rotation.x = damp(shoulderR.current.rotation.x, armOther, k, delta)
    elbowL.current.rotation.x = damp(elbowL.current.rotation.x, elbow, k, delta)
    elbowR.current.rotation.x = damp(elbowR.current.rotation.x, elbowOther, k, delta)
    torso.current.rotation.x = damp(torso.current.rotation.x, lean, k, delta)
    torso.current.rotation.y = damp(torso.current.rotation.y, sway, k, delta)
    torso.current.scale.y = 1 + breathe
    head.current.rotation.y = damp(head.current.rotation.y, headTurn, 4, delta)
    body.current.position.y = damp(body.current.position.y, bob, sitting ? 10 : 20, delta)
  })

  return (
    <group ref={body}>
      <Leg x={0.1} hipRef={hipL} kneeRef={kneeL} />
      <Leg x={-0.1} hipRef={hipR} kneeRef={kneeR} />

      {/* Pelvis */}
      <mesh castShadow position={[0, HIP_Y + 0.02, 0]} scale={[1.25, 0.8, 0.85]}>
        <sphereGeometry args={[0.15, 16, 12]} />
        <meshStandardMaterial color={PANTS} roughness={0.8} />
      </mesh>
      <mesh position={[0, HIP_Y + 0.1, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 0.04, 20]} />
        <meshStandardMaterial color="#5a4030" roughness={0.5} />
      </mesh>

      {/* Upper body pivots at the waist */}
      <group ref={torso} position={[0, HIP_Y + 0.08, 0]}>
        <mesh castShadow position={[0, 0.24, 0]} scale={[1.18, 1, 0.72]}>
          <capsuleGeometry args={[0.16, 0.26, 6, 16]} />
          <meshStandardMaterial color={SHIRT} roughness={0.85} />
        </mesh>
        {/* Collar + neck */}
        <mesh position={[0, 0.47, 0]}>
          <cylinderGeometry args={[0.075, 0.09, 0.05, 16]} />
          <meshStandardMaterial color="#e9eef5" roughness={0.8} />
        </mesh>
        <mesh castShadow position={[0, 0.52, 0]}>
          <cylinderGeometry args={[0.05, 0.055, 0.1, 12]} />
          <meshStandardMaterial color={SKIN} roughness={0.7} />
        </mesh>

        {/* Head */}
        <group ref={head} position={[0, 0.66, 0]}>
          <mesh castShadow scale={[0.92, 1.05, 0.98]}>
            <sphereGeometry args={[0.12, 24, 18]} />
            <meshStandardMaterial color={SKIN} roughness={0.65} />
          </mesh>
          {/* Hair */}
          <mesh position={[0, 0.035, -0.012]} scale={[0.97, 0.9, 1]}>
            <sphereGeometry args={[0.122, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color={HAIR} roughness={0.9} />
          </mesh>
          {/* Eyes, brows, nose, ears */}
          {[-0.042, 0.042].map((x) => (
            <group key={x}>
              <mesh position={[x, 0.012, 0.108]}>
                <sphereGeometry args={[0.014, 10, 8]} />
                <meshStandardMaterial color="#1a1a1a" roughness={0.3} />
              </mesh>
              <mesh position={[x, 0.045, 0.108]} rotation={[0, 0, x > 0 ? -0.1 : 0.1]}>
                <boxGeometry args={[0.04, 0.008, 0.01]} />
                <meshStandardMaterial color={HAIR} />
              </mesh>
              <mesh position={[x * 2.6, -0.005, 0]} scale={[0.5, 1, 0.8]}>
                <sphereGeometry args={[0.03, 10, 8]} />
                <meshStandardMaterial color={SKIN} roughness={0.7} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, -0.015, 0.118]} rotation={[0.3, 0, 0]}>
            <coneGeometry args={[0.016, 0.04, 8]} />
            <meshStandardMaterial color="#d39d7c" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.055, 0.105]}>
            <boxGeometry args={[0.04, 0.007, 0.01]} />
            <meshStandardMaterial color="#9b5a4a" />
          </mesh>
        </group>

        <Arm side={1} shoulderRef={shoulderL} elbowRef={elbowL} />
        <Arm side={-1} shoulderRef={shoulderR} elbowRef={elbowR} />
      </group>
    </group>
  )
}
