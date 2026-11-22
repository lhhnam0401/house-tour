import * as THREE from 'three'

/* Procedural canvas textures, generated once and cached. */

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function canvas(size: number) {
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  return [c, c.getContext('2d')!] as const
}

function shade(hex: string, lightness: number, rand: () => number, spread = 0.08) {
  const c = new THREE.Color(hex)
  const hsl = { h: 0, s: 0, l: 0 }
  c.getHSL(hsl)
  c.setHSL(hsl.h + (rand() - 0.5) * 0.015, hsl.s, THREE.MathUtils.clamp(hsl.l * lightness + (rand() - 0.5) * spread, 0, 1))
  return `#${c.getHexString()}`
}

const canvases = new Map<string, HTMLCanvasElement>()
const textures = new Map<string, THREE.Texture>()

function cachedCanvas(key: string, draw: () => HTMLCanvasElement) {
  let c = canvases.get(key)
  if (!c) {
    c = draw()
    canvases.set(key, c)
  }
  return c
}

function toTexture(key: string, c: HTMLCanvasElement, repeat: [number, number], srgb = true) {
  const fullKey = `${key}|${repeat.join('x')}`
  let tex = textures.get(fullKey)
  if (!tex) {
    tex = new THREE.CanvasTexture(c)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(repeat[0], repeat[1])
    tex.anisotropy = 8
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace
    textures.set(fullKey, tex)
  }
  return tex
}

/** Wooden floor planks. One canvas covers ~2.5 m. */
export function woodTexture(base: string, repeat: [number, number]) {
  const key = `wood:${base}`
  const c = cachedCanvas(key, () => {
    const size = 1024
    const [cv, ctx] = canvas(size)
    const rand = rng(base.length * 97 + base.charCodeAt(1))
    const rows = 8
    const rowH = size / rows
    for (let r = 0; r < rows; r++) {
      let x = -rand() * 400
      while (x < size) {
        const len = 300 + rand() * 420
        const plank = shade(base, 1, rand, 0.1)
        ctx.fillStyle = plank
        ctx.fillRect(x, r * rowH, len, rowH)
        // grain
        for (let g = 0; g < 14; g++) {
          ctx.strokeStyle = `rgba(40,25,10,${0.04 + rand() * 0.08})`
          ctx.lineWidth = 1 + rand() * 2
          ctx.beginPath()
          const y0 = r * rowH + rand() * rowH
          ctx.moveTo(x, y0)
          for (let s = 0; s <= 8; s++) {
            ctx.lineTo(x + (len * s) / 8, y0 + Math.sin(s * 0.9 + g) * (2 + rand() * 3))
          }
          ctx.stroke()
        }
        // occasional knot
        if (rand() < 0.25) {
          ctx.fillStyle = 'rgba(50,30,12,0.25)'
          ctx.beginPath()
          ctx.ellipse(x + rand() * len, r * rowH + rowH / 2, 10 + rand() * 8, 4 + rand() * 3, 0, 0, Math.PI * 2)
          ctx.fill()
        }
        // end joint
        ctx.fillStyle = 'rgba(20,12,5,0.55)'
        ctx.fillRect(x, r * rowH, 2, rowH)
        x += len
      }
      // long seam between rows
      ctx.fillStyle = 'rgba(20,12,5,0.6)'
      ctx.fillRect(0, r * rowH, size, 3)
    }
    return cv
  })
  return toTexture(key, c, repeat)
}

/** Square tiles with grout. `tiles` tiles per canvas edge. */
export function tileTexture(base: string, grout: string, tiles: number, repeat: [number, number]) {
  const key = `tile:${base}:${grout}:${tiles}`
  const c = cachedCanvas(key, () => {
    const size = 1024
    const [cv, ctx] = canvas(size)
    const rand = rng(tiles * 131 + base.charCodeAt(2))
    const t = size / tiles
    ctx.fillStyle = grout
    ctx.fillRect(0, 0, size, size)
    const gap = Math.max(3, t * 0.025)
    for (let i = 0; i < tiles; i++) {
      for (let j = 0; j < tiles; j++) {
        const x = i * t + gap / 2
        const y = j * t + gap / 2
        const grad = ctx.createLinearGradient(x, y, x + t, y + t)
        const col = shade(base, 1, rand, 0.04)
        grad.addColorStop(0, shade(col, 1.04, rand, 0.01))
        grad.addColorStop(1, shade(col, 0.97, rand, 0.01))
        ctx.fillStyle = grad
        ctx.fillRect(x, y, t - gap, t - gap)
        // faint speckle
        for (let s = 0; s < 40; s++) {
          ctx.fillStyle = `rgba(0,0,0,${rand() * 0.05})`
          ctx.fillRect(x + rand() * (t - gap), y + rand() * (t - gap), 2, 2)
        }
      }
    }
    return cv
  })
  return toTexture(key, c, repeat)
}

/** Very subtle plaster noise for painted walls (tints the material colour). */
export function plasterTexture() {
  const key = 'plaster'
  const c = cachedCanvas(key, () => {
    const size = 256
    const [cv, ctx] = canvas(size)
    const rand = rng(7)
    ctx.fillStyle = '#f4f4f4'
    ctx.fillRect(0, 0, size, size)
    for (let i = 0; i < 2600; i++) {
      const v = 225 + Math.floor(rand() * 30)
      ctx.fillStyle = `rgba(${v},${v},${v},0.5)`
      ctx.fillRect(rand() * size, rand() * size, 1 + rand() * 2, 1 + rand() * 2)
    }
    return cv
  })
  return toTexture(key, c, [3, 2])
}

/** Abstract painting for picture frames. */
export function paintingTexture(seed: number, palette: string[]) {
  const key = `paint:${seed}:${palette.join()}`
  const c = cachedCanvas(key, () => {
    const size = 512
    const [cv, ctx] = canvas(size)
    const rand = rng(seed)
    ctx.fillStyle = palette[0]
    ctx.fillRect(0, 0, size, size)
    const style = seed % 3
    if (style === 0) {
      // soft circles
      for (let i = 0; i < 9; i++) {
        ctx.globalAlpha = 0.55 + rand() * 0.4
        ctx.fillStyle = palette[1 + Math.floor(rand() * (palette.length - 1))]
        ctx.beginPath()
        ctx.arc(rand() * size, rand() * size, 40 + rand() * 150, 0, Math.PI * 2)
        ctx.fill()
      }
    } else if (style === 1) {
      // landscape bands
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = palette[i % palette.length]
        ctx.beginPath()
        const y = size * (0.3 + i * 0.12)
        ctx.moveTo(0, y)
        for (let x = 0; x <= size; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.01 + i * 2 + rand()) * 30)
        ctx.lineTo(size, size)
        ctx.lineTo(0, size)
        ctx.fill()
      }
      ctx.fillStyle = palette[palette.length - 1]
      ctx.beginPath()
      ctx.arc(size * 0.72, size * 0.22, 46, 0, Math.PI * 2)
      ctx.fill()
    } else {
      // geometric blocks
      for (let i = 0; i < 12; i++) {
        ctx.globalAlpha = 0.85
        ctx.fillStyle = palette[1 + Math.floor(rand() * (palette.length - 1))]
        ctx.fillRect(rand() * size, rand() * size, 60 + rand() * 200, 20 + rand() * 120)
      }
      ctx.globalAlpha = 1
      ctx.strokeStyle = palette[0]
      ctx.lineWidth = 10
      ctx.strokeRect(size * 0.1, size * 0.1, size * 0.8, size * 0.8)
    }
    ctx.globalAlpha = 1
    // canvas texture
    for (let i = 0; i < 3000; i++) {
      ctx.fillStyle = `rgba(255,255,255,${rand() * 0.05})`
      ctx.fillRect(rand() * size, rand() * size, 2, 2)
    }
    return cv
  })
  return toTexture(key, c, [1, 1])
}

/** What's on TV: a sunset over hills. */
export function tvTexture() {
  const key = 'tv'
  const c = cachedCanvas(key, () => {
    const size = 512
    const [cv, ctx] = canvas(size)
    const sky = ctx.createLinearGradient(0, 0, 0, size)
    sky.addColorStop(0, '#1d2b64')
    sky.addColorStop(0.45, '#c86b85')
    sky.addColorStop(0.7, '#f8b26a')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, size, size)
    ctx.fillStyle = '#ffe3a3'
    ctx.beginPath()
    ctx.arc(size * 0.62, size * 0.62, 60, 0, Math.PI * 2)
    ctx.fill()
    const hills = ['#5a3f6b', '#3d2c52', '#24203a']
    hills.forEach((col, i) => {
      ctx.fillStyle = col
      ctx.beginPath()
      ctx.moveTo(0, size)
      for (let x = 0; x <= size; x += 16) {
        ctx.lineTo(x, size * (0.66 + i * 0.09) + Math.sin(x * 0.012 + i * 1.7) * 26)
      }
      ctx.lineTo(size, size)
      ctx.fill()
    })
    ctx.fillStyle = 'rgba(255,255,255,0.85)'
    ctx.font = 'bold 22px system-ui, sans-serif'
    ctx.fillText('CASA TV', 24, 40)
    return cv
  })
  return toTexture(key, c, [1, 1])
}
