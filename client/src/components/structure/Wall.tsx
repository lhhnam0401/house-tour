import { useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import { Solid } from '../common/Solid'
import { WindowFrame } from './WindowFrame'
import { plasterTexture } from '../../textures'
import { TRIM_COLOR, WALL_HEIGHT, WALL_THICKNESS, type WindowSpec } from '../../rooms'

export interface Opening {
  kind: 'door' | 'window'
  /** Centre along the wall (local x). */
  at: number
  width: number
  bottom: number
  top: number
  window?: WindowSpec
}

interface Props {
  /** Centre of the wall's footprint, at floor level. */
  position: [number, number, number]
  /** Local +z must face the room this wall belongs to. */
  rotationY?: number
  length: number
  color: string
  openings?: Opening[]
  /** Which faces get baseboards, crown moulding and door casings. */
  trim?: 'front' | 'both'
  /** Shorten the trim at both ends (so it stops at the adjoining walls). */
  trimInset?: number
  /** Extra things in wall-local space (e.g. a hinged door). */
  children?: ReactNode
}

const T = WALL_THICKNESS
const H = WALL_HEIGHT

interface Seg {
  x0: number
  x1: number
  y0: number
  y1: number
}

export function Wall({ position, rotationY = 0, length, color, openings = [], trim = 'front', trimInset = 0, children }: Props) {
  const { segments, floorSpans } = useMemo(() => {
    const sorted = [...openings].sort((a, b) => a.at - b.at)
    const segs: Seg[] = []
    const spans: [number, number][] = []
    let cursor = -length / 2
    let spanStart = -length / 2 + trimInset
    for (const op of sorted) {
      const l = op.at - op.width / 2
      const r = op.at + op.width / 2
      if (l > cursor) segs.push({ x0: cursor, x1: l, y0: 0, y1: H })
      if (op.bottom > 0) segs.push({ x0: l, x1: r, y0: 0, y1: op.bottom })
      if (op.top < H) segs.push({ x0: l, x1: r, y0: op.top, y1: H })
      if (op.kind === 'door') {
        spans.push([spanStart, l - 0.08])
        spanStart = r + 0.08
      }
      cursor = r
    }
    if (cursor < length / 2) segs.push({ x0: cursor, x1: length / 2, y0: 0, y1: H })
    spans.push([spanStart, length / 2 - trimInset])
    return { segments: segs, floorSpans: spans.filter(([a, b]) => b - a > 0.02) }
  }, [openings, length, trimInset])

  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color, map: plasterTexture(), roughness: 0.92 }),
    [color],
  )
  const trimMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: TRIM_COLOR, roughness: 0.5 }), [])

  const faces = trim === 'both' ? [1, -1] : [1]
  const inner = length - trimInset * 2

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {segments.map((s, i) => (
        <Solid key={i} occluder>
          <mesh
            receiveShadow
            material={material}
            position={[(s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, 0]}
          >
            <boxGeometry args={[s.x1 - s.x0, s.y1 - s.y0, T]} />
          </mesh>
        </Solid>
      ))}

      {faces.map((side) => (
        <group key={side} position={[0, 0, side * (T / 2)]}>
          {/* Baseboards */}
          {floorSpans.map(([a, b], i) => (
            <mesh key={i} material={trimMaterial} position={[(a + b) / 2, 0.06, side * 0.012]}>
              <boxGeometry args={[b - a, 0.12, 0.024]} />
            </mesh>
          ))}
          {/* Crown moulding */}
          <mesh material={trimMaterial} position={[0, H - 0.05, side * 0.02]}>
            <boxGeometry args={[inner, 0.1, 0.04]} />
          </mesh>
          <mesh material={trimMaterial} position={[0, H - 0.115, side * 0.008]}>
            <boxGeometry args={[inner, 0.03, 0.016]} />
          </mesh>
          {/* Door casings */}
          {openings
            .filter((o) => o.kind === 'door')
            .map((o, i) => (
              <group key={i} position={[o.at, 0, side * 0.012]}>
                {[-1, 1].map((s) => (
                  <mesh key={s} material={trimMaterial} position={[s * (o.width / 2 + 0.04), o.top / 2, 0]}>
                    <boxGeometry args={[0.08, o.top, 0.024]} />
                  </mesh>
                ))}
                <mesh material={trimMaterial} position={[0, o.top + 0.045, 0]}>
                  <boxGeometry args={[o.width + 0.2, 0.09, 0.028]} />
                </mesh>
              </group>
            ))}
        </group>
      ))}

      {openings.map((o, i) =>
        o.kind === 'door' ? (
          <group key={i} position={[o.at, 0, 0]}>
            {/* Jamb linings */}
            {[-1, 1].map((s) => (
              <mesh key={s} material={trimMaterial} position={[s * (o.width / 2 - 0.01), o.top / 2, 0]}>
                <boxGeometry args={[0.02, o.top, T + 0.004]} />
              </mesh>
            ))}
            <mesh material={trimMaterial} position={[0, o.top - 0.01, 0]}>
              <boxGeometry args={[o.width, 0.02, T + 0.004]} />
            </mesh>
            {/* Threshold */}
            <mesh receiveShadow position={[0, 0.006, 0]}>
              <boxGeometry args={[o.width, 0.012, T + 0.06]} />
              <meshStandardMaterial color="#8a7a66" roughness={0.5} />
            </mesh>
          </group>
        ) : (
          o.window && (
            <WindowFrame
              key={i}
              spec={o.window}
              position={[o.at, (o.bottom + o.top) / 2, 0]}
            />
          )
        ),
      )}

      {children}
    </group>
  )
}
