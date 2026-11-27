import type { KeyboardControlsEntry } from '@react-three/drei'

export type Controls = 'forward' | 'back' | 'left' | 'right' | 'run' | 'interact'

/** Physical key codes, so WASD works on any keyboard layout. */
export const KEY_MAP: KeyboardControlsEntry<Controls>[] = [
  { name: 'forward', keys: ['KeyW', 'ArrowUp'] },
  { name: 'back', keys: ['KeyS', 'ArrowDown'] },
  { name: 'left', keys: ['KeyA', 'ArrowLeft'] },
  { name: 'right', keys: ['KeyD', 'ArrowRight'] },
  { name: 'run', keys: ['ShiftLeft', 'ShiftRight'] },
  { name: 'interact', keys: ['KeyE'] },
]
