import { useMemo } from 'react'
import * as THREE from 'three'
import type { ThreeElements } from '@react-three/fiber'
import { boxUVs, cylinderUVs } from './uv'

type MeshProps = Omit<ThreeElements['mesh'], 'args' | 'geometry'>

/** Box mesh whose UVs are in meters. */
export function MeterBox({ args, ...props }: { args: [number, number, number] } & MeshProps) {
  const [w, h, d] = args
  const geometry = useMemo(() => boxUVs(new THREE.BoxGeometry(w, h, d)), [w, h, d])
  return <mesh geometry={geometry} {...props} />
}

/** Plane mesh whose UVs are in meters. */
export function MeterPlane({ args, ...props }: { args: [number, number] } & MeshProps) {
  const [w, h] = args
  const geometry = useMemo(() => boxUVs(new THREE.PlaneGeometry(w, h)), [w, h])
  return <mesh geometry={geometry} {...props} />
}

/** Cylinder mesh whose UVs are in meters: [radiusTop, radiusBottom, height, radialSegments]. */
export function MeterCylinder({ args, ...props }: { args: [number, number, number, number?] } & MeshProps) {
  const [rt, rb, h, seg = 32] = args
  const geometry = useMemo(() => cylinderUVs(new THREE.CylinderGeometry(rt, rb, h, seg)), [rt, rb, h, seg])
  return <mesh geometry={geometry} {...props} />
}
