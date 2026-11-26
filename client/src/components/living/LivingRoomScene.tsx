import { useMemo } from 'react'
import type * as THREE from 'three'
import { createLivingMaterials } from './materials'
import { LivingMaterialsContext } from './materialsContext'
import { Shell } from './Shell'
import { MediaWall } from './MediaWall'
import { WindowWall } from './WindowWall'
import { SeatingGroup } from './SeatingGroup'
import { ArcLamp } from './ArcLamp'
import { OliveTree } from './OliveTree'
import { TableDecor } from './TableDecor'
import { Chandelier } from './Chandelier'

/** The whole living room in room-local coordinates. `envMap` is the scene's environment texture. */
export function LivingRoomScene({ envMap }: { envMap: THREE.Texture }) {
  const materials = useMemo(() => createLivingMaterials(envMap), [envMap])
  return (
    <LivingMaterialsContext value={materials}>
      <Shell leftWall={false} />
      <MediaWall />
      <WindowWall />
      <SeatingGroup />
      <TableDecor />
      <ArcLamp />
      <OliveTree />
      <Chandelier />
    </LivingMaterialsContext>
  )
}
