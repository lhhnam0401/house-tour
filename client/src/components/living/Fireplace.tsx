import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useToggle } from '../../store'
import { useLivingMaterials } from './materialsContext'
import { Glow } from './Decals'
import { flicker } from './flicker'
import { emberStones, layoutFlames } from './scatter'
import { BACK_WALL_Z, MEDIA_FRONT_Z, FIREBOX, FIRE } from './layout'

/** Top of the firebox liner floor, where the stone bed sits. */
const BED_Y = FIREBOX.y0 + 0.01

/** Linear fire: stone bed with embers, flickering flame tongues, glass front and a warm light. */
export function Fireplace() {
  const m = useLivingMaterials()
  const on = useToggle('living-fireplace')
  const width = FIREBOX.x1 - FIREBOX.x0
  const flames = useMemo(() => layoutFlames(7, FIRE.flames, width - 0.3), [width])
  const stones = useMemo(() => emberStones(3, FIRE.stones, width - 0.08, FIRE.bedDepth), [width])
  // Unit plane with its pivot at the bottom edge, so scaling grows a flame upward from the bed.
  const flameGeometry = useMemo(() => new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), [])
  const stoneGeometry = useMemo(() => new THREE.SphereGeometry(1, 16, 10), [])

  const flamesRef = useRef<THREE.Group>(null)
  const lightRef = useRef<THREE.PointLight>(null)
  const emberRef = useRef<THREE.Mesh>(null)
  const time = useRef(0)

  useFrame((_, delta) => {
    time.current += delta
    const t = time.current
    flamesRef.current?.children.forEach((child, i) => {
      const f = flames[i]
      const s = flicker(t * f.speed, f.seed)
      child.scale.set(f.width * (0.85 + 0.15 * s), f.height * s * s, 1)
      child.position.x = f.x + Math.sin(t * 1.7 * f.speed + f.seed) * 0.01
    })
    const glow = flicker(t * 0.7, 99)
    if (lightRef.current) lightRef.current.intensity = on ? FIRE.lightIntensity * glow : 0
    if (emberRef.current) (emberRef.current.material as THREE.MeshBasicMaterial).opacity = glow
  })

  return (
    <group name="fireplace">
      {stones.map((s, i) => (
        <mesh
          key={i}
          geometry={stoneGeometry}
          material={m.stoneCharcoal}
          position={[s.x, BED_Y + s.radius * s.squash * 0.6, FIRE.bedZ + s.z]}
          scale={[s.radius, s.radius * s.squash, s.radius * 0.9]}
          rotation={[0, s.rotation, 0]}
        />
      ))}
      {/* Embers glowing between the stones, and their light on the back of the firebox */}
      <Glow
        visible={on}
        ref={emberRef}
        size={[width - 0.1, 0.32]}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, BED_Y + 0.002, FIRE.bedZ]}
        color="#ff6a1f"
        intensity={0.9}
      />
      <Glow
        visible={on}
        shape="strip"
        size={[width - 0.1, 0.4]}
        rotation={[0, 0, Math.PI]}
        position={[0, BED_Y + 0.2, BACK_WALL_Z + 0.016]}
        color="#ff7a2a"
        intensity={0.5}
      />

      <group name="flames" ref={flamesRef} visible={on} position={[0, BED_Y + 0.005, FIRE.bedZ]}>
        {flames.map((f) => {
          const s = flicker(0, f.seed)
          return (
            <mesh
              key={f.seed}
              geometry={flameGeometry}
              material={m.flame}
              position={[f.x, 0, f.z]}
              scale={[f.width * (0.85 + 0.15 * s), f.height * s * s, 1]}
              userData={{ decal: 'glow' }}
            />
          )
        })}
      </group>

      <mesh name="fireplace-glass" material={m.glass} position={[0, (FIREBOX.y0 + FIREBOX.y1) / 2, MEDIA_FRONT_Z - 0.02]}>
        <planeGeometry args={[width, FIREBOX.y1 - FIREBOX.y0]} />
      </mesh>

      <pointLight
        ref={lightRef}
        name="fire-light"
        position={[0, 0.6, MEDIA_FRONT_Z + 0.12]}
        color="#ff8a3d"
        intensity={FIRE.lightIntensity}
        distance={5}
        decay={2}
      />
    </group>
  )
}
