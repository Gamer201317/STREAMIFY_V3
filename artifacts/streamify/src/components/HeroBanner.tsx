import { Play, X } from 'lucide-react';
import type { ProgressRecord } from '@/lib/types';

interface HeroBannerProps {
  item: ProgressRecord;
  onPlay: () => void;
  onDismiss: () => void;
}

export default function HeroBanner({ item, onPlay, onDismiss }: HeroBannerProps) {
  const pct = item.duration > 0 ? (item.progress / item.duration) * 100 : 0;
  const remaining = Math.max(0, item.duration - item.progress);
  const mins = Math.floor(remaining / 60);
  const hrs = Math.floor(mins / 60);
  const minsLeft = mins % 60;
  const timeLeft = hrs > 0 ? `${hrs}u ${minsLeft}m resterend` : `${minsLeft}m resterend`;

  return (
    <div style={{ margin: '0 16px 20px', position: 'relative', zIndex: 1 }}>
      <div
        style={{
          position: 'relative',
          borderRadius: 20,
          overflow: 'hidden',
          background: '#1a1a1a',
          height: 220,
          cursor: 'pointer',
          boxShadow: '0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,98,0,0.1)',
        }}
        onClick={onPlay}
      >
        {/* Background image */}
        {item.coverDataUrl ? (
          <img
            src={item.coverDataUrl}
            alt={item.title}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'brightness(0.55)',
            }}
          />
        ) : (
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 60%, #FF6200 200%)',
          }} />
        )}

        {/* Orange accent glow */}
        <div style={{
          position: 'absolute',
          top: '-30%',
          right: '-20%',
          width: '80%',
          height: '80%',
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(255,98,0,0.25) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        {/* Gradient overlay */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to top, rgba(13,13,13,0.95) 0%, rgba(13,13,13,0.5) 45%, rgba(13,13,13,0.2) 70%, transparent 100%)',
        }} />

        {/* Bottom left glow */}
        <div style={{
          position: 'absolute',
          bottom: '-20%',
          left: '-10%',
          width: '60%',
          height: '60%',
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(255,98,0,0.15) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        {/* Content */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}>
          {/* Badge */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            alignSelf: 'flex-start',
          }}>
            <span style={{
              fontSize: 10,
              fontWeight: 700,
              color: '#FF6200',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              background: 'rgba(255,98,0,0.15)',
              padding: '4px 10px',
              borderRadius: 6,
            }}>
              Verder kijken
            </span>
            {item.type === 'episode' && (
              <span style={{
                fontSize: 10,
                fontWeight: 600,
                color: 'rgba(255,255,255,0.5)',
              }}>
                {item.parentTitle}
              </span>
            )}
          </div>

          {/* Title */}
          <h2 style={{
            fontSize: 22,
            fontWeight: 800,
            color: 'white',
            lineHeight: 1.2,
            letterSpacing: '-0.02em',
            fontFamily: 'Inter, system-ui, sans-serif',
          }}>
            {item.title}
          </h2>

          {/* Progress bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 2 }}>
            <div style={{
              flex: 1,
              height: 4,
              borderRadius: 2,
              background: 'rgba(255,255,255,0.15)',
              overflow: 'hidden',
            }}>
              <div style={{
                height: '100%',
                borderRadius: 2,
                background: 'linear-gradient(to right, #FF6200, #FF8C00)',
                width: `${Math.min(pct, 100)}%`,
                transition: 'width 0.3s ease',
              }} />
            </div>
            <span style={{
              fontSize: 11,
              color: 'rgba(255,255,255,0.5)',
              fontWeight: 500,
              fontFamily: 'Inter, system-ui, sans-serif',
              whiteSpace: 'nowrap',
            }}>
              {timeLeft}
            </span>
          </div>
        </div>

        {/* Play button */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 56,
          height: 56,
          borderRadius: '50%',
          background: 'rgba(255,98,0,0.9)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 24px rgba(255,98,0,0.5), 0 4px 12px rgba(0,0,0,0.3)',
          pointerEvents: 'none',
        }}>
          <Play size={24} fill="white" color="white" style={{ marginLeft: 2 }} />
        </div>

        {/* Dismiss button */}
        <button
          onClick={e => { e.stopPropagation(); onDismiss(); }}
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            width: 28,
            height: 28,
            borderRadius: '50%',
            background: 'rgba(0,0,0,0.5)',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            WebkitAppearance: 'none',
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          <X size={14} color="white" />
        </button>
      </div>
    </div>
  );
}
