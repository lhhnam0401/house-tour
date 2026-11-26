/**
 * Procedural texture generators for the living room. Each returns RGBA pixel data in DataTexture
 * layout (row 0 = bottom, v = 0) and is a pure function of its options, including the seed.
 * Sizes are parameters so tests can run on small images; the defaults are the production sizes.
 */
import { createFbm, hash2, mulberry32, wrap01, clamp01, smoothstep } from './noise'
import { createPixels, heightToNormal, type Pixels } from './heightToNormal'
import { PALETTE } from '../palette'

export type { Pixels }

const to255 = (v: number) => (v <= 0 ? 0 : v >= 1 ? 255 : Math.round(v * 255))

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

function setRGBA(px: Pixels, i: number, r: number, g: number, b: number, a = 1) {
  const o = i * 4
  px.data[o] = to255(r)
  px.data[o + 1] = to255(g)
  px.data[o + 2] = to255(b)
  px.data[o + 3] = to255(a)
}

function setGray(px: Pixels, i: number, v: number) {
  setRGBA(px, i, v, v, v, 1)
}

// ---------------------------------------------------------------------------------------------
// Oak floor
// ---------------------------------------------------------------------------------------------

export interface OakPlankOptions {
  size?: number
  /** Meters covered by one tile. */
  tileMeters?: number
  plankWidth?: number
  plankLength?: number
  /** Width of the dark gap between planks, in pixels. */
  gapPx?: number
  seed?: number
}

export interface OakPlanks {
  color: Pixels
  roughness: Pixels
  normal: Pixels
  /** Height field the normal map was built from; gaps are exactly 0. */
  height: Float32Array
  /** Plank width in pixels (may be fractional). */
  plankPx: number
}

/** Wide light-oak planks running along v (the room's depth), with staggered end joints. */
export function oakPlanks({
  size = 1024,
  tileMeters = 4,
  plankWidth = 0.2,
  plankLength = 2,
  gapPx = 2,
  seed = 11,
}: OakPlankOptions = {}): OakPlanks {
  const color = createPixels(size, size)
  const roughness = createPixels(size, size)
  const height = new Float32Array(size * size)
  const columns = Math.round(tileMeters / plankWidth)
  const segments = Math.round(tileMeters / plankLength)
  const plankPx = size / columns
  const lengthPx = size / segments
  const [br, bg, bb] = hexToRgb('#b48c62')
  const grainNoise = createFbm({ periodX: 160, periodY: 6, octaves: 3, seed: seed + 3 })
  const fineNoise = createFbm({ periodX: 512, periodY: 24, octaves: 2, seed: seed + 4 })

  for (let y = 0; y < size; y++) {
    const v = (y + 0.5) / size
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size
      const col = Math.floor((x / size) * columns)
      const inPlankPx = x - col * plankPx
      // Each column's end joints start at a different offset, so joints are staggered.
      const offset = hash2(col, 0, seed)
      const along = v * segments + offset
      const seg = Math.floor(along) % segments
      const inSegPx = wrap01(along) * lengthPx
      const plankId = hash2(col, seg, seed + 1)
      const tone = 1 + (plankId * 2 - 1) * 0.06

      const shift = hash2(col, seg, seed + 2)
      const grain = grainNoise(u, wrap01(v + shift))
      const fine = fineNoise(u, wrap01(v + shift * 0.5))
      const figure = 0.8 + grain * 0.32 + (fine - 0.5) * 0.12

      const i = y * size + x
      const isGap = inPlankPx < gapPx
      const isJoint = !isGap && inSegPx < 1.5
      let k = tone * figure
      if (isGap) k *= 0.32
      else if (isJoint) k *= 0.55
      setRGBA(color, i, br * k, bg * k, bb * k)
      setGray(roughness, i, isGap ? 0.92 : clamp01(0.5 + (grain - 0.5) * 0.18 + (fine - 0.5) * 0.08))
      height[i] = isGap ? 0 : isJoint ? 0.35 : 0.8 + grain * 0.12
    }
  }

  return { color, roughness, normal: heightToNormal(height, size, size, 2), height, plankPx }
}

// ---------------------------------------------------------------------------------------------
// Plaster (walls and ceiling)
// ---------------------------------------------------------------------------------------------

export interface PlasterOptions {
  size?: number
  seed?: number
}

/**
 * Near-white mottled limewash. The map is a light grey so the material's color sets the hue,
 * which lets walls and ceiling share one texture.
 */
export function plaster({ size = 512, seed = 21 }: PlasterOptions = {}): { color: Pixels; normal: Pixels } {
  const color = createPixels(size, size)
  const height = new Float32Array(size * size)
  const cloudNoise = createFbm({ periodX: 5, periodY: 5, octaves: 5, seed })
  const trowelNoise = createFbm({ periodX: 18, periodY: 12, octaves: 4, seed: seed + 7 })
  for (let y = 0; y < size; y++) {
    const v = y / size
    for (let x = 0; x < size; x++) {
      const u = x / size
      const cloud = cloudNoise(u, v)
      const trowel = trowelNoise(u, v)
      const i = y * size + x
      setGray(color, i, 0.9 + cloud * 0.1)
      height[i] = trowel
    }
  }
  return { color, normal: heightToNormal(height, size, size, 1.2) }
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t

// ---------------------------------------------------------------------------------------------
// Book-matched marble
// ---------------------------------------------------------------------------------------------

export interface MarbleOptions {
  width?: number
  height?: number
  seed?: number
}

export interface Marble {
  color: Pixels
  roughness: Pixels
}

/**
 * One marble slab: the image covers 1.6 m × 5 m (half of the chimney breast). It is used with
 * mirrored wrapping, so the two halves of the breast mirror each other and the veins meet at the
 * center line like a book-matched pair of slabs. Mirroring also means the image never needs to tile.
 */
export function marble({ width = 384, height = 1152, seed = 31 }: MarbleOptions = {}): Marble {
  const color = createPixels(width, height)
  const roughness = createPixels(width, height)
  const base = hexToRgb(PALETTE.marble)
  const grey = hexToRgb(PALETTE.marbleVeinGrey)
  const gold = hexToRgb(PALETTE.marbleVeinGold)
  const turbNoise = createFbm({ periodX: 3, periodY: 9, octaves: 6, seed })
  const thickNoise = createFbm({ periodX: 2, periodY: 6, octaves: 3, seed: seed + 1 })
  const cloudNoise = createFbm({ periodX: 2, periodY: 6, octaves: 4, seed: seed + 2 })
  const patchNoise = createFbm({ periodX: 2, periodY: 5, octaves: 2, seed: seed + 3 })
  const hairNoise = createFbm({ periodX: 6, periodY: 18, octaves: 4, seed: seed + 4 })

  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height
    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width
      const turb = turbNoise(u, v)
      const thick = thickNoise(u, v)
      const cloud = cloudNoise(u, v)
      const patch = patchNoise(u, v)
      const hairTurb = hairNoise(u, v)

      // Distance along a diagonal flow, in meters, bent by turbulence.
      const flow = u * 1.6 * 0.6 + v * 5 * 0.25
      const t = flow / 0.9 + (turb - 0.5) * 1.6
      const s = Math.abs(Math.sin(Math.PI * t))
      const main = 1 - smoothstep(0, 0.08 * (0.5 + thick), s)
      const haze = (1 - smoothstep(0, 0.45, s)) * 0.12

      const t2 = (u * 1.6 * -0.35 + v * 5 * 0.3) / 0.35 + (hairTurb - 0.5) * 2.4
      const hair = (1 - smoothstep(0, 0.03, Math.abs(Math.sin(Math.PI * t2)))) * smoothstep(0.42, 0.6, patch)

      // Thin gold veins run beside every other main vein, in patches.
      const g = Math.abs(Math.sin(Math.PI * (t * 0.5 + 0.13)))
      const goldVein = (1 - smoothstep(0, 0.025, g)) * smoothstep(0.45, 0.62, patch)

      const tone = 0.975 + cloud * 0.035
      const greyAmt = clamp01(main * 0.8 + hair * 0.45 + haze)
      const goldAmt = goldVein * 0.85
      const i = y * width + x
      setRGBA(
        color,
        i,
        mix(mix(base[0] * tone, grey[0], greyAmt), gold[0], goldAmt),
        mix(mix(base[1] * tone, grey[1], greyAmt), gold[1], goldAmt),
        mix(mix(base[2] * tone, grey[2], greyAmt), gold[2], goldAmt),
      )
      // Polished slab: veins and gold inclusions are slightly less glossy than the stone.
      setGray(roughness, i, 0.1 + Math.max(main, hair * 0.5) * 0.1 + goldVein * 0.15 + cloud * 0.03)
    }
  }
  return { color, roughness }
}

// ---------------------------------------------------------------------------------------------
// Walnut
// ---------------------------------------------------------------------------------------------

export interface WalnutOptions {
  size?: number
  seed?: number
}

/** Dark oiled walnut, one tile per meter, with the grain running along u. Tiles in both directions. */
export function walnut({ size = 512, seed = 41 }: WalnutOptions = {}): { color: Pixels; roughness: Pixels } {
  const color = createPixels(size, size)
  const roughness = createPixels(size, size)
  const [br, bg, bb] = hexToRgb(PALETTE.walnut)
  const streakNoise = createFbm({ periodX: 2, periodY: 24, octaves: 4, seed })
  const figureNoise = createFbm({ periodX: 1, periodY: 6, octaves: 3, seed: seed + 1 })
  const poreNoise = createFbm({ periodX: 64, periodY: 256, octaves: 2, seed: seed + 2 })
  for (let y = 0; y < size; y++) {
    const v = y / size
    for (let x = 0; x < size; x++) {
      const u = x / size
      const streak = streakNoise(u, v)
      const figure = figureNoise(u, v)
      const pore = poreNoise(u, v)
      // 40 grain lines per tile, bent by the broad figure; whole numbers keep it seamless.
      const ring = Math.sin((v * 40 + (figure - 0.5) * 6) * Math.PI * 2)
      const k = 0.78 + streak * 0.36 + (figure - 0.5) * 0.25 + ring * 0.045 + (pore - 0.5) * 0.1
      const i = y * size + x
      // Darker streaks lean slightly redder, like real walnut heartwood.
      setRGBA(color, i, br * k * 1.02, bg * k, bb * k * 0.96)
      setGray(roughness, i, clamp01(0.5 + (pore - 0.5) * 0.25 + (1 - streak) * 0.06))
    }
  }
  return { color, roughness }
}

// ---------------------------------------------------------------------------------------------
// Fluted (reeded) panels
// ---------------------------------------------------------------------------------------------

export interface FlutesOptions {
  width?: number
  height?: number
  /** Number of flutes across one tile. */
  count?: number
}

/**
 * Normal map of convex vertical reeds that vary along u. With `count` flutes per tile and the tile
 * repeated every 0.3 m, each flute is 3 cm wide. The tile edge falls on a crest, so it tiles cleanly.
 */
export function flutes({ width = 256, height = 16, count = 10 }: FlutesOptions = {}): { normal: Pixels; height: Float32Array } {
  const h = new Float32Array(width * height)
  for (let x = 0; x < width; x++) {
    const t = wrap01((x + 0.5) / width * count + 0.5)
    const c = 2 * t - 1
    const hump = Math.sqrt(Math.max(0, 1 - c * c))
    for (let y = 0; y < height; y++) h[y * width + x] = hump
  }
  const fluteWidthPx = width / count
  return { normal: heightToNormal(h, width, height, fluteWidthPx * 0.35), height: h }
}

// ---------------------------------------------------------------------------------------------
// Abstract artwork
// ---------------------------------------------------------------------------------------------

export interface ArtOptions {
  width?: number
  height?: number
  seed?: number
}

/**
 * Warm abstract painting (arch, sun, sweeping line) on a canvas weave. The default size has the
 * 1.8 × 1.3 m frame's proportions.
 */
export function abstractArt({ width = 640, height = 464, seed = 51 }: ArtOptions = {}): Pixels {
  const px = createPixels(width, height)
  const cream = hexToRgb(PALETTE.stoneCream)
  const sand = hexToRgb('#d6c3a1')
  const ochre = hexToRgb('#c99a3c')
  const terracotta = hexToRgb(PALETTE.terracotta)
  const charcoal = hexToRgb('#2c2a28')
  const aspect = width / height
  const aa = 1.5 / height
  const weaveNoise = createFbm({ periodX: 160, periodY: 116, octaves: 2, seed })
  const brushNoise = createFbm({ periodX: 10, periodY: 8, octaves: 4, seed: seed + 1 })

  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height
    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width
      const X = u * aspect
      const Y = v
      const weave = weaveNoise(u, v)
      const brush = brushNoise(u, v)
      const wobble = (brush - 0.5) * 0.02
      const paint = 0.94 + weave * 0.06
      let c: [number, number, number] = [cream[0] * paint, cream[1] * paint, cream[2] * paint]
      const layer = (col: [number, number, number], coverage: number, opacity = 1) => {
        const k = coverage * opacity
        const shade = 0.93 + brush * 0.1
        c = [mix(c[0], col[0] * shade, k), mix(c[1], col[1] * shade, k), mix(c[2], col[2] * shade, k)]
      }
      // Signed distance → soft-edged coverage (negative inside).
      const fill = (d: number) => 1 - smoothstep(-aa, aa, d + wobble)

      // Sand block
      const bx = Math.max(Math.abs(X - 1.08) - 0.22, Math.abs(Y - 0.41) - 0.31)
      layer(sand, fill(bx), 0.9)
      // Terracotta arch: a rectangle with a half-circle top
      const rect = Math.max(Math.abs(X - 0.39) - 0.23, Math.abs(Y - 0.33) - 0.23)
      const dome = Math.hypot(X - 0.39, Y - 0.56) - 0.23
      layer(terracotta, fill(Y > 0.56 ? dome : rect))
      // Ochre sun overlapping the sand block
      layer(ochre, fill(Math.hypot(X - 0.82, Y - 0.7) - 0.15), 0.95)
      // Charcoal arc echoing the arch
      const r = Math.hypot(X - 0.39, Y - 0.56)
      const ang = Math.atan2(Y - 0.56, X - 0.39)
      const onArc = ang > 0.35 && ang < Math.PI - 0.35 ? 1 : 0
      layer(charcoal, fill(Math.abs(r - 0.33) - 0.006) * onArc)
      // Horizon line and a small dot
      layer(charcoal, fill(Math.abs(Y - 0.1) - 0.0025) * (X > 0.08 && X < aspect - 0.08 ? 1 : 0), 0.85)
      layer(charcoal, fill(Math.hypot(X - 1.12, Y - 0.24) - 0.03))

      setRGBA(px, y * width + x, c[0], c[1], c[2])
    }
  }
  return px
}

// ---------------------------------------------------------------------------------------------
// Soft light decals
// ---------------------------------------------------------------------------------------------

/** Round soft glow: bright in the middle, exactly black at and beyond the edge circle. */
export function radialGlow({ size = 128 }: { size?: number } = {}): Pixels {
  const px = createPixels(size, size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(((x + 0.5) / size) * 2 - 1, ((y + 0.5) / size) * 2 - 1)
      const a = Math.max(0, 1 - d)
      setGray(px, y * size + x, Math.pow(a * a * (3 - 2 * a), 1.4))
    }
  }
  return px
}

/**
 * Light washing away from a linear source: brightest along the top edge (v = 1), fading to black
 * at the bottom, with soft ends in u. Used under LED strips and picture lights.
 */
export function stripGlow({ size = 128 }: { size?: number } = {}): Pixels {
  const px = createPixels(size, size)
  for (let y = 0; y < size; y++) {
    const v = (y + 0.5) / size
    const fall = Math.pow(v, 2.4)
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size
      const ends = smoothstep(0, 0.14, u) * smoothstep(1, 0.86, u)
      setGray(px, y * size + x, fall * ends)
    }
  }
  return px
}

/**
 * One flame tongue for additive blending: a teardrop that is widest near the base and pointed at
 * the top, white-gold in the core and orange at the edges. Black means "adds nothing".
 */
export function flame({ width = 64, height = 128 }: { width?: number; height?: number } = {}): Pixels {
  const px = createPixels(width, height)
  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height
    // Half-width of the tongue at this height, in [0, 1] of the half-texture.
    const halfW = 0.85 * Math.pow(1 - v, 0.75) * smoothstep(0, 0.16, v)
    const lift = smoothstep(1, 0.55, v) * smoothstep(0, 0.08, v)
    for (let x = 0; x < width; x++) {
      const ax = Math.abs(((x + 0.5) / width) * 2 - 1)
      const body = halfW > 0 ? 1 - smoothstep(halfW * 0.35, halfW, ax) : 0
      const core = halfW > 0 ? 1 - smoothstep(0, halfW * 0.55, ax) : 0
      const k = body * lift
      const c = core * smoothstep(0.75, 0.2, v)
      setRGBA(px, y * width + x, k * 1.0, k * (0.42 + 0.45 * c), k * (0.1 + 0.4 * c))
    }
  }
  return px
}

// ---------------------------------------------------------------------------------------------
// Night city view
// ---------------------------------------------------------------------------------------------

/** Height (v) of the horizon in the city image; the view box places it at eye level. */
export const CITY_HORIZON = 0.478

type RGB = [number, number, number]
const mixRGB = (a: RGB, b: RGB, t: number): RGB => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]

const GROUND = hexToRgb('#05060a')
const GROUND_HAZE = hexToRgb('#161420')
const SKY_LOW = hexToRgb('#0d1430')
const SKY_ZENITH = hexToRgb('#04060f')
const SKY_GLOW = hexToRgb('#3d3048')

/** Background colour at height v: dark city ground below the horizon, glowing dusk sky above. */
export function nightSkyColor(v: number, horizon = CITY_HORIZON): RGB {
  if (v < horizon) return mixRGB(GROUND, GROUND_HAZE, smoothstep(horizon - 0.25, horizon, v))
  const t = clamp01((v - horizon) / (1 - horizon))
  const base = mixRGB(SKY_LOW, SKY_ZENITH, smoothstep(0.15, 1, t))
  return mixRGB(base, SKY_GLOW, Math.exp(-t * 9) * 0.85)
}

/** Narrow vertical gradient matching the city image's sky and ground, for the view box's sides. */
export function nightSky({ height = 512 }: { height?: number } = {}): Pixels {
  const px = createPixels(4, height)
  for (let y = 0; y < height; y++) {
    const [r, g, b] = nightSkyColor((y + 0.5) / height)
    for (let x = 0; x < 4; x++) setRGBA(px, y * 4 + x, r, g, b)
  }
  return px
}

interface Building {
  x0: number
  width: number
  heightPx: number
  lit: number
  warm: boolean
  id: number
}

interface CityLayer {
  color: RGB
  widthPx: [number, number]
  height: [number, number]
  /** Window cell and window size in pixels: [cellW, cellH, winW, winH]. */
  cell: [number, number, number, number]
  brightness: number
}

const CITY_LAYERS: CityLayer[] = [
  { color: hexToRgb('#161c2e'), widthPx: [18, 50], height: [0.02, 0.09], cell: [4, 5, 2, 2], brightness: 0.55 },
  { color: hexToRgb('#0f1322'), widthPx: [30, 80], height: [0.04, 0.17], cell: [6, 8, 3, 4], brightness: 0.75 },
  { color: hexToRgb('#0a0c15'), widthPx: [50, 140], height: [0.05, 0.24], cell: [9, 12, 5, 7], brightness: 1 },
]

const WARM_WINDOW = hexToRgb('#ffcf8a')
const COOL_WINDOW = hexToRgb('#bcd6ff')
const BEACON = hexToRgb('#ff3020')
const MOON = hexToRgb('#f3ecd8')

/**
 * Night skyline seen from a high floor: dusk sky with stars and a moon, three layers of towers with
 * lit windows, red aircraft beacons on the tallest roofs, and street lights below the horizon.
 * Row 0 is the bottom of the image.
 */
export function cityNight({ width = 2048, height = 1024, seed = 61 }: { width?: number; height?: number; seed?: number } = {}): Pixels {
  const px = createPixels(width, height)
  const horizonRow = Math.floor(CITY_HORIZON * height)
  const r = mulberry32(seed)

  // Lay buildings left to right for each layer, with occasional gaps of sky.
  const layers = CITY_LAYERS.map((layer, li) => {
    const spans = new Int32Array(width).fill(-1)
    const buildings: Building[] = []
    let x = Math.floor(r() * 10)
    while (x < width) {
      const w = Math.round(mix(layer.widthPx[0], layer.widthPx[1], r()) * (width / 2048))
      const tower = li > 0 && r() < 0.12
      const h = mix(layer.height[0], layer.height[1], r()) * (tower ? 1.35 : 1)
      const b: Building = { x0: x, width: w, heightPx: Math.round(h * height), lit: mix(0.15, 0.5, r()), warm: r() < 0.65, id: buildings.length }
      for (let i = x; i < Math.min(width, x + w); i++) spans[i] = buildings.length
      buildings.push(b)
      x += w + (r() < 0.3 ? Math.floor(r() * 8) : 0)
    }
    const sorted = buildings.map((b) => b.heightPx).sort((a, b) => b - a)
    const beaconMin = sorted[Math.floor(sorted.length * 0.12)] ?? Infinity
    return { layer, spans, buildings, beaconMin, li }
  })

  const moonX = width * 0.78
  const moonY = height * 0.86
  const moonR = height * 0.014

  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height
    for (let x = 0; x < width; x++) {
      let c = nightSkyColor(v)

      if (y > horizonRow) {
        // Stars, thinning toward the glowing horizon
        const s = hash2(x, y, seed + 5)
        if (v > CITY_HORIZON + 0.12 && s < 0.0011) c = mixRGB(c, [0.9, 0.92, 1], 0.35 + (s / 0.0011) * 0.5)
        // Moon with a soft halo
        const d = Math.hypot(x - moonX, y - moonY)
        c = mixRGB(c, MOON, (1 - smoothstep(moonR - 1, moonR + 1, d)) * 0.95)
        c = mixRGB(c, [0.35, 0.36, 0.45], Math.exp(-d / (moonR * 3)) * 0.25)
      } else {
        // Street lights scattered across the city below the horizon, denser toward it
        const density = 0.004 + 0.03 * smoothstep(CITY_HORIZON - 0.3, CITY_HORIZON, v)
        const s = hash2(x, y, seed + 9)
        if (s < density) c = mixRGB(c, s < density * 0.3 ? COOL_WINDOW : WARM_WINDOW, 0.25 + 0.4 * (s / density))
      }

      for (const { layer, spans, buildings, beaconMin, li } of layers) {
        const bi = spans[x]
        if (bi < 0) continue
        const b = buildings[bi]
        const ly = y - horizonRow
        if (ly < 0 || ly >= b.heightPx) continue
        const lx = x - b.x0
        // Slightly lighter toward the top, as if lit by the sky glow
        c = mixRGB(layer.color, SKY_GLOW, (ly / height) * 0.6)
        const [cw, ch, ww, wh] = layer.cell
        const inMargin = lx >= 2 && lx < b.width - 2 && ly >= 3 && ly < b.heightPx - 4
        if (inMargin && (lx - 2) % cw < ww && (ly - 3) % ch < wh) {
          const col = Math.floor((lx - 2) / cw)
          const row = Math.floor((ly - 3) / ch)
          const h = hash2(b.id * 131 + col, row, seed + 17 + li)
          if (h < b.lit) {
            const tone = b.warm ? (h < b.lit * 0.15 ? COOL_WINDOW : WARM_WINDOW) : h < b.lit * 0.2 ? WARM_WINDOW : COOL_WINDOW
            const k = layer.brightness * (0.6 + 0.4 * hash2(b.id, row * 7 + col, seed + 23))
            c = [tone[0] * k, tone[1] * k, tone[2] * k]
          }
        }
        // Red aircraft beacon on the tallest roofs
        if (li > 0 && b.heightPx >= beaconMin) {
          const d = Math.hypot(lx - b.width / 2, ly - (b.heightPx + 1))
          if (d < 2.2) c = BEACON
        }
      }
      setRGBA(px, y * width + x, c[0], c[1], c[2])
    }
  }

  // Beacons sit just above their roof line, so draw them again over the sky.
  for (const { spans, buildings, beaconMin, li } of layers) {
    if (li === 0) continue
    for (const b of buildings) {
      if (b.heightPx < beaconMin) continue
      const cx = Math.round(b.x0 + b.width / 2)
      const cy = horizonRow + b.heightPx + 1
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const x = cx + dx
          const y = cy + dy
          if (x < 0 || x >= width || y < 0 || y >= height || Math.hypot(dx, dy) > 2.2) continue
          if (spans[x] !== -1 && buildings[spans[x]].heightPx > b.heightPx + 3) continue
          setRGBA(px, y * width + x, BEACON[0], BEACON[1], BEACON[2])
        }
      }
    }
  }
  return px
}


// ---------------------------------------------------------------------------------------------
// Textiles
// ---------------------------------------------------------------------------------------------

/**
 * Bouclé: a tileable field of small yarn loops (one tile covers 10 cm). Each lattice cell holds one
 * ring-shaped loop at a jittered position and size, so the surface reads as nubbly rather than woven.
 */
export function boucle({ size = 256, cells = 16, seed = 71 }: { size?: number; cells?: number; seed?: number } = {}): { normal: Pixels; height: Float32Array } {
  const height = new Float32Array(size * size)
  const cellPx = size / cells
  const fuzz = createFbm({ periodX: 8, periodY: 8, octaves: 2, seed: seed + 3 })
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cx = Math.floor(x / cellPx)
      const cy = Math.floor(y / cellPx)
      let h = 0
      // Loops can spill into neighbouring cells; look at the 3×3 neighbourhood (wrapping).
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const gx = cx + ox
          const gy = cy + oy
          const wx = ((gx % cells) + cells) % cells
          const wy = ((gy % cells) + cells) % cells
          const px = (gx + 0.2 + 0.6 * hash2(wx, wy, seed)) * cellPx
          const py = (gy + 0.2 + 0.6 * hash2(wx, wy, seed + 1)) * cellPx
          const ring = cellPx * (0.28 + 0.2 * hash2(wx, wy, seed + 2))
          const d = Math.hypot(x + 0.5 - px, y + 0.5 - py)
          const w = cellPx * 0.12
          h = Math.max(h, Math.exp(-((d - ring) * (d - ring)) / (2 * w * w)))
        }
      }
      height[y * size + x] = h * 0.85 + fuzz(x / size, y / size) * 0.15
    }
  }
  return { normal: heightToNormal(height, size, size, 3), height }
}

export interface RugOptions {
  width?: number
  height?: number
  seed?: number
  /** Rug size in meters, used to keep the border an even width. */
  meters?: [number, number]
}

/**
 * Hand-knotted wool rug: heathered oatmeal field, a darker border band inset from the edge, and
 * a faint diamond lattice. Returns colour and a pile normal map; UVs span the whole rug once.
 */
export function rugWool({ width = 768, height = 634, seed = 81, meters = [4.6, 3.8] }: RugOptions = {}): { color: Pixels; normal: Pixels } {
  const color = createPixels(width, height)
  const pile = new Float32Array(width * height)
  const field = hexToRgb(PALETTE.rug)
  const border = hexToRgb(PALETTE.rugBorder)
  const [mw, mh] = meters
  const heatherNoise = createFbm({ periodX: 90, periodY: 74, octaves: 3, seed })
  const cloudNoise = createFbm({ periodX: 6, periodY: 5, octaves: 3, seed: seed + 1 })
  const tuftNoise = createFbm({ periodX: 300, periodY: 250, octaves: 1, seed: seed + 2 })
  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height
    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width
      // Distance to the nearest edge in meters
      const edge = Math.min(u * mw, (1 - u) * mw, v * mh, (1 - v) * mh)
      const band = smoothstep(0.075, 0.085, edge) * (1 - smoothstep(0.215, 0.225, edge))
      const inner = smoothstep(0.255, 0.262, edge) * (1 - smoothstep(0.268, 0.275, edge))
      // Diamond lattice, 0.5 m cells, only inside the field
      const lu = (u * mw) / 0.5
      const lv = (v * mh) / 0.5
      // Distance (in lattice units) to the nearest diagonal line u ± v = integer
      const lineDist = Math.min(Math.abs(wrap01(lu + lv + 0.5) - 0.5), Math.abs(wrap01(lu - lv + 0.5) - 0.5))
      const lattice = (1 - smoothstep(0.008, 0.018, lineDist)) * smoothstep(0.3, 0.32, edge)
      const heather = heatherNoise(u, v)
      const cloud = cloudNoise(u, v)
      let c = mixRGB(field, border, Math.max(band, inner * 0.7))
      c = mixRGB(c, border, lattice * 0.35)
      const k = 0.93 + heather * 0.1 + (cloud - 0.5) * 0.06
      const i = y * width + x
      setRGBA(color, i, c[0] * k, c[1] * k, c[2] * k)
      pile[i] = heather * 0.8 + tuftNoise(u, v) * 0.2 - band * 0.1
    }
  }
  return { color, normal: heightToNormal(pile, width, height, 2.5) }
}

/**
 * Soft contact shadow for normal (not additive) blending: opaque-ish in the middle, fading to fully
 * transparent at the edge circle. Stored in the red channel for use as an alphaMap.
 */
export function softShadow({ size = 128 }: { size?: number } = {}): Pixels {
  const px = createPixels(size, size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(((x + 0.5) / size) * 2 - 1, ((y + 0.5) / size) * 2 - 1)
      const a = 1 - smoothstep(0.25, 1, d)
      setGray(px, y * size + x, a * a)
    }
  }
  return px
}
