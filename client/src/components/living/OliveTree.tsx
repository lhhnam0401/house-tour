import { useMemo } from 'react'
import * as THREE from 'three'
import { useLivingMaterials } from './materialsContext'
import { MeterCylinder } from './Meter'
import { ContactShadow } from './Decals'
import { createBranchGeometry, createLeafGeometry } from './geometry'
import { generateOliveTree, generateFoliage } from './scatter'
import { OLIVE_TREE, OLIVE_CROWN, LEAVES_PER_CLUSTER, FLOOR_Y } from './layout'

const LEAF_PALETTE = ['#7f8c6a', '#6f7d5c', '#8f9a7a', '#a3ab8f']
const POT_H = 0.55

/** Multi-stem olive tree in a fluted charcoal planter, with about 700 instanced grey-green leaves. */
export function OliveTree() {
  const m = useLivingMaterials()
  const tree = useMemo(() => generateOliveTree(17, { soilY: POT_H - 0.03, crown: OLIVE_CROWN }), [])
  const branchGeometries = useMemo(
    () => tree.branches.map((b) => createBranchGeometry(b.points.map((p) => new THREE.Vector3(...p)), b.radiusStart, b.radiusEnd)),
    [tree],
  )
  const leaves = useMemo(() => {
    const list = generateFoliage(23, tree.tips, LEAVES_PER_CLUSTER, OLIVE_CROWN)
    const mesh = new THREE.InstancedMesh(createLeafGeometry(), m.oliveLeaf, list.length)
    const o = new THREE.Object3D()
    const c = new THREE.Color()
    list.forEach((leaf, i) => {
      o.position.set(...leaf.position)
      o.rotation.set(...leaf.rotation)
      o.scale.setScalar(leaf.scale)
      o.updateMatrix()
      mesh.setMatrixAt(i, o.matrix)
      mesh.setColorAt(i, c.set(LEAF_PALETTE[leaf.color]))
    })
    mesh.name = 'olive-leaves'
    mesh.castShadow = true
    mesh.computeBoundingBox()
    mesh.computeBoundingSphere()
    return mesh
  }, [tree, m.oliveLeaf])

  return (
    <group name="olive-tree" position={[OLIVE_TREE.x, FLOOR_Y, OLIVE_TREE.z]}>
      <ContactShadow x={0} z={0} y={0} size={[0.9, 0.9]} />
      <MeterCylinder args={[OLIVE_TREE.radius, OLIVE_TREE.radius - 0.045, POT_H, 64]} position={[0, POT_H / 2, 0]} material={m.planter} castShadow />
      <mesh position={[0, POT_H - 0.03, 0]} material={m.soil}>
        <cylinderGeometry args={[OLIVE_TREE.radius - 0.02, OLIVE_TREE.radius - 0.02, 0.01, 48]} />
      </mesh>
      {branchGeometries.map((g, i) => (
        <mesh key={i} geometry={g} material={m.bark} castShadow />
      ))}
      <primitive object={leaves} />
    </group>
  )
}
