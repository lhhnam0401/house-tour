import { useLayoutEffect } from 'react'
import { Wall, type Opening } from './Wall'
import { HingedDoor } from './HingedDoor'
import { PictureFrame, Plant, Rug } from '../props'
import { Solid } from '../common/Solid'
import { addCollider, removeCollider } from '../../systems/colliders'
import { tileTexture, woodTexture } from '../../textures'
import {
  DOOR_HEIGHT,
  DOOR_WIDTH,
  DOOR_Z,
  ROOMS,
  ROOM_SIZE,
  ROOM_SPACING,
  WALL_HEIGHT,
  WALL_THICKNESS,
  type FloorKind,
  type Room,
  type WindowSpec,
} from '../../rooms'

const HALF = ROOM_SIZE / 2
const T = WALL_THICKNESS
const CORRIDOR_WALL = '#d9d2c6'

function floorMap(kind: FloorKind, color: string, repeat: [number, number]) {
  switch (kind) {
    case 'oak':
    case 'ash':
      return woodTexture(color, repeat)
    case 'tileDark':
      return tileTexture(color, '#2c2c2e', 4, repeat)
    case 'tileLight':
      return tileTexture(color, '#8f8f8c', 2, repeat)
  }
}

function windowOpening(w: WindowSpec, at: number): Opening {
  return { kind: 'window', at, width: w.width, bottom: w.sill, top: w.sill + w.height, window: w }
}

const doorOpening = (at: number): Opening => ({ kind: 'door', at, width: DOOR_WIDTH, bottom: 0, top: DOOR_HEIGHT })

function RoomShell({ room, index }: { room: Room; index: number }) {
  const isFirst = index === 0
  const isLast = index === ROOMS.length - 1
  const floorRoughness = room.floor.startsWith('tile') ? 0.35 : 0.65

  // Left wall is rotated +90°: wall-local x maps to world -z. Right wall: -90°, local x → world +z.
  const backOpenings = room.windows.filter((w) => w.wall === 'back').map((w) => windowOpening(w, w.at))
  const leftOpenings = [
    ...room.windows.filter((w) => w.wall === 'left').map((w) => windowOpening(w, -w.at)),
    ...(isFirst ? [] : [doorOpening(-DOOR_Z)]),
  ]
  const rightOpenings = [
    ...room.windows.filter((w) => w.wall === 'right').map((w) => windowOpening(w, w.at)),
    ...(isLast ? [] : [doorOpening(DOOR_Z)]),
  ]

  const rightWall = (
    <Wall
      position={[room.x + HALF, 0, 0]}
      rotationY={-Math.PI / 2}
      length={ROOM_SIZE}
      color={room.wallColor}
      openings={rightOpenings}
      trim={isLast ? 'front' : 'both'}
    />
  )
  if (room.ownShell) return rightWall

  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[room.x, 0, 0]}>
        <planeGeometry args={[ROOM_SIZE, ROOM_SIZE]} />
        <meshStandardMaterial map={floorMap(room.floor, room.floorColor, [4, 4])} roughness={floorRoughness} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[room.x, WALL_HEIGHT, 0]}>
        <planeGeometry args={[ROOM_SIZE, ROOM_SIZE]} />
        <meshStandardMaterial color="#f4f2ed" roughness={1} />
      </mesh>

      <Wall
        position={[room.x, 0, -HALF]}
        length={ROOM_SIZE + T}
        color={room.wallColor}
        openings={backOpenings}
        trimInset={T}
      />
      <Wall
        position={[room.x - HALF, 0, 0]}
        rotationY={Math.PI / 2}
        length={ROOM_SIZE}
        color={room.wallColor}
        openings={leftOpenings}
        trim={isFirst ? 'front' : 'both'}
      >
        {room.leftDoor && <HingedDoor id={room.leftDoor} at={-DOOR_Z} width={DOOR_WIDTH} height={DOOR_HEIGHT} />}
      </Wall>
      {rightWall}
    </group>
  )
}

/** Short hallway between two rooms (world x from `x0` to `x0 + 2`). */
function Corridor({ x0, index }: { x0: number; index: number }) {
  const cx = x0 + (ROOM_SPACING - ROOM_SIZE) / 2
  const width = ROOM_SPACING - ROOM_SIZE
  const inner = width - T
  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0, 0]}>
        <planeGeometry args={[width, ROOM_SIZE]} />
        <meshStandardMaterial map={woodTexture('#8d6e4f', [0.8, 4])} roughness={0.65} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[cx, WALL_HEIGHT, 0]}>
        <planeGeometry args={[width, ROOM_SIZE]} />
        <meshStandardMaterial color="#f4f2ed" roughness={1} />
      </mesh>
      <Wall position={[cx, 0, -HALF]} length={inner} color={CORRIDOR_WALL} />

      {/* Doormat where you cross between rooms */}
      <Rug position={[cx, 0, DOOR_Z]} size={[inner - 0.2, 1.3]} color="#6d5a48" border="#4a3d31" />

      {/* A little something at the end of each nook */}
      <PictureFrame
        position={[cx, 2.2, -HALF + T / 2 + 0.03]}
        size={[0.9, 1.2]}
        seed={20 + index}
        palette={[['#efe7da', '#c86b4a', '#2f4858', '#d9b26f'], ['#20303f', '#86bbd8', '#f2e8cf', '#e07a5f'], ['#f4f1de', '#81b29a', '#3d405b', '#f2cc8f']][index % 3]}
      />
      {index === 1 ? (
        <Solid>
          <mesh castShadow receiveShadow position={[cx, 0.8, -HALF + T / 2 + 0.2]}>
            <boxGeometry args={[1.3, 0.05, 0.36]} />
            <meshStandardMaterial color="#4b3829" roughness={0.5} />
          </mesh>
          {[-0.6, 0.6].map((dx) => (
            <mesh key={dx} castShadow position={[cx + dx, 0.39, -HALF + T / 2 + 0.2]}>
              <boxGeometry args={[0.04, 0.78, 0.3]} />
              <meshStandardMaterial color="#3a2b1f" roughness={0.5} />
            </mesh>
          ))}
          <mesh castShadow position={[cx - 0.3, 0.98, -HALF + T / 2 + 0.2]}>
            <cylinderGeometry args={[0.07, 0.05, 0.32, 16]} />
            <meshStandardMaterial color="#3c6e71" roughness={0.3} />
          </mesh>
          <mesh castShadow position={[cx + 0.3, 0.85, -HALF + T / 2 + 0.2]}>
            <boxGeometry args={[0.28, 0.05, 0.2]} />
            <meshStandardMaterial color="#c49a4a" roughness={0.6} />
          </mesh>
        </Solid>
      ) : (
        <Plant position={[cx, 0, -HALF + 0.45]} variant={index === 0 ? 'tall' : 'bush'} seed={index + 4} potColor="#e8e2d6" />
      )}

      {/* Flush ceiling light (emissive only, to keep the light count low) */}
      <mesh position={[cx, WALL_HEIGHT - 0.03, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.05, 24]} />
        <meshStandardMaterial color="#fff" emissive="#fff1dc" emissiveIntensity={1.1} />
      </mesh>
    </group>
  )
}

/** Floors, walls, ceilings, corridors, foundation and the invisible front boundary. */
export function HouseShell() {
  const minX = ROOMS[0].x - HALF
  const maxX = ROOMS[ROOMS.length - 1].x + HALF

  useLayoutEffect(() => {
    // The front of the house is a dollhouse cut-away: keep the man inside.
    const id = addCollider({ minX: minX - 1, maxX: maxX + 1, minZ: HALF, maxZ: HALF + 1 })
    return () => removeCollider(id)
  }, [minX, maxX])

  return (
    <group>
      {ROOMS.map((room, i) => (
        <RoomShell key={room.id} room={room} index={i} />
      ))}
      {ROOMS.slice(0, -1).map((room, i) => (
        <Corridor key={room.id} x0={room.x + HALF} index={i} />
      ))}

      {/* Foundation slab and lawn */}
      <mesh receiveShadow position={[(minX + maxX) / 2, -0.13, 0.05]}>
        <boxGeometry args={[maxX - minX + 0.5, 0.25, ROOM_SIZE + 0.6]} />
        <meshStandardMaterial color="#45444a" roughness={0.9} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[(minX + maxX) / 2, -0.26, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#1c2a1f" roughness={1} />
      </mesh>
    </group>
  )
}
