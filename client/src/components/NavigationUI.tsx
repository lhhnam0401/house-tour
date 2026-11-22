import type { CSSProperties } from 'react'
import { ROOMS } from '../rooms'
import { useGame } from '../store'
import { teleportToRoom, toggleMode } from '../systems/playerState'

const keycap: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 26,
  height: 26,
  padding: '0 7px',
  borderRadius: 6,
  background: 'rgba(255,255,255,0.92)',
  color: '#111',
  fontWeight: 700,
  fontSize: 13,
  boxShadow: '0 2px 0 rgba(0,0,0,0.35)',
}

export function NavigationUI() {
  const activeRoom = useGame((s) => s.activeRoom)
  const mode = useGame((s) => s.mode)
  const focused = useGame((s) => s.focused)
  const room = ROOMS[activeRoom]
  const walking = mode === 'walk'

  const onSelect = (i: number) => {
    if (walking) teleportToRoom(i)
    else useGame.getState().setActiveRoom(i)
  }

  return (
    <>
      {/* Top bar — property branding */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '20px 32px',
        background: 'linear-gradient(to bottom, rgba(0,0,0,0.75) 0%, transparent 100%)',
        zIndex: 10,
        pointerEvents: 'none',
      }}>
        <div>
          <div style={{ color: '#fff', fontSize: 22, fontWeight: 700, letterSpacing: 1, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            CASA LUMINA
          </div>
          <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, letterSpacing: 3, textTransform: 'uppercase', marginTop: 2 }}>
            Virtual House Tour
          </div>
        </div>
        <div style={{
          display: 'flex',
          pointerEvents: 'auto',
          background: 'rgba(10,10,20,0.7)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 50,
          padding: 4,
          gap: 4,
        }}>
          {(['tour', 'walk'] as const).map((m) => (
            <button
              key={m}
              onClick={() => { if (m !== mode) toggleMode() }}
              title={m === 'tour' ? 'Guided camera tour (V)' : 'Walk around as the man (V)'}
              style={{
                background: m === mode ? room.accentColor : 'transparent',
                color: m === mode ? '#000' : 'rgba(255,255,255,0.75)',
                border: 'none',
                borderRadius: 50,
                padding: '7px 16px',
                fontSize: 12,
                fontWeight: m === mode ? 700 : 500,
                letterSpacing: 1.5,
                textTransform: 'uppercase',
                cursor: 'pointer',
                transition: 'all 0.3s',
              }}
            >
              {m === 'tour' ? 'Tour' : 'Walk'}
            </button>
          ))}
        </div>
      </div>

      {/* Room info — bottom left */}
      <div style={{
        position: 'fixed',
        bottom: 100,
        left: 32,
        zIndex: 10,
        pointerEvents: 'none',
      }}>
        <div style={{
          color: room.accentColor,
          fontSize: 11,
          letterSpacing: 4,
          textTransform: 'uppercase',
          marginBottom: 6,
          textShadow: `0 0 20px ${room.accentColor}80`,
          transition: 'all 0.5s',
        }}>
          {String(activeRoom + 1).padStart(2, '0')} / {String(ROOMS.length).padStart(2, '0')}
        </div>
        <div style={{
          color: '#fff',
          fontSize: 36,
          fontWeight: 700,
          letterSpacing: -0.5,
          lineHeight: 1.1,
          textShadow: '0 2px 12px rgba(0,0,0,0.8)',
          transition: 'all 0.5s',
        }}>
          {room.label}
        </div>
        <div style={{
          color: 'rgba(255,255,255,0.55)',
          fontSize: 14,
          marginTop: 8,
          maxWidth: 280,
          lineHeight: 1.5,
          textShadow: '0 1px 6px rgba(0,0,0,0.6)',
          transition: 'all 0.5s',
        }}>
          {room.description}
        </div>
      </div>

      {/* Room selector — bottom center */}
      <div style={{
        position: 'fixed',
        bottom: 32,
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: 12,
        zIndex: 10,
        background: 'rgba(10,10,20,0.7)',
        backdropFilter: 'blur(12px)',
        borderRadius: 50,
        padding: '10px 20px',
        border: '1px solid rgba(255,255,255,0.1)',
      }}>
        {ROOMS.map((r, i) => (
          <button
            key={r.id}
            onClick={() => onSelect(i)}
            style={{
              background: i === activeRoom ? r.accentColor : 'transparent',
              border: `1.5px solid ${i === activeRoom ? r.accentColor : 'rgba(255,255,255,0.25)'}`,
              borderRadius: 50,
              color: i === activeRoom ? '#000' : 'rgba(255,255,255,0.7)',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: i === activeRoom ? 700 : 400,
              padding: '7px 18px',
              transition: 'all 0.3s',
              letterSpacing: 0.3,
              boxShadow: i === activeRoom ? `0 0 18px ${r.accentColor}60` : 'none',
              whiteSpace: 'nowrap',
            }}
            onMouseEnter={e => {
              if (i !== activeRoom) (e.currentTarget as HTMLButtonElement).style.borderColor = r.accentColor
            }}
            onMouseLeave={e => {
              if (i !== activeRoom) (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.25)'
            }}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Prev / Next arrows */}
      {!walking && activeRoom > 0 && (
        <button
          onClick={() => onSelect(activeRoom - 1)}
          style={{
            position: 'fixed',
            left: 24,
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'rgba(10,10,20,0.6)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: '50%',
            color: '#fff',
            cursor: 'pointer',
            width: 48,
            height: 48,
            fontSize: 22,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10,
            backdropFilter: 'blur(8px)',
            transition: 'all 0.2s',
          }}
        >
          ‹
        </button>
      )}
      {!walking && activeRoom < ROOMS.length - 1 && (
        <button
          onClick={() => onSelect(activeRoom + 1)}
          style={{
            position: 'fixed',
            right: 24,
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'rgba(10,10,20,0.6)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: '50%',
            color: '#fff',
            cursor: 'pointer',
            width: 48,
            height: 48,
            fontSize: 22,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10,
            backdropFilter: 'blur(8px)',
            transition: 'all 0.2s',
          }}
        >
          ›
        </button>
      )}

      {/* Progress bar */}
      <div style={{
        position: 'fixed',
        bottom: 88,
        left: '50%',
        transform: 'translateX(-50%)',
        width: 200,
        height: 2,
        background: 'rgba(255,255,255,0.1)',
        borderRadius: 2,
        zIndex: 10,
        overflow: 'hidden',
      }}>
        <div style={{
          width: `${((activeRoom + 1) / ROOMS.length) * 100}%`,
          height: '100%',
          background: room.accentColor,
          borderRadius: 2,
          boxShadow: `0 0 8px ${room.accentColor}`,
          transition: 'width 0.5s, background 0.5s, box-shadow 0.5s',
        }} />
      </div>

      {/* Controls hint */}
      <div style={{
        position: 'fixed',
        bottom: 32,
        right: 32,
        color: 'rgba(255,255,255,0.35)',
        fontSize: 11,
        letterSpacing: 1.5,
        textTransform: 'uppercase',
        zIndex: 10,
        lineHeight: 2,
        textAlign: 'right',
        pointerEvents: 'none',
      }}>
        {walking ? (
          <>
            <div>WASD / Arrows to move · Shift to run</div>
            <div>E to interact · Drag to look · Scroll to zoom</div>
            <div>V for guided tour</div>
          </>
        ) : (
          <>
            <div>← → Arrow keys to navigate</div>
            <div>Drag to orbit · Scroll to zoom</div>
            <div>V to walk around</div>
          </>
        )}
      </div>

      {/* Interaction prompt */}
      {walking && focused && (
        <div style={{
          position: 'fixed',
          bottom: 112,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 16px 8px 8px',
          borderRadius: 50,
          background: 'rgba(10,10,20,0.75)',
          backdropFilter: 'blur(10px)',
          border: `1px solid ${room.accentColor}55`,
          color: '#fff',
          fontSize: 14,
          letterSpacing: 0.3,
          zIndex: 10,
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
        }}>
          <span style={keycap}>E</span>
          {focused}
        </div>
      )}
    </>
  )
}
