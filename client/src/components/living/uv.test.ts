import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { boxUVs, cylinderUVs, latheUVs } from './uv'

/** UV extent of the vertices whose normal matches `normal`. */
function uvExtent(geo: THREE.BufferGeometry, select: (n: THREE.Vector3) => boolean) {
  const nor = geo.getAttribute('normal')
  const uv = geo.getAttribute('uv')
  let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity
  const n = new THREE.Vector3()
  for (let i = 0; i < uv.count; i++) {
    n.fromBufferAttribute(nor, i)
    if (!select(n)) continue
    minU = Math.min(minU, uv.getX(i)); maxU = Math.max(maxU, uv.getX(i))
    minV = Math.min(minV, uv.getY(i)); maxV = Math.max(maxV, uv.getY(i))
  }
  return [maxU - minU, maxV - minV]
}

describe('meter UVs', () => {
  it('box faces span their size in meters', () => {
    const geo = boxUVs(new THREE.BoxGeometry(2, 1, 0.5))
    const ext = (axis: 'x' | 'y' | 'z', sign: number) => uvExtent(geo, (n) => n[axis] * sign > 0.9)
    expect(ext('z', 1)).toEqual([2, 1])
    expect(ext('z', -1)).toEqual([2, 1])
    expect(ext('x', 1)).toEqual([0.5, 1])
    expect(ext('x', -1)).toEqual([0.5, 1])
    expect(ext('y', 1)).toEqual([2, 0.5])
    expect(ext('y', -1)).toEqual([2, 0.5])
  })

  it('planes span their size in meters', () => {
    const geo = boxUVs(new THREE.PlaneGeometry(3, 2))
    expect(uvExtent(geo, () => true)).toEqual([3, 2])
  })

  it('cylinder sides span circumference by height, caps span the diameter', () => {
    const geo = cylinderUVs(new THREE.CylinderGeometry(0.5, 0.5, 2, 24))
    const [u, v] = uvExtent(geo, (n) => Math.abs(n.y) < 0.5)
    expect(u).toBeCloseTo(Math.PI)
    expect(v).toBeCloseTo(2)
    const [cu, cv] = uvExtent(geo, (n) => n.y > 0.999)
    expect(cu).toBeCloseTo(1, 1)
    expect(cv).toBeCloseTo(1, 1)
  })

  it('lathe u spans the circumference at the given radius and v follows height', () => {
    const pts = [new THREE.Vector2(0.1, 0), new THREE.Vector2(0.2, 0.3), new THREE.Vector2(0.1, 0.6)]
    const geo = latheUVs(new THREE.LatheGeometry(pts, 16), 0.2)
    const [u, v] = uvExtent(geo, () => true)
    expect(u).toBeCloseTo(2 * Math.PI * 0.2)
    expect(v).toBeCloseTo(0.6)
  })
})
