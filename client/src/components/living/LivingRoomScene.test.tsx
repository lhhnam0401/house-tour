import { describe, it, expect, beforeAll } from 'vitest'
import * as THREE from 'three'
import { LivingRoomScene } from './LivingRoomScene'
import {
  renderScene, findAll, isMesh, isLight, isRectAreaLight, isDecal, isInside, allMaterials, emissionDirection, worldBox,
} from '../../test/scene'
import ReactThreeTestRenderer from '@react-three/test-renderer'
import { countMaps } from './materials'
import { FIRE, SOFA, LOUNGE_CHAIRS, COFFEE_TABLE, RUG_TOP } from './layout'
import { ENV_STRENGTH } from './palette'
import { FLICKER_MIN, FLICKER_MAX } from './flicker'

const ROOM_CENTER = new THREE.Vector3(0, 2.5, 0)

describe('LivingRoomScene', () => {
  let scene: THREE.Object3D
  let renderer: Awaited<ReturnType<typeof renderScene>>['renderer']
  const envMap = new THREE.Texture()

  // Rendering generates every texture in the room (a few seconds when other test files run in parallel).
  beforeAll(async () => {
    ;({ scene, renderer } = await renderScene(<LivingRoomScene envMap={envMap} />))
  }, 60_000)

  it('has exactly 2 area lights, 2 point lights and 1 spotlight, none casting shadows', () => {
    const lights = findAll(scene, isLight)
    const count = (type: string) => lights.filter((l) => l.type === type).length
    expect(count('RectAreaLight')).toBe(2)
    expect(count('PointLight')).toBe(2)
    expect(count('SpotLight')).toBe(1)
    expect(lights).toHaveLength(5)
    expect(lights.filter((l) => l.castShadow)).toHaveLength(0)
    expect(lights.map((l) => l.name).sort()).toEqual(['arc-lamp-light', 'chandelier-light', 'fire-light', 'wall-grazer', 'window-light'])
  })

  it('gives every lit material the shared environment map at a palette strength', () => {
    const strengths = Object.values(ENV_STRENGTH) as number[]
    const lit = allMaterials(scene).filter((m): m is THREE.MeshStandardMaterial => m instanceof THREE.MeshStandardMaterial)
    expect(lit.length).toBeGreaterThan(30)
    for (const m of lit) {
      expect(m.envMap, m.name).toBe(envMap)
      expect(strengths, m.name).toContain(m.envMapIntensity)
    }
  })

  it('hangs the chandelier over the coffee table, below the ceiling', () => {
    const light = scene.getObjectByName('chandelier-light')!.getWorldPosition(new THREE.Vector3())
    expect(light.x).toBeCloseTo(COFFEE_TABLE.x)
    expect(light.z).toBeCloseTo(COFFEE_TABLE.z)
    const box = worldBox(scene.getObjectByName('chandelier')!)
    expect(box.max.y).toBeLessThanOrEqual(5)
    expect(box.min.y).toBeGreaterThan(3)
  })

  it('animates the fire: flame heights and the fire light flicker within range', async () => {
    const flames = scene.getObjectByName('flames')!.children
    const light = scene.getObjectByName('fire-light') as THREE.PointLight
    expect(flames.length).toBe(FIRE.flames)
    const heights: number[][] = []
    const intensities: number[] = []
    for (let step = 0; step < 4; step++) {
      await ReactThreeTestRenderer.act(async () => {
        await renderer.advanceFrames(1, 0.13)
      })
      heights.push(flames.map((f) => f.scale.y))
      intensities.push(light.intensity)
    }
    for (const h of heights.flat()) {
      expect(h).toBeGreaterThan(0.28 * FLICKER_MIN ** 2 - 1e-9)
      expect(h).toBeLessThanOrEqual(0.36 + 1e-9)
    }
    for (const i of intensities) {
      expect(i).toBeGreaterThanOrEqual(FIRE.lightIntensity * FLICKER_MIN - 1e-9)
      expect(i).toBeLessThanOrEqual(FIRE.lightIntensity * FLICKER_MAX + 1e-9)
    }
    expect(new Set(intensities).size).toBeGreaterThan(1)
    expect(heights[0]).not.toEqual(heights[3])
    expect(light.castShadow).toBe(false)
  })

  it('places the seating group where the layout says', () => {
    const at = (name: string) => scene.getObjectByName(name)!.getWorldPosition(new THREE.Vector3())
    const sofa = at('sofa')
    expect(sofa.x).toBeCloseTo(SOFA.x)
    expect(sofa.z).toBeCloseTo(SOFA.z)
    LOUNGE_CHAIRS.forEach((c, i) => {
      const p = at(`lounge-chair-${i}`)
      expect(p.x).toBeCloseTo(c.x)
      expect(p.z).toBeCloseTo(c.z)
      expect(p.y).toBeCloseTo(RUG_TOP)
    })
    const table = at('coffee-table')
    expect(table.x).toBeCloseTo(COFFEE_TABLE.x)
    expect(table.z).toBeCloseTo(COFFEE_TABLE.z)
  })

  it('styles all three shelves', () => {
    const shelves = scene.getObjectByName('shelves')!
    const decor: THREE.Object3D[] = []
    shelves.traverse((o) => o.name === 'shelf-decor' && decor.push(o))
    expect(decor).toHaveLength(3)
    for (const d of decor) expect(findAll(d, isMesh).length).toBeGreaterThanOrEqual(3)
  })

  it('points every area light into the room', () => {
    const lights = findAll(scene, isRectAreaLight)
    expect(lights.length).toBeGreaterThan(0)
    for (const light of lights) {
      const pos = light.getWorldPosition(new THREE.Vector3())
      const toCenter = ROOM_CENTER.clone().sub(pos).normalize()
      expect(emissionDirection(light).dot(toCenter), `light "${light.name}" at ${pos.toArray()}`).toBeGreaterThan(0)
    }
  })

  it('has no shadow-casting lights', () => {
    const casters = findAll(scene, isLight).filter((l) => l.castShadow)
    expect(casters.map((l) => l.name)).toEqual([])
  })

  it('aims the arc lamp spotlight down at a target that is in the scene', () => {
    const spot = scene.getObjectByName('arc-lamp-light') as THREE.SpotLight
    expect(spot.isSpotLight).toBe(true)
    let inScene = false
    scene.traverse((o) => (inScene ||= o === spot.target))
    expect(inScene).toBe(true)
    const dir = spot.target.getWorldPosition(new THREE.Vector3()).sub(spot.getWorldPosition(new THREE.Vector3())).normalize()
    expect(dir.y).toBeLessThan(-0.95)
    // The pool of light lands on the sofa's right-hand seat.
    const pos = spot.getWorldPosition(new THREE.Vector3())
    expect(pos.x).toBeGreaterThan(SOFA.x)
    expect(pos.x).toBeLessThan(SOFA.x + SOFA.width / 2)
    expect(pos.y).toBeGreaterThan(1.7)
  })

  it('grows about 700 olive leaves, all inside the room', () => {
    const leaves = scene.getObjectByName('olive-leaves') as THREE.InstancedMesh
    expect(leaves.count).toBeGreaterThan(600)
    expect(leaves.count).toBeLessThan(800)
    const box = worldBox(leaves)
    expect(box.min.x).toBeGreaterThan(-4.8)
    expect(box.min.z).toBeGreaterThan(-4.9)
    expect(box.max.y).toBeLessThan(2.6)
  })

  it('builds the window view as an inward-facing box outside the left wall', () => {
    const view = scene.getObjectByName('window-view')!
    const planes = findAll(view, isMesh)
    expect(planes).toHaveLength(5)
    const center = new THREE.Box3().setFromObject(view).getCenter(new THREE.Vector3())
    for (const plane of planes) {
      const normal = new THREE.Vector3(0, 0, 1).transformDirection(plane.matrixWorld)
      const toCenter = center.clone().sub(plane.getWorldPosition(new THREE.Vector3()))
      expect(normal.dot(toCenter), plane.name).toBeGreaterThan(0)
      expect(worldBox(plane).max.x, plane.name).toBeLessThanOrEqual(-5.075 + 1e-6)
      const mat = plane.material as THREE.MeshBasicMaterial
      expect(mat.side, plane.name).toBe(THREE.FrontSide)
      expect(mat.toneMapped, plane.name).toBe(false)
      expect(mat.fog, plane.name).toBe(false)
    }
  })

  it('opens the left wall for the window', () => {
    const glass = scene.getObjectByName('window-glass')!
    const glassBox = worldBox(glass)
    const probe = new THREE.Vector3(-5, 2, (glassBox.min.z + glassBox.max.z) / 2)
    const wall = scene.getObjectByName('left-wall')!
    for (const piece of findAll(wall, isMesh)) expect(worldBox(piece).containsPoint(probe)).toBe(false)
  })

  it('keeps every mesh inside the room shell', () => {
    for (const mesh of findAll(scene, isMesh).filter((m) => !isInside(m, 'window-view'))) {
      const box = worldBox(mesh)
      const where = `mesh "${mesh.name}" ${box.min.toArray()} → ${box.max.toArray()}`
      expect(box.min.x, where).toBeGreaterThanOrEqual(-5.1)
      expect(box.max.x, where).toBeLessThanOrEqual(5.1)
      expect(box.min.z, where).toBeGreaterThanOrEqual(-5.1)
      expect(box.max.z, where).toBeLessThanOrEqual(5.1)
      expect(box.min.y, where).toBeGreaterThanOrEqual(-0.01)
      expect(box.max.y, where).toBeLessThanOrEqual(5.05)
    }
  })

  it('keeps the media wall within 0.5 m of the back wall', () => {
    const wall = scene.getObjectByName('media-wall')!
    expect(wall).toBeDefined()
    const solids = findAll(wall, isMesh).filter((m) => !isDecal(m))
    expect(solids.length).toBeGreaterThan(20)
    for (const mesh of solids) {
      const box = worldBox(mesh)
      const where = `mesh "${mesh.name}" z ${box.min.z} → ${box.max.z}`
      expect(box.min.z, where).toBeGreaterThanOrEqual(-4.93)
      expect(box.max.z, where).toBeLessThanOrEqual(-4.45)
    }
  })

  it('book-matches the chimney breast around x = 0', () => {
    const breast = scene.getObjectByName('chimney-breast') as THREE.Mesh
    const box = worldBox(breast)
    expect(box.min.x).toBeCloseTo(-box.max.x)
    expect((breast.material as THREE.MeshStandardMaterial).map?.wrapS).toBe(THREE.MirroredRepeatWrapping)
  })

  it('uses at most 3 texture maps on every material in the room', () => {
    for (const m of allMaterials(scene)) expect(countMaps(m), m.name).toBeLessThanOrEqual(3)
  })

  it('keeps decals non-solid: glows add light, shadows darken, neither writes depth or casts shadows', () => {
    const decals = findAll(scene, isMesh).filter(isDecal)
    expect(decals.length).toBeGreaterThan(5)
    for (const d of decals) {
      const m = d.material as THREE.MeshBasicMaterial
      if (d.userData.decal === 'glow') expect(m.blending).toBe(THREE.AdditiveBlending)
      else expect(d.userData.decal).toBe('shadow')
      expect(m.depthWrite).toBe(false)
      expect(d.castShadow).toBe(false)
    }
  })

  it('lifts the floor 2 mm above the hallway plane', () => {
    const floor = scene.getObjectByName('floor')!
    expect(floor.getWorldPosition(new THREE.Vector3()).y).toBeCloseTo(0.002, 6)
  })
})
