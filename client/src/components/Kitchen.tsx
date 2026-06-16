export function Kitchen({ x = 0 }: { x?: number }) {
  return (
    <group position={[x, 0, 0]}>
      {/* Floor — tiles */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#555555" roughness={0.3} metalness={0.1} />
      </mesh>
      {/* Tile grout lines */}
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={`h${i}`} receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, -4 + i * 2]}>
          <planeGeometry args={[10, 0.04]} />
          <meshStandardMaterial color="#333333" />
        </mesh>
      ))}

      {/* Back wall — white tiles */}
      <mesh receiveShadow position={[0, 2.5, -5]}>
        <boxGeometry args={[10, 5, 0.15]} />
        <meshStandardMaterial color="#d4d4d4" roughness={0.2} />
      </mesh>

      {/* Left wall */}
      <mesh receiveShadow position={[-5, 2.5, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[10, 5, 0.15]} />
        <meshStandardMaterial color="#e0e0e0" roughness={0.3} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#f8f8f8" roughness={1} />
      </mesh>

      {/* Lower cabinets (L-shape along back and left walls) */}
      {/* Back wall cabinets */}
      <group position={[0, 0, -4.6]}>
        <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
          <boxGeometry args={[9, 0.9, 0.65]} />
          <meshStandardMaterial color="#e8e8e8" roughness={0.3} />
        </mesh>
        {/* Counter top */}
        <mesh castShadow receiveShadow position={[0, 0.93, 0]}>
          <boxGeometry args={[9, 0.06, 0.68]} />
          <meshStandardMaterial color="#222222" roughness={0.1} metalness={0.3} />
        </mesh>
        {/* Cabinet doors */}
        {[-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map((cx, i) => (
          <mesh key={i} castShadow position={[cx, 0.45, 0.33]}>
            <boxGeometry args={[0.88, 0.82, 0.02]} />
            <meshStandardMaterial color="#f0f0f0" roughness={0.2} />
          </mesh>
        ))}
        {/* Handles */}
        {[-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map((cx, i) => (
          <mesh key={i} castShadow position={[cx, 0.45, 0.345]}>
            <boxGeometry args={[0.4, 0.025, 0.015]} />
            <meshStandardMaterial color="#aaaaaa" metalness={0.9} roughness={0.1} />
          </mesh>
        ))}
      </group>

      {/* Upper cabinets (back wall) */}
      <group position={[0, 0, -4.6]}>
        <mesh castShadow receiveShadow position={[0, 3.2, 0]}>
          <boxGeometry args={[9, 1.4, 0.45]} />
          <meshStandardMaterial color="#e8e8e8" roughness={0.3} />
        </mesh>
        {[-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map((cx, i) => (
          <mesh key={i} castShadow position={[cx, 3.2, 0.23]}>
            <boxGeometry args={[0.88, 1.3, 0.02]} />
            <meshStandardMaterial color="#f0f0f0" roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Sink */}
      <group position={[-2, 0, -4.6]}>
        {/* Basin */}
        <mesh castShadow receiveShadow position={[0, 0.97, 0]}>
          <boxGeometry args={[1.0, 0.12, 0.52]} />
          <meshStandardMaterial color="#cccccc" roughness={0.1} metalness={0.5} />
        </mesh>
        {/* Faucet */}
        <mesh castShadow position={[0, 1.22, -0.1]}>
          <cylinderGeometry args={[0.025, 0.025, 0.35, 8]} />
          <meshStandardMaterial color="#bbbbbb" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh castShadow position={[0, 1.4, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.22, 8]} />
          <meshStandardMaterial color="#bbbbbb" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>

      {/* Stove */}
      <group position={[1.5, 0, -4.6]}>
        <mesh castShadow receiveShadow position={[0, 0.97, 0]}>
          <boxGeometry args={[0.85, 0.04, 0.58]} />
          <meshStandardMaterial color="#111111" roughness={0.15} metalness={0.4} />
        </mesh>
        {/* Burners */}
        {[[-0.22, -0.14], [0.22, -0.14], [-0.22, 0.14], [0.22, 0.14]].map(([bx, bz], i) => (
          <mesh key={i} position={[bx, 0.998, bz]}>
            <cylinderGeometry args={[0.1, 0.1, 0.01, 16]} />
            <meshStandardMaterial color="#333333" roughness={0.2} metalness={0.3} emissive={i < 2 ? '#ff3300' : '#000'} emissiveIntensity={i < 2 ? 0.4 : 0} />
          </mesh>
        ))}
      </group>

      {/* Kitchen island */}
      <group position={[0, 0, 0.5]}>
        <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
          <boxGeometry args={[2.4, 0.9, 1.2]} />
          <meshStandardMaterial color="#e0e0e0" roughness={0.3} />
        </mesh>
        {/* Island top */}
        <mesh castShadow receiveShadow position={[0, 0.93, 0]}>
          <boxGeometry args={[2.4, 0.06, 1.2]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.05} metalness={0.4} />
        </mesh>
        {/* Bar stools */}
        {[-0.8, 0, 0.8].map((sx, i) => (
          <group key={i} position={[sx, 0, 0.9]}>
            <mesh castShadow position={[0, 0.55, 0]}>
              <cylinderGeometry args={[0.23, 0.23, 0.06, 16]} />
              <meshStandardMaterial color="#aaaaaa" roughness={0.3} metalness={0.4} />
            </mesh>
            <mesh castShadow position={[0, 0.26, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.52, 8]} />
              <meshStandardMaterial color="#999999" metalness={0.7} roughness={0.2} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Pendant lights over island */}
      {[-0.7, 0, 0.7].map((px, i) => (
        <group key={i} position={[px, 0, 0.5]}>
          <mesh position={[0, 3.4, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 1.2, 6]} />
            <meshStandardMaterial color="#888888" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 2.75, 0]}>
            <coneGeometry args={[0.22, 0.28, 16, 1, true]} />
            <meshStandardMaterial color="#111111" roughness={0.2} metalness={0.5} />
          </mesh>
          <pointLight position={[0, 2.68, 0]} color="#ffe0a0" intensity={1.5} distance={4} castShadow />
        </group>
      ))}

      {/* Refrigerator */}
      <group position={[4.2, 0, -4.5]}>
        <mesh castShadow receiveShadow position={[0, 1.0, 0]}>
          <boxGeometry args={[0.9, 2.0, 0.75]} />
          <meshStandardMaterial color="#d8d8d8" roughness={0.15} metalness={0.4} />
        </mesh>
        {/* Handles */}
        <mesh castShadow position={[-0.46, 1.5, 0.12]}>
          <boxGeometry args={[0.04, 0.6, 0.04]} />
          <meshStandardMaterial color="#aaaaaa" metalness={0.8} roughness={0.1} />
        </mesh>
        <mesh castShadow position={[-0.46, 0.5, 0.12]}>
          <boxGeometry args={[0.04, 0.4, 0.04]} />
          <meshStandardMaterial color="#aaaaaa" metalness={0.8} roughness={0.1} />
        </mesh>
      </group>

      {/* Window */}
      <mesh position={[-4.92, 2.5, -1]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[2.5, 1.8, 0.05]} />
        <meshStandardMaterial color="#d8f0e8" emissive="#a0e0c0" emissiveIntensity={0.3} roughness={0.1} />
      </mesh>
      <rectAreaLight position={[-4.5, 2.5, -1]} rotation={[0, Math.PI / 2, 0]} width={2.5} height={1.8} color="#d8f0e8" intensity={3} />

      {/* Under-cabinet lights */}
      <rectAreaLight position={[0, 2.46, -4.32]} rotation={[Math.PI / 2, 0, 0]} width={9} height={0.4} color="#fffae0" intensity={1.5} />
    </group>
  )
}
