import ReactThreeTestRenderer from '@react-three/test-renderer'
import type { ReactNode } from 'react'
import * as THREE from 'three'

/** Renders R3F content in Node (no WebGL) and returns the resulting three.js scene with world matrices updated. */
export async function renderScene(element: ReactNode) {
  const renderer = await ReactThreeTestRenderer.create(element)
  const scene = renderer.scene.instance
  scene.updateMatrixWorld(true)
  return { renderer, scene }
}

/** Every descendant of `root` (including root) that passes the type guard. */
export function findAll<T extends THREE.Object3D>(root: THREE.Object3D, guard: (o: THREE.Object3D) => o is T): T[] {
  const found: T[] = []
  root.traverse((o) => {
    if (guard(o)) found.push(o)
  })
  return found
}

export const isMesh = (o: THREE.Object3D): o is THREE.Mesh => (o as THREE.Mesh).isMesh === true
export const isLight = (o: THREE.Object3D): o is THREE.Light => (o as THREE.Light).isLight === true
export const isRectAreaLight = (o: THREE.Object3D): o is THREE.RectAreaLight =>
  (o as THREE.RectAreaLight).isRectAreaLight === true

/** Glow and shadow decals are flat light effects, not solid objects. */
export const isDecal = (o: THREE.Object3D) => o.userData.decal !== undefined

/** Unique materials used by meshes under `root`. */
export function allMaterials(root: THREE.Object3D): THREE.Material[] {
  const set = new Set<THREE.Material>()
  root.traverse((o) => {
    const mat = (o as THREE.Mesh).material
    if (!mat) return
    for (const m of Array.isArray(mat) ? mat : [mat]) set.add(m)
  })
  return [...set]
}

/** True if `o` or any ancestor has the given name. */
export function isInside(o: THREE.Object3D, name: string): boolean {
  for (let p: THREE.Object3D | null = o; p; p = p.parent) {
    if (p.name === name) return true
  }
  return false
}

/** Rect area lights shine toward their local -Z; getWorldDirection returns +Z, so flip it. */
export function emissionDirection(light: THREE.Object3D): THREE.Vector3 {
  return light.getWorldDirection(new THREE.Vector3()).negate()
}

/** World-space bounding box of one mesh. */
export function worldBox(mesh: THREE.Object3D): THREE.Box3 {
  return new THREE.Box3().setFromObject(mesh)
}
