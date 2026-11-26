import { createContext, use } from 'react'
import type { LivingMaterials } from './materials'

export const LivingMaterialsContext = createContext<LivingMaterials | null>(null)

/** Shared living-room materials. Must be used under LivingRoomScene. */
export function useLivingMaterials(): LivingMaterials {
  const materials = use(LivingMaterialsContext)
  if (!materials) throw new Error('useLivingMaterials must be used inside <LivingRoomScene>')
  return materials
}
