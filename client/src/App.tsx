import { useState, useEffect, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { HouseScene } from './components/HouseScene'
import { NavigationUI } from './components/NavigationUI'
import { ROOMS } from './rooms'

function LoadingScreen() {
  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: '#0a0a0f',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      zIndex: 100, color: '#fff',
    }}>
      <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: 2, marginBottom: 12 }}>
        CASA LUMINA
      </div>
      <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 36 }}>
        Loading Experience
      </div>
      <div style={{ width: 160, height: 2, background: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{
          height: '100%', background: '#e8c47a', borderRadius: 2,
          animation: 'loading 1.4s ease-in-out infinite',
        }} />
      </div>
      <style>{`
        @keyframes loading {
          0%   { width: 0%; margin-left: 0; }
          50%  { width: 60%; margin-left: 40%; }
          100% { width: 0%; margin-left: 100%; }
        }
      `}</style>
    </div>
  )
}

export default function App() {
  const [activeRoom, setActiveRoom] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        setActiveRoom(r => Math.min(r + 1, ROOMS.length - 1))
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        setActiveRoom(r => Math.max(r - 1, 0))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const room = ROOMS[activeRoom]

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas
        shadows
        camera={{ fov: 65, near: 0.1, far: 200, position: [0, 1.7, 5] }}
        gl={{ antialias: true, toneMappingExposure: 1.1 }}
        onCreated={() => setReady(true)}
        style={{ position: 'absolute', inset: 0 }}
      >
        <Suspense fallback={null}>
          <HouseScene activeRoom={activeRoom} />
          <OrbitControls
            target={[room.cameraTarget[0], room.cameraTarget[1], room.cameraTarget[2]]}
            enablePan={false}
            minDistance={1.5}
            maxDistance={8}
            minPolarAngle={0.3}
            maxPolarAngle={Math.PI / 2}
          />
        </Suspense>
      </Canvas>

      {!ready && <LoadingScreen />}

      <NavigationUI activeRoom={activeRoom} onSelect={setActiveRoom} />
    </div>
  )
}
