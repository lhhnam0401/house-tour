import * as THREE from 'three'
import { PALETTE, ENV_STRENGTH, type EnvClass } from './palette'
import { getLivingTextures } from './textures/textures'

/** Color brighter than 1.0 so unlit LED/screen materials read as light sources after tone mapping. */
export function glowColor(hex: string, intensity: number): THREE.Color {
  return new THREE.Color(hex).multiplyScalar(intensity)
}

/**
 * Builds one shared material per finish. Every lit material gets the room's environment map
 * explicitly, at the strength for its surface class (see ENV_STRENGTH).
 */
export function createLivingMaterials(envMap: THREE.Texture) {
  const tex = getLivingTextures()

  const lit = <M extends THREE.MeshStandardMaterial>(material: M, env: EnvClass): M => {
    material.envMap = envMap
    material.envMapIntensity = ENV_STRENGTH[env]
    return material
  }

  return {
    oakFloor: lit(
      new THREE.MeshStandardMaterial({
        name: 'oakFloor',
        map: tex.oak.color,
        roughnessMap: tex.oak.roughness,
        normalMap: tex.oak.normal,
        normalScale: new THREE.Vector2(0.6, 0.6),
        roughness: 1,
      }),
      'matte',
    ),
    plaster: lit(
      new THREE.MeshStandardMaterial({
        name: 'plaster',
        color: PALETTE.plaster,
        map: tex.plaster.color,
        normalMap: tex.plaster.normal,
        normalScale: new THREE.Vector2(0.35, 0.35),
        roughness: 0.92,
      }),
      'matte',
    ),
    ceiling: lit(
      new THREE.MeshStandardMaterial({
        name: 'ceiling',
        color: PALETTE.ceiling,
        map: tex.plaster.color,
        normalMap: tex.plaster.normal,
        normalScale: new THREE.Vector2(0.25, 0.25),
        roughness: 0.95,
      }),
      'matte',
    ),
    skirting: lit(
      new THREE.MeshStandardMaterial({ name: 'skirting', color: PALETTE.skirting, roughness: 0.55 }),
      'matte',
    ),
    shadowGap: lit(
      new THREE.MeshStandardMaterial({ name: 'shadowGap', color: '#3a342e', roughness: 0.9 }),
      'matte',
    ),
    ledWarm: new THREE.MeshBasicMaterial({ name: 'ledWarm', color: glowColor(PALETTE.ledWarm, 2.4) }),

    // --- Media wall -----------------------------------------------------------------------------
    marble: lit(
      new THREE.MeshStandardMaterial({
        name: 'marble',
        map: tex.marble.color,
        roughnessMap: tex.marble.roughness,
        roughness: 1,
      }),
      'marble',
    ),
    /** Walnut with the grain running along x (shelves, cabinet carcasses). */
    walnut: lit(
      new THREE.MeshStandardMaterial({
        name: 'walnut',
        map: tex.walnut.color,
        roughnessMap: tex.walnut.roughness,
        roughness: 1,
      }),
      'matte',
    ),
    /** Walnut with vertical grain (wall panels). */
    walnutVertical: lit(
      new THREE.MeshStandardMaterial({
        name: 'walnutVertical',
        map: tex.walnut.colorVertical,
        roughnessMap: tex.walnut.roughnessVertical,
        roughness: 1,
      }),
      'matte',
    ),
    /** Vertical-grain walnut with 3 cm reeds (cabinet fronts). */
    walnutFluted: lit(
      new THREE.MeshStandardMaterial({
        name: 'walnutFluted',
        map: tex.walnut.colorVertical,
        roughnessMap: tex.walnut.roughnessVertical,
        normalMap: tex.flutes.normal,
        roughness: 1,
      }),
      'matte',
    ),
    brass: lit(
      new THREE.MeshStandardMaterial({ name: 'brass', color: PALETTE.brass, metalness: 1, roughness: 0.32 }),
      'metal',
    ),
    blackMetal: lit(
      new THREE.MeshStandardMaterial({ name: 'blackMetal', color: PALETTE.black, metalness: 0.5, roughness: 0.42 }),
      'metal',
    ),
    tvBody: lit(
      new THREE.MeshStandardMaterial({ name: 'tvBody', color: '#0b0b0c', metalness: 0.3, roughness: 0.28 }),
      'metal',
    ),
    fireboxLiner: lit(
      new THREE.MeshStandardMaterial({ name: 'fireboxLiner', color: '#0e0d0c', roughness: 0.9 }),
      'matte',
    ),
    artCanvas: lit(
      new THREE.MeshStandardMaterial({ name: 'artCanvas', map: tex.art.canvas, roughness: 0.88 }),
      'matte',
    ),
    /** Unlit screen, dimmed so the art reads as a screen rather than a light source. */
    tvScreen: new THREE.MeshBasicMaterial({ name: 'tvScreen', map: tex.art.screen, color: new THREE.Color(0.42, 0.42, 0.42) }),

    // --- Fireplace ------------------------------------------------------------------------------
    glass: lit(
      new THREE.MeshStandardMaterial({
        name: 'glass',
        color: '#1a1c1e',
        roughness: 0.04,
        metalness: 0.1,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      }),
      'metal',
    ),
    stoneCharcoal: lit(
      new THREE.MeshStandardMaterial({ name: 'stoneCharcoal', color: '#2b2826', roughness: 0.82, emissive: '#3a1204', emissiveIntensity: 0.6 }),
      'matte',
    ),
    flame: new THREE.MeshBasicMaterial({
      name: 'flame',
      map: tex.glow.flame,
      color: glowColor('#ffffff', 1.6),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),

    // --- Styling objects ------------------------------------------------------------------------
    ...bookMaterials(lit),
    stoneDark: lit(new THREE.MeshStandardMaterial({ name: 'stoneDark', color: PALETTE.stoneDark, roughness: 0.85, side: THREE.DoubleSide }), 'matte'),
    stoneTerracotta: lit(
      new THREE.MeshStandardMaterial({ name: 'stoneTerracotta', color: PALETTE.terracotta, roughness: 0.8, side: THREE.DoubleSide }),
      'matte',
    ),
    stoneCream: lit(
      new THREE.MeshStandardMaterial({ name: 'stoneCream', color: PALETTE.stoneCream, roughness: 0.75, side: THREE.DoubleSide }),
      'matte',
    ),
    // --- Window wall ----------------------------------------------------------------------------
    curtain: lit(
      new THREE.MeshStandardMaterial({
        name: 'curtain',
        color: PALETTE.linen,
        roughness: 0.92,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      'matte',
    ),
    // The view outside is a painted backdrop: unlit, untouched by tone mapping and fog.
    cityView: new THREE.MeshBasicMaterial({ name: 'cityView', map: tex.view.city, toneMapped: false, fog: false }),
    skyView: new THREE.MeshBasicMaterial({ name: 'skyView', map: tex.view.sky, toneMapped: false, fog: false }),
    zenithView: new THREE.MeshBasicMaterial({ name: 'zenithView', color: '#04060f', toneMapped: false, fog: false }),
    groundView: new THREE.MeshBasicMaterial({ name: 'groundView', color: '#05060a', toneMapped: false, fog: false }),

    // --- Seating --------------------------------------------------------------------------------
    boucle: lit(
      new THREE.MeshPhysicalMaterial({
        name: 'boucle',
        color: PALETTE.boucle,
        normalMap: tex.textile.boucle,
        normalScale: new THREE.Vector2(0.9, 0.9),
        roughness: 0.95,
        sheen: 0.6,
        sheenColor: new THREE.Color('#fff6e8'),
        sheenRoughness: 0.8,
      }),
      'matte',
    ),
    velvetGold: lit(velvet('velvetGold', PALETTE.velvetGold, '#f3d9a0'), 'matte'),
    velvetCognac: lit(velvet('velvetCognac', PALETTE.velvetCognac, '#d98e5c'), 'matte'),
    linenOlive: lit(
      new THREE.MeshStandardMaterial({ name: 'linenOlive', color: PALETTE.linenOlive, roughness: 0.95 }),
      'matte',
    ),
    knit: lit(
      new THREE.MeshStandardMaterial({
        name: 'knit',
        color: '#b5845a',
        normalMap: tex.flutes.knit,
        normalScale: new THREE.Vector2(0.8, 0.8),
        roughness: 0.95,
        side: THREE.DoubleSide,
      }),
      'matte',
    ),
    leather: lit(
      new THREE.MeshPhysicalMaterial({
        name: 'leather',
        color: PALETTE.leather,
        roughness: 0.48,
        clearcoat: 0.3,
        clearcoatRoughness: 0.45,
      }),
      'matte',
    ),
    rug: lit(
      new THREE.MeshStandardMaterial({
        name: 'rug',
        map: tex.textile.rugColor,
        normalMap: tex.textile.rugNormal,
        normalScale: new THREE.Vector2(0.7, 0.7),
        roughness: 1,
      }),
      'matte',
    ),
    /** Fluted walnut drum of the coffee table, with a seamless number of reeds around it. */
    walnutDrum: lit(
      new THREE.MeshStandardMaterial({
        name: 'walnutDrum',
        map: tex.walnut.colorVertical,
        roughnessMap: tex.walnut.roughnessVertical,
        normalMap: tex.flutes.drum,
        roughness: 1,
      }),
      'matte',
    ),
    contactShadow: new THREE.MeshBasicMaterial({
      name: 'contactShadow',
      color: '#000000',
      alphaMap: tex.textile.shadow,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),

    // --- Accessories ----------------------------------------------------------------------------
    /** Inside of the arc lamp's brass dome, lit by its bulb. */
    lampInner: new THREE.MeshBasicMaterial({ name: 'lampInner', color: glowColor('#ffd9a8', 1.3), side: THREE.BackSide }),
    bulb: new THREE.MeshBasicMaterial({ name: 'bulb', color: glowColor('#fff1d8', 3) }),
    /** Lens of a recessed ceiling downlight, seen from below. */
    downlight: new THREE.MeshBasicMaterial({ name: 'downlight', color: glowColor('#ffe2b8', 1.6) }),
    planter: lit(
      new THREE.MeshStandardMaterial({
        name: 'planter',
        color: '#2f2d2b',
        normalMap: tex.flutes.planter,
        roughness: 0.8,
      }),
      'matte',
    ),
    soil: lit(new THREE.MeshStandardMaterial({ name: 'soil', color: '#2a2118', roughness: 1 }), 'matte'),
    bark: lit(new THREE.MeshStandardMaterial({ name: 'bark', color: '#5e5246', roughness: 0.9 }), 'matte'),
    /** White base colour: each leaf instance supplies its own grey-green. */
    oliveLeaf: lit(new THREE.MeshStandardMaterial({ name: 'oliveLeaf', color: '#ffffff', roughness: 0.72, side: THREE.DoubleSide }), 'matte'),
    pampas: lit(new THREE.MeshStandardMaterial({ name: 'pampas', color: '#e3d2b0', roughness: 1 }), 'matte'),
    pampasStem: lit(new THREE.MeshStandardMaterial({ name: 'pampasStem', color: '#b8a27a', roughness: 0.9 }), 'matte'),

    /** Linen lamp shade glowing from the bulb inside. */
    lampShade: lit(
      new THREE.MeshStandardMaterial({
        name: 'lampShade',
        color: PALETTE.linen,
        emissive: '#ffcf96',
        emissiveIntensity: 0.9,
        roughness: 0.9,
        side: THREE.DoubleSide,
      }),
      'matte',
    ),
  }
}

function velvet(name: string, color: string, sheen: string) {
  return new THREE.MeshPhysicalMaterial({
    name,
    color,
    roughness: 0.78,
    sheen: 1,
    sheenColor: new THREE.Color(sheen),
    sheenRoughness: 0.35,
  })
}

const BOOK_COVERS = {
  bookTerracotta: '#a65a3c',
  bookOlive: '#6f6d48',
  bookCharcoal: '#2f2e2c',
  bookSand: '#cdb894',
  bookDustyBlue: '#5d6c78',
  bookCream: '#e6dccb',
  bookRust: '#8a4a2b',
} as const

/** Glaze materials in the order used by scatter.ts colour indices. */
export const GLAZE_KEYS = ['stoneDark', 'stoneTerracotta', 'stoneCream'] as const
/** Book cover materials in the order used by scatter.ts colour indices. */
export const BOOK_KEYS = Object.keys(BOOK_COVERS) as (keyof typeof BOOK_COVERS)[]

function bookMaterials(lit: <M extends THREE.MeshStandardMaterial>(m: M, env: EnvClass) => M) {
  const covers = Object.fromEntries(
    Object.entries(BOOK_COVERS).map(([name, color]) => [name, lit(new THREE.MeshStandardMaterial({ name, color, roughness: 0.7 }), 'matte')]),
  ) as Record<keyof typeof BOOK_COVERS, THREE.MeshStandardMaterial>
  return {
    ...covers,
    bookPages: lit(new THREE.MeshStandardMaterial({ name: 'bookPages', color: '#efe7d6', roughness: 0.95 }), 'matte'),
  }
}

export type LivingMaterials = ReturnType<typeof createLivingMaterials>

const MAP_KEYS = [
  'map', 'alphaMap', 'aoMap', 'bumpMap', 'displacementMap', 'emissiveMap', 'lightMap', 'metalnessMap',
  'normalMap', 'roughnessMap', 'clearcoatMap', 'clearcoatNormalMap', 'clearcoatRoughnessMap',
  'sheenColorMap', 'sheenRoughnessMap', 'specularColorMap', 'specularIntensityMap', 'transmissionMap',
  'thicknessMap', 'iridescenceMap', 'iridescenceThicknessMap', 'anisotropyMap',
] as const

/** Number of texture maps a material samples, not counting its environment map. */
export function countMaps(material: THREE.Material): number {
  const record = material as unknown as Record<string, unknown>
  return MAP_KEYS.filter((k) => (record[k] as THREE.Texture | null | undefined)?.isTexture === true).length
}
