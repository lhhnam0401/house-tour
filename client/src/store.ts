import { create } from 'zustand'

export type Mode = 'tour' | 'walk'

/** Initial on/open state of every switchable thing in the house. */
const DEFAULT_TOGGLES: Record<string, boolean> = {
  'living-floor-lamp': true,
  'living-table-lamp': false,
  'living-ceiling': false,
  tv: false,
  'bedroom-lamp': true,
  'bedroom-ceiling': true,
  'bedroom-door': false,
  'kitchen-pendants': true,
  stove: false,
  fridge: false,
  'bathroom-ceiling': true,
  'bathroom-door': false,
  shower: false,
}

interface GameState {
  mode: Mode
  activeRoom: number
  /** Label of the interactable the man is facing, e.g. "Open door". */
  focused: string | null
  toggles: Record<string, boolean>
  seated: boolean
  setMode: (mode: Mode) => void
  setActiveRoom: (index: number) => void
  setFocused: (label: string | null) => void
  toggle: (id: string) => void
  setSeated: (seated: boolean) => void
}

export const useGame = create<GameState>()((set) => ({
  mode: 'tour',
  activeRoom: 0,
  focused: null,
  toggles: DEFAULT_TOGGLES,
  seated: false,
  setMode: (mode) => set({ mode, focused: null }),
  setActiveRoom: (activeRoom) => set({ activeRoom }),
  setFocused: (focused) => set({ focused }),
  toggle: (id) => set((s) => ({ toggles: { ...s.toggles, [id]: !s.toggles[id] } })),
  setSeated: (seated) => set({ seated }),
}))

/** Subscribe a component to one switch. */
export function useToggle(id: string): boolean {
  return useGame((s) => s.toggles[id] ?? false)
}
