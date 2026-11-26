import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { toDataTexture, getLivingTextures, allLivingTextures } from './textures'
import { createPixels } from './heightToNormal'

describe('toDataTexture', () => {
  it('applies filtering, mipmaps, wrapping, repeat and color space', () => {
    const tex = toDataTexture(createPixels(4, 2), { srgb: true, wrapS: 'mirror', wrapT: 'clamp', repeat: [0.5, 0.25], name: 't' })
    expect(tex.image.width).toBe(4)
    expect(tex.image.height).toBe(2)
    expect(tex.format).toBe(THREE.RGBAFormat)
    expect(tex.type).toBe(THREE.UnsignedByteType)
    expect(tex.magFilter).toBe(THREE.LinearFilter)
    expect(tex.minFilter).toBe(THREE.LinearMipmapLinearFilter)
    expect(tex.generateMipmaps).toBe(true)
    expect(tex.anisotropy).toBe(8)
    expect(tex.wrapS).toBe(THREE.MirroredRepeatWrapping)
    expect(tex.wrapT).toBe(THREE.ClampToEdgeWrapping)
    expect(tex.repeat.toArray()).toEqual([0.5, 0.25])
    expect(tex.colorSpace).toBe(THREE.SRGBColorSpace)
    expect(tex.flipY).toBe(false)
    expect(tex.version).toBeGreaterThan(0) // needsUpdate was set
  })

  it('keeps data maps linear and repeating by default', () => {
    const tex = toDataTexture(createPixels(2, 2))
    expect(tex.colorSpace).toBe(THREE.NoColorSpace)
    expect(tex.wrapS).toBe(THREE.RepeatWrapping)
    expect(tex.wrapT).toBe(THREE.RepeatWrapping)
  })
})

describe('getLivingTextures', () => {
  const tex = getLivingTextures()

  it('returns the same instances on every call', () => {
    expect(getLivingTextures()).toBe(tex)
  })

  it('book-matches the marble by mirroring it across x', () => {
    expect(tex.marble.color.wrapS).toBe(THREE.MirroredRepeatWrapping)
    expect(tex.marble.roughness.wrapS).toBe(THREE.MirroredRepeatWrapping)
    // u = x / 1.6 m, so the mirror line falls on x = 0, the centre of the chimney breast.
    expect(tex.marble.color.repeat.x).toBeCloseTo(1 / 1.6)
  })

  it('turns walnut grain vertical without duplicating its pixels', () => {
    expect(tex.walnut.colorVertical.source).toBe(tex.walnut.color.source)
    expect(tex.walnut.colorVertical.rotation).toBeCloseTo(Math.PI / 2)
    expect(tex.walnut.color.rotation).toBe(0)
  })

  it('repeats the flutes every 0.3 m', () => {
    expect(tex.flutes.normal.repeat.x).toBeCloseTo(1 / 0.3)
  })

  it('stays within the texture budget: no side over 2048 px, under 12 million pixels in total', () => {
    // Variants share their source pixels, so count each source once.
    const sources = new Map<unknown, { width: number; height: number }>()
    for (const t of allLivingTextures(tex)) sources.set(t.source, t.image as { width: number; height: number })
    let total = 0
    for (const { width, height } of sources.values()) {
      expect(width).toBeLessThanOrEqual(2048)
      expect(height).toBeLessThanOrEqual(2048)
      total += width * height
    }
    expect(total).toBeLessThan(12_000_000)
  })

  it('stores color maps as sRGB and data maps as linear', () => {
    expect(tex.marble.color.colorSpace).toBe(THREE.SRGBColorSpace)
    expect(tex.art.canvas.colorSpace).toBe(THREE.SRGBColorSpace)
    expect(tex.marble.roughness.colorSpace).toBe(THREE.NoColorSpace)
    expect(tex.flutes.normal.colorSpace).toBe(THREE.NoColorSpace)
  })
})
