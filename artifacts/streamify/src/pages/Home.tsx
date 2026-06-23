import { useState, useRef, useCallback, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Search, X, Film, Tv, Package, Star, Plus, RefreshCw, Loader2 } from 'lucide-react';
import { useLibrary } from '@/contexts/LibraryContext';
import MediaCard from '@/components/MediaCard';
import ContinueWatching from '@/components/ContinueWatching';
import type { Movie, Series, Collection, MediaItem, ProgressRecord } from '@/lib/types';

type Tab = 'films' | 'series' | 'collections' | 'favorieten';

export default function Home() {
  const [, navigate] = useLocation();
  const {
    library, progress, favorites, isLoading,
    importFiles, reloadFiles,
    toggleFavorite, removeProgress, setPlayerTarget,
    continueWatching,
  } = useLibrary();

  const [activeTab, setActiveTab] = useState<Tab>('films');
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [longPressActive, setLongPressActive] = useState(false);
  const [importMode, setImportMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const reloadInputRef = useRef<HTMLInputElement>(null);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const tabs = [
    { id: 'films' as Tab, label: 'Films', icon: Film },
    { id: 'series' as Tab, label: 'Series', icon: Tv },
    { id: 'collections' as Tab, label: 'Collections', icon: Package },
    { id: 'favorieten' as Tab, label: 'Favorieten', icon: Star },
  ];

  function handleLogoLongPressStart() {
    longPressTimer.current = setTimeout(() => {
      setLongPressActive(false);
      setImportMode(true);
    }, 3000);
    setLongPressActive(true);
  }

  function handleLogoLongPressEnd() {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
    setLongPressActive(false);
  }

  useEffect(() => {
    return () => { if (longPressTimer.current) clearTimeout(longPressTimer.current); };
  }, []);

  useEffect(() => {
    if (importMode) fileInputRef.current?.click();
  }, [importMode]);

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (files && files.length > 0) await importFiles(files);
    setImportMode(false);
    if (e.target) e.target.value = '';
  }

  async function handleReload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (files && files.length > 0) await reloadFiles(files);
    if (e.target) e.target.value = '';
  }

  function playMovie(movie: Movie) {
    setPlayerTarget({ item: movie, parentTitle: undefined });
    navigate('/player');
  }

  function playSeries(series: Series, episodeIdx = 0) {
    const ep = series.episodes[episodeIdx];
    if (!ep) return;
    setPlayerTarget({
      item: ep,
      playlist: series.episodes,
      playlistIndex: episodeIdx,
      parentTitle: series.title,
      parentId: series.id,
    });
    navigate('/player');
  }

  function playCollection(coll: Collection, itemIdx = 0) {
    const item = coll.items[itemIdx];
    if (!item) return;
    setPlayerTarget({
      item,
      playlist: coll.items,
      playlistIndex: itemIdx,
      parentTitle: coll.title,
      parentId: coll.id,
    });
    navigate('/player');
  }

  function playContinueWatching(rec: ProgressRecord) {
    if (!library) return;
    if (rec.type === 'movie') {
      const movie = library.movies.find(m => m.id === rec.id);
      if (movie) playMovie({ ...movie, progress: rec.progress });
    } else if (rec.type === 'episode') {
      for (const s of library.series) {
        const ep = s.episodes.find(e => e.id === rec.id);
        if (ep) {
          playSeries(s, s.episodes.indexOf(ep));
          return;
        }
      }
    } else if (rec.type === 'collection-item') {
      for (const c of library.collections) {
        const item = c.items.find(i => i.id === rec.id);
        if (item) {
          playCollection(c, c.items.indexOf(item));
          return;
        }
      }
    }
  }

  const q = search.toLowerCase().trim();

  function filterBySearch<T extends { title: string }>(items: T[]): T[] {
    if (!q) return items;
    return items.filter(i => i.title.toLowerCase().includes(q));
  }

  const movies = library?.movies ?? [];
  const series = library?.series ?? [];
  const collections = library?.collections ?? [];

  const favMovies = movies.filter(m => favorites.has(m.id));
  const favSeries = series.filter(s => favorites.has(s.id));
  const favColls = collections.filter(c => favorites.has(c.id));

  const hasLibrary = !!(library && (movies.length > 0 || series.length > 0 || collections.length > 0));

  // Welcome/empty screen
  if (!hasLibrary && !isLoading) {
    return (
      <div className="min-h-screen bg-[#0D0D0D] flex flex-col items-center justify-center px-8">
        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*,image/*"
          multiple
          // @ts-ignore
          webkitdirectory=""
          className="hidden"
          onChange={handleImport}
        />

        {/* Logo */}
        <div
          className="mb-10 select-none cursor-pointer relative"
          onMouseDown={handleLogoLongPressStart}
          onMouseUp={handleLogoLongPressEnd}
          onTouchStart={handleLogoLongPressStart}
          onTouchEnd={handleLogoLongPressEnd}
        >
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-[#FF6200] flex items-center justify-center shadow-lg glow-orange">
              <svg viewBox="0 0 32 32" width="32" height="32">
                <polygon points="8,5 28,16 8,27" fill="white" />
              </svg>
            </div>
            <span className="text-4xl font-black text-white tracking-tight">
              Stream<span className="text-[#FF6200]">ify</span>
            </span>
          </div>
          {longPressActive && (
            <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#FF6200] animate-pulse rounded-full" />
          )}
        </div>

        <p className="text-white/50 text-center text-sm mb-12 leading-relaxed max-w-xs">
          Jouw persoonlijke streamingdienst.<br />
          Geen server. Geen abonnement. Alleen jouw bestanden.
        </p>

        {/* Start button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full max-w-xs py-5 bg-[#FF6200] rounded-2xl text-white font-bold text-xl glow-orange active:scale-95 transition-transform"
        >
          ▶ Start
        </button>

        <p className="text-white/25 text-xs mt-6 text-center max-w-xs leading-relaxed">
          Selecteer je mediamap (Movies, Series, Collections).<br />
          Houd het logo 3 seconden ingedrukt om later opnieuw te importeren.
        </p>

        {importMode && (
          <button
            className="mt-4 text-[#FF6200] text-sm underline"
            onClick={() => setImportMode(false)}
          >
            Annuleren
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D0D0D] pb-6">
      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*,image/*"
        multiple
        // @ts-ignore
        webkitdirectory=""
        className="hidden"
        onChange={handleImport}
      />
      <input
        ref={reloadInputRef}
        type="file"
        accept="video/*"
        multiple
        // @ts-ignore
        webkitdirectory=""
        className="hidden"
        onChange={handleReload}
      />

      {/* Header */}
      <div className="sticky top-0 z-40 bg-[#0D0D0D]/95 backdrop-blur-md border-b border-white/5 px-4 pt-safe-top">
        <div className="flex items-center gap-3 py-3">
          {/* Logo */}
          <div
            className="flex items-center gap-2 flex-1 cursor-pointer select-none relative"
            onMouseDown={handleLogoLongPressStart}
            onMouseUp={handleLogoLongPressEnd}
            onTouchStart={handleLogoLongPressStart}
            onTouchEnd={handleLogoLongPressEnd}
          >
            {longPressActive && (
              <div className="absolute -bottom-3 left-0 right-0 h-0.5 bg-[#FF6200] animate-pulse rounded-full" />
            )}
            <div className="w-8 h-8 rounded-xl bg-[#FF6200] flex items-center justify-center flex-shrink-0 shadow-md">
              <svg viewBox="0 0 32 32" width="16" height="16">
                <polygon points="8,5 28,16 8,27" fill="white" />
              </svg>
            </div>
            <span className="text-xl font-black text-white tracking-tight">
              Stream<span className="text-[#FF6200]">ify</span>
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {isLoading && <Loader2 size={18} className="text-[#FF6200] animate-spin" />}
            <button
              onClick={() => { setShowSearch(!showSearch); setTimeout(() => searchRef.current?.focus(), 100); }}
              className="w-9 h-9 rounded-xl bg-white/8 flex items-center justify-center active:bg-white/15"
            >
              {showSearch ? <X size={18} color="white" /> : <Search size={18} color="white" />}
            </button>
            <button
              onClick={() => reloadInputRef.current?.click()}
              className="w-9 h-9 rounded-xl bg-white/8 flex items-center justify-center active:bg-white/15"
              title="Media opnieuw laden"
            >
              <RefreshCw size={16} color="white" />
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-9 h-9 rounded-xl bg-[#FF6200]/20 flex items-center justify-center active:bg-[#FF6200]/30"
              title="Nieuwe media importeren"
            >
              <Plus size={18} color="#FF6200" />
            </button>
          </div>
        </div>

        {/* Search bar */}
        {showSearch && (
          <div className="pb-3 fade-in">
            <div className="flex items-center gap-2 bg-white/8 rounded-xl px-3 py-2.5">
              <Search size={16} color="#FF6200" />
              <input
                ref={searchRef}
                type="text"
                placeholder="Zoeken..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="flex-1 bg-transparent text-white text-sm outline-none placeholder:text-white/30"
              />
              {search && (
                <button onClick={() => setSearch('')}>
                  <X size={14} color="white" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-0 -mb-px">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-3 text-sm font-semibold border-b-2 transition-colors ${
                  active
                    ? 'border-[#FF6200] text-[#FF6200]'
                    : 'border-transparent text-white/40 active:text-white/60'
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="pt-4">
        {/* Continue Watching */}
        {continueWatching.length > 0 && !search && (activeTab === 'films' || activeTab === 'series') && (
          <ContinueWatching
            items={continueWatching}
            onPlay={playContinueWatching}
            onRemove={removeProgress}
          />
        )}

        {/* Films tab */}
        {activeTab === 'films' && (
          <div className="fade-in">
            {filterBySearch(movies).length === 0 ? (
              <EmptyState tab="films" hasMedia={movies.length > 0} />
            ) : (
              <div className="grid grid-cols-3 gap-3 px-4">
                {filterBySearch(movies).map(movie => (
                  <div key={movie.id} className="flex flex-col">
                    <MediaCard
                      item={movie}
                      progress={progress.get(movie.id)?.progress}
                      duration={progress.get(movie.id)?.duration}
                      isFavorite={favorites.has(movie.id)}
                      onClick={() => playMovie(movie)}
                      onFavorite={() => toggleFavorite(movie.id)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Series tab */}
        {activeTab === 'series' && (
          <div className="fade-in">
            {filterBySearch(series).length === 0 ? (
              <EmptyState tab="series" hasMedia={series.length > 0} />
            ) : (
              <div className="grid grid-cols-3 gap-3 px-4">
                {filterBySearch(series).map(s => (
                  <MediaCard
                    key={s.id}
                    item={s}
                    isFavorite={favorites.has(s.id)}
                    onClick={() => navigate(`/series/${s.id}`)}
                    onFavorite={() => toggleFavorite(s.id)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Collections tab */}
        {activeTab === 'collections' && (
          <div className="fade-in">
            {filterBySearch(collections).length === 0 ? (
              <EmptyState tab="collections" hasMedia={collections.length > 0} />
            ) : (
              <div className="grid grid-cols-2 gap-4 px-4">
                {filterBySearch(collections).map(c => (
                  <MediaCard
                    key={c.id}
                    item={c}
                    isFavorite={favorites.has(c.id)}
                    onClick={() => navigate(`/collection/${c.id}`)}
                    onFavorite={() => toggleFavorite(c.id)}
                    size="lg"
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Favorieten tab */}
        {activeTab === 'favorieten' && (
          <div className="fade-in space-y-6">
            {favMovies.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-white/50 px-4 mb-3 uppercase tracking-wider">Films</h2>
                <div className="grid grid-cols-3 gap-3 px-4">
                  {filterBySearch(favMovies).map(m => (
                    <MediaCard key={m.id} item={m} onClick={() => playMovie(m)} isFavorite onFavorite={() => toggleFavorite(m.id)} />
                  ))}
                </div>
              </section>
            )}
            {favSeries.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-white/50 px-4 mb-3 uppercase tracking-wider">Series</h2>
                <div className="grid grid-cols-3 gap-3 px-4">
                  {filterBySearch(favSeries).map(s => (
                    <MediaCard key={s.id} item={s} onClick={() => navigate(`/series/${s.id}`)} isFavorite onFavorite={() => toggleFavorite(s.id)} />
                  ))}
                </div>
              </section>
            )}
            {favColls.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-white/50 px-4 mb-3 uppercase tracking-wider">Collections</h2>
                <div className="grid grid-cols-2 gap-4 px-4">
                  {filterBySearch(favColls).map(c => (
                    <MediaCard key={c.id} item={c} size="lg" onClick={() => navigate(`/collection/${c.id}`)} isFavorite onFavorite={() => toggleFavorite(c.id)} />
                  ))}
                </div>
              </section>
            )}
            {favMovies.length === 0 && favSeries.length === 0 && favColls.length === 0 && (
              <div className="flex flex-col items-center justify-center pt-20 px-8 text-center">
                <Star size={48} color="#FF6200" className="opacity-30 mb-4" />
                <p className="text-white/40 text-sm">Nog geen favorieten.<br />Tik op het hartje op een poster.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState({ tab, hasMedia }: { tab: Tab; hasMedia: boolean }) {
  const messages = {
    films: { icon: '🎬', title: 'Geen films gevonden', sub: 'Zet je films in een map genaamd "Movies"' },
    series: { icon: '📺', title: 'Geen series gevonden', sub: 'Zet je series in een map genaamd "Series"' },
    collections: { icon: '🎭', title: 'Geen collections', sub: 'Maak submappen in een map genaamd "Collections"' },
    favorieten: { icon: '⭐', title: 'Geen favorieten', sub: '' },
  } as const;
  const m = messages[tab];
  return (
    <div className="flex flex-col items-center justify-center pt-20 px-8 text-center">
      <div className="text-5xl mb-4 opacity-40">{m.icon}</div>
      <p className="text-white/50 font-medium mb-1">{hasMedia ? 'Geen resultaten' : m.title}</p>
      {!hasMedia && <p className="text-white/25 text-sm">{m.sub}</p>}
    </div>
  );
}
