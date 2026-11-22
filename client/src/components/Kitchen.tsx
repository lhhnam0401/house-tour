import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Solid } from './common/Solid'
import { Interactable } from './common/Interactable'
import { Chair, LightSwitch, Plant, Rug } from './props'
import { useToggle } from '../store'
import { tileTexture } from '../textures'

const CABINET = '#e8e8e8'
const DOOR = '#f2f2f2'
const COUNTER = '#222222'
const STEEL = '#c4c7ca'

/** Lower run along the back wall: x from -4.5 to 3.6, nine 0.9 m slots. */
const SLOTS = Array.from({ length: 9 }, (_, i) => -4.05 + i * 0.9)
const SINK_X = -2.25
const STOVE_X = 1.35
const DISHWASHER_X = -1.35
const BACK_Z = -4.6
const FRONT_Z = BACK_Z + 0.33

function Handle({ position, width = 0.3, vertical = false }: { position: [number, number, number]; width?: number; vertical?: boolean }) {
  return (
    <mesh castShadow position={position} rotation={[0, 0, vertical ? Math.PI / 2 : 0]}>
      <boxGeometry args={[width, 0.022, 0.022]} />
      <meshStandardMaterial color="#a9abad" metalness={0.9} roughness={0.15} />
    </mesh>
  )
}

function LowerCabinets() {
  return (
    <group>
      <Solid>
        <mesh castShadow receiveShadow position={[-0.45, 0.48, BACK_Z]}>
          <boxGeometry args={[8.1, 0.84, 0.65]} />
          <meshStandardMaterial color={CABINET} roughness={0.3} />
        </mesh>
      </Solid>
      <mesh position={[-0.45, 0.04, BACK_Z + 0.03]}>
        <boxGeometry args={[8.1, 0.08, 0.6]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.6} />
      </mesh>
      <mesh castShadow receiveShadow position={[-0.45, 0.93, BACK_Z + 0.015]}>
        <boxGeometry args={[8.12, 0.06, 0.68]} />
        <meshStandardMaterial color={COUNTER} roughness={0.12} metalness={0.3} />
      </mesh>
      {SLOTS.map((cx) => {
        if (cx === STOVE_X) {
          // Oven
          return (
            <group key={cx}>
              <mesh position={[cx, 0.5, FRONT_Z + 0.005]}>
                <boxGeometry args={[0.86, 0.62, 0.02]} />
                <meshStandardMaterial color="#1b1b1b" roughness={0.15} metalness={0.4} />
              </mesh>
              <mesh position={[cx, 0.47, FRONT_Z + 0.017]}>
                <planeGeometry args={[0.6, 0.32]} />
                <meshStandardMaterial color="#050505" roughness={0.05} metalness={0.6} />
              </mesh>
              <Handle position={[cx, 0.74, FRONT_Z + 0.04]} width={0.6} />
              {[-0.3, -0.1, 0.1, 0.3].map((kx) => (
                <mesh key={kx} position={[cx + kx, 0.85, FRONT_Z + 0.02]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.025, 0.025, 0.03, 14]} />
                  <meshStandardMaterial color="#888" metalness={0.8} roughness={0.25} />
                </mesh>
              ))}
            </group>
          )
        }
        if (cx === DISHWASHER_X) {
          return (
            <group key={cx}>
              <mesh position={[cx, 0.48, FRONT_Z + 0.005]}>
                <boxGeometry args={[0.86, 0.8, 0.02]} />
                <meshStandardMaterial color={STEEL} roughness={0.25} metalness={0.8} />
              </mesh>
              <Handle position={[cx, 0.8, FRONT_Z + 0.035]} width={0.6} />
            </group>
          )
        }
        // Drawer on top, door below
        return (
          <group key={cx}>
            <mesh position={[cx, 0.78, FRONT_Z + 0.005]}>
              <boxGeometry args={[0.86, 0.2, 0.02]} />
              <meshStandardMaterial color={DOOR} roughness={0.2} />
            </mesh>
            <mesh position={[cx, 0.4, FRONT_Z + 0.005]}>
              <boxGeometry args={[0.86, 0.52, 0.02]} />
              <meshStandardMaterial color={DOOR} roughness={0.2} />
            </mesh>
            <Handle position={[cx, 0.8, FRONT_Z + 0.03]} />
            <Handle position={[cx, 0.6, FRONT_Z + 0.03]} />
          </group>
        )
      })}
    </group>
  )
}

/** Upper cabinets in three runs, leaving room for the window and the range hood. */
function UpperCabinets() {
  const runs: [number, number][] = [[-4.5, -3.1], [-1.4, 0.9], [1.8, 4.9]]
  return (
    <group>
      {runs.map(([a, b]) => {
        const w = b - a
        const doors = Math.round(w / 0.75)
        const dw = w / doors
        return (
          <group key={a}>
            <mesh castShadow receiveShadow position={[(a + b) / 2, 3.2, -4.7]}>
              <boxGeometry args={[w, 1.4, 0.45]} />
              <meshStandardMaterial color={CABINET} roughness={0.3} />
            </mesh>
            {Array.from({ length: doors }, (_, i) => {
              const dx = a + dw * (i + 0.5)
              return (
                <group key={i}>
                  <mesh position={[dx, 3.2, -4.465]}>
                    <boxGeometry args={[dw - 0.03, 1.34, 0.02]} />
                    <meshStandardMaterial color={DOOR} roughness={0.2} />
                  </mesh>
                  <Handle position={[dx + (i % 2 ? -1 : 1) * (dw / 2 - 0.07), 2.68, -4.445]} width={0.18} vertical />
                </group>
              )
            })}
          </group>
        )
      })}
      {/* Light strip under the cabinets (rect lights emit along local -z, so tip it down) */}
      <rectAreaLight position={[0, 2.47, -4.55]} rotation={[-Math.PI / 2, 0, 0]} width={8.5} height={0.3} color="#fff3d6" intensity={1.4} />
    </group>
  )
}

function Backsplash() {
  const segs: [number, number, number, number][] = [
    [-4.5, -3.08, 0.96, 2.5],
    [-1.42, 3.6, 0.96, 2.5],
    [-3.08, -1.42, 0.96, 1.2],
  ]
  return (
    <group>
      {segs.map(([a, b, y0, y1]) => (
        <mesh key={a} position={[(a + b) / 2, (y0 + y1) / 2, -4.917]}>
          <planeGeometry args={[b - a, y1 - y0]} />
          <meshStandardMaterial
            map={tileTexture('#f2f1ec', '#c9c7c0', 8, [(b - a) / 1.2, (y1 - y0) / 1.2])}
            roughness={0.15}
          />
        </mesh>
      ))}
    </group>
  )
}

function Sink() {
  return (
    <group position={[SINK_X, 0, BACK_Z]}>
      <mesh position={[0, 0.962, 0.04]}>
        <boxGeometry args={[0.8, 0.008, 0.46]} />
        <meshStandardMaterial color="#9ea2a6" roughness={0.2} metalness={0.8} />
      </mesh>
      <mesh position={[0, 0.964, 0.04]}>
        <boxGeometry args={[0.72, 0.008, 0.38]} />
        <meshStandardMaterial color="#3d4044" roughness={0.3} metalness={0.7} />
      </mesh>
      {/* Gooseneck faucet */}
      <group position={[0, 0.96, -0.2]}>
        <mesh castShadow position={[0, 0.17, 0]}>
          <cylinderGeometry args={[0.02, 0.025, 0.34, 12]} />
          <meshStandardMaterial color={STEEL} metalness={0.95} roughness={0.08} />
        </mesh>
        <mesh castShadow position={[0, 0.34, 0.1]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.1, 0.016, 8, 20, Math.PI]} />
          <meshStandardMaterial color={STEEL} metalness={0.95} roughness={0.08} />
        </mesh>
        <mesh castShadow position={[0, 0.3, 0.2]}>
          <cylinderGeometry args={[0.018, 0.016, 0.08, 12]} />
          <meshStandardMaterial color={STEEL} metalness={0.95} roughness={0.08} />
        </mesh>
        <mesh castShadow position={[0.08, 0.06, 0]} rotation={[0, 0, -0.6]}>
          <boxGeometry args={[0.012, 0.1, 0.012]} />
          <meshStandardMaterial color={STEEL} metalness={0.95} roughness={0.08} />
        </mesh>
      </group>
      {/* Dish soap + sponge */}
      <mesh castShadow position={[0.52, 1.04, -0.1]}>
        <cylinderGeometry args={[0.03, 0.035, 0.16, 12]} />
        <meshStandardMaterial color="#7fc8a9" roughness={0.2} transparent opacity={0.85} />
      </mesh>
      <mesh castShadow position={[0.52, 0.975, 0.08]}>
        <boxGeometry args={[0.1, 0.03, 0.06]} />
        <meshStandardMaterial color="#f2c14e" roughness={1} />
      </mesh>
    </group>
  )
}

function Stove() {
  const on = useToggle('stove')
  const ring = useRef<THREE.MeshStandardMaterial[]>([])
  useFrame(({ clock }) => {
    const flicker = 0.85 + Math.sin(clock.getElapsedTime() * 9) * 0.05
    ring.current.forEach((m) => {
      if (m) m.emissiveIntensity = on ? flicker : 0
    })
  })
  return (
    <group position={[STOVE_X, 0, BACK_Z]}>
      <mesh receiveShadow position={[0, 0.965, 0.02]}>
        <boxGeometry args={[0.8, 0.012, 0.56]} />
        <meshStandardMaterial color="#0d0d0d" roughness={0.05} metalness={0.3} />
      </mesh>
      {[[-0.2, -0.12, 0.11], [0.2, -0.12, 0.08], [-0.2, 0.15, 0.08], [0.2, 0.15, 0.11]].map(([bx, bz, r], i) => (
        <mesh key={i} position={[bx, 0.972, bz + 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r * 0.55, r, 32]} />
          <meshStandardMaterial
            ref={(m) => {
              ring.current[i] = m!
            }}
            color="#2a2a2a"
            emissive="#ff3a10"
            emissiveIntensity={0}
          />
        </mesh>
      ))}
      {/* Pot on the front-left burner */}
      <group position={[-0.2, 0.975, 0.17]}>
        <mesh castShadow position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.11, 0.1, 0.16, 24, 1, true]} />
          <meshStandardMaterial color="#8d9196" metalness={0.85} roughness={0.25} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.1, 24]} />
          <meshStandardMaterial color="#6d7176" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh castShadow position={[0, 0.165, 0]}>
          <cylinderGeometry args={[0.115, 0.115, 0.01, 24]} />
          <meshStandardMaterial color="#8d9196" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.185, 0]}>
          <sphereGeometry args={[0.018, 10, 8]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.135, 0.12, 0]}>
            <boxGeometry args={[0.05, 0.015, 0.03]} />
            <meshStandardMaterial color="#222" />
          </mesh>
        ))}
      </group>
      {/* Range hood */}
      <mesh castShadow position={[0, 2.2, -0.08]} rotation={[0, Math.PI / 4, 0]}>
        <cylinderGeometry args={[0.2, 0.58, 0.32, 4, 1]} />
        <meshStandardMaterial color={STEEL} metalness={0.85} roughness={0.25} flatShading />
      </mesh>
      <mesh position={[0, 2.03, -0.08]}>
        <boxGeometry args={[0.8, 0.03, 0.54]} />
        <meshStandardMaterial color="#9ea2a6" metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh castShadow position={[0, 3.68, -0.2]}>
        <boxGeometry args={[0.3, 2.64, 0.26]} />
        <meshStandardMaterial color={STEEL} metalness={0.85} roughness={0.25} />
      </mesh>
      <Interactable id="stove" position={[0, 1, 0.5]} labels={['Turn on stove', 'Turn off stove']} radius={1.3} />
    </group>
  )
}

function Fridge() {
  const open = useToggle('fridge')
  const door = useRef<THREE.Group>(null!)
  useFrame((_, delta) => {
    door.current.rotation.y = THREE.MathUtils.damp(door.current.rotation.y, open ? 1.9 : 0, 7, delta)
  })
  const W = 0.9
  const H = 2.0
  const D = 0.75
  return (
    <group position={[4.2, 0, -4.5]}>
      <Solid occluder>
        {/* Shell: back, sides, top, bottom */}
        <mesh castShadow receiveShadow position={[0, H / 2, -D / 2 + 0.02]}>
          <boxGeometry args={[W, H, 0.04]} />
          <meshStandardMaterial color="#d8d8d8" roughness={0.2} metalness={0.4} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} castShadow receiveShadow position={[s * (W / 2 - 0.02), H / 2, 0]}>
            <boxGeometry args={[0.04, H, D]} />
            <meshStandardMaterial color="#d8d8d8" roughness={0.2} metalness={0.4} />
          </mesh>
        ))}
        <mesh castShadow position={[0, H - 0.02, 0]}>
          <boxGeometry args={[W, 0.04, D]} />
          <meshStandardMaterial color="#d8d8d8" roughness={0.2} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <boxGeometry args={[W, 0.06, D]} />
          <meshStandardMaterial color="#d8d8d8" roughness={0.2} metalness={0.4} />
        </mesh>
      </Solid>

      {/* Interior (lit white when open) */}
      <mesh position={[0, 1.37, -D / 2 + 0.045]}>
        <planeGeometry args={[W - 0.08, 1.24]} />
        <meshStandardMaterial color="#f4f8fb" emissive="#eaf4ff" emissiveIntensity={open ? 0.55 : 0} />
      </mesh>
      {[1.05, 1.4, 1.72].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[W - 0.08, 0.012, D - 0.1]} />
          <meshStandardMaterial color="#e4f1f8" transparent opacity={0.6} roughness={0.05} />
        </mesh>
      ))}
      {/* Food */}
      <mesh position={[-0.22, 0.86, 0]}>
        <boxGeometry args={[0.2, 0.2, 0.2]} />
        <meshStandardMaterial color="#9bc53d" roughness={0.6} />
      </mesh>
      <mesh position={[0.15, 0.84, 0.05]}>
        <cylinderGeometry args={[0.12, 0.12, 0.16, 18]} />
        <meshStandardMaterial color="#f7f3e9" roughness={0.4} />
      </mesh>
      {[-0.28, -0.18, -0.08].map((bx, i) => (
        <mesh key={bx} position={[bx, 1.2, -0.15]}>
          <cylinderGeometry args={[0.035, 0.035, 0.28, 12]} />
          <meshStandardMaterial color={['#5c9ead', '#e15554', '#f2c14e'][i]} roughness={0.2} />
        </mesh>
      ))}
      <mesh position={[0.2, 1.47, 0]}>
        <boxGeometry args={[0.3, 0.12, 0.2]} />
        <meshStandardMaterial color="#e07a5f" roughness={0.5} />
      </mesh>
      {[-0.15, 0.05, 0.25].map((ex) => (
        <mesh key={ex} position={[ex, 1.775, 0.05]}>
          <sphereGeometry args={[0.04, 10, 8]} />
          <meshStandardMaterial color="#f4e3c3" roughness={0.6} />
        </mesh>
      ))}

      {/* Freezer drawer */}
      <mesh castShadow position={[0, 0.37, D / 2 + 0.02]}>
        <boxGeometry args={[W - 0.02, 0.68, 0.05]} />
        <meshStandardMaterial color="#d8d8d8" roughness={0.15} metalness={0.45} />
      </mesh>
      <Handle position={[0, 0.62, D / 2 + 0.07]} width={0.5} />

      {/* Fridge door, hinged on the right */}
      <group ref={door} position={[W / 2 - 0.01, 0, D / 2 + 0.01]}>
        <group position={[-(W - 0.02) / 2, 1.37, 0.025]}>
          <mesh castShadow>
            <boxGeometry args={[W - 0.02, 1.24, 0.05]} />
            <meshStandardMaterial color="#d8d8d8" roughness={0.15} metalness={0.45} />
          </mesh>
          <Handle position={[-(W - 0.02) / 2 + 0.06, 0, 0.05]} width={0.55} vertical />
          {/* Door bins */}
          {[-0.3, 0.15].map((y) => (
            <mesh key={y} position={[0, y, -0.06]}>
              <boxGeometry args={[W - 0.12, 0.08, 0.07]} />
              <meshStandardMaterial color="#e4f1f8" transparent opacity={0.7} />
            </mesh>
          ))}
          {[-0.25, -0.1, 0.1].map((bx, i) => (
            <mesh key={bx} position={[bx, -0.2, -0.06]}>
              <cylinderGeometry args={[0.03, 0.03, 0.22, 10]} />
              <meshStandardMaterial color={['#ffffff', '#d64933', '#3c6e47'][i]} roughness={0.3} />
            </mesh>
          ))}
        </group>
      </group>

      <Interactable id="fridge" position={[0, 1.2, D / 2 + 0.3]} labels={['Open fridge', 'Close fridge']} radius={1.4} />
    </group>
  )
}

function Island() {
  return (
    <group position={[0, 0, 0.5]}>
      <Solid>
        <mesh castShadow receiveShadow position={[0, 0.47, -0.05]}>
          <boxGeometry args={[2.3, 0.86, 1.0]} />
          <meshStandardMaterial color="#e0e0e0" roughness={0.3} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 0.93, 0]}>
          <boxGeometry args={[2.5, 0.06, 1.25]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.25} metalness={0.3} />
        </mesh>
      </Solid>
      {/* Panel detailing on the seating side */}
      {[-0.75, 0, 0.75].map((px) => (
        <mesh key={px} position={[px, 0.47, 0.455]}>
          <boxGeometry args={[0.68, 0.74, 0.01]} />
          <meshStandardMaterial color="#d6d6d6" roughness={0.35} />
        </mesh>
      ))}
      {/* Fruit bowl */}
      <mesh castShadow position={[-0.5, 1.06, -0.1]} scale={[1, 0.5, 1]}>
        <sphereGeometry args={[0.2, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color="#f5f1ea" roughness={0.3} side={THREE.DoubleSide} />
      </mesh>
      {[[-0.55, 1.0, -0.12, '#f28c28'], [-0.42, 1.0, -0.05, '#d64933'], [-0.5, 1.07, -0.1, '#9bc53d'], [-0.6, 1.0, -0.02, '#f28c28']].map(([fx, fy, fz, c], i) => (
        <mesh key={i} castShadow position={[fx as number, fy as number, fz as number]}>
          <sphereGeometry args={[0.055, 14, 10]} />
          <meshStandardMaterial color={c as string} roughness={0.5} />
        </mesh>
      ))}
      {/* Cookbook + glasses */}
      <mesh castShadow position={[0.55, 0.975, 0]} rotation={[0, 0.3, 0]}>
        <boxGeometry args={[0.28, 0.035, 0.22]} />
        <meshStandardMaterial color="#3c6e47" roughness={0.7} />
      </mesh>
      {[0.1, 0.22].map((gx) => (
        <mesh key={gx} position={[gx, 1.02, 0.3]}>
          <cylinderGeometry args={[0.035, 0.03, 0.12, 14, 1, true]} />
          <meshStandardMaterial color="#d8ecf5" transparent opacity={0.4} roughness={0.02} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* Bar stools */}
      {[-0.8, 0, 0.8].map((sx) => (
        <Solid key={sx} position={[sx, 0, 0.9]}>
          <mesh castShadow position={[0, 0.66, 0]}>
            <cylinderGeometry args={[0.2, 0.18, 0.07, 20]} />
            <meshStandardMaterial color="#6b4f36" roughness={0.5} />
          </mesh>
          <mesh castShadow position={[0, 0.33, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.62, 8]} />
            <meshStandardMaterial color="#999" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.15, 0.012, 6, 24]} />
            <meshStandardMaterial color="#999" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh castShadow position={[0, 0.015, 0]}>
            <cylinderGeometry args={[0.18, 0.2, 0.03, 20]} />
            <meshStandardMaterial color="#888" metalness={0.8} roughness={0.25} />
          </mesh>
        </Solid>
      ))}
    </group>
  )
}

function Pendants() {
  const on = useToggle('kitchen-pendants')
  return (
    <group position={[0, 0, 0.5]}>
      {[-0.75, 0, 0.75].map((px) => (
        <group key={px} position={[px, 0, 0]}>
          <mesh position={[0, 4.4, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 1.2, 6]} />
            <meshStandardMaterial color="#555" />
          </mesh>
          <mesh position={[0, 3.66, 0]}>
            <coneGeometry args={[0.22, 0.3, 24, 1, true]} />
            <meshStandardMaterial color="#111" roughness={0.3} metalness={0.5} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 3.55, 0]}>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshStandardMaterial color="#fff" emissive="#ffe0a0" emissiveIntensity={on ? 2.2 : 0} />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, 3.3, 0]} color="#ffe0a0" intensity={on ? 3.2 : 0} distance={7} />
    </group>
  )
}

function DiningSet() {
  return (
    <group position={[3.3, 0, -1.0]}>
      <Solid>
        <mesh castShadow receiveShadow position={[0, 0.74, 0]}>
          <boxGeometry args={[0.95, 0.05, 1.55]} />
          <meshStandardMaterial color="#8a6a4a" roughness={0.45} />
        </mesh>
        {[[-0.4, -0.68], [0.4, -0.68], [-0.4, 0.68], [0.4, 0.68]].map(([lx, lz], i) => (
          <mesh key={i} castShadow position={[lx, 0.36, lz]}>
            <boxGeometry args={[0.05, 0.72, 0.05]} />
            <meshStandardMaterial color="#5a4630" roughness={0.5} />
          </mesh>
        ))}
      </Solid>
      {/* Placemats, vase with flowers */}
      {[[-0.25, -0.38], [0.25, -0.38], [-0.25, 0.38], [0.25, 0.38]].map(([px, pz], i) => (
        <mesh key={i} receiveShadow position={[px, 0.768, pz]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.3, 0.38]} />
          <meshStandardMaterial color="#d8cbb5" roughness={1} />
        </mesh>
      ))}
      <mesh castShadow position={[0, 0.86, 0]}>
        <cylinderGeometry args={[0.05, 0.07, 0.18, 16]} />
        <meshStandardMaterial color="#3c6e71" roughness={0.25} />
      </mesh>
      {[[0, 1.02, 0, '#f2c14e'], [0.05, 0.99, 0.04, '#e15554'], [-0.05, 1.0, -0.03, '#f4f1ea']].map(([fx, fy, fz, c], i) => (
        <mesh key={i} castShadow position={[fx as number, fy as number, fz as number]}>
          <icosahedronGeometry args={[0.045, 1]} />
          <meshStandardMaterial color={c as string} roughness={0.8} flatShading />
        </mesh>
      ))}
      {[-0.4, 0.4].map((cz) => (
        <group key={cz}>
          <Chair position={[-0.7, 0, cz]} rotationY={Math.PI / 2} />
          <Chair position={[0.7, 0, cz]} rotationY={-Math.PI / 2} />
        </group>
      ))}
    </group>
  )
}

export function Kitchen({ x = 0 }: { x?: number }) {
  return (
    <group position={[x, 0, 0]}>
      <LowerCabinets />
      <UpperCabinets />
      <Backsplash />
      <Sink />
      <Stove />
      <Fridge />
      <Island />
      <Pendants />
      <DiningSet />

      {/* Countertop appliances */}
      <group position={[3.15, 0.96, -4.62]}>
        <mesh castShadow position={[0, 0.16, 0]}>
          <boxGeometry args={[0.56, 0.32, 0.4]} />
          <meshStandardMaterial color="#2a2a2a" roughness={0.3} metalness={0.4} />
        </mesh>
        <mesh position={[-0.07, 0.16, 0.201]}>
          <planeGeometry args={[0.36, 0.22]} />
          <meshStandardMaterial color="#050505" roughness={0.05} metalness={0.6} />
        </mesh>
        <mesh position={[0.2, 0.16, 0.201]}>
          <planeGeometry args={[0.1, 0.22]} />
          <meshStandardMaterial color="#111" emissive="#40c070" emissiveIntensity={0.4} />
        </mesh>
      </group>
      <group position={[0.35, 0.96, -4.6]}>
        <mesh castShadow position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.08, 0.1, 0.24, 20]} />
          <meshStandardMaterial color="#e8e2d6" roughness={0.3} metalness={0.2} />
        </mesh>
        <mesh castShadow position={[0.1, 0.14, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.06, 0.012, 6, 16, Math.PI]} />
          <meshStandardMaterial color="#333" />
        </mesh>
        <mesh position={[-0.1, 0.18, 0]} rotation={[0, 0, 0.6]}>
          <coneGeometry args={[0.02, 0.08, 8]} />
          <meshStandardMaterial color="#e8e2d6" roughness={0.3} />
        </mesh>
      </group>
      {/* Cutting board, knife, utensil crock */}
      <mesh castShadow position={[-0.6, 0.975, -4.55]} rotation={[0, 0.1, 0]}>
        <boxGeometry args={[0.45, 0.025, 0.3]} />
        <meshStandardMaterial color="#c49a6c" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[-0.55, 0.995, -4.52]} rotation={[0, 0.5, 0]}>
        <boxGeometry args={[0.22, 0.006, 0.035]} />
        <meshStandardMaterial color="#d0d4d8" metalness={0.9} roughness={0.15} />
      </mesh>
      <group position={[2.25, 0.96, -4.75]}>
        <mesh castShadow position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.18, 16]} />
          <meshStandardMaterial color="#f4f1ea" roughness={0.4} />
        </mesh>
        {[[-0.02, 0.3, 0.1], [0.03, 0.29, -0.15], [0, 0.31, 0]].map(([ux, uy, r], i) => (
          <mesh key={i} position={[ux, uy, 0]} rotation={[0, 0, r]}>
            <cylinderGeometry args={[0.008, 0.008, 0.26, 6]} />
            <meshStandardMaterial color={i === 1 ? '#6b4f36' : '#333'} />
          </mesh>
        ))}
      </group>
      {/* Herbs on the window sill */}
      {[-2.6, -2.25, -1.9].map((px, i) => (
        <Plant key={px} position={[px, 1.35, -4.84]} scale={0.22} variant="small" seed={20 + i} potColor="#d0c8bc" solid={false} />
      ))}

      <Rug position={[SINK_X, 0, -3.8]} size={[1.6, 0.6]} color="#6d8a72" />
      <LightSwitch id="kitchen-pendants" position={[-4.91, 1.2, 1.8]} rotationY={Math.PI / 2} />
    </group>
  )
}
