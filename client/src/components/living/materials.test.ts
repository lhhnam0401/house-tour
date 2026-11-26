import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { createLivingMaterials, countMaps } from './materials'
import { ENV_STRENGTH } from './palette'

describe('createLivingMaterials', () => {
  const envMap = new THREE.Texture()
  const materials = createLivingMaterials(envMap)
  const entries = Object.entries(materials) as [string, THREE.Material][]
  const lit = entries.filter(([, m]) => m instanceof THREE.MeshStandardMaterial) as [string, THREE.MeshStandardMaterial][]

  it('gives every lit material the shared environment map at a palette strength', () => {
    const allowed = Object.values(ENV_STRENGTH) as number[]
    expect(lit.length).toBeGreaterThan(0)
    for (const [key, m] of lit) {
      expect(m.envMap, key).toBe(envMap)
      expect(allowed, key).toContain(m.envMapIntensity)
    }
  })

  it('uses at most 3 texture maps per material', () => {
    for (const [key, m] of entries) expect(countMaps(m), key).toBeLessThanOrEqual(3)
  })

  it('names every material after its key', () => {
    for (const [key, m] of entries) expect(m.name).toBe(key)
  })

  it('uses environment strengths per surface class', () => {
    expect(materials.oakFloor.envMapIntensity).toBe(ENV_STRENGTH.matte)
    expect(materials.plaster.envMapIntensity).toBe(ENV_STRENGTH.matte)
  })
})
