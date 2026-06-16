export function Bathroom({ x = 0 }: { x?: number }) {
  return (
    <group position={[x, 0, 0]}>
      {/* Floor — large tiles */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#9e9e9e" roughness={0.2} metalness={0.05} />
      </mesh>

      {/* Back wall — white tiles */}
      <mesh receiveShadow position={[0, 2.5, -5]}>
        <boxGeometry args={[10, 5, 0.15]} />
        <meshStandardMaterial color="#e8e8e8" roughness={0.15} />
      </mesh>

      {/* Left wall */}
      <mesh receiveShadow position={[-5, 2.5, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[10, 5, 0.15]} />
        <meshStandardMaterial color="#f0f0f0" roughness={0.15} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#ffffff" roughness={1} />
      </mesh>

      {/* Bathtub (freestanding) */}
      <group position={[1.5, 0, -3.5]}>
        {/* Tub body */}
        <mesh castShadow receiveShadow position={[0, 0.38, 0]}>
          <boxGeometry args={[1.8, 0.65, 0.9]} />
          <meshStandardMaterial color="#f8f8f8" roughness={0.05} metalness={0.05} />
        </mesh>
        {/* Inner basin */}
        <mesh position={[0, 0.62, 0]}>
          <boxGeometry args={[1.55, 0.22, 0.7]} />
          <meshStandardMaterial color="#e0e8f0" roughness={0.05} />
        </mesh>
        {/* Water surface */}
        <mesh position={[0, 0.6, 0]}>
          <boxGeometry args={[1.5, 0.01, 0.65]} />
          <meshStandardMaterial color="#b3d9f0" roughness={0} metalness={0} transparent opacity={0.7} />
        </mesh>
        {/* Tub legs */}
        {[[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]].map(([lx, lz], i) => (
          <mesh key={i} castShadow position={[lx, 0.1, lz]}>
            <cylinderGeometry args={[0.04, 0.05, 0.2, 10]} />
            <meshStandardMaterial color="#c8c8c8" metalness={0.8} roughness={0.1} />
          </mesh>
        ))}
        {/* Faucet */}
        <mesh castShadow position={[0, 0.72, -0.46]}>
          <cylinderGeometry args={[0.025, 0.025, 0.22, 8]} />
          <meshStandardMaterial color="#c8c8c8" metalness={0.9} roughness={0.05} />
        </mesh>
        <mesh castShadow position={[0, 0.84, -0.35]}>
          <cylinderGeometry args={[0.02, 0.02, 0.2, 8]} />
          <meshStandardMaterial color="#c8c8c8" metalness={0.9} roughness={0.05} />
        </mesh>
      </group>

      {/* Walk-in shower */}
      <group position={[-3, 0, -3.5]}>
        {/* Glass walls */}
        <mesh position={[0.9, 1.5, 0]}>
          <boxGeometry args={[0.04, 3, 1.8]} />
          <meshStandardMaterial color="#a0c8e8" transparent opacity={0.25} roughness={0} metalness={0.1} />
        </mesh>
        <mesh position={[0, 1.5, 0.9]}>
          <boxGeometry args={[1.8, 3, 0.04]} />
          <meshStandardMaterial color="#a0c8e8" transparent opacity={0.25} roughness={0} metalness={0.1} />
        </mesh>
        {/* Shower floor */}
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <planeGeometry args={[1.8, 1.8]} />
          <meshStandardMaterial color="#888888" roughness={0.3} />
        </mesh>
        {/* Rain head */}
        <mesh position={[0, 4.88, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.06, 20]} />
          <meshStandardMaterial color="#b8b8b8" metalness={0.8} roughness={0.1} />
        </mesh>
        {/* Arm */}
        <mesh position={[0.15, 4.7, 0]} rotation={[0, 0, Math.PI / 3]}>
          <cylinderGeometry args={[0.015, 0.015, 0.45, 8]} />
          <meshStandardMaterial color="#b8b8b8" metalness={0.8} roughness={0.1} />
        </mesh>
      </group>

      {/* Vanity unit */}
      <group position={[3.5, 0, -4.55]}>
        {/* Cabinet */}
        <mesh castShadow receiveShadow position={[0, 0.4, 0]}>
          <boxGeometry args={[2.4, 0.8, 0.55]} />
          <meshStandardMaterial color="#e0e0e0" roughness={0.2} />
        </mesh>
        {/* Countertop */}
        <mesh castShadow receiveShadow position={[0, 0.83, 0]}>
          <boxGeometry args={[2.4, 0.06, 0.58]} />
          <meshStandardMaterial color="#f8f8f8" roughness={0.05} metalness={0.1} />
        </mesh>
        {/* Sink basin */}
        <mesh castShadow position={[0, 0.89, 0]}>
          <boxGeometry args={[1.0, 0.12, 0.42]} />
          <meshStandardMaterial color="#f0f0f0" roughness={0.05} metalness={0.1} />
        </mesh>
        {/* Faucet */}
        <mesh castShadow position={[0, 1.02, -0.1]}>
          <cylinderGeometry args={[0.02, 0.02, 0.28, 8]} />
          <meshStandardMaterial color="#b8b8b8" metalness={0.9} roughness={0.05} />
        </mesh>
        {/* Mirror */}
        <mesh position={[0, 2.5, -0.28]}>
          <boxGeometry args={[2.2, 1.2, 0.04]} />
          <meshStandardMaterial color="#d8e8f0" metalness={0.9} roughness={0.02} />
        </mesh>
        {/* Mirror frame */}
        <mesh position={[0, 2.5, -0.25]}>
          <boxGeometry args={[2.28, 1.28, 0.03]} />
          <meshStandardMaterial color="#a8a8a8" metalness={0.7} roughness={0.2} />
        </mesh>
        {/* Light strip above mirror */}
        <mesh position={[0, 3.15, -0.26]}>
          <boxGeometry args={[2.2, 0.08, 0.08]} />
          <meshStandardMaterial color="#fffae0" emissive="#fffae0" emissiveIntensity={1.2} />
        </mesh>
        <rectAreaLight position={[0, 3.1, -0.1]} rotation={[0, Math.PI, 0]} width={2.2} height={0.08} color="#fffae0" intensity={4} />
      </group>

      {/* Toilet */}
      <group position={[-1.5, 0, -4.5]}>
        {/* Pedestal */}
        <mesh castShadow receiveShadow position={[0, 0.22, 0]}>
          <boxGeometry args={[0.4, 0.4, 0.6]} />
          <meshStandardMaterial color="#f0f0f0" roughness={0.1} />
        </mesh>
        {/* Bowl */}
        <mesh castShadow receiveShadow position={[0, 0.5, 0]}>
          <boxGeometry args={[0.48, 0.22, 0.68]} />
          <meshStandardMaterial color="#f4f4f4" roughness={0.08} />
        </mesh>
        {/* Tank */}
        <mesh castShadow receiveShadow position={[0, 0.75, -0.3]}>
          <boxGeometry args={[0.38, 0.38, 0.2]} />
          <meshStandardMaterial color="#f4f4f4" roughness={0.08} />
        </mesh>
      </group>

      {/* Towel rack */}
      <group position={[-4.88, 1.3, 1]}>
        <mesh castShadow rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.65, 8]} />
          <meshStandardMaterial color="#b0b0b0" metalness={0.8} roughness={0.15} />
        </mesh>
        {/* Towel */}
        <mesh castShadow rotation={[0, Math.PI / 2, 0]} position={[0, -0.05, 0]}>
          <boxGeometry args={[0.6, 0.3, 0.04]} />
          <meshStandardMaterial color="#b3e5fc" roughness={0.9} />
        </mesh>
      </group>

      {/* Ceiling light */}
      <mesh position={[0, 4.98, 0]}>
        <boxGeometry args={[1.5, 0.06, 0.35]} />
        <meshStandardMaterial color="#fffde0" emissive="#fffde0" emissiveIntensity={1.0} />
      </mesh>
      <rectAreaLight position={[0, 4.9, 0]} rotation={[Math.PI / 2, 0, 0]} width={1.5} height={0.35} color="#ffffff" intensity={5} />
      <pointLight position={[0, 4.5, 0]} color="#e8f4ff" intensity={1.5} distance={9} castShadow />

      {/* Window (frosted) */}
      <mesh position={[-4.92, 2.8, -2]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[1.2, 1.2, 0.05]} />
        <meshStandardMaterial color="#e8f0f8" emissive="#b0d0f0" emissiveIntensity={0.4} roughness={0.4} transparent opacity={0.7} />
      </mesh>
      <rectAreaLight position={[-4.5, 2.8, -2]} rotation={[0, Math.PI / 2, 0]} width={1.2} height={1.2} color="#e8f0f8" intensity={2} />
    </group>
  )
}
