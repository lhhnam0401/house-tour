import { useMemo } from 'react'
import * as THREE from 'three'
import { useToggle } from '../../store'
import { tvTexture } from '../../textures'
import { RoundedBox } from '@react-three/drei'
import { useLivingMaterials } from './materialsContext'
import { MeterBox } from './Meter'
import { Glow } from './Decals'
import { createPanelWithOpening } from './geometry'
import { Fireplace } from './Fireplace'
import { ShelfDecor, TableLamp, RingSculpture, BookStack, Vessel } from './ShelfDecor'
import {
  BACK_WALL_Z, CEILING_Y, MEDIA_DEPTH, MEDIA_FRONT_Z, BREAST, FIREBOX, TV, LEFT_BUILTIN, RIGHT_BUILTIN,
  CABINET, SHELF_TOPS, SHELF_THICKNESS, PANEL_THICKNESS, ARTWORK,
} from './layout'

/** Back wall: marble chimney breast with fireplace opening and TV, walnut shelves, cabinets and art. */
export function MediaWall() {
  return (
    <group name="media-wall">
      <ChimneyBreast />
      <FireboxLiner />
      <Fireplace />
      <Television />
      <Shelves />
      <FloatingCabinet
        name="cabinet-left"
        x0={LEFT_BUILTIN.x0}
        x1={LEFT_BUILTIN.x1}
        backZ={BACK_WALL_Z + PANEL_THICKNESS}
        doors={3}
      />
      <FloatingCabinet name="cabinet-right" x0={RIGHT_BUILTIN.x0} x1={RIGHT_BUILTIN.x1} backZ={BACK_WALL_Z} doors={4} />
      <CabinetDecor />
      <Artwork />
    </group>
  )
}

/** Styling on the two cabinet tops: a lamp, sculpture, books and a bowl on the right; vases on the left. */
function CabinetDecor() {
  const top = CABINET.y1 + CABINET.top
  const z = BACK_WALL_Z + 0.21
  const stack = [
    { width: 0.27, depth: 0.2, thickness: 0.04, color: 3 },
    { width: 0.24, depth: 0.18, thickness: 0.03, color: 2 },
    { width: 0.22, depth: 0.16, thickness: 0.035, color: 5 },
  ]
  const leftZ = BACK_WALL_Z + PANEL_THICKNESS + 0.2
  return (
    <group name="cabinet-decor">
      <TableLamp x={4.42} y={top} z={z} wallZ={BACK_WALL_Z} />
      <group position={[0, top, 0]}>
        <RingSculpture x={2.02} z={z} ringRadius={0.12} />
        <BookStack x={2.75} z={z} rotation={0.12} books={stack} topper={false} />
        <Vessel x={3.2} z={z + 0.03} kind="bowl" height={0.07} radius={0.13} glaze={0} />
        <Vessel x={-3.45} z={leftZ} kind="amphora" height={0.36} radius={0.09} glaze={1} />
        <Vessel x={-3.2} z={leftZ + 0.04} kind="jar" height={0.2} radius={0.07} glaze={0} />
      </group>
    </group>
  )
}

function ChimneyBreast() {
  const m = useLivingMaterials()
  const geometry = useMemo(
    () => createPanelWithOpening({ x0: BREAST.x0, x1: BREAST.x1, y0: 0, y1: CEILING_Y }, FIREBOX, MEDIA_DEPTH),
    [],
  )
  return <mesh name="chimney-breast" geometry={geometry} material={m.marble} position={[0, 0, BACK_WALL_Z]} receiveShadow />
}

/** Matte black steel lining inside the fireplace opening, set back to leave a 2.5 cm marble reveal. */
function FireboxLiner() {
  const m = useLivingMaterials()
  const { x0, x1, y0, y1 } = FIREBOX
  const w = x1 - x0
  const h = y1 - y0
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2
  const t = 0.01
  const back = BACK_WALL_Z + 0.005
  const front = MEDIA_FRONT_Z - 0.025
  const d = front - back
  const cz = (front + back) / 2
  return (
    <group name="firebox">
      <MeterBox args={[w, h, t]} position={[cx, cy, back + t / 2]} material={m.fireboxLiner} receiveShadow />
      <MeterBox args={[w, t, d]} position={[cx, y0 + t / 2, cz]} material={m.fireboxLiner} receiveShadow />
      <MeterBox args={[w, t, d]} position={[cx, y1 - t / 2, cz]} material={m.fireboxLiner} receiveShadow />
      <MeterBox args={[t, h - 2 * t, d]} position={[x0 + t / 2, cy, cz]} material={m.fireboxLiner} receiveShadow />
      <MeterBox args={[t, h - 2 * t, d]} position={[x1 - t / 2, cy, cz]} material={m.fireboxLiner} receiveShadow />
    </group>
  )
}

/** Slim wall-mounted TV in art mode, with faint bias lighting on the marble behind it. */
function Television() {
  const m = useLivingMaterials()
  // Art mode while off; switching it on in walk mode puts a programme on.
  const on = useToggle('tv')
  // Built on first use: the programme's canvas texture needs a DOM.
  const programme = useMemo(
    () => (on ? new THREE.MeshBasicMaterial({ name: 'tvProgramme', map: tvTexture(), color: new THREE.Color(0.8, 0.8, 0.8) }) : null),
    [on],
  )
  const depth = 0.035
  const z = MEDIA_FRONT_Z + 0.012 + depth / 2
  return (
    <group name="tv" position={[0, TV.y, 0]}>
      <Glow size={[2.6, 1.6]} position={[0, 0, MEDIA_FRONT_Z + 0.0015]} color="#ffd9ad" intensity={0.16} />
      <RoundedBox
        args={[TV.width, TV.height, depth]}
        radius={0.006}
        smoothness={3}
        position={[0, 0, z]}
        material={m.tvBody}
        castShadow
      />
      <mesh name="tv-screen" position={[0, 0, z + depth / 2 + 0.0008]} material={programme ?? m.tvScreen}>
        <planeGeometry args={[TV.width - 0.02, TV.height - 0.02]} />
      </mesh>
    </group>
  )
}

/** Walnut-panelled niche left of the breast with three floating shelves, each lit by an LED strip. */
function Shelves() {
  const m = useLivingMaterials()
  const { x0, x1 } = LEFT_BUILTIN
  const w = x1 - x0
  const cx = (x0 + x1) / 2
  const panelFront = BACK_WALL_Z + PANEL_THICKNESS
  const depth = MEDIA_FRONT_Z - panelFront
  // Each shelf's LED lights the surface below it: the next shelf down, or the cabinet top.
  const surfacesBelow = [CABINET.y1 + CABINET.top, ...SHELF_TOPS.slice(0, -1)]

  return (
    <group name="shelves">
      <MeterBox
        args={[w, CEILING_Y, PANEL_THICKNESS]}
        position={[cx, CEILING_Y / 2, BACK_WALL_Z + PANEL_THICKNESS / 2]}
        material={m.walnutVertical}
        receiveShadow
      />
      {SHELF_TOPS.map((top, i) => {
        const underside = top - SHELF_THICKNESS
        return (
          <group key={top}>
            <MeterBox
              args={[w, SHELF_THICKNESS, depth]}
              position={[cx, top - SHELF_THICKNESS / 2, panelFront + depth / 2]}
              material={m.walnut}
              castShadow
            />
            <MeterBox args={[w - 0.12, 0.004, 0.012]} position={[cx, underside - 0.002, MEDIA_FRONT_Z - 0.03]} material={m.ledWarm} />
            {/* Wash down the walnut panel, brightest right under the shelf */}
            <Glow shape="strip" size={[w - 0.04, 0.5]} position={[cx, underside - 0.25, panelFront + 0.0015]} intensity={0.55} />
            {/* Pool on the surface below, brightest toward the front where the LED is */}
            <Glow
              shape="strip"
              size={[w - 0.04, depth - 0.02]}
              rotation={[-Math.PI / 2, 0, Math.PI]}
              position={[cx, surfacesBelow[i] + 0.0015, panelFront + depth / 2]}
              intensity={0.3}
            />
            <ShelfDecor seed={101 * (i + 1)} top={top} x={cx} width={w - 0.04} backZ={panelFront} />
          </group>
        )
      })}
    </group>
  )
}

interface CabinetProps {
  name: string
  x0: number
  x1: number
  /** z of the cabinet's back (the wall, or the walnut panel in front of it). */
  backZ: number
  doors: number
}

/** Wall-hung walnut cabinet with fluted push-open doors, a marble top and an LED strip underneath. */
function FloatingCabinet({ name, x0, x1, backZ, doors }: CabinetProps) {
  const m = useLivingMaterials()
  const w = x1 - x0
  const cx = (x0 + x1) / 2
  const { y0, y1, top } = CABINET
  const h = y1 - y0
  const cy = (y0 + y1) / 2
  const doorT = 0.02
  const gap = 0.004
  const carcassD = MEDIA_FRONT_Z - doorT - backZ
  const doorW = (w - gap * (doors + 1)) / doors
  const topD = MEDIA_FRONT_Z + 0.01 - backZ
  const glowDepth = 0.6

  return (
    <group name={name}>
      <MeterBox args={[w, h, carcassD]} position={[cx, cy, backZ + carcassD / 2]} material={m.walnut} castShadow />
      {/* Dark backing so the gaps between doors read as shadow lines */}
      <MeterBox args={[w - 0.01, h - 0.01, 0.002]} position={[cx, cy, MEDIA_FRONT_Z - doorT + 0.001]} material={m.shadowGap} />
      {Array.from({ length: doors }, (_, i) => (
        <MeterBox
          key={i}
          args={[doorW, h - 2 * gap, doorT]}
          position={[x0 + gap + doorW / 2 + i * (doorW + gap), cy, MEDIA_FRONT_Z - doorT / 2]}
          material={m.walnutFluted}
          castShadow
        />
      ))}
      <MeterBox args={[w, top, topD]} position={[cx, y1 + top / 2, backZ + topD / 2]} material={m.marble} castShadow />
      <MeterBox args={[w - 0.12, 0.004, 0.012]} position={[cx, y0 - 0.002, MEDIA_FRONT_Z - 0.04]} material={m.ledWarm} />
      {/* Floor wash from the LED: brightest just under the cabinet's front edge, fading into the room */}
      <Glow
        shape="strip"
        size={[w + 0.3, glowDepth]}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[cx, 0.0035, MEDIA_FRONT_Z - 0.1 + glowDepth / 2]}
        intensity={0.45}
      />
    </group>
  )
}

/** Large abstract canvas in a floating brass frame, lit by a brass picture light. */
function Artwork() {
  const m = useLivingMaterials()
  const { x, y, width, height } = ARTWORK
  const float = 0.012
  const profile = 0.012
  const frameD = 0.045
  const canvasD = 0.035
  const innerW = width + 2 * float
  const innerH = height + 2 * float
  const canvasFront = BACK_WALL_Z + 0.004 + canvasD
  const poolH = height * 0.85

  return (
    <group name="artwork" position={[x, y, 0]}>
      <MeterBox args={[innerW, innerH, 0.004]} position={[0, 0, BACK_WALL_Z + 0.002]} material={m.shadowGap} />
      {/* Default box UVs (0..1 per face) map the painting onto the front and wrap it round the edges */}
      <mesh name="art-canvas" position={[0, 0, canvasFront - canvasD / 2]} material={m.artCanvas} castShadow>
        <boxGeometry args={[width, height, canvasD]} />
      </mesh>
      {[1, -1].map((s) => (
        <MeterBox
          key={`h${s}`}
          args={[innerW + 2 * profile, profile, frameD]}
          position={[0, s * (innerH / 2 + profile / 2), BACK_WALL_Z + frameD / 2]}
          material={m.brass}
          castShadow
        />
      ))}
      {[1, -1].map((s) => (
        <MeterBox
          key={`v${s}`}
          args={[profile, innerH, frameD]}
          position={[s * (innerW / 2 + profile / 2), 0, BACK_WALL_Z + frameD / 2]}
          material={m.brass}
          castShadow
        />
      ))}
      <PictureLight y={height / 2 + 0.14} />
      <Glow
        shape="strip"
        size={[width - 0.1, poolH]}
        position={[0, height / 2 - poolH / 2, canvasFront + 0.0012]}
        color="#ffe2b8"
        intensity={0.32}
      />
    </group>
  )
}

function PictureLight({ y }: { y: number }) {
  const m = useLivingMaterials()
  const reach = 0.16
  const barZ = BACK_WALL_Z + reach
  return (
    <group name="picture-light" position={[0, y, 0]}>
      <MeterBox args={[0.07, 0.07, 0.012]} position={[0, 0, BACK_WALL_Z + 0.006]} material={m.brass} />
      <mesh position={[0, 0, BACK_WALL_Z + reach / 2]} rotation={[Math.PI / 2, 0, 0]} material={m.brass}>
        <cylinderGeometry args={[0.007, 0.007, reach, 12]} />
      </mesh>
      <mesh position={[0, 0, barZ]} rotation={[0, 0, Math.PI / 2]} material={m.brass} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.95, 24]} />
      </mesh>
      <MeterBox args={[0.88, 0.004, 0.014]} position={[0, -0.02, barZ - 0.004]} material={m.ledWarm} />
    </group>
  )
}
