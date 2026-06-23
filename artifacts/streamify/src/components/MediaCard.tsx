import { useState } from 'react';
import { Play, Heart, Star } from 'lucide-react';
import type { Movie, Series, Collection } from '@/lib/types';

type CardItem = Movie | Series | Collection;

interface MediaCardProps {
  item: CardItem;
  progress?: number;
  duration?: number;
  isFavorite?: boolean;
  onClick: () => void;
  onFavorite?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

export default function MediaCard({ item, progress, duration, isFavorite, onClick, onFavorite, size = 'md' }: MediaCardProps) {
  const [imgError, setImgError] = useState(false);
  const progressPct = progress && duration ? (progress / duration) * 100 : 0;

  const sizeClasses = {
    sm: 'w-28',
    md: 'w-36',
    lg: 'w-44',
  };

  const heightClasses = {
    sm: 'h-40',
    md: 'h-52',
    lg: 'h-64',
  };

  const initials = item.title.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();

  return (
    <div
      className={`${sizeClasses[size]} flex-shrink-0 relative media-card cursor-pointer group`}
      onClick={onClick}
    >
      {/* Poster */}
      <div className={`${heightClasses[size]} w-full rounded-xl overflow-hidden relative bg-[#1a1a1a]`}>
        {item.coverDataUrl && !imgError ? (
          <img
            src={item.coverDataUrl}
            alt={item.title}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1a1a1a] to-[#0d0d0d]">
            <div className="text-3xl font-black text-[#FF6200] opacity-60">{initials}</div>
          </div>
        )}

        {/* Overlay on tap area */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-active:opacity-100 transition-opacity flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-[#FF6200] flex items-center justify-center">
            <Play size={20} fill="white" color="white" />
          </div>
        </div>

        {/* Progress bar */}
        {progressPct > 2 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
            <div className="h-full bg-[#FF6200]" style={{ width: `${Math.min(progressPct, 100)}%` }} />
          </div>
        )}

        {/* Favorite indicator */}
        {isFavorite && (
          <div className="absolute top-2 right-2">
            <Star size={14} fill="#FF6200" color="#FF6200" />
          </div>
        )}

        {/* Favorite button */}
        {onFavorite && (
          <button
            className="absolute top-2 left-2 w-7 h-7 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 active:opacity-100 transition-opacity"
            onClick={e => { e.stopPropagation(); onFavorite(); }}
          >
            <Heart size={14} fill={isFavorite ? '#FF6200' : 'none'} color={isFavorite ? '#FF6200' : 'white'} />
          </button>
        )}
      </div>

      {/* Title */}
      <div className="mt-2 px-0.5">
        <p className="text-xs font-medium text-white/90 line-clamp-2 leading-tight">{item.title}</p>
        {'episodes' in item && (
          <p className="text-[10px] text-[#FF6200] mt-0.5">{item.episodes.length} afl.</p>
        )}
        {'items' in item && (
          <p className="text-[10px] text-[#FF6200] mt-0.5">{item.items.length} films</p>
        )}
      </div>
    </div>
  );
}
