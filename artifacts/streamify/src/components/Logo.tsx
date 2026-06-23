interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  glowing?: boolean;
}

const sizes = {
  sm: { icon: 32, text: 'text-xl', gap: 'gap-2' },
  md: { icon: 40, text: 'text-2xl', gap: 'gap-2.5' },
  lg: { icon: 56, text: 'text-4xl', gap: 'gap-3' },
  xl: { icon: 80, text: 'text-5xl', gap: 'gap-4' },
};

export default function Logo({ size = 'md', showText = true, glowing = false }: LogoProps) {
  const s = sizes[size];

  return (
    <div
      style={{ display: 'flex', alignItems: 'center', gap: s.gap === 'gap-2' ? 8 : s.gap === 'gap-2.5' ? 10 : s.gap === 'gap-3' ? 12 : 16 }}
    >
      {/* Icon mark */}
      <div
        style={{
          width: s.icon,
          height: s.icon,
          borderRadius: s.icon * 0.28,
          background: 'linear-gradient(135deg, #FF8C00 0%, #FF6200 50%, #E84D00 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: glowing
            ? '0 0 24px rgba(255,98,0,0.7), 0 0 48px rgba(255,98,0,0.3), 0 4px 16px rgba(0,0,0,0.4)'
            : '0 4px 16px rgba(255,98,0,0.4), 0 2px 4px rgba(0,0,0,0.3)',
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 32 32"
          width={s.icon * 0.55}
          height={s.icon * 0.55}
          style={{ display: 'block' }}
        >
          <polygon
            points="9,6 27,16 9,26"
            fill="white"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Wordmark */}
      {showText && (
        <span
          style={{
            fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
            fontWeight: 900,
            letterSpacing: '-0.02em',
            lineHeight: 1,
            color: 'white',
            fontSize: s.text === 'text-xl' ? 20 : s.text === 'text-2xl' ? 24 : s.text === 'text-4xl' ? 36 : 48,
          }}
        >
          Stream<span style={{ color: '#FF6200' }}>ify</span>
        </span>
      )}
    </div>
  );
}
