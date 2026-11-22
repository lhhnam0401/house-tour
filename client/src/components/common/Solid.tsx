import { useLayoutEffect, useRef } from 'react'
import type { ThreeElements } from '@react-three/fiber'
import * as THREE from 'three'
import { addColliderFromBox, addOccluder, removeCollider, removeOccluder } from '../../systems/colliders'

type Props = ThreeElements['group'] & {
  /** Also block the follow camera (walls, tall furniture). */
  occluder?: boolean
}

/**
 * Group whose world-space bounding box becomes a floor collider for the man.
 * Things above head height or flat on the floor are ignored automatically.
 */
export function Solid({ occluder = false, children, ...props }: Props) {
  const ref = useRef<THREE.Group>(null!)

  useLayoutEffect(() => {
    const group = ref.current
    group.updateWorldMatrix(true, true)
    const box = new THREE.Box3().setFromObject(group)
    const colliderId = addColliderFromBox(box)

    const meshes: THREE.Object3D[] = []
    if (occluder) {
      group.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) meshes.push(o)
      })
      meshes.forEach(addOccluder)
    }

    return () => {
      if (colliderId !== null) removeCollider(colliderId)
      meshes.forEach(removeOccluder)
    }
  }, [occluder])

  return (
    <group ref={ref} {...props}>
      {children}
    </group>
  )
}
