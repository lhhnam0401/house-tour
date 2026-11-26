/**
 * UV helpers that rewrite geometry UVs in meters, so a texture's `repeat` is simply
 * 1 ÷ its tile size and detail has the same scale on every surface in the room.
 * ExtrudeGeometry (and drei's RoundedBox) already produce meter UVs.
 */
import * as THREE from 'three'

/**
 * Projects each vertex onto the plane its normal faces most (box mapping).
 * Works for BoxGeometry and PlaneGeometry.
 */
export function boxUVs<G extends THREE.BufferGeometry>(geo: G): G {
  const pos = geo.getAttribute('position')
  const nor = geo.getAttribute('normal')
  const uv = geo.getAttribute('uv')
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const nx = nor.getX(i)
    const ny = nor.getY(i)
    const nz = nor.getZ(i)
    const ax = Math.abs(nx)
    const ay = Math.abs(ny)
    const az = Math.abs(nz)
    if (ax >= ay && ax >= az) uv.setXY(i, nx > 0 ? -z : z, y)
    else if (ay >= az) uv.setXY(i, x, ny > 0 ? -z : z)
    else uv.setXY(i, nz > 0 ? x : -x, y)
  }
  uv.needsUpdate = true
  return geo
}

/** Side: u runs around the circumference, v up the height. Caps: planar (x, z). */
export function cylinderUVs(geo: THREE.CylinderGeometry): THREE.CylinderGeometry {
  const { radiusTop, radiusBottom, height } = geo.parameters
  const circumference = 2 * Math.PI * Math.max(radiusTop, radiusBottom)
  const pos = geo.getAttribute('position')
  const nor = geo.getAttribute('normal')
  const uv = geo.getAttribute('uv')
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(nor.getY(i)) > 0.999) uv.setXY(i, pos.getX(i), pos.getZ(i))
    else uv.setXY(i, uv.getX(i) * circumference, uv.getY(i) * height)
  }
  uv.needsUpdate = true
  return geo
}

/** u runs around the circumference at `radius`, v follows height. */
export function latheUVs(geo: THREE.LatheGeometry, radius: number): THREE.LatheGeometry {
  const circumference = 2 * Math.PI * radius
  const pos = geo.getAttribute('position')
  const uv = geo.getAttribute('uv')
  for (let i = 0; i < pos.count; i++) uv.setXY(i, uv.getX(i) * circumference, pos.getY(i))
  uv.needsUpdate = true
  return geo
}
