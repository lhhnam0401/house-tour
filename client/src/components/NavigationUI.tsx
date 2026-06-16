import { ROOMS } from '../rooms'

interface Props {
  activeRoom: number
  onSelect: (index: number) => void
}

export function NavigationUI({ activeRoom, onSelect }: Props) {
  const room = ROOMS[activeRoom]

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
        <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, letterSpacing: 2, textTransform: 'uppercase' }}>
          3D Experience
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
      {activeRoom > 0 && (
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
      {activeRoom < ROOMS.length - 1 && (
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
        <div>← → Arrow keys to navigate</div>
        <div>Drag to orbit · Scroll to zoom</div>
      </div>
    </>
  )
}
