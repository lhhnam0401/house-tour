import { useLayoutEffect, useRef, type RefObject } from 'react'
import { useEnvironment } from '@react-three/drei'
import * as THREE from 'three'
import { LivingRoomScene } from './living/LivingRoomScene'
import {
  ARC_LAMP, BACK_WALL_Z, BREAST, FIREBOX, FLOOR_PIECES, LEFT_WALL_X, LOUNGE_CHAIRS, MEDIA_FRONT_Z, OBSTACLES, SOFA, SOFA_CUSHION_W, sofaSeatXs, forward, type Footprint,
} from './living/layout'
import { Interactable } from './common/Interactable'
import { LightSwitch } from './props'
import { addCollider, addOccluder, removeCollider, removeOccluder, type Rect } from '../systems/colliders'
import { playerState, sitAt } from '../systems/playerState'

/** Axis-aligned plan box around a footprint (rotated rects are not used in the living room). */
function footprintRect(f: Footprint, x: number): Rect {
  const [hw, hd] = f.kind === 'circle' ? [f.radius, f.radius] : [f.width / 2, f.depth / 2]
  return { minX: x + f.x - hw, maxX: x + f.x + hw, minZ: f.z - hd, maxZ: f.z + hd }
}

/** Walls and furniture the man bumps into, and the walls the follow camera stays inside. */
function useWalkCollision(group: RefObject<THREE.Group | null>, x: number) {
  useLayoutEffect(() => {
    const ids = [
      ...[...FLOOR_PIECES, ...OBSTACLES].map((f) => addCollider(footprintRect(f, x))),
      // Back wall and the window wall (the glazing is a wall too)
      addCollider({ minX: x - 5.2, maxX: x + 5.2, minZ: -5.2, maxZ: BACK_WALL_Z }),
      addCollider({ minX: x - 5.2, maxX: x + LEFT_WALL_X, minZ: -5.2, maxZ: 5 }),
    ]
    const occluders: THREE.Object3D[] = []
    for (const name of ['back-wall', 'left-wall', 'window-glass']) {
      group.current?.getObjectByName(name)?.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) occluders.push(o)
      })
    }
    occluders.forEach(addOccluder)
    return () => {
      ids.forEach(removeCollider)
      occluders.forEach(removeOccluder)
    }
  }, [group, x])
}

/** Yaw the man faces when seated in a piece at this rotation (pieces face -Z at rotation 0). */
const seatedYaw = (rotation: number) => rotation + Math.PI

export function LivingRoom({ x = 0 }: { x?: number }) {
  // Same cached texture as the scene-wide <Environment preset="apartment">, so it loads once.
  // The living room's materials use it directly to control their own reflection strength.
  const envMap = useEnvironment({ preset: 'apartment' })
  const group = useRef<THREE.Group>(null)
  useWalkCollision(group, x)

  return (
    <group ref={group} position={[x, 0, 0]}>
      <LivingRoomScene envMap={envMap} />

      {/* Walk-mode interactions */}
      <Interactable
        id="sofa"
        position={[SOFA.x, 0.5, SOFA.z - 0.3]}
        labels={['Sit on sofa', 'Sit on sofa']}
        radius={1.8}
        onInteract={() => {
          // Sit on the seat closest to the man. The sofa faces -Z, so its back is toward +Z.
          const local = playerState.position.x - x - SOFA.x
          const seat = sofaSeatXs(SOFA_CUSHION_W).reduce((a, b) => (Math.abs(b - local) < Math.abs(a - local) ? b : a))
          sitAt(x + SOFA.x + seat, SOFA.z + 0.12, seatedYaw(SOFA.rotation))
        }}
      />
      {LOUNGE_CHAIRS.map((c, i) => {
        const [fx, fz] = forward(c.rotation)
        return (
          <Interactable
            key={i}
            id={`lounge-chair-${i}`}
            position={[c.x + fx * 0.3, 0.5, c.z + fz * 0.3]}
            labels={['Sit in chair', 'Sit in chair']}
            radius={1.2}
            onInteract={() => sitAt(x + c.x - fx * 0.05, c.z - fz * 0.05, seatedYaw(c.rotation))}
          />
        )
      })}
      <Interactable id="tv" position={[0, 1, MEDIA_FRONT_Z + 1.2]} labels={['Turn on TV', 'Turn off TV']} radius={1.4} />
      <Interactable
        id="living-fireplace"
        position={[(BREAST.x0 + FIREBOX.x0) / 2, 0.6, MEDIA_FRONT_Z + 0.6]}
        labels={['Light fire', 'Put out fire']}
        radius={1.2}
      />
      <Interactable
        id="living-arc-lamp"
        position={[ARC_LAMP.x, 1, ARC_LAMP.z]}
        labels={['Turn on lamp', 'Turn off lamp']}
        radius={1.3}
      />
      {/* Chandelier switch on the right wall, by the doorway to the corridor */}
      <LightSwitch id="living-ceiling" position={[4.91, 1.2, 1.9]} rotationY={-Math.PI / 2} />
    </group>
  )
}
