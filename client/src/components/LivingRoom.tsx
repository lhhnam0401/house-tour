import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { Solid } from './common/Solid'
import { Interactable } from './common/Interactable'
import { Bookshelf, CeilingLight, LightSwitch, PictureFrame, Plant, Rug, TableLamp, WallClock } from './props'
import { useToggle } from '../store'
import { playerState, sitAt } from '../systems/playerState'
import { tvTexture } from '../textures'

const FABRIC = '#7a6652'
const FABRIC_DARK = '#66543f'
const CUSHION = '#e8c47a'

/** Sofa centre (room-local) and facing: it faces the TV on the back wall (-z). */
const SOFA_Z = -0.3
const SEATS = [-0.95, 0, 0.95]

function Sofa({ x }: { x: number }) {
  return (
    <group position={[0, 0, SOFA_Z]} rotation={[0, Math.PI, 0]}>
      <Solid>
        {/* Legs */}
        {[[-1.4, -0.4], [1.4, -0.4], [-1.4, 0.4], [1.4, 0.4]].map(([lx, lz], i) => (
          <mesh key={i} castShadow position={[lx, 0.04, lz]}>
            <cylinderGeometry args={[0.03, 0.025, 0.08, 8]} />
            <meshStandardMaterial color="#3a2c20" roughness={0.5} />
          </mesh>
        ))}
        {/* Base */}
        <RoundedBox args={[3.0, 0.3, 1.0]} radius={0.05} position={[0, 0.23, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={FABRIC} roughness={0.95} />
        </RoundedBox>
        {/* Back rest */}
        <RoundedBox args={[3.0, 0.55, 0.22]} radius={0.06} position={[0, 0.63, -0.39]} castShadow receiveShadow>
          <meshStandardMaterial color={FABRIC} roughness={0.95} />
        </RoundedBox>
        {/* Arms */}
        {[-1, 1].map((s) => (
          <RoundedBox key={s} args={[0.2, 0.32, 1.0]} radius={0.06} position={[s * 1.4, 0.52, 0]} castShadow>
            <meshStandardMaterial color={FABRIC_DARK} roughness={0.95} />
          </RoundedBox>
        ))}
      </Solid>
      {/* Seat + back cushions */}
      {SEATS.map((sx) => (
        <group key={sx}>
          <RoundedBox args={[0.9, 0.14, 0.76]} radius={0.05} position={[sx, 0.45, 0.08]} castShadow>
            <meshStandardMaterial color={CUSHION} roughness={0.85} />
          </RoundedBox>
          <RoundedBox args={[0.88, 0.42, 0.16]} radius={0.06} position={[sx, 0.72, -0.24]} rotation={[-0.12, 0, 0]} castShadow>
            <meshStandardMaterial color={CUSHION} roughness={0.85} />
          </RoundedBox>
        </group>
      ))}
      {/* Throw pillows + blanket */}
      {[[-1.12, '#3d6b7d', 0.25], [1.12, '#c0643f', -0.3]].map(([px, col, rz]) => (
        <RoundedBox key={px as number} args={[0.42, 0.4, 0.12]} radius={0.05} position={[px as number, 0.74, -0.12]} rotation={[-0.2, 0, rz as number]} castShadow>
          <meshStandardMaterial color={col as string} roughness={0.9} />
        </RoundedBox>
      ))}
      <mesh castShadow position={[1.4, 0.69, 0.1]}>
        <boxGeometry args={[0.24, 0.03, 0.7]} />
        <meshStandardMaterial color="#d8d2c4" roughness={1} />
      </mesh>
      <mesh castShadow position={[1.52, 0.45, 0.1]}>
        <boxGeometry args={[0.03, 0.45, 0.7]} />
        <meshStandardMaterial color="#d8d2c4" roughness={1} />
      </mesh>

      <Interactable
        id="sofa"
        position={[0, 0.5, 0.2]}
        labels={['Sit on sofa', 'Sit on sofa']}
        radius={1.8}
        onInteract={() => {
          // Sit on the free seat closest to the man.
          const local = playerState.position.x - x
          const seat = SEATS.reduce((a, b) => (Math.abs(b + local) < Math.abs(a + local) ? b : a))
          // Sofa is rotated 180°, so seat local x flips sign in world space.
          sitAt(x - seat, SOFA_Z + 0.12, Math.PI)
        }}
      />
    </group>
  )
}

function Television() {
  const on = useToggle('tv')
  const screen = useRef<THREE.MeshStandardMaterial>(null!)
  const map = tvTexture()
  useFrame(({ clock }) => {
    // Slow drift so the picture feels alive.
    const picture = screen.current.emissiveMap
    if (picture) picture.offset.x = on ? Math.sin(clock.getElapsedTime() * 0.05) * 0.04 : 0
    screen.current.emissiveIntensity = on ? 0.55 + Math.sin(clock.getElapsedTime() * 3) * 0.03 : 0
  })
  return (
    <group position={[0, 0, -4.6]}>
      {/* Media console */}
      <Solid>
        <mesh castShadow receiveShadow position={[0, 0.33, 0]}>
          <boxGeometry args={[3, 0.46, 0.45]} />
          <meshStandardMaterial color="#2d2d2d" roughness={0.35} />
        </mesh>
        {[-1.4, 1.4].map((lx) => (
          <mesh key={lx} position={[lx, 0.05, 0]}>
            <boxGeometry args={[0.05, 0.1, 0.4]} />
            <meshStandardMaterial color="#1a1a1a" metalness={0.5} roughness={0.3} />
          </mesh>
        ))}
      </Solid>
      {[-1.05, -0.35, 0.35, 1.05].map((dx) => (
        <group key={dx}>
          <mesh position={[dx, 0.33, 0.228]}>
            <boxGeometry args={[0.66, 0.38, 0.01]} />
            <meshStandardMaterial color="#5a4632" roughness={0.6} />
          </mesh>
          <mesh position={[dx, 0.47, 0.236]}>
            <boxGeometry args={[0.18, 0.015, 0.01]} />
            <meshStandardMaterial color="#c9b48e" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      ))}
      {/* Decor on the console */}
      <mesh castShadow position={[-1.1, 0.7, 0]}>
        <cylinderGeometry args={[0.07, 0.1, 0.28, 16]} />
        <meshStandardMaterial color="#e8e0d2" roughness={0.4} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} castShadow position={[1.1, 0.585 + i * 0.04, 0]} rotation={[0, i * 0.2, 0]}>
          <boxGeometry args={[0.3 - i * 0.03, 0.04, 0.22]} />
          <meshStandardMaterial color={['#33658a', '#c49a4a', '#7b2d26'][i]} roughness={0.7} />
        </mesh>
      ))}
      {/* Soundbar */}
      <mesh castShadow position={[0, 0.6, 0.02]}>
        <boxGeometry args={[1.1, 0.07, 0.1]} />
        <meshStandardMaterial color="#151515" roughness={0.5} />
      </mesh>
      {/* Wall-mounted TV */}
      <mesh position={[0, 1.55, -0.24]}>
        <boxGeometry args={[2.3, 1.32, 0.05]} />
        <meshStandardMaterial color="#0c0c0c" roughness={0.2} metalness={0.6} />
      </mesh>
      <mesh position={[0, 1.55, -0.21]}>
        <planeGeometry args={[2.22, 1.24]} />
        <meshStandardMaterial
          ref={screen}
          color="#07080b"
          emissive="#ffffff"
          emissiveMap={map}
          emissiveIntensity={0}
          roughness={0.15}
          metalness={0.3}
        />
      </mesh>
      <Interactable id="tv" position={[0, 0.8, 0.6]} labels={['Turn on TV', 'Turn off TV']} radius={1.8} />
    </group>
  )
}

function CoffeeTable() {
  return (
    <group position={[0, 0, -2.05]}>
      <Solid>
        <RoundedBox args={[1.3, 0.06, 0.7]} radius={0.02} position={[0, 0.4, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#6b5238" roughness={0.35} />
        </RoundedBox>
        <mesh castShadow receiveShadow position={[0, 0.12, 0]}>
          <boxGeometry args={[1.18, 0.03, 0.58]} />
          <meshStandardMaterial color="#5a4630" roughness={0.5} />
        </mesh>
        {[[-0.58, -0.28], [0.58, -0.28], [-0.58, 0.28], [0.58, 0.28]].map(([lx, lz], i) => (
          <mesh key={i} castShadow position={[lx, 0.19, lz]}>
            <boxGeometry args={[0.05, 0.38, 0.05]} />
            <meshStandardMaterial color="#3e3022" roughness={0.6} />
          </mesh>
        ))}
      </Solid>
      {/* Books, mug, candle, remote */}
      {[0, 1].map((i) => (
        <mesh key={i} castShadow position={[-0.3, 0.45 + i * 0.035, 0.05]} rotation={[0, 0.3 - i * 0.4, 0]}>
          <boxGeometry args={[0.32, 0.035, 0.24]} />
          <meshStandardMaterial color={i ? '#e0d3b8' : '#2f4858'} roughness={0.7} />
        </mesh>
      ))}
      <mesh castShadow position={[0.25, 0.48, -0.1]}>
        <cylinderGeometry args={[0.045, 0.04, 0.1, 16]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.3} />
      </mesh>
      <mesh position={[0.3, 0.475, -0.1]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.028, 0.008, 6, 12]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.3} />
      </mesh>
      <mesh castShadow position={[0.45, 0.48, 0.15]}>
        <cylinderGeometry args={[0.05, 0.05, 0.1, 16]} />
        <meshStandardMaterial color="#efe7d6" roughness={0.6} />
      </mesh>
      <mesh position={[0.45, 0.545, 0.15]}>
        <sphereGeometry args={[0.012, 8, 6]} />
        <meshStandardMaterial color="#ffcf70" emissive="#ffb040" emissiveIntensity={2} />
      </mesh>
      <mesh castShadow position={[0.05, 0.44, 0.2]} rotation={[0, 0.5, 0]}>
        <boxGeometry args={[0.05, 0.02, 0.18]} />
        <meshStandardMaterial color="#1b1b1b" roughness={0.4} />
      </mesh>
    </group>
  )
}

function Armchair() {
  // By the window, angled towards the coffee table.
  return (
    <Solid position={[-3.4, 0, -1.7]} rotation={[0, Math.PI / 2 + 0.25, 0]}>
      {[[-0.38, -0.35], [0.38, -0.35], [-0.38, 0.35], [0.38, 0.35]].map(([lx, lz], i) => (
        <mesh key={i} castShadow position={[lx, 0.06, lz]}>
          <cylinderGeometry args={[0.025, 0.02, 0.12, 8]} />
          <meshStandardMaterial color="#3a2c20" roughness={0.5} />
        </mesh>
      ))}
      <RoundedBox args={[0.9, 0.3, 0.85]} radius={0.06} position={[0, 0.27, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#3d6b7d" roughness={0.95} />
      </RoundedBox>
      <RoundedBox args={[0.9, 0.55, 0.18]} radius={0.06} position={[0, 0.67, -0.34]} castShadow>
        <meshStandardMaterial color="#3d6b7d" roughness={0.95} />
      </RoundedBox>
      {[-1, 1].map((s) => (
        <RoundedBox key={s} args={[0.14, 0.26, 0.8]} radius={0.05} position={[s * 0.42, 0.53, 0]} castShadow>
          <meshStandardMaterial color="#335a69" roughness={0.95} />
        </RoundedBox>
      ))}
      <RoundedBox args={[0.66, 0.1, 0.62]} radius={0.04} position={[0, 0.46, 0.06]} castShadow>
        <meshStandardMaterial color="#4a7d90" roughness={0.9} />
      </RoundedBox>
    </Solid>
  )
}

function FloorLamp() {
  const on = useToggle('living-floor-lamp')
  const light = useRef<THREE.PointLight>(null!)
  useFrame(({ clock }) => {
    light.current.intensity = on ? 1.5 + Math.sin(clock.getElapsedTime() * 0.8) * 0.12 : 0
  })
  return (
    <group position={[-4.3, 0, -3.2]}>
      <Solid>
        <mesh castShadow position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.18, 0.2, 0.04, 24]} />
          <meshStandardMaterial color="#2a2a2a" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh castShadow position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 1.8, 8]} />
          <meshStandardMaterial color="#b8a070" metalness={0.8} roughness={0.2} />
        </mesh>
      </Solid>
      <mesh position={[0, 1.85, 0]}>
        <cylinderGeometry args={[0.2, 0.3, 0.36, 24, 1, true]} />
        <meshStandardMaterial
          color="#e8d8a0"
          emissive="#ffd580"
          emissiveIntensity={on ? 0.6 : 0}
          side={THREE.DoubleSide}
          roughness={0.7}
        />
      </mesh>
      <pointLight ref={light} position={[0, 1.75, 0]} color="#ffd580" intensity={1.5} distance={7} />
      <Interactable id="living-floor-lamp" position={[0, 1, 0]} labels={['Turn on lamp', 'Turn off lamp']} radius={1.4} />
    </group>
  )
}

export function LivingRoom({ x = 0 }: { x?: number }) {
  return (
    <group position={[x, 0, 0]}>
      <Rug position={[0, 0, -1.5]} size={[4.2, 3.6]} color="#c8a87a" border="#8f6f4b" />

      <Sofa x={x} />
      <CoffeeTable />
      <Television />
      <Armchair />
      <FloorLamp />

      {/* Side table + lamp by the sofa */}
      <Solid position={[1.9, 0, SOFA_Z]}>
        <mesh castShadow receiveShadow position={[0, 0.52, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.04, 24]} />
          <meshStandardMaterial color="#6b5238" roughness={0.4} />
        </mesh>
        <mesh castShadow position={[0, 0.26, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.5, 8]} />
          <meshStandardMaterial color="#2a2a2a" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh castShadow position={[0, 0.01, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.02, 20]} />
          <meshStandardMaterial color="#2a2a2a" metalness={0.6} roughness={0.3} />
        </mesh>
      </Solid>
      <TableLamp id="living-table-lamp" position={[1.9, 0.54, SOFA_Z]} />

      <Bookshelf position={[4.72, 0, -2.2]} rotationY={-Math.PI / 2} width={2} height={2.3} seed={4} />
      <Plant position={[4.2, 0, -4.3]} scale={1.15} seed={2} />
      <Plant position={[-4.35, 0, 0.9]} variant="tall" seed={8} potColor="#d8d2c6" />

      {/* Art and clock */}
      <PictureFrame position={[-3.0, 2.5, -4.9]} size={[1.1, 0.8]} seed={3} palette={['#efe7da', '#c86b4a', '#2f4858', '#d9b26f']} />
      <PictureFrame position={[3.1, 2.7, -4.9]} size={[0.7, 0.9]} seed={7} palette={['#20303f', '#86bbd8', '#f2e8cf', '#e07a5f']} frameColor="#c9b48e" />
      <PictureFrame position={[4.9, 2.9, -2.2]} rotationY={-Math.PI / 2} size={[1.4, 0.7]} seed={4} palette={['#f4f1de', '#81b29a', '#3d405b', '#f2cc8f', '#e07a5f']} />
      <WallClock position={[-4.9, 2.7, 2.4]} rotationY={Math.PI / 2} />

      <CeilingLight id="living-ceiling" position={[0, 5, -1.2]} kind="drum" color="#d9c9a6" />
      <LightSwitch id="living-ceiling" position={[4.91, 1.2, 1.9]} rotationY={-Math.PI / 2} />
    </group>
  )
}
