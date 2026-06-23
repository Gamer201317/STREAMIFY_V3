import { X, Play } from 'lucide-react';
import type { ProgressRecord } from '@/lib/types';

interface ContinueWatchingProps {
  items: ProgressRecord[];
  onPlay: (item: ProgressRecord) => void;
  onRemove: (id: string) => void;
}

export default function ContinueWatching({ items, onPlay, onRemove }: ContinueWatchingProps) {
  if (items.length === 0) return null;

  return (
    <section className="mb-6">
      <h2 className="text-base font-semibold text-white px-4 mb-3">Verder kijken</h2>
      <div className="flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
        {items.map(item => {
          const pct = item.duration > 0 ? (item.progress / item.duration) * 100 : 0;
          const remaining = Math.max(0, item.duration - item.progress);
          const mins = Math.floor(remaining / 60);

          return (
            <div
              key={item.id}
              className="flex-shrink-0 w-52 cursor-pointer relative group"
              onClick={() => onPlay(item)}
            >
              {/* Thumbnail */}
              <div className="h-32 w-full rounded-xl overflow-hidden relative bg-[#1a1a1a]">
                {item.coverDataUrl ? (
                  <img src={item.coverDataUrl} alt={item.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#1a1a1a] to-[#0d0d0d] flex items-center justify-center">
                    <Play size={24} color="#FF6200" />
                  </div>
                )}

                {/* Dark overlay with play button */}
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-[#FF6200]/90 flex items-center justify-center shadow-lg">
                    <Play size={16} fill="white" color="white" className="ml-0.5" />
                  </div>
                </div>

                {/* Remove button */}
                <button
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/70 flex items-center justify-center"
                  onClick={e => { e.stopPropagation(); onRemove(item.id); }}
                >
                  <X size={12} color="white" />
                </button>

                {/* Progress bar */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
                  <div className="h-full bg-[#FF6200]" style={{ width: `${Math.min(pct, 100)}%` }} />
                </div>
              </div>

              {/* Info */}
              <div className="mt-1.5">
                <p className="text-xs font-medium text-white line-clamp-1">{item.title}</p>
                {item.parentTitle && (
                  <p className="text-[10px] text-[#FF6200]">{item.parentTitle}</p>
                )}
                {mins > 0 && (
                  <p className="text-[10px] text-white/40">{mins} min resterend</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
