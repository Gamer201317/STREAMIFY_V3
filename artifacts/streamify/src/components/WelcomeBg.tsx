export default function WelcomeBg() {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 0,
        background: '#0D0D0D',
      }}
    >
      {/* Main deep orange glow — bottom center */}
      <div
        style={{
          position: 'absolute',
          bottom: '-10%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '140vw',
          height: '80vh',
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(255,98,0,0.22) 0%, rgba(255,98,0,0.08) 40%, transparent 70%)',
        }}
      />

      {/* Yellow-orange glow — top right */}
      <div
        style={{
          position: 'absolute',
          top: '-5%',
          right: '-10%',
          width: '60vw',
          height: '60vw',
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(255,185,0,0.18) 0%, rgba(255,140,0,0.08) 45%, transparent 70%)',
        }}
      />

      {/* Orange accent — top left */}
      <div
        style={{
          position: 'absolute',
          top: '10%',
          left: '-15%',
          width: '50vw',
          height: '50vw',
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(255,98,0,0.12) 0%, transparent 65%)',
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
          background: 'linear-gradient(to bottom, transparent 0%, rgba(255,98,0,0.15) 30%, rgba(255,140,0,0.25) 50%, rgba(255,98,0,0.15) 70%, transparent 100%)',
        }}
      />

      {/* Horizontal divider line */}
      <div
        style={{
          position: 'absolute',
          top: '55%',
          left: 0,
          right: 0,
          height: '1px',
          background: 'linear-gradient(to right, transparent 0%, rgba(255,98,0,0.12) 20%, rgba(255,185,0,0.18) 50%, rgba(255,98,0,0.12) 80%, transparent 100%)',
        }}
      />

      {/* Small scattered dots */}
      {[
        { top: '18%', left: '12%', size: 4, color: 'rgba(255,185,0,0.5)' },
        { top: '28%', left: '82%', size: 3, color: 'rgba(255,98,0,0.6)' },
        { top: '72%', left: '20%', size: 3, color: 'rgba(255,140,0,0.5)' },
        { top: '65%', left: '78%', size: 5, color: 'rgba(255,185,0,0.4)' },
        { top: '42%', left: '5%', size: 2, color: 'rgba(255,98,0,0.4)' },
        { top: '38%', left: '92%', size: 2, color: 'rgba(255,185,0,0.5)' },
        { top: '85%', left: '55%', size: 3, color: 'rgba(255,98,0,0.35)' },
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
            boxShadow: `0 0 ${dot.size * 3}px ${dot.color}`,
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
          border: '1px solid rgba(255,140,0,0.1)',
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
          border: '1px solid rgba(255,98,0,0.08)',
        }}
      />
    </div>
  );
}
