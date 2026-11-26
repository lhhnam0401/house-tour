import { useEnvironment } from '@react-three/drei'
import { LivingRoomScene } from './living/LivingRoomScene'

export function LivingRoom({ x = 0 }: { x?: number }) {
  // Same cached texture as the scene-wide <Environment preset="apartment">, so it loads once.
  // The living room's materials use it directly to control their own reflection strength.
  const envMap = useEnvironment({ preset: 'apartment' })
  return (
    <group position={[x, 0, 0]}>
      <LivingRoomScene envMap={envMap} />
    </group>
  )
}
