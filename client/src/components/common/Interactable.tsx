import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { useGame } from '../../store'
import { registerInteractable, unregisterInteractable } from '../../systems/interactables'

interface Props {
  /** Toggle id in the store; also the interactable's unique id. */
  id: string
  position?: [number, number, number]
  /** Labels for [off, on] state, e.g. ['Open door', 'Close door']. */
  labels: [string, string]
  radius?: number
  /** Custom action instead of flipping the toggle. */
  onInteract?: () => void
}

/** Invisible marker the man can use with E when standing near it. */
export function Interactable({ id, position = [0, 0, 0], labels, radius = 1.4, onInteract }: Props) {
  const ref = useRef<THREE.Group>(null!)
  const [offLabel, onLabel] = labels

  useLayoutEffect(() => {
    const group = ref.current
    group.updateWorldMatrix(true, false)
    const def = {
      id,
      pos: new THREE.Vector3().setFromMatrixPosition(group.matrixWorld),
      radius,
      label: () => (useGame.getState().toggles[id] ? onLabel : offLabel),
      onInteract: onInteract ?? (() => useGame.getState().toggle(id)),
    }
    registerInteractable(def)
    return () => unregisterInteractable(id, def)
  }, [id, radius, offLabel, onLabel, onInteract])

  return <group ref={ref} position={position} />
}
