import { useLocation, useParams } from 'wouter';
import { ArrowLeft, Play, Heart, ChevronRight } from 'lucide-react';
import { useLibrary } from '@/contexts/LibraryContext';

export default function SeriesDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { library, progress, favorites, toggleFavorite, setPlayerTarget } = useLibrary();

  const series = library?.series.find(s => s.id === id);

  if (!series) {
    return (
      <div className="min-h-screen bg-[#0D0D0D] flex flex-col items-center justify-center">
        <p className="text-white/40 mb-4">Serie niet gevonden</p>
        <button onClick={() => navigate('/')} className="text-[#FF6200]">← Terug</button>
      </div>
    );
  }

  const isFav = favorites.has(series.id);

  const seasons = Array.from(new Set(series.episodes.map(e => e.seasonNum))).sort((a, b) => a - b);

  function playEpisode(idx: number) {
    setPlayerTarget({
      item: series!.episodes[idx],
      playlist: series!.episodes,
      playlistIndex: idx,
      parentTitle: series!.title,
      parentId: series!.id,
    });
    navigate('/player');
  }

  function playFromBeginning() {
    const nextIdx = (() => {
      for (let i = 0; i < series!.episodes.length; i++) {
        const ep = series!.episodes[i];
        const prog = progress.get(ep.id);
        if (!prog || prog.progress / prog.duration < 0.9) return i;
      }
      return 0;
    })();
    playEpisode(nextIdx);
  }

  return (
    <div className="min-h-screen bg-[#0D0D0D]">
      {/* Hero */}
      <div className="relative">
        {series.coverDataUrl ? (
          <div className="h-56 w-full overflow-hidden">
            <img src={series.coverDataUrl} alt={series.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-[#0D0D0D]" />
          </div>
        ) : (
          <div className="h-40 w-full bg-gradient-to-br from-[#1a1a1a] to-[#0d0d0d]" />
        )}

        {/* Back button */}
        <button
          onClick={() => navigate('/')}
          className="absolute top-12 left-4 w-10 h-10 rounded-full bg-black/60 flex items-center justify-center"
        >
          <ArrowLeft size={20} color="white" />
        </button>
      </div>

      {/* Info */}
      <div className="px-4 -mt-4">
        <div className="flex items-end gap-3 mb-4">
          <h1 className="text-2xl font-black text-white flex-1 leading-tight">{series.title}</h1>
          <button
            onClick={() => toggleFavorite(series.id)}
            className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center active:bg-white/20"
          >
            <Heart size={18} fill={isFav ? '#FF6200' : 'none'} color={isFav ? '#FF6200' : 'white'} />
          </button>
        </div>

        <p className="text-white/40 text-sm mb-5">
          {series.episodes.length} afleveringen · {seasons.length} seizoen{seasons.length !== 1 ? 'en' : ''}
        </p>

        {/* Play button */}
        <button
          onClick={playFromBeginning}
          className="w-full py-4 bg-[#FF6200] rounded-xl text-white font-bold text-base flex items-center justify-center gap-2 mb-6 active:scale-95 transition-transform glow-orange"
        >
          <Play size={20} fill="white" color="white" />
          Afspelen
        </button>

        {/* Episodes per season */}
        {seasons.map(season => (
          <section key={season} className="mb-6">
            <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">
              Seizoen {season}
            </h2>
            <div className="space-y-1">
              {series.episodes
                .filter(e => e.seasonNum === season)
                .map((ep, i) => {
                  const prog = progress.get(ep.id);
                  const pct = prog && prog.duration > 0 ? (prog.progress / prog.duration) * 100 : 0;
                  const globalIdx = series.episodes.indexOf(ep);
                  const isWatched = pct > 90;

                  return (
                    <button
                      key={ep.id}
                      onClick={() => playEpisode(globalIdx)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/5 active:bg-white/10 transition-colors text-left"
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#FF6200]/15 flex items-center justify-center flex-shrink-0">
                        {isWatched ? (
                          <span className="text-[#FF6200] text-xs">✓</span>
                        ) : (
                          <Play size={14} color="#FF6200" fill="#FF6200" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium truncate ${isWatched ? 'text-white/40' : 'text-white'}`}>
                          {ep.title}
                        </p>
                        {pct > 2 && !isWatched && (
                          <div className="mt-1 w-full h-0.5 bg-white/10 rounded-full">
                            <div className="h-full bg-[#FF6200] rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        )}
                      </div>
                      <ChevronRight size={16} color="rgba(255,255,255,0.3)" />
                    </button>
                  );
                })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
