import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { Solid } from './common/Solid'
import { Interactable } from './common/Interactable'
import { LightSwitch, Plant, Rug } from './props'
import { useToggle } from '../store'
import { tileTexture } from '../textures'

const CHROME = '#c8c8c8'
const PORCELAIN = '#f6f6f4'
const WALL_FACE = 4.917 // just in front of the wall surface (4.925)

/** Small seeded PRNG so the water layout is stable between renders. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/** Walk-in shower in the back-left corner. */
const SHOWER = { x0: -4.925, x1: -3.15, z0: -4.925, z1: -3.15 }
const HEAD: [number, number, number] = [-4.04, 2.22, -4.04]

function ShowerWater() {
  const on = useToggle('shower')
  const points = useRef<THREE.Points>(null!)
  const COUNT = 260
  const { geometry, speeds } = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(COUNT * 3)
    const sp = new Float32Array(COUNT)
    const rand = seeded(42)
    for (let i = 0; i < COUNT; i++) {
      const a = rand() * Math.PI * 2
      const r = Math.sqrt(rand()) * 0.14
      pos[i * 3] = Math.cos(a) * r
      pos[i * 3 + 1] = -rand() * HEAD[1]
      pos[i * 3 + 2] = Math.sin(a) * r
      sp[i] = 4 + rand() * 1.5
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return { geometry: g, speeds: sp }
  }, [])

  useFrame((_, rawDelta) => {
    if (!on) return
    const delta = Math.min(rawDelta, 0.05)
    const attr = points.current.geometry.attributes.position as THREE.BufferAttribute
    const arr = attr.array as Float32Array
    for (let i = 0; i < COUNT; i++) {
      arr[i * 3 + 1] -= speeds[i] * delta
      // Spread a little as it falls; wrap back to the head at the floor.
      if (arr[i * 3 + 1] < -HEAD[1] + 0.03) arr[i * 3 + 1] = -0.02
    }
    attr.needsUpdate = true
  })

  return (
    <points ref={points} geometry={geometry} position={HEAD} visible={on}>
      <pointsMaterial color="#5aa7e0" size={0.04} transparent opacity={0.85} depthWrite={false} />
    </points>
  )
}

function Shower() {
  const { x0, x1, z0, z1 } = SHOWER
  const w = x1 - x0
  const glass = (
    <meshStandardMaterial color="#a0c8e8" transparent opacity={0.22} roughness={0} metalness={0.1} />
  )
  const tile = tileTexture('#e7ecef', '#b9c1c6', 6, [w / 1.0, 2.4 / 1.0])
  return (
    <group>
      {/* Tray + linear drain */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[(x0 + x1) / 2, 0.012, (z0 + z1) / 2]}>
        <planeGeometry args={[w, w]} />
        <meshStandardMaterial color="#8d9399" roughness={0.35} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(x0 + x1) / 2, 0.014, z1 - 0.12]}>
        <planeGeometry args={[w - 0.3, 0.05]} />
        <meshStandardMaterial color="#505559" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Tiled walls inside the shower */}
      <mesh position={[-WALL_FACE, 1.2, (z0 + z1) / 2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[w, 2.4]} />
        <meshStandardMaterial map={tile} roughness={0.12} />
      </mesh>
      <mesh position={[(x0 + x1) / 2, 1.2, -WALL_FACE]}>
        <planeGeometry args={[w, 2.4]} />
        <meshStandardMaterial map={tile} roughness={0.12} />
      </mesh>

      {/* Glass: full side panel + partial front panel (entry gap) */}
      <Solid>
        <mesh position={[x1, 1.05, (z0 + z1) / 2]}>
          <boxGeometry args={[0.02, 2.1, w]} />
          {glass}
        </mesh>
        <mesh position={[x0 + 0.51, 1.05, z1]}>
          <boxGeometry args={[1.02, 2.1, 0.02]} />
          {glass}
        </mesh>
      </Solid>
      <mesh position={[x1, 2.11, (z0 + z1) / 2]}>
        <boxGeometry args={[0.03, 0.03, w]} />
        <meshStandardMaterial color={CHROME} metalness={0.85} roughness={0.15} />
      </mesh>
      <mesh position={[x0 + 0.51, 2.11, z1]}>
        <boxGeometry args={[1.02, 0.03, 0.03]} />
        <meshStandardMaterial color={CHROME} metalness={0.85} roughness={0.15} />
      </mesh>

      {/* Rain head on an arm from the back wall */}
      <mesh position={[HEAD[0], 2.3, (-WALL_FACE + HEAD[2]) / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, Math.abs(HEAD[2] + WALL_FACE), 8]} />
        <meshStandardMaterial color={CHROME} metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[HEAD[0], 2.25, HEAD[2]]}>
        <cylinderGeometry args={[0.16, 0.16, 0.025, 28]} />
        <meshStandardMaterial color={CHROME} metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Mixer on the side wall */}
      <group position={[-WALL_FACE + 0.01, 1.1, HEAD[2]]} rotation={[0, Math.PI / 2, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.015, 24]} />
          <meshStandardMaterial color={CHROME} metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0.05, 0, 0.03]}>
          <boxGeometry args={[0.12, 0.018, 0.02]} />
          <meshStandardMaterial color={CHROME} metalness={0.9} roughness={0.1} />
        </mesh>
      </group>
      {/* Corner shelf with bottles */}
      <mesh position={[x0 + 0.01, 1.25, z0 + 0.01]}>
        <cylinderGeometry args={[0.2, 0.2, 0.02, 3, 1, false, 0, Math.PI / 2]} />
        <meshStandardMaterial color={CHROME} metalness={0.8} roughness={0.2} />
      </mesh>
      {[[0.08, 0.06, '#5c9ead'], [0.05, 0.13, '#f2f2f2']].map(([bx, bz, c], i) => (
        <mesh key={i} position={[x0 + (bx as number), 1.33, z0 + (bz as number)]}>
          <cylinderGeometry args={[0.025, 0.025, 0.14, 10]} />
          <meshStandardMaterial color={c as string} roughness={0.3} />
        </mesh>
      ))}

      <ShowerWater />
      <Interactable id="shower" position={[-3.5, 1, -3.4]} labels={['Turn on shower', 'Turn off shower']} radius={1.3} />
    </group>
  )
}

function Bathtub() {
  return (
    <group position={[1.5, 0, -3.5]}>
      <Solid>
        <RoundedBox args={[1.75, 0.58, 0.85]} radius={0.14} position={[0, 0.37, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={PORCELAIN} roughness={0.08} />
        </RoundedBox>
      </Solid>
      {/* Inner basin and water */}
      <mesh position={[0, 0.662, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.5, 0.62]} />
        <meshStandardMaterial color="#dfe9f0" roughness={0.1} />
      </mesh>
      <mesh position={[0, 0.664, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.44, 0.56]} />
        <meshStandardMaterial color="#9fd0ee" roughness={0} metalness={0.1} transparent opacity={0.65} />
      </mesh>
      {/* Feet */}
      {[[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]].map(([lx, lz], i) => (
        <mesh key={i} castShadow position={[lx, 0.05, lz]}>
          <sphereGeometry args={[0.06, 12, 10]} />
          <meshStandardMaterial color="#b9a27f" metalness={0.8} roughness={0.2} />
        </mesh>
      ))}
      {/* Floor-standing filler */}
      <group position={[0, 0, -0.62]}>
        <mesh castShadow position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.025, 0.035, 0.96, 12]} />
          <meshStandardMaterial color={CHROME} metalness={0.95} roughness={0.08} />
        </mesh>
        <mesh castShadow position={[0, 0.96, 0.1]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.1, 0.02, 8, 18, Math.PI]} />
          <meshStandardMaterial color={CHROME} metalness={0.95} roughness={0.08} />
        </mesh>
      </group>
      {/* Caddy with candle and book */}
      <mesh castShadow position={[0.35, 0.68, 0]}>
        <boxGeometry args={[0.24, 0.025, 0.95]} />
        <meshStandardMaterial color="#9a7b58" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0.35, 0.73, -0.2]}>
        <cylinderGeometry args={[0.04, 0.04, 0.08, 14]} />
        <meshStandardMaterial color="#f4efe4" roughness={0.6} />
      </mesh>
      <mesh position={[0.35, 0.78, -0.2]}>
        <sphereGeometry args={[0.01, 8, 6]} />
        <meshStandardMaterial color="#ffcf70" emissive="#ffb040" emissiveIntensity={2} />
      </mesh>
      <mesh castShadow position={[0.35, 0.705, 0.18]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[0.16, 0.025, 0.22]} />
        <meshStandardMaterial color="#a23e48" roughness={0.7} />
      </mesh>
    </group>
  )
}

function Vanity() {
  return (
    <group position={[3.5, 0, -4.6]}>
      <Solid>
        {/* Wall-hung cabinet */}
        <mesh castShadow receiveShadow position={[0, 0.58, 0]}>
          <boxGeometry args={[2.2, 0.5, 0.5]} />
          <meshStandardMaterial color="#9a7b58" roughness={0.55} />
        </mesh>
      </Solid>
      {[-0.55, 0.55].map((dx) => (
        <group key={dx}>
          <mesh position={[dx, 0.58, 0.252]}>
            <boxGeometry args={[1.06, 0.44, 0.01]} />
            <meshStandardMaterial color="#a8896a" roughness={0.5} />
          </mesh>
          <mesh position={[dx, 0.75, 0.262]}>
            <boxGeometry args={[0.3, 0.02, 0.012]} />
            <meshStandardMaterial color="#2a2a2a" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      ))}
      <mesh castShadow receiveShadow position={[0, 0.855, 0.01]}>
        <boxGeometry args={[2.24, 0.05, 0.54]} />
        <meshStandardMaterial color="#f2f0ec" roughness={0.1} />
      </mesh>
      {/* Vessel sink */}
      <mesh castShadow position={[0, 0.94, 0.04]}>
        <cylinderGeometry args={[0.22, 0.17, 0.12, 32, 1, true]} />
        <meshStandardMaterial color={PORCELAIN} roughness={0.08} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.89, 0.04]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.17, 32]} />
        <meshStandardMaterial color="#e8eef2" roughness={0.1} />
      </mesh>
      {/* Faucet */}
      <mesh castShadow position={[0, 1.04, -0.2]}>
        <cylinderGeometry args={[0.018, 0.022, 0.32, 12]} />
        <meshStandardMaterial color={CHROME} metalness={0.95} roughness={0.08} />
      </mesh>
      <mesh castShadow position={[0, 1.19, -0.11]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.2, 10]} />
        <meshStandardMaterial color={CHROME} metalness={0.95} roughness={0.08} />
      </mesh>
      {/* Mirror + light strip */}
      <mesh position={[0, 1.95, -0.295]}>
        <boxGeometry args={[1.7, 1.05, 0.03]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.95, -0.278]}>
        <planeGeometry args={[1.62, 0.97]} />
        <meshStandardMaterial color="#dfe8ee" metalness={1} roughness={0.03} />
      </mesh>
      <mesh position={[0, 2.6, -0.27]}>
        <boxGeometry args={[1.6, 0.05, 0.06]} />
        <meshStandardMaterial color="#fffae0" emissive="#fffae0" emissiveIntensity={1.2} />
      </mesh>
      <rectAreaLight position={[0, 2.55, -0.2]} rotation={[0.4, Math.PI, 0]} width={1.6} height={0.1} color="#fffae0" intensity={4} />
      {/* Soap, toothbrushes, hand towel, plant */}
      <mesh castShadow position={[-0.55, 0.95, -0.05]}>
        <cylinderGeometry args={[0.035, 0.04, 0.14, 14]} />
        <meshStandardMaterial color="#4f6c89" roughness={0.3} />
      </mesh>
      <mesh position={[-0.55, 1.04, -0.05]}>
        <cylinderGeometry args={[0.008, 0.008, 0.05, 8]} />
        <meshStandardMaterial color={CHROME} metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh castShadow position={[-0.75, 0.93, 0.02]}>
        <cylinderGeometry args={[0.035, 0.03, 0.1, 14]} />
        <meshStandardMaterial color="#e8eef2" transparent opacity={0.6} roughness={0.05} />
      </mesh>
      {[['#2f6db5', -0.012], ['#e07a5f', 0.012]].map(([c, dx]) => (
        <mesh key={c as string} position={[-0.75 + (dx as number), 1.0, 0.02]} rotation={[0, 0, (dx as number) * 8]}>
          <boxGeometry args={[0.012, 0.18, 0.012]} />
          <meshStandardMaterial color={c as string} />
        </mesh>
      ))}
      <RoundedBox args={[0.35, 0.06, 0.25]} radius={0.02} position={[0.65, 0.91, 0]} castShadow>
        <meshStandardMaterial color="#b3e5fc" roughness={1} />
      </RoundedBox>
      <Plant position={[0.95, 0.88, -0.1]} scale={0.3} variant="small" seed={31} potColor="#f0f0f0" solid={false} />
    </group>
  )
}

function Toilet() {
  return (
    <group position={[-1.5, 0, -4.55]}>
      <Solid>
        <mesh castShadow receiveShadow position={[0, 0.2, 0.08]}>
          <cylinderGeometry args={[0.15, 0.17, 0.4, 20]} />
          <meshStandardMaterial color={PORCELAIN} roughness={0.08} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 0.4, 0.15]} scale={[1, 0.45, 1.25]}>
          <sphereGeometry args={[0.2, 24, 14]} />
          <meshStandardMaterial color={PORCELAIN} roughness={0.08} />
        </mesh>
        <RoundedBox args={[0.42, 0.42, 0.18]} radius={0.04} position={[0, 0.72, -0.2]} castShadow receiveShadow>
          <meshStandardMaterial color={PORCELAIN} roughness={0.08} />
        </RoundedBox>
      </Solid>
      {/* Seat + lid */}
      <mesh castShadow position={[0, 0.47, 0.17]} scale={[1, 1, 1.25]}>
        <cylinderGeometry args={[0.2, 0.2, 0.03, 28]} />
        <meshStandardMaterial color="#fbfbfa" roughness={0.15} />
      </mesh>
      <mesh castShadow position={[0, 0.64, -0.06]} rotation={[-0.25, 0, 0]} scale={[1, 1, 1.25]}>
        <cylinderGeometry args={[0.19, 0.19, 0.025, 28]} />
        <meshStandardMaterial color="#fbfbfa" roughness={0.15} />
      </mesh>
      <mesh position={[0, 0.94, -0.2]}>
        <cylinderGeometry args={[0.035, 0.035, 0.01, 16]} />
        <meshStandardMaterial color={CHROME} metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Paper holder on the wall */}
      <group position={[0.55, 0.72, -0.36]}>
        <mesh position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.08, 8]} />
          <meshStandardMaterial color={CHROME} metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh castShadow position={[0, -0.02, 0.1]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.055, 0.055, 0.11, 20]} />
          <meshStandardMaterial color="#ffffff" roughness={0.95} />
        </mesh>
      </group>
    </group>
  )
}

function TowelLadder() {
  // Heated rail on the right wall, facing into the room (-x).
  return (
    <group position={[4.85, 0, -1.4]} rotation={[0, -Math.PI / 2, 0]}>
      {[-0.28, 0.28].map((rx) => (
        <mesh key={rx} castShadow position={[rx, 0.95, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 1.3, 10]} />
          <meshStandardMaterial color={CHROME} metalness={0.9} roughness={0.12} />
        </mesh>
      ))}
      {[0.45, 0.65, 0.85, 1.05, 1.25, 1.45].map((ry) => (
        <mesh key={ry} position={[0, ry, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.011, 0.011, 0.56, 8]} />
          <meshStandardMaterial color={CHROME} metalness={0.9} roughness={0.12} />
        </mesh>
      ))}
      <mesh castShadow position={[0, 1.18, 0.02]}>
        <boxGeometry args={[0.5, 0.55, 0.03]} />
        <meshStandardMaterial color="#b3e5fc" roughness={1} />
      </mesh>
      <mesh castShadow position={[0, 0.7, 0.025]}>
        <boxGeometry args={[0.44, 0.36, 0.03]} />
        <meshStandardMaterial color="#f4f1ea" roughness={1} />
      </mesh>
    </group>
  )
}

export function Bathroom({ x = 0 }: { x?: number }) {
  const on = useToggle('bathroom-ceiling')
  return (
    <group position={[x, 0, 0]}>
      <Shower />
      <Bathtub />
      <Vanity />
      <Toilet />
      <TowelLadder />

      <Rug position={[1.5, 0, -2.65]} size={[1.1, 0.6]} color="#b3e5fc" />
      <Rug position={[-3.55, 0, -2.75]} size={[0.8, 0.5]} color="#e6edf0" />

      {/* Towel bar by the door */}
      <group position={[-4.88, 1.3, 0.6]} rotation={[0, Math.PI / 2, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.014, 0.014, 0.7, 8]} />
          <meshStandardMaterial color={CHROME} metalness={0.85} roughness={0.15} />
        </mesh>
        <mesh castShadow position={[0, -0.22, 0.02]}>
          <boxGeometry args={[0.55, 0.45, 0.03]} />
          <meshStandardMaterial color="#e6edf0" roughness={1} />
        </mesh>
      </group>

      {/* Wall shelf with bottles and a plant */}
      <group position={[4.8, 1.5, 0.8]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.9, 0.03, 0.22]} />
          <meshStandardMaterial color="#9a7b58" roughness={0.6} />
        </mesh>
        {[[-0.3, '#f2c14e', 0.18], [-0.18, '#81b29a', 0.14], [-0.06, '#f4f1ea', 0.2]].map(([bx, c, h]) => (
          <mesh key={bx as number} castShadow position={[bx as number, 0.015 + (h as number) / 2, 0]}>
            <cylinderGeometry args={[0.035, 0.035, h as number, 12]} />
            <meshStandardMaterial color={c as string} roughness={0.3} />
          </mesh>
        ))}
        <Plant position={[0.25, 0.015, 0]} scale={0.32} variant="small" seed={41} potColor="#3d405b" solid={false} />
      </group>

      {/* Laundry basket */}
      <Solid position={[4.35, 0, 1.7]}>
        <mesh castShadow receiveShadow position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.24, 0.2, 0.6, 20]} />
          <meshStandardMaterial color="#c9b48e" roughness={1} />
        </mesh>
        <mesh position={[0, 0.61, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 0.03, 20]} />
          <meshStandardMaterial color="#a8916c" roughness={1} />
        </mesh>
      </Solid>
      <Plant position={[4.4, 0, -3.55]} variant="tall" seed={17} potColor="#f0f0f0" />

      {/* Ceiling bar light */}
      <mesh position={[0, 4.97, -0.5]}>
        <boxGeometry args={[1.5, 0.06, 0.3]} />
        <meshStandardMaterial color="#fffde0" emissive="#fffde0" emissiveIntensity={on ? 1.1 : 0.02} />
      </mesh>
      <pointLight position={[0, 4.5, -0.5]} color="#eef6ff" intensity={on ? 2.6 : 0} distance={10} />
      <LightSwitch id="bathroom-ceiling" position={[-4.91, 1.2, 4.2]} rotationY={Math.PI / 2} />
    </group>
  )
}
