interface WelcomeBgProps {
  subtle?: boolean;
}

export default function WelcomeBg({ subtle = false }: WelcomeBgProps) {
  const opacity = subtle ? 0.5 : 1;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    >
      {/* Main deep orange glow — bottom center */}
      <div
        style={{
          position: 'absolute',
          bottom: '-10%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '160vw',
          height: '80vh',
          borderRadius: '50%',
          opacity,
          background: 'radial-gradient(ellipse at center, rgba(255,98,0,0.20) 0%, rgba(255,98,0,0.07) 40%, transparent 70%)',
        }}
      />

      {/* Yellow-orange glow — top right */}
      <div
        style={{
          position: 'absolute',
          top: '-8%',
          right: '-12%',
          width: '65vw',
          height: '65vw',
          borderRadius: '50%',
          opacity,
          background: 'radial-gradient(ellipse at center, rgba(255,185,0,0.16) 0%, rgba(255,140,0,0.07) 45%, transparent 70%)',
        }}
      />

      {/* Orange accent — top left */}
      <div
        style={{
          position: 'absolute',
          top: '8%',
          left: '-18%',
          width: '55vw',
          height: '55vw',
          borderRadius: '50%',
          opacity,
          background: 'radial-gradient(ellipse at center, rgba(255,98,0,0.10) 0%, transparent 65%)',
        }}
      />

      {/* Subtle center vertical streak */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '1px',
          opacity: opacity * 0.7,
          background: 'linear-gradient(to bottom, transparent 0%, rgba(255,98,0,0.12) 30%, rgba(255,140,0,0.22) 50%, rgba(255,98,0,0.12) 70%, transparent 100%)',
        }}
      />

      {/* Horizontal divider line */}
      <div
        style={{
          position: 'absolute',
          top: subtle ? '30%' : '55%',
          left: 0,
          right: 0,
          height: '1px',
          opacity: opacity * 0.8,
          background: 'linear-gradient(to right, transparent 0%, rgba(255,98,0,0.10) 20%, rgba(255,185,0,0.16) 50%, rgba(255,98,0,0.10) 80%, transparent 100%)',
        }}
      />

      {/* Second horizontal line (library only) */}
      {subtle && (
        <div
          style={{
            position: 'absolute',
            top: '65%',
            left: 0,
            right: 0,
            height: '1px',
            opacity: 0.4,
            background: 'linear-gradient(to right, transparent 0%, rgba(255,98,0,0.08) 20%, rgba(255,185,0,0.12) 50%, rgba(255,98,0,0.08) 80%, transparent 100%)',
          }}
        />
      )}

      {/* Small scattered dots */}
      {[
        { top: '18%', left: '12%', size: 4, color: 'rgba(255,185,0,0.55)' },
        { top: '28%', left: '82%', size: 3, color: 'rgba(255,98,0,0.65)' },
        { top: '72%', left: '20%', size: 3, color: 'rgba(255,140,0,0.5)' },
        { top: '65%', left: '78%', size: 5, color: 'rgba(255,185,0,0.4)' },
        { top: '42%', left: '5%',  size: 2, color: 'rgba(255,98,0,0.45)' },
        { top: '38%', left: '92%', size: 2, color: 'rgba(255,185,0,0.5)' },
        { top: '85%', left: '55%', size: 3, color: 'rgba(255,98,0,0.35)' },
        { top: '50%', left: '48%', size: 2, color: 'rgba(255,185,0,0.3)' },
        { top: '10%', left: '60%', size: 2, color: 'rgba(255,98,0,0.4)' },
        { top: '90%', left: '30%', size: 4, color: 'rgba(255,140,0,0.3)' },
      ].map((dot, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            top: dot.top,
            left: dot.left,
            width: dot.size,
            height: dot.size,
            borderRadius: '50%',
            background: dot.color,
            opacity,
            boxShadow: `0 0 ${dot.size * 4}px ${dot.color}`,
          }}
        />
      ))}

      {/* Large decorative ring — top right corner */}
      <div
        style={{
          position: 'absolute',
          top: '-20vw',
          right: '-20vw',
          width: '70vw',
          height: '70vw',
          borderRadius: '50%',
          opacity: opacity * 0.9,
          border: '1px solid rgba(255,140,0,0.10)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '-30vw',
          right: '-30vw',
          width: '90vw',
          height: '90vw',
          borderRadius: '50%',
          opacity: opacity * 0.7,
          border: '1px solid rgba(255,98,0,0.06)',
        }}
      />

      {/* Bottom ring */}
      <div
        style={{
          position: 'absolute',
          bottom: '-30vw',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '100vw',
          height: '100vw',
          borderRadius: '50%',
          opacity: opacity * 0.8,
          border: '1px solid rgba(255,98,0,0.07)',
        }}
      />

      {/* Extra ring for library view — left side */}
      {subtle && (
        <div
          style={{
            position: 'absolute',
            top: '20%',
            left: '-35vw',
            width: '80vw',
            height: '80vw',
            borderRadius: '50%',
            opacity: 0.4,
            border: '1px solid rgba(255,185,0,0.08)',
          }}
        />
      )}
    </div>
  );
}
