export interface Room {
  id: string
  label: string
  description: string
  cameraPosition: [number, number, number]
  cameraTarget: [number, number, number]
  accentColor: string
  wallColor: string
  floorColor: string
}

export const ROOMS: Room[] = [
  {
    id: 'living',
    label: 'Living Room',
    description: 'Spacious open-plan living area with panoramic views',
    cameraPosition: [0, 1.7, 5],
    cameraTarget: [0, 1.2, 0],
    accentColor: '#e8c47a',
    wallColor: '#c8bfaf',
    floorColor: '#8b7355',
  },
  {
    id: 'bedroom',
    label: 'Master Bedroom',
    description: 'Serene retreat with walk-in wardrobe and en-suite',
    cameraPosition: [12, 1.7, 5],
    cameraTarget: [12, 1.2, 0],
    accentColor: '#a8d8ea',
    wallColor: '#b8c4cc',
    floorColor: '#6b8a9e',
  },
  {
    id: 'kitchen',
    label: 'Kitchen',
    description: 'Modern chef\'s kitchen with island and premium appliances',
    cameraPosition: [24, 1.7, 5],
    cameraTarget: [24, 1.2, 0],
    accentColor: '#c8e6c9',
    wallColor: '#d4d4d4',
    floorColor: '#555555',
  },
  {
    id: 'bathroom',
    label: 'Bathroom',
    description: 'Luxury spa bathroom with rain shower and soaking tub',
    cameraPosition: [36, 1.7, 5],
    cameraTarget: [36, 1.2, 0],
    accentColor: '#b3e5fc',
    wallColor: '#e8e8e8',
    floorColor: '#9e9e9e',
  },
]
