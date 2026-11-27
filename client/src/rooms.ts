export type FloorKind = 'oak' | 'ash' | 'tileDark' | 'tileLight'

/** A window cut into one of a room's walls (positions are room-local). */
export interface WindowSpec {
  wall: 'back' | 'left' | 'right'
  /** Centre along the wall: local x for the back wall, local z for side walls. */
  at: number
  width: number
  height: number
  /** Height of the bottom edge above the floor. */
  sill: number
  frosted?: boolean
  curtains?: string
  glow: string
}

export interface Room {
  id: string
  label: string
  description: string
  /** World x of the room centre. Rooms are 10×10 and sit along the x axis. */
  x: number
  cameraPosition: [number, number, number]
  cameraTarget: [number, number, number]
  accentColor: string
  wallColor: string
  floorColor: string
  floor: FloorKind
  windows: WindowSpec[]
  /** Room-local [x, z] where the man lands when teleported here. */
  spawn: [number, number]
  /** Hinged door in the doorway on this room's left wall. */
  leftDoor?: string
  /**
   * The room builds its own floor, ceiling, back and left walls (the living room's scene).
   * HouseShell then only adds the right wall with the doorway to the corridor.
   */
  ownShell?: boolean
}

export const ROOM_SIZE = 10
export const ROOM_SPACING = 12
export const WALL_HEIGHT = 5
export const WALL_THICKNESS = 0.15
/** Doorways between rooms are centred at this world z. */
export const DOOR_Z = 3
export const DOOR_WIDTH = 1.4
export const DOOR_HEIGHT = 2.3
export const TRIM_COLOR = '#f3f0ea'

export const ROOMS: Room[] = [
  {
    id: 'living',
    label: 'Living Room',
    description: 'Spacious open-plan living area with panoramic views',
    x: 0,
    cameraPosition: [0, 1.7, 5],
    cameraTarget: [0, 1.2, 0],
    accentColor: '#e8c47a',
    wallColor: '#cdc4b4',
    floorColor: '#9a7b58',
    floor: 'oak',
    // The window wall is part of the living room scene (components/living/WindowWall).
    windows: [],
    spawn: [3.2, 2.6],
    ownShell: true,
  },
  {
    id: 'bedroom',
    label: 'Master Bedroom',
    description: 'Serene retreat with walk-in wardrobe and en-suite',
    x: 12,
    cameraPosition: [12, 1.7, 5],
    cameraTarget: [12, 1.2, 0],
    accentColor: '#a8d8ea',
    wallColor: '#bcc8d0',
    floorColor: '#b9a27f',
    floor: 'ash',
    windows: [
      { wall: 'back', at: 3.2, width: 1.7, height: 1.6, sill: 1.2, curtains: '#5f7f9f', glow: '#90c0e8' },
    ],
    spawn: [2.5, 1.2],
    leftDoor: 'bedroom-door',
  },
  {
    id: 'kitchen',
    label: 'Kitchen',
    description: 'Modern chef\'s kitchen with island and premium appliances',
    x: 24,
    cameraPosition: [24, 1.7, 5],
    cameraTarget: [24, 1.2, 0],
    accentColor: '#c8e6c9',
    wallColor: '#dcdcd8',
    floorColor: '#5c5c5c',
    floor: 'tileDark',
    windows: [
      { wall: 'back', at: -2.25, width: 1.5, height: 1.1, sill: 1.35, glow: '#a0e0c0' },
    ],
    spawn: [-3.2, 1.8],
  },
  {
    id: 'bathroom',
    label: 'Bathroom',
    description: 'Luxury spa bathroom with rain shower and soaking tub',
    x: 36,
    cameraPosition: [36, 1.7, 5],
    cameraTarget: [36, 1.2, 0],
    accentColor: '#b3e5fc',
    wallColor: '#ececea',
    floorColor: '#bdbdbd',
    floor: 'tileLight',
    windows: [
      { wall: 'back', at: 1.5, width: 1.2, height: 1.0, sill: 1.7, frosted: true, glow: '#b0d0f0' },
    ],
    spawn: [0, 1.5],
    leftDoor: 'bathroom-door',
  },
]

/** Index of the room (or the nearer room, in a corridor) at world x. */
export function roomIndexAt(x: number): number {
  return Math.min(Math.max(Math.round(x / ROOM_SPACING), 0), ROOMS.length - 1)
}
