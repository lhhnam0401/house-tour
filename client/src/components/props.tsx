import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Instance, Instances } from '@react-three/drei'
import * as THREE from 'three'
import { Interactable } from './common/Interactable'
import { Solid } from './common/Solid'
import { useToggle } from '../store'
import { paintingTexture } from '../textures'

type Vec3 = [number, number, number]

function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const BOOK_COLORS = ['#7b2d26', '#2f4858', '#c49a4a', '#33658a', '#86bbd8', '#55443d', '#a23e48', '#e0d3b8', '#3c6e47', '#1d1d1f']

/* ── Plants ─────────────────────────────────────────────── */

interface PlantProps {
  position: Vec3
  scale?: number
  potColor?: string
  variant?: 'bush' | 'tall' | 'small'
  seed?: number
  solid?: boolean
}

export function Plant({ position, scale = 1, potColor = '#b06040', variant = 'bush', seed = 3, solid = true }: PlantProps) {
  const leaves = useMemo(() => {
    const r = rng(seed * 7 + 11)
    if (variant === 'tall') {
      return Array.from({ length: 9 }, (_, i) => ({
        pos: [(r() - 0.5) * 0.18, 0.45 + r() * 0.15, (r() - 0.5) * 0.18] as Vec3,
        rot: [(r() - 0.5) * 0.5, (i / 9) * Math.PI * 2, (r() - 0.5) * 0.5] as Vec3,
        h: 0.55 + r() * 0.45,
        color: `hsl(${105 + r() * 25}, ${40 + r() * 15}%, ${22 + r() * 12}%)`,
      }))
    }
    const n = variant === 'small' ? 5 : 8
    return Array.from({ length: n }, (_, i) => ({
      pos: [Math.sin(i * 2.4) * 0.2 * r(), 0.55 + i * (variant === 'small' ? 0.03 : 0.11), Math.cos(i * 2.4) * 0.2 * r()] as Vec3,
      rot: [0, 0, 0] as Vec3,
      h: (variant === 'small' ? 0.12 : 0.24) - i * 0.012,
      color: `hsl(${118 + r() * 30}, ${42 + r() * 15}%, ${26 + r() * 14}%)`,
    }))
  }, [variant, seed])

  const body = (
    <group position={position} scale={scale}>
      {/* Pot, rim, soil */}
      <mesh castShadow receiveShadow position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.22, 0.17, 0.44, 20]} />
        <meshStandardMaterial color={potColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.44, 0]}>
        <torusGeometry args={[0.215, 0.02, 8, 24]} />
        <meshStandardMaterial color={potColor} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.43, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.2, 20]} />
        <meshStandardMaterial color="#3b2a1e" roughness={1} />
      </mesh>
      {variant === 'tall'
        ? leaves.map((l, i) => (
            <mesh key={i} castShadow position={[l.pos[0], 0.42 + l.h / 2, l.pos[2]]} rotation={l.rot}>
              <boxGeometry args={[0.07, l.h, 0.012]} />
              <meshStandardMaterial color={l.color} roughness={0.8} />
            </mesh>
          ))
        : leaves.map((l, i) => (
            <mesh key={i} castShadow position={l.pos} scale={[1, 0.85, 1]}>
              <icosahedronGeometry args={[l.h, 1]} />
              <meshStandardMaterial color={l.color} roughness={0.85} flatShading />
            </mesh>
          ))}
    </group>
  )
  return solid ? <Solid>{body}</Solid> : body
}

/* ── Picture frame ──────────────────────────────────────── */

interface FrameProps {
  position: Vec3
  rotationY?: number
  size: [number, number]
  seed: number
  palette: string[]
  frameColor?: string
}

export function PictureFrame({ position, rotationY = 0, size: [w, h], seed, palette, frameColor = '#2a2420' }: FrameProps) {
  const map = paintingTexture(seed, palette)
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh castShadow>
        <boxGeometry args={[w + 0.08, h + 0.08, 0.04]} />
        <meshStandardMaterial color={frameColor} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.021]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial color="#f6f3ec" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.022]}>
        <planeGeometry args={[w * 0.84, h * 0.84]} />
        <meshStandardMaterial map={map} roughness={0.7} />
      </mesh>
    </group>
  )
}

/* ── Bookshelf ──────────────────────────────────────────── */

interface ShelfProps {
  position: Vec3
  rotationY?: number
  width?: number
  height?: number
  depth?: number
  shelves?: number
  color?: string
  seed?: number
}

export function Bookshelf({ position, rotationY = 0, width = 1.8, height = 2.2, depth = 0.38, shelves = 5, color = '#5a4632', seed = 1 }: ShelfProps) {
  const gap = (height - 0.1) / shelves
  const books = useMemo(() => {
    const r = rng(seed * 31 + 5)
    const list: { pos: Vec3; scale: Vec3; rot: number; color: string }[] = []
    for (let s = 0; s < shelves; s++) {
      const y0 = 0.06 + s * gap + 0.02
      let x = -width / 2 + 0.06 + r() * 0.1
      while (x < width / 2 - 0.12) {
        if (r() < 0.08) {
          x += 0.15 + r() * 0.2 // gap for an ornament / breathing room
          continue
        }
        const bw = 0.03 + r() * 0.035
        const bh = Math.min(gap - 0.05, 0.18 + r() * 0.14)
        const bd = depth * (0.7 + r() * 0.2)
        const lean = r() < 0.06 ? 0.25 : 0
        list.push({
          pos: [x + bw / 2, y0 + bh / 2, -depth / 2 + bd / 2 + 0.02],
          scale: [bw, bh, bd],
          rot: lean,
          color: BOOK_COLORS[Math.floor(r() * BOOK_COLORS.length)],
        })
        x += bw + 0.004 + (lean ? 0.06 : 0)
      }
    }
    return list
  }, [seed, shelves, gap, width, depth])

  return (
    <Solid occluder position={position} rotation={[0, rotationY, 0]}>
      {/* Carcass */}
      {[-1, 1].map((s) => (
        <mesh key={s} castShadow receiveShadow position={[s * (width / 2 - 0.02), height / 2, 0]}>
          <boxGeometry args={[0.04, height, depth]} />
          <meshStandardMaterial color={color} roughness={0.6} />
        </mesh>
      ))}
      <mesh receiveShadow position={[0, height / 2, -depth / 2 + 0.01]}>
        <boxGeometry args={[width, height, 0.02]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      {Array.from({ length: shelves + 1 }, (_, s) => (
        <mesh key={s} castShadow receiveShadow position={[0, 0.04 + s * gap, 0]}>
          <boxGeometry args={[width - 0.04, 0.035, depth]} />
          <meshStandardMaterial color={color} roughness={0.6} />
        </mesh>
      ))}
      {/* Books: one draw call */}
      <Instances limit={books.length} castShadow receiveShadow>
        <boxGeometry />
        <meshStandardMaterial roughness={0.75} />
        {books.map((b, i) => (
          <Instance key={i} position={b.pos} scale={b.scale} rotation={[0, 0, b.rot]} color={b.color} />
        ))}
      </Instances>
    </Solid>
  )
}

/* ── Dining / desk chair ────────────────────────────────── */

interface ChairProps {
  position: Vec3
  rotationY?: number
  color?: string
  seatColor?: string
}

/** Faces +z (sit facing +z). */
export function Chair({ position, rotationY = 0, color = '#6b4f36', seatColor = '#d8cbb5' }: ChairProps) {
  return (
    <Solid position={position} rotation={[0, rotationY, 0]}>
      {[[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].map(([x, z], i) => (
        <mesh key={i} castShadow position={[x, 0.22, z]}>
          <boxGeometry args={[0.04, 0.44, 0.04]} />
          <meshStandardMaterial color={color} roughness={0.55} />
        </mesh>
      ))}
      <mesh castShadow receiveShadow position={[0, 0.46, 0]}>
        <boxGeometry args={[0.44, 0.05, 0.44]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      <mesh castShadow position={[0, 0.5, 0.01]}>
        <boxGeometry args={[0.4, 0.04, 0.4]} />
        <meshStandardMaterial color={seatColor} roughness={0.95} />
      </mesh>
      {[-0.19, 0.19].map((x) => (
        <mesh key={x} castShadow position={[x, 0.72, -0.2]}>
          <boxGeometry args={[0.04, 0.48, 0.04]} />
          <meshStandardMaterial color={color} roughness={0.55} />
        </mesh>
      ))}
      {[0.62, 0.78, 0.92].map((y) => (
        <mesh key={y} castShadow position={[0, y, -0.2]}>
          <boxGeometry args={[0.36, 0.05, 0.025]} />
          <meshStandardMaterial color={color} roughness={0.55} />
        </mesh>
      ))}
    </Solid>
  )
}

/* ── Lighting fixtures ──────────────────────────────────── */

interface TableLampProps {
  id: string
  position: Vec3
  shadeColor?: string
  baseColor?: string
  lightColor?: string
  intensity?: number
  height?: number
}

export function TableLamp({ id, position, shadeColor = '#efe6d2', baseColor = '#8c7a64', lightColor = '#ffd9a0', intensity = 1.6, height = 0.55 }: TableLampProps) {
  const on = useToggle(id)
  return (
    <group position={position}>
      <mesh castShadow position={[0, 0.08, 0]}>
        <sphereGeometry args={[0.09, 16, 12]} />
        <meshStandardMaterial color={baseColor} roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[0.012, 0.012, height, 8]} />
        <meshStandardMaterial color="#b8a070" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, height, 0]}>
        <cylinderGeometry args={[0.12, 0.17, 0.22, 24, 1, true]} />
        <meshStandardMaterial
          color={shadeColor}
          emissive={lightColor}
          emissiveIntensity={on ? 0.7 : 0}
          side={THREE.DoubleSide}
          roughness={0.8}
        />
      </mesh>
      <pointLight position={[0, height - 0.02, 0]} color={lightColor} intensity={on ? intensity : 0} distance={4.5} />
      <Interactable id={id} position={[0, 0.4, 0]} labels={['Turn on lamp', 'Turn off lamp']} radius={1.3} />
    </group>
  )
}

interface CeilingLightProps {
  id: string
  position: Vec3
  kind?: 'disc' | 'drum'
  color?: string
  lightColor?: string
  intensity?: number
  distance?: number
}

export function CeilingLight({ id, position, kind = 'disc', color = '#f2f2f2', lightColor = '#fff1dc', intensity = 2.2, distance = 9 }: CeilingLightProps) {
  const on = useToggle(id)
  return (
    <group position={position}>
      {kind === 'disc' ? (
        <>
          <mesh position={[0, -0.03, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.06, 32]} />
            <meshStandardMaterial color={color} roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.061, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.33, 32]} />
            <meshStandardMaterial color="#ffffff" emissive={lightColor} emissiveIntensity={on ? 1.4 : 0.02} />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[0, -0.4, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.8, 6]} />
            <meshStandardMaterial color="#444" />
          </mesh>
          <mesh position={[0, -0.92, 0]}>
            <cylinderGeometry args={[0.32, 0.32, 0.3, 32, 1, true]} />
            <meshStandardMaterial color={color} emissive={lightColor} emissiveIntensity={on ? 0.5 : 0} side={THREE.DoubleSide} roughness={0.9} />
          </mesh>
          <mesh position={[0, -1.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.3, 32]} />
            <meshStandardMaterial color="#fff" emissive={lightColor} emissiveIntensity={on ? 1.2 : 0} transparent opacity={0.9} />
          </mesh>
        </>
      )}
      <pointLight
        position={[0, kind === 'disc' ? -0.3 : -1.15, 0]}
        color={lightColor}
        intensity={on ? intensity : 0}
        distance={distance}
      />
    </group>
  )
}

interface SwitchProps {
  /** Toggle id of the light this switch controls. */
  id: string
  position: Vec3
  /** Rotation so the plate's +z faces into the room. */
  rotationY?: number
}

export function LightSwitch({ id, position, rotationY = 0 }: SwitchProps) {
  const on = useToggle(id)
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh>
        <boxGeometry args={[0.08, 0.12, 0.012]} />
        <meshStandardMaterial color="#f7f7f5" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.01]} rotation={[on ? -0.25 : 0.25, 0, 0]}>
        <boxGeometry args={[0.032, 0.055, 0.016]} />
        <meshStandardMaterial color="#ffffff" roughness={0.25} />
      </mesh>
      <Interactable id={id} position={[0, 0, 0.3]} labels={['Turn on lights', 'Turn off lights']} radius={1.2} />
    </group>
  )
}

/* ── Rug ────────────────────────────────────────────────── */

interface RugProps {
  position: Vec3
  size: [number, number]
  color: string
  border?: string
  rotationY?: number
}

export function Rug({ position, size: [w, d], color, border, rotationY = 0 }: RugProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial color={border ?? color} roughness={1} />
      </mesh>
      {border && (
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
          <planeGeometry args={[w - 0.25, d - 0.25]} />
          <meshStandardMaterial color={color} roughness={1} />
        </mesh>
      )}
    </group>
  )
}

/* ── Wall clock showing the real time ───────────────────── */

export function WallClock({ position, rotationY = 0 }: { position: Vec3; rotationY?: number }) {
  const hour = useRef<THREE.Group>(null!)
  const minute = useRef<THREE.Group>(null!)
  const second = useRef<THREE.Group>(null!)

  useFrame(() => {
    const now = new Date()
    const s = now.getSeconds() + now.getMilliseconds() / 1000
    const m = now.getMinutes() + s / 60
    const h = (now.getHours() % 12) + m / 60
    second.current.rotation.z = -(s / 60) * Math.PI * 2
    minute.current.rotation.z = -(m / 60) * Math.PI * 2
    hour.current.rotation.z = -(h / 12) * Math.PI * 2
  })

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.04, 40]} />
        <meshStandardMaterial color="#2b2b2b" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.021]}>
        <circleGeometry args={[0.21, 40]} />
        <meshStandardMaterial color="#f5f1e8" roughness={0.8} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[Math.sin((i / 12) * Math.PI * 2) * 0.18, Math.cos((i / 12) * Math.PI * 2) * 0.18, 0.024]} rotation={[0, 0, -(i / 12) * Math.PI * 2]}>
          <boxGeometry args={[0.008, i % 3 === 0 ? 0.04 : 0.02, 0.004]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      ))}
      <group ref={hour} position={[0, 0, 0.03]}>
        <mesh position={[0, 0.055, 0]}>
          <boxGeometry args={[0.016, 0.11, 0.004]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      </group>
      <group ref={minute} position={[0, 0, 0.034]}>
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[0.01, 0.16, 0.004]} />
          <meshStandardMaterial color="#222" />
        </mesh>
      </group>
      <group ref={second} position={[0, 0, 0.038]}>
        <mesh position={[0, 0.07, 0]}>
          <boxGeometry args={[0.004, 0.18, 0.003]} />
          <meshStandardMaterial color="#c0392b" />
        </mesh>
      </group>
    </group>
  )
}
