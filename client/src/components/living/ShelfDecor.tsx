import { useMemo } from 'react'
import { useLivingMaterials } from './materialsContext'
import { BOOK_KEYS, GLAZE_KEYS } from './materials'
import { createVesselGeometry } from './geometry'
import { arrangeShelfDecor, type DecorItem, type FlatBook, type UprightBook, type VesselKind } from './scatter'
import { Glow } from './Decals'
import { MeterBox } from './Meter'

interface ShelfProps {
  seed: number
  /** Shelf top surface height. */
  top: number
  /** Shelf centre x and usable width. */
  x: number
  width: number
  /** z of the shelf back (the panel or wall). */
  backZ: number
}

/** A seeded, styled arrangement of books, ceramics and brass on one shelf. */
export function ShelfDecor({ seed, top, x, width, backZ }: ShelfProps) {
  const items = useMemo(() => arrangeShelfDecor(seed, width), [seed, width])
  return (
    <group name="shelf-decor" position={[x, top, 0]}>
      {items.map((item, i) => (
        <DecorPiece key={i} item={item} backZ={backZ} />
      ))}
    </group>
  )
}

export function DecorPiece({ item, backZ }: { item: DecorItem; backZ: number }) {
  switch (item.kind) {
    case 'books':
      return <BookRow x={item.x - item.width / 2} books={item.books} backZ={backZ} />
    case 'stack':
      return (
        <BookStack x={item.x} z={backZ + 0.22} rotation={item.rotation} books={item.books} topper={item.topper} />
      )
    case 'vessel':
      return (
        <Vessel x={item.x} z={backZ + 0.2} kind={item.vessel} height={item.height} radius={item.radius} glaze={item.color} />
      )
    case 'sculpture':
      return <RingSculpture x={item.x} z={backZ + 0.2} ringRadius={item.ringRadius} />
  }
}

/** Left edge x of each book in a row, packed side by side from `start`. */
function packBooks(books: UprightBook[], start: number): number[] {
  const out: number[] = []
  let cursor = start
  for (const b of books) {
    out.push(cursor + b.thickness / 2)
    cursor += b.thickness
  }
  return out
}

/** Upright books with their spines facing the room. */
function BookRow({ x, books, backZ }: { x: number; books: UprightBook[]; backZ: number }) {
  const m = useLivingMaterials()
  const xs = packBooks(books, x)
  return (
    <group>
      {books.map((b, i) => {
        const cover = m[BOOK_KEYS[b.color]]
        return (
          // Box faces: +x, -x, +y, -y, +z (spine), -z (fore-edge)
          <mesh
            key={i}
            position={[xs[i], b.height / 2, backZ + 0.025 + b.depth / 2]}
            material={[cover, cover, m.bookPages, m.bookPages, cover, m.bookPages]}
          >
            <boxGeometry args={[b.thickness, b.height, b.depth]} />
          </mesh>
        )
      })}
    </group>
  )
}

/** Books lying flat, optionally topped with a small brass sphere. */
export function BookStack({ x, z, rotation, books, topper }: { x: number; z: number; rotation: number; books: FlatBook[]; topper: boolean }) {
  const m = useLivingMaterials()
  const ys = books.map((_, i) => books.slice(0, i).reduce((s, b) => s + b.thickness, 0))
  const height = books.reduce((s, b) => s + b.thickness, 0)
  return (
    <group position={[x, 0, z]} rotation={[0, rotation, 0]}>
      {books.map((b, i) => {
        const cover = m[BOOK_KEYS[b.color]]
        return (
          <mesh
            key={i}
            position={[(i % 2 ? 1 : -1) * 0.006, ys[i] + b.thickness / 2, 0]}
            rotation={[0, (i % 3) * 0.04 - 0.04, 0]}
            material={[m.bookPages, m.bookPages, cover, cover, cover, m.bookPages]}
          >
            <boxGeometry args={[b.width, b.thickness, b.depth]} />
          </mesh>
        )
      })}
      {topper && (
        <mesh position={[0.02, height + 0.028, 0.01]} material={m.brass}>
          <sphereGeometry args={[0.028, 24, 16]} />
        </mesh>
      )}
    </group>
  )
}

export function Vessel({ x, z, kind, height, radius, glaze, y = 0 }: {
  x: number; z: number; kind: VesselKind; height: number; radius: number; glaze: number; y?: number
}) {
  const m = useLivingMaterials()
  const geometry = useMemo(() => createVesselGeometry(kind, height, radius), [kind, height, radius])
  return <mesh geometry={geometry} material={m[GLAZE_KEYS[glaze % GLAZE_KEYS.length]]} position={[x, y, z]} />
}

/** Brass ring with a small orb, on a marble plinth. */
export function RingSculpture({ x, z, ringRadius }: { x: number; z: number; ringRadius: number }) {
  const m = useLivingMaterials()
  const plinthH = 0.04
  const tube = Math.max(0.007, ringRadius * 0.1)
  return (
    <group position={[x, 0, z]}>
      <MeterBox args={[ringRadius * 1.4, plinthH, ringRadius * 1.1]} position={[0, plinthH / 2, 0]} material={m.marble} />
      <mesh position={[0, plinthH + ringRadius + tube, 0]} material={m.brass}>
        <torusGeometry args={[ringRadius, tube, 16, 64]} />
      </mesh>
      <mesh position={[ringRadius * 0.25, plinthH + tube + ringRadius * 0.3, 0]} material={m.brass}>
        <sphereGeometry args={[ringRadius * 0.3, 24, 16]} />
      </mesh>
    </group>
  )
}

/** Ceramic table lamp: glazed base, brass neck and a glowing linen shade (no real light). */
export function TableLamp({ x, y, z, wallZ }: { x: number; y: number; z: number; wallZ: number }) {
  const m = useLivingMaterials()
  const baseH = 0.34
  const shadeH = 0.24
  const shadeY = baseH + 0.08 + shadeH / 2 - 0.04
  return (
    <group name="table-lamp" position={[x, y, 0]}>
      <Vessel x={0} z={z} kind="jar" height={baseH} radius={0.12} glaze={2} />
      <mesh position={[0, baseH + 0.04, z]} material={m.brass}>
        <cylinderGeometry args={[0.012, 0.012, 0.08, 12]} />
      </mesh>
      <mesh position={[0, shadeY, z]} material={m.lampShade}>
        <cylinderGeometry args={[0.14, 0.18, shadeH, 48, 1, true]} />
      </mesh>
      {/* Warm pools on the wall behind and on the surface below */}
      <Glow size={[1.1, 1.1]} position={[0, shadeY, wallZ + 0.0015]} intensity={0.35} />
      <Glow size={[0.7, 0.7]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0015, z]} intensity={0.22} />
    </group>
  )
}
