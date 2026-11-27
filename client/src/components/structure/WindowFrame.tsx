import { useMemo } from 'react'
import * as THREE from 'three'
import { TRIM_COLOR, WALL_THICKNESS, type WindowSpec } from '../../rooms'

const T = WALL_THICKNESS
const FRAME = 0.06

/** Curtain panel with soft vertical folds. */
function useCurtainGeometry(width: number, height: number) {
  return useMemo(() => {
    const geo = new THREE.PlaneGeometry(width, height, 24, 1)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) / width + 0.5
      pos.setZ(i, Math.sin(u * Math.PI * 7) * 0.035)
    }
    geo.computeVertexNormals()
    return geo
  }, [width, height])
}

interface Props {
  spec: WindowSpec
  /** Centre of the opening in wall-local space. */
  position: [number, number, number]
}

/** Glass, frame, mullions, sill, optional curtains and the daylight it lets in. */
export function WindowFrame({ spec, position }: Props) {
  const { width: w, height: h, frosted, curtains, glow } = spec
  const rodY = h / 2 + 0.2
  const curtainLength = spec.sill + h + 0.2 - 0.03
  const curtainGeo = useCurtainGeometry(0.62, curtainLength)

  return (
    <group position={position}>
      {/* Glass */}
      <mesh>
        <boxGeometry args={[w, h, 0.02]} />
        <meshStandardMaterial
          color={frosted ? '#eef4fa' : '#cfe4f4'}
          emissive={glow}
          emissiveIntensity={frosted ? 0.55 : 0.4}
          roughness={frosted ? 0.6 : 0.05}
          metalness={0.1}
          transparent
          opacity={frosted ? 0.92 : 0.8}
        />
      </mesh>

      {/* Frame */}
      {[-1, 1].map((s) => (
        <mesh key={`v${s}`} position={[s * (w / 2 - FRAME / 2), 0, 0]}>
          <boxGeometry args={[FRAME, h, T + 0.03]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.5} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`h${s}`} position={[0, s * (h / 2 - FRAME / 2), 0]}>
          <boxGeometry args={[w, FRAME, T + 0.03]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.5} />
        </mesh>
      ))}

      {/* Mullions */}
      {!frosted && (
        <>
          <mesh>
            <boxGeometry args={[0.035, h, 0.04]} />
            <meshStandardMaterial color={TRIM_COLOR} roughness={0.5} />
          </mesh>
          <mesh position={[0, h * 0.18, 0]}>
            <boxGeometry args={[w, 0.035, 0.04]} />
            <meshStandardMaterial color={TRIM_COLOR} roughness={0.5} />
          </mesh>
        </>
      )}

      {/* Interior sill + apron + casing */}
      <mesh castShadow position={[0, -h / 2 - 0.02, T / 2 + 0.07]}>
        <boxGeometry args={[w + 0.24, 0.04, 0.17]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.45} />
      </mesh>
      <mesh position={[0, -h / 2 - 0.09, T / 2 + 0.012]}>
        <boxGeometry args={[w + 0.12, 0.1, 0.024]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.5} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={`c${s}`} position={[s * (w / 2 + 0.04), 0.02, T / 2 + 0.012]}>
          <boxGeometry args={[0.08, h + 0.04, 0.024]} />
          <meshStandardMaterial color={TRIM_COLOR} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, h / 2 + 0.045, T / 2 + 0.012]}>
        <boxGeometry args={[w + 0.2, 0.09, 0.028]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.5} />
      </mesh>

      {/* Curtains, pulled open to the sides */}
      {curtains && (
        <>
          <mesh position={[0, rodY, T / 2 + 0.14]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.015, 0.015, w + 0.9, 8]} />
            <meshStandardMaterial color="#6b6258" metalness={0.6} roughness={0.3} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh
              key={`cu${s}`}
              geometry={curtainGeo}
              castShadow
              position={[s * (w / 2 + 0.16), rodY - curtainLength / 2, T / 2 + 0.12]}
            >
              <meshStandardMaterial color={curtains} roughness={0.95} side={THREE.DoubleSide} />
            </mesh>
          ))}
        </>
      )}

      {/* Daylight spilling in (rect area lights emit along their local -z) */}
      <rectAreaLight
        position={[0, 0, T / 2 + 0.05]}
        rotation={[0, Math.PI, 0]}
        width={w}
        height={h}
        color={glow}
        intensity={frosted ? 1.6 : 2.2}
      />
    </group>
  )
}
