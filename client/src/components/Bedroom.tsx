import { RoundedBox } from '@react-three/drei'
import { Solid } from './common/Solid'
import { Chair, CeilingLight, LightSwitch, PictureFrame, Plant, Rug, TableLamp } from './props'

const FRAME = '#3a4a5a'
const FRAME_DARK = '#2a3a4a'

function Bed() {
  return (
    <group position={[0, 0, -3]}>
      <Solid>
        <mesh castShadow receiveShadow position={[0, 0.22, 0]}>
          <boxGeometry args={[2.8, 0.3, 2.2]} />
          <meshStandardMaterial color="#4a5a6a" roughness={0.6} />
        </mesh>
        {[[-1.3, -1.0], [1.3, -1.0], [-1.3, 1.0], [1.3, 1.0]].map(([lx, lz], i) => (
          <mesh key={i} castShadow position={[lx, 0.04, lz]}>
            <cylinderGeometry args={[0.05, 0.05, 0.08, 8]} />
            <meshStandardMaterial color={FRAME_DARK} roughness={0.3} metalness={0.2} />
          </mesh>
        ))}
        {/* Upholstered headboard with vertical channels */}
        <RoundedBox args={[2.9, 1.35, 0.14]} radius={0.05} position={[0, 1.05, -1.17]} castShadow>
          <meshStandardMaterial color={FRAME} roughness={0.85} />
        </RoundedBox>
      </Solid>
      {[-1.05, -0.35, 0.35, 1.05].map((hx) => (
        <RoundedBox key={hx} args={[0.66, 1.15, 0.06]} radius={0.03} position={[hx, 1.07, -1.08]} castShadow>
          <meshStandardMaterial color="#44566a" roughness={0.9} />
        </RoundedBox>
      ))}
      {/* Mattress, duvet, pillows, throw */}
      <RoundedBox args={[2.6, 0.24, 2.0]} radius={0.06} position={[0, 0.48, 0.02]} castShadow receiveShadow>
        <meshStandardMaterial color="#f0f0f5" roughness={0.9} />
      </RoundedBox>
      <RoundedBox args={[2.66, 0.12, 1.5]} radius={0.05} position={[0, 0.6, 0.3]} castShadow receiveShadow>
        <meshStandardMaterial color="#dde8f0" roughness={0.95} />
      </RoundedBox>
      <RoundedBox args={[2.7, 0.14, 0.5]} radius={0.05} position={[0, 0.62, 0.72]} castShadow>
        <meshStandardMaterial color="#5f7f9f" roughness={0.95} />
      </RoundedBox>
      {[-0.62, 0.62].map((px) => (
        <RoundedBox key={px} args={[0.9, 0.2, 0.5]} radius={0.08} position={[px, 0.66, -0.68]} rotation={[0.25, 0, 0]} castShadow>
          <meshStandardMaterial color="#f7f7fb" roughness={0.85} />
        </RoundedBox>
      ))}
      {[-0.45, 0.45].map((px, i) => (
        <RoundedBox key={px} args={[0.5, 0.36, 0.13]} radius={0.06} position={[px, 0.78, -0.45]} rotation={[-0.3, 0, i ? -0.1 : 0.1]} castShadow>
          <meshStandardMaterial color="#a8d8ea" roughness={0.9} />
        </RoundedBox>
      ))}
    </group>
  )
}

function Nightstand({ x }: { x: number }) {
  return (
    <Solid position={[x, 0, -3.85]}>
      <mesh castShadow receiveShadow position={[0, 0.32, 0]}>
        <boxGeometry args={[0.55, 0.56, 0.45]} />
        <meshStandardMaterial color={FRAME} roughness={0.5} />
      </mesh>
      {[0.42, 0.2].map((y) => (
        <group key={y}>
          <mesh position={[0, y, 0.227]}>
            <boxGeometry args={[0.5, 0.2, 0.01]} />
            <meshStandardMaterial color="#44566a" roughness={0.5} />
          </mesh>
          <mesh position={[0, y, 0.24]}>
            <sphereGeometry args={[0.018, 10, 8]} />
            <meshStandardMaterial color="#c9b48e" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      ))}
      {[-0.22, 0.22].map((lx) => (
        <mesh key={lx} position={[lx, 0.02, 0]}>
          <boxGeometry args={[0.04, 0.04, 0.4]} />
          <meshStandardMaterial color={FRAME_DARK} />
        </mesh>
      ))}
    </Solid>
  )
}

function Wardrobe() {
  return (
    <Solid occluder position={[-3.5, 0, -4.5]}>
      <mesh castShadow receiveShadow position={[0, 1.55, 0]}>
        <boxGeometry args={[2.5, 2.9, 0.65]} />
        <meshStandardMaterial color="#2e3d4e" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.05, 0.02]}>
        <boxGeometry args={[2.46, 0.1, 0.62]} />
        <meshStandardMaterial color="#1a2535" roughness={0.5} />
      </mesh>
      <mesh position={[0, 3.03, 0.01]}>
        <boxGeometry args={[2.6, 0.06, 0.7]} />
        <meshStandardMaterial color="#263445" roughness={0.4} />
      </mesh>
      {[-0.625, 0.625].map((dx) => (
        <mesh key={dx} position={[dx, 1.6, 0.33]}>
          <boxGeometry args={[1.2, 2.7, 0.015]} />
          <meshStandardMaterial color="#34465a" roughness={0.35} />
        </mesh>
      ))}
      {[-0.06, 0.06].map((hx) => (
        <mesh key={hx} castShadow position={[hx, 1.5, 0.35]}>
          <boxGeometry args={[0.03, 0.5, 0.03]} />
          <meshStandardMaterial color="#8090a0" metalness={0.7} roughness={0.2} />
        </mesh>
      ))}
    </Solid>
  )
}

function Desk() {
  return (
    <group position={[3.2, 0, -4.6]}>
      <Solid>
        <mesh castShadow receiveShadow position={[0, 0.74, 0]}>
          <boxGeometry args={[1.4, 0.04, 0.6]} />
          <meshStandardMaterial color="#b9a27f" roughness={0.5} />
        </mesh>
        {[[-0.66, -0.26], [0.66, -0.26], [-0.66, 0.26], [0.66, 0.26]].map(([lx, lz], i) => (
          <mesh key={i} castShadow position={[lx, 0.36, lz]}>
            <boxGeometry args={[0.04, 0.72, 0.04]} />
            <meshStandardMaterial color="#2a2a2a" metalness={0.5} roughness={0.35} />
          </mesh>
        ))}
      </Solid>
      {/* Laptop */}
      <group position={[0.05, 0.76, 0.02]} rotation={[0, -0.15, 0]}>
        <mesh castShadow position={[0, 0.008, 0.05]}>
          <boxGeometry args={[0.34, 0.016, 0.24]} />
          <meshStandardMaterial color="#b8bcc2" metalness={0.7} roughness={0.3} />
        </mesh>
        <group position={[0, 0.016, -0.07]} rotation={[-0.3, 0, 0]}>
          <mesh castShadow position={[0, 0.11, 0]}>
            <boxGeometry args={[0.34, 0.22, 0.01]} />
            <meshStandardMaterial color="#b8bcc2" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.11, 0.006]}>
            <planeGeometry args={[0.31, 0.19]} />
            <meshStandardMaterial color="#20304a" emissive="#4a78c0" emissiveIntensity={0.7} />
          </mesh>
        </group>
      </group>
      {/* Pen cup, notebook, small plant */}
      <mesh castShadow position={[-0.5, 0.82, -0.12]}>
        <cylinderGeometry args={[0.04, 0.04, 0.12, 14]} />
        <meshStandardMaterial color="#2f4858" roughness={0.5} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[-0.5 + (i - 1) * 0.015, 0.9, -0.12]} rotation={[0, 0, (i - 1) * 0.15]}>
          <cylinderGeometry args={[0.005, 0.005, 0.14, 6]} />
          <meshStandardMaterial color={['#c0392b', '#222', '#2f6db5'][i]} />
        </mesh>
      ))}
      <mesh castShadow position={[0.48, 0.77, 0.1]} rotation={[0, 0.3, 0]}>
        <boxGeometry args={[0.2, 0.015, 0.27]} />
        <meshStandardMaterial color="#c49a4a" roughness={0.7} />
      </mesh>
      <Plant position={[-0.25, 0.76, -0.18]} scale={0.3} variant="small" seed={5} potColor="#f0f0f0" solid={false} />
    </group>
  )
}

function Dresser() {
  return (
    <group position={[4.66, 0, -1.2]} rotation={[0, -Math.PI / 2, 0]}>
      <Solid>
        <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
          <boxGeometry args={[1.5, 0.8, 0.5]} />
          <meshStandardMaterial color="#e6e1d8" roughness={0.5} />
        </mesh>
      </Solid>
      {[0.66, 0.42, 0.18].map((y) =>
        [-0.37, 0.37].map((dx) => (
          <group key={`${y}${dx}`}>
            <mesh position={[dx, y, 0.252]}>
              <boxGeometry args={[0.7, 0.2, 0.01]} />
              <meshStandardMaterial color="#f2eee6" roughness={0.45} />
            </mesh>
            <mesh position={[dx, y, 0.262]}>
              <boxGeometry args={[0.16, 0.02, 0.012]} />
              <meshStandardMaterial color="#b9a27f" metalness={0.7} roughness={0.3} />
            </mesh>
          </group>
        )),
      )}
      <mesh position={[0, 0.865, 0]}>
        <boxGeometry args={[1.54, 0.03, 0.52]} />
        <meshStandardMaterial color="#b9a27f" roughness={0.45} />
      </mesh>
      {/* Round mirror on the wall above */}
      <mesh position={[0, 1.75, -0.235]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 0.03, 40]} />
        <meshStandardMaterial color="#b9a27f" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.75, -0.218]}>
        <circleGeometry args={[0.42, 40]} />
        <meshStandardMaterial color="#dfe8ee" metalness={1} roughness={0.04} />
      </mesh>
      {/* Jewellery box, perfume, little vase */}
      <mesh castShadow position={[-0.45, 0.93, 0.05]}>
        <boxGeometry args={[0.22, 0.1, 0.15]} />
        <meshStandardMaterial color="#5f7f9f" roughness={0.5} />
      </mesh>
      <mesh castShadow position={[0.1, 0.94, 0.08]}>
        <cylinderGeometry args={[0.035, 0.035, 0.12, 12]} />
        <meshStandardMaterial color="#f3d9e2" transparent opacity={0.75} roughness={0.05} />
      </mesh>
      <mesh castShadow position={[0.45, 0.97, 0]}>
        <sphereGeometry args={[0.09, 16, 12]} />
        <meshStandardMaterial color="#e8f0f8" roughness={0.2} />
      </mesh>
      <mesh position={[0.45, 1.12, 0]}>
        <icosahedronGeometry args={[0.09, 1]} />
        <meshStandardMaterial color="#e5a0b8" roughness={0.8} flatShading />
      </mesh>
    </group>
  )
}

export function Bedroom({ x = 0 }: { x?: number }) {
  return (
    <group position={[x, 0, 0]}>
      <Rug position={[0, 0, -2.6]} size={[3.9, 3.2]} color="#7090b0" border="#4f6c89" />
      <Bed />
      <Nightstand x={-1.72} />
      <Nightstand x={1.72} />
      <TableLamp id="bedroom-lamp" position={[-1.72, 0.6, -3.85]} shadeColor="#e8f0f8" lightColor="#d4e6ff" intensity={1.4} height={0.45} />

      {/* Book + alarm clock on the right nightstand */}
      <mesh castShadow position={[1.62, 0.62, -3.82]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[0.24, 0.04, 0.17]} />
        <meshStandardMaterial color="#8a9aaa" roughness={0.6} />
      </mesh>
      <group position={[1.86, 0.65, -3.9]} rotation={[0, -0.3, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.15, 0.08, 0.07]} />
          <meshStandardMaterial color="#1e1e1e" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.036]}>
          <planeGeometry args={[0.12, 0.05]} />
          <meshStandardMaterial color="#300" emissive="#ff3b2f" emissiveIntensity={0.9} />
        </mesh>
      </group>

      {/* Bench at the foot of the bed */}
      <Solid position={[0, 0, -1.55]}>
        <RoundedBox args={[1.9, 0.12, 0.42]} radius={0.04} position={[0, 0.42, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#c9b48e" roughness={0.9} />
        </RoundedBox>
        {[[-0.88, -0.16], [0.88, -0.16], [-0.88, 0.16], [0.88, 0.16]].map(([lx, lz], i) => (
          <mesh key={i} castShadow position={[lx, 0.18, lz]}>
            <boxGeometry args={[0.04, 0.36, 0.04]} />
            <meshStandardMaterial color={FRAME_DARK} roughness={0.4} />
          </mesh>
        ))}
      </Solid>

      {/* Slippers */}
      {[-0.07, 0.07].map((sx, i) => (
        <RoundedBox key={sx} args={[0.1, 0.05, 0.26]} radius={0.025} position={[-1.85 + sx, 0.03, -2.45]} rotation={[0, 0.25 + i * 0.1, 0]} castShadow>
          <meshStandardMaterial color="#c8d8e8" roughness={1} />
        </RoundedBox>
      ))}

      <Wardrobe />
      <Desk />
      <Chair position={[3.2, 0, -3.95]} rotationY={Math.PI} color="#2a2a2a" seatColor="#a8d8ea" />
      <Dresser />
      <Plant position={[4.4, 0, 1.1]} variant="tall" seed={12} potColor="#3a4a5a" />

      <PictureFrame position={[0, 2.65, -4.9]} size={[1.6, 0.75]} seed={12} palette={['#dfe8ee', '#5f7f9f', '#a8d8ea', '#2a3a4a', '#f2e8cf']} frameColor="#f3f0ea" />
      <PictureFrame position={[-4.9, 2.3, -1.4]} rotationY={Math.PI / 2} size={[0.8, 1.0]} seed={10} palette={['#f4f1de', '#3d405b', '#81b29a', '#e07a5f']} />

      <CeilingLight id="bedroom-ceiling" position={[0, 5, -0.5]} lightColor="#e4efff" intensity={1.8} />
      <LightSwitch id="bedroom-ceiling" position={[-4.91, 1.2, 4.2]} rotationY={Math.PI / 2} />
    </group>
  )
}
