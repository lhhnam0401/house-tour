import { useMemo } from 'react'
import { useLivingMaterials } from './materialsContext'
import { MeterBox } from './Meter'
import { createCurtainGeometry } from './geometry'
import { LEFT_WALL_X, CEILING_Y, WINDOW, VIEW_BOX, CURTAIN, LIGHTS } from './layout'

const WALL_X = -5
const WALL_T = 0.15

/** Left wall with floor-to-ceiling glazing, sheer curtains and the night city beyond. */
export function WindowWall() {
  const { z0, z1, height } = WINDOW
  return (
    <group name="window-wall">
      <WallAroundOpening />
      <WindowFrame />
      <Curtains />
      <WindowView />
      {/* Cool city light through the glass. Area lights emit toward local -Z; -90° about Y points it at +X. */}
      <rectAreaLight
        name="window-light"
        position={[LEFT_WALL_X + 0.225, height / 2, (z0 + z1) / 2]}
        rotation={[0, -Math.PI / 2, 0]}
        width={z1 - z0}
        height={height}
        color="#a9bde0"
        intensity={LIGHTS.window}
      />
    </group>
  )
}

/** Plaster wall pieces either side of and above the opening, with their skirting. */
function WallAroundOpening() {
  const m = useLivingMaterials()
  const { z0, z1, height } = WINDOW
  // The room runs from z = -5 to 5.
  const backLen = z0 + 5
  const frontLen = 5 - z1
  const headerH = CEILING_Y - height
  const skirt = (from: number, to: number) => (
    <MeterBox
      args={[0.018, 0.12, to - from]}
      position={[LEFT_WALL_X + 0.009, 0.062, (from + to) / 2]}
      material={m.skirting}
      receiveShadow
    />
  )
  return (
    <group name="left-wall">
      <MeterBox args={[WALL_T, CEILING_Y, backLen]} position={[WALL_X, CEILING_Y / 2, -5 + backLen / 2]} material={m.plaster} receiveShadow />
      <MeterBox args={[WALL_T, CEILING_Y, frontLen]} position={[WALL_X, CEILING_Y / 2, z1 + frontLen / 2]} material={m.plaster} receiveShadow />
      <MeterBox args={[WALL_T, headerH, z1 - z0]} position={[WALL_X, height + headerH / 2, (z0 + z1) / 2]} material={m.plaster} receiveShadow />
      {skirt(-4.925, z0)}
      {skirt(z1, 5)}
    </group>
  )
}

/** Slim black steel frame: jambs, head, floor track, three mullions and a transom. */
function WindowFrame() {
  const m = useLivingMaterials()
  const { z0, z1, height, frameX, transomY, panes } = WINDOW
  const span = z1 - z0
  const cz = (z0 + z1) / 2
  const depth = 0.08
  const profile = 0.05
  const bar = 0.04
  const mullions = Array.from({ length: panes - 1 }, (_, k) => z0 + (span / panes) * (k + 1))
  return (
    <group name="window-frame">
      <MeterBox args={[depth, height, profile]} position={[frameX, height / 2, z0 + profile / 2]} material={m.blackMetal} />
      <MeterBox args={[depth, height, profile]} position={[frameX, height / 2, z1 - profile / 2]} material={m.blackMetal} />
      <MeterBox args={[depth, profile, span]} position={[frameX, height - profile / 2, cz]} material={m.blackMetal} />
      <MeterBox args={[depth, 0.03, span]} position={[frameX, 0.015, cz]} material={m.blackMetal} />
      {mullions.map((z) => (
        <MeterBox key={z} args={[depth * 0.8, height, bar]} position={[frameX, height / 2, z]} material={m.blackMetal} />
      ))}
      <MeterBox args={[depth * 0.8, bar, span]} position={[frameX, transomY, cz]} material={m.blackMetal} />
      <mesh name="window-glass" position={[frameX, height / 2, cz]} rotation={[0, Math.PI / 2, 0]} material={m.glass}>
        <planeGeometry args={[span, height]} />
      </mesh>
    </group>
  )
}

/** Two sheer linen panels gathered at the ends of the window, on a black ceiling track. */
function Curtains() {
  const m = useLivingMaterials()
  const { x, top, drop, width, folds, depth, backZ, frontZ } = CURTAIN
  const back = useMemo(() => createCurtainGeometry({ width, height: drop, folds, depth, seed: 3 }), [width, drop, folds, depth])
  const front = useMemo(() => createCurtainGeometry({ width, height: drop, folds, depth, seed: 8 }), [width, drop, folds, depth])
  const trackFrom = backZ - width / 2 - 0.2
  const trackTo = frontZ + width / 2 + 0.2
  const y = top - drop / 2
  return (
    <group name="curtains">
      <MeterBox args={[0.03, 0.025, trackTo - trackFrom]} position={[x, top + 0.0125, (trackFrom + trackTo) / 2]} material={m.blackMetal} />
      {/* Panels hang in the YZ plane; their folds push out along +X into the room */}
      <mesh geometry={back} material={m.curtain} position={[x, y, backZ]} rotation={[0, Math.PI / 2, 0]} />
      <mesh geometry={front} material={m.curtain} position={[x, y, frontZ]} rotation={[0, Math.PI / 2, 0]} />
    </group>
  )
}

/**
 * Backdrop box outside the window: the skyline on the far plane, sky gradient on the sides, and
 * plain sky and ground colours above and below. Every plane faces into the box, so the box is
 * invisible from outside the house.
 */
function WindowView() {
  const m = useLivingMaterials()
  const { near, far, z0, z1, y0, y1 } = VIEW_BOX
  const width = z1 - z0
  const height = y1 - y0
  const depth = near - far
  const cx = (near + far) / 2
  const cy = (y0 + y1) / 2
  const cz = (z0 + z1) / 2
  return (
    <group name="window-view">
      <mesh name="view-far" position={[far, cy, cz]} rotation={[0, Math.PI / 2, 0]} material={m.cityView}>
        <planeGeometry args={[width, height]} />
      </mesh>
      <mesh name="view-back" position={[cx, cy, z0]} material={m.skyView}>
        <planeGeometry args={[depth, height]} />
      </mesh>
      <mesh name="view-front" position={[cx, cy, z1]} rotation={[0, Math.PI, 0]} material={m.skyView}>
        <planeGeometry args={[depth, height]} />
      </mesh>
      <mesh name="view-top" position={[cx, y1, cz]} rotation={[Math.PI / 2, 0, 0]} material={m.zenithView}>
        <planeGeometry args={[depth, width]} />
      </mesh>
      <mesh name="view-bottom" position={[cx, y0, cz]} rotation={[-Math.PI / 2, 0, 0]} material={m.groundView}>
        <planeGeometry args={[depth, width]} />
      </mesh>
    </group>
  )
}
