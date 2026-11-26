import * as THREE from 'three'
import type { Pixels } from './heightToNormal'
import {
  oakPlanks, plaster, marble, walnut, flutes, abstractArt, radialGlow, stripGlow, flame, cityNight, nightSky,
  boucle, rugWool, softShadow,
} from './patterns'

export type WrapMode = 'repeat' | 'mirror' | 'clamp'

const WRAP: Record<WrapMode, THREE.Wrapping> = {
  repeat: THREE.RepeatWrapping,
  mirror: THREE.MirroredRepeatWrapping,
  clamp: THREE.ClampToEdgeWrapping,
}

export interface DataTextureOptions {
  /** Color maps are sRGB; data maps (normal, roughness, alpha) stay linear. */
  srgb?: boolean
  wrapS?: WrapMode
  wrapT?: WrapMode
  /** Usually 1 ÷ tile size in meters, because living-room UVs are in meters. */
  repeat?: [number, number]
  name?: string
}

/** Wraps generated pixels in a mipmapped, filtered DataTexture ready for a material. */
export function toDataTexture(
  px: Pixels,
  { srgb = false, wrapS = 'repeat', wrapT = wrapS, repeat = [1, 1], name = '' }: DataTextureOptions = {},
): THREE.DataTexture {
  const tex = new THREE.DataTexture(px.data, px.width, px.height, THREE.RGBAFormat, THREE.UnsignedByteType)
  tex.name = name
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.anisotropy = 8
  tex.wrapS = WRAP[wrapS]
  tex.wrapT = WRAP[wrapT]
  tex.repeat.set(repeat[0], repeat[1])
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.needsUpdate = true
  return tex
}

/**
 * A second view of a texture that shares its pixels (and GPU upload) but has its own
 * UV transform, e.g. walnut grain turned to run vertically.
 */
export function variant(
  tex: THREE.DataTexture,
  { rotation = 0, repeat, offset, name }: { rotation?: number; repeat?: [number, number]; offset?: [number, number]; name: string },
): THREE.DataTexture {
  const v = tex.clone()
  v.name = name
  v.rotation = rotation
  if (repeat) v.repeat.set(repeat[0], repeat[1])
  if (offset) v.offset.set(offset[0], offset[1])
  return v
}

function buildLivingTextures() {
  const oak = oakPlanks()
  const oakRepeat: [number, number] = [1 / 4, 1 / 4]
  const plasterPx = plaster()
  const plasterRepeat: [number, number] = [1 / 2, 1 / 2]

  // One slab image covers half the 3.2 m chimney breast (1.6 m) by its 5 m height.
  const marblePx = marble()
  const marbleOpts: DataTextureOptions = { wrapS: 'mirror', wrapT: 'mirror', repeat: [1 / 1.6, 1 / 5] }
  const walnutPx = walnut()
  const walnutColor = toDataTexture(walnutPx.color, { srgb: true, name: 'walnut-color' })
  const walnutRoughness = toDataTexture(walnutPx.roughness, { name: 'walnut-roughness' })
  const artCanvas = toDataTexture(abstractArt(), { srgb: true, wrapS: 'clamp', name: 'art-canvas' })
  // The TV shows the painting mirrored and cropped to 16:9, like a frame TV in art mode.
  const artAspect = 1.8 / 1.3
  const screenAspect = 1.64 / 0.92
  const cropV = artAspect / screenAspect
  const flutesNormal = toDataTexture(flutes().normal, { repeat: [1 / 0.3, 1], name: 'flutes-normal' })
  const rugPx = rugWool()

  return {
    marble: {
      color: toDataTexture(marblePx.color, { ...marbleOpts, srgb: true, name: 'marble-color' }),
      roughness: toDataTexture(marblePx.roughness, { ...marbleOpts, name: 'marble-roughness' }),
    },
    walnut: {
      color: walnutColor,
      roughness: walnutRoughness,
      colorVertical: variant(walnutColor, { rotation: Math.PI / 2, name: 'walnut-color-vertical' }),
      roughnessVertical: variant(walnutRoughness, { rotation: Math.PI / 2, name: 'walnut-roughness-vertical' }),
    },
    flutes: {
      // 10 flutes per tile, one tile every 0.3 m → 3 cm reeds.
      normal: flutesNormal,
      // The coffee table drum (r 0.42 m) gets a whole number of tiles around it so there is no seam.
      drum: variant(flutesNormal, { repeat: [9 / (2 * Math.PI * 0.42), 1], name: 'flutes-drum' }),
      // Fine 1.2 cm ribs for the knit throw.
      knit: variant(flutesNormal, { repeat: [1 / 0.12, 1], name: 'flutes-knit' }),
      // Olive planter (r 0.325 m): a whole number of tiles around it.
      planter: variant(flutesNormal, { repeat: [7 / (2 * Math.PI * 0.325), 1], name: 'flutes-planter' }),
    },
    textile: {
      // One bouclé tile covers 10 cm.
      boucle: toDataTexture(boucle().normal, { repeat: [10, 10], name: 'boucle-normal' }),
      rugColor: toDataTexture(rugPx.color, { srgb: true, wrapS: 'clamp', name: 'rug-color' }),
      rugNormal: toDataTexture(rugPx.normal, { wrapS: 'clamp', name: 'rug-normal' }),
      shadow: toDataTexture(softShadow(), { wrapS: 'clamp', name: 'soft-shadow' }),
    },
    art: {
      canvas: artCanvas,
      screen: variant(artCanvas, { repeat: [-1, cropV], offset: [1, (1 - cropV) / 2], name: 'art-screen' }),
    },
    glow: {
      radial: toDataTexture(radialGlow(), { wrapS: 'clamp', name: 'glow-radial' }),
      strip: toDataTexture(stripGlow(), { wrapS: 'clamp', name: 'glow-strip' }),
      flame: toDataTexture(flame(), { srgb: true, wrapS: 'clamp', name: 'glow-flame' }),
    },
    view: {
      city: toDataTexture(cityNight(), { srgb: true, wrapS: 'clamp', name: 'view-city' }),
      sky: toDataTexture(nightSky(), { srgb: true, wrapS: 'clamp', name: 'view-sky' }),
    },
    oak: {
      color: toDataTexture(oak.color, { srgb: true, repeat: oakRepeat, name: 'oak-color' }),
      roughness: toDataTexture(oak.roughness, { repeat: oakRepeat, name: 'oak-roughness' }),
      normal: toDataTexture(oak.normal, { repeat: oakRepeat, name: 'oak-normal' }),
    },
    plaster: {
      color: toDataTexture(plasterPx.color, { srgb: true, repeat: plasterRepeat, name: 'plaster-color' }),
      normal: toDataTexture(plasterPx.normal, { repeat: plasterRepeat, name: 'plaster-normal' }),
    },
  }
}

export type LivingTextures = ReturnType<typeof buildLivingTextures>

let cache: LivingTextures | null = null

/** Generates every living-room texture on first call and returns the same instances afterwards. */
export function getLivingTextures(): LivingTextures {
  cache ??= buildLivingTextures()
  return cache
}

/** Every generated texture, for budget checks. */
export function allLivingTextures(textures: LivingTextures = getLivingTextures()): THREE.DataTexture[] {
  const out: THREE.DataTexture[] = []
  const visit = (node: unknown) => {
    if (node instanceof THREE.DataTexture) out.push(node)
    else if (node && typeof node === 'object') Object.values(node).forEach(visit)
  }
  visit(textures)
  return out
}
