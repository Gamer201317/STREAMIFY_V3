import { useLocation, useParams } from 'wouter';
import { ArrowLeft, Play, Heart, ChevronRight } from 'lucide-react';
import { useLibrary } from '@/contexts/LibraryContext';

export default function CollectionDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { library, progress, favorites, toggleFavorite, setPlayerTarget } = useLibrary();

  const collection = library?.collections.find(c => c.id === id);

  if (!collection) {
    return (
      <div className="min-h-screen bg-[#0D0D0D] flex flex-col items-center justify-center">
        <p className="text-white/40 mb-4">Collection niet gevonden</p>
        <button onClick={() => navigate('/')} className="text-[#FF6200]">← Terug</button>
      </div>
    );
  }

  const isFav = favorites.has(collection.id);

  function playItem(idx: number) {
    setPlayerTarget({
      item: collection!.items[idx],
      playlist: collection!.items,
      playlistIndex: idx,
      parentTitle: collection!.title,
      parentId: collection!.id,
    });
    navigate('/player');
  }

  return (
    <div className="min-h-screen bg-[#0D0D0D]">
      {/* Hero */}
      <div className="relative">
        {collection.coverDataUrl ? (
          <div className="h-56 w-full overflow-hidden">
            <img src={collection.coverDataUrl} alt={collection.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-[#0D0D0D]" />
          </div>
        ) : (
          <div className="h-40 w-full bg-gradient-to-br from-[#1a1a1a] to-[#0d0d0d]" />
        )}

        <button
          onClick={() => navigate('/')}
          className="absolute top-12 left-4 w-10 h-10 rounded-full bg-black/60 flex items-center justify-center"
        >
          <ArrowLeft size={20} color="white" />
        </button>
      </div>

      {/* Info */}
      <div className="px-4 -mt-4">
        <div className="flex items-end gap-3 mb-2">
          <h1 className="text-2xl font-black text-white flex-1 leading-tight">{collection.title}</h1>
          <button
            onClick={() => toggleFavorite(collection.id)}
            className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center active:bg-white/20"
          >
            <Heart size={18} fill={isFav ? '#FF6200' : 'none'} color={isFav ? '#FF6200' : 'white'} />
          </button>
        </div>

        <p className="text-white/40 text-sm mb-5">{collection.items.length} films</p>

        <button
          onClick={() => playItem(0)}
          className="w-full py-4 bg-[#FF6200] rounded-xl text-white font-bold text-base flex items-center justify-center gap-2 mb-6 active:scale-95 transition-transform glow-orange"
        >
          <Play size={20} fill="white" color="white" />
          Alles afspelen
        </button>

        <div className="space-y-1">
          {collection.items.map((item, idx) => {
            const prog = progress.get(item.id);
            const pct = prog && prog.duration > 0 ? (prog.progress / prog.duration) * 100 : 0;
            const isWatched = pct > 90;

            return (
              <button
                key={item.id}
                onClick={() => playItem(idx)}
                className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/5 active:bg-white/10 text-left"
              >
                {/* Poster thumbnail */}
                <div className="w-14 h-20 rounded-lg overflow-hidden bg-[#1a1a1a] flex-shrink-0">
                  {item.coverDataUrl ? (
                    <img src={item.coverDataUrl} alt={item.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Play size={16} color="#FF6200" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold truncate ${isWatched ? 'text-white/40' : 'text-white'}`}>
                    {item.title}
                  </p>
                  {isWatched && <p className="text-[#FF6200] text-xs mt-0.5">✓ Gekeken</p>}
                  {pct > 2 && !isWatched && (
                    <div className="mt-2 w-full h-0.5 bg-white/10 rounded-full">
                      <div className="h-full bg-[#FF6200] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  )}
                </div>

                <ChevronRight size={16} color="rgba(255,255,255,0.3)" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
