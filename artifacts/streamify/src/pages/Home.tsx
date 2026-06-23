import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Search, X, Film, Tv, Package, Star, Plus, RefreshCw, Loader2 } from 'lucide-react';
import { useLibrary } from '@/contexts/LibraryContext';
import MediaCard from '@/components/MediaCard';
import ContinueWatching from '@/components/ContinueWatching';
import HeroBanner from '@/components/HeroBanner';
import Logo from '@/components/Logo';
import WelcomeBg from '@/components/WelcomeBg';
import type { Movie, Series, Collection, ProgressRecord } from '@/lib/types';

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
        if (ep) { playSeries(s, s.episodes.indexOf(ep)); return; }
      }
    } else if (rec.type === 'collection-item') {
      for (const c of library.collections) {
        const item = c.items.find(i => i.id === rec.id);
        if (item) { playCollection(c, c.items.indexOf(item)); return; }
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

  /* ─── WELCOME SCREEN ─── */
  if (!hasLibrary && !isLoading) {
    return (
      <div style={{ minHeight: '100dvh', background: '#0D0D0D', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 32px', position: 'relative', overflow: 'hidden' }}>
        <WelcomeBg />

        <input
          ref={fileInputRef}
          type="file"
          accept="video/*,image/*"
          multiple
          // @ts-ignore
          webkitdirectory=""
          style={{ display: 'none' }}
          onChange={handleImport}
        />

        {/* Logo with long-press */}
        <div
          style={{ marginBottom: 40, cursor: 'pointer', WebkitUserSelect: 'none', userSelect: 'none', position: 'relative', zIndex: 1 }}
          onMouseDown={handleLogoLongPressStart}
          onMouseUp={handleLogoLongPressEnd}
          onTouchStart={handleLogoLongPressStart}
          onTouchEnd={handleLogoLongPressEnd}
          onContextMenu={e => e.preventDefault()}
        >
          <Logo size="xl" glowing />
          {longPressActive && (
            <div style={{
              position: 'absolute',
              bottom: -6,
              left: 0,
              right: 0,
              height: 2,
              borderRadius: 2,
              background: 'linear-gradient(to right, transparent, #FF6200, #FFB900, #FF6200, transparent)',
              animation: 'fillProgress 3s linear forwards',
            }} />
          )}
        </div>

        {/* Tagline */}
        <p style={{ color: 'rgba(255,255,255,0.45)', textAlign: 'center', fontSize: 15, lineHeight: 1.6, marginBottom: 48, maxWidth: 280, position: 'relative', zIndex: 1 }}>
          Jouw persoonlijke streamingdienst.<br />
          Geen server. Geen abonnement.<br />
          Alleen jouw bestanden.
        </p>

        {/* START button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          onContextMenu={e => e.preventDefault()}
          style={{
            width: '100%',
            maxWidth: 320,
            paddingTop: 20,
            paddingBottom: 20,
            borderRadius: 20,
            background: 'linear-gradient(135deg, #FF8C00 0%, #FF6200 60%, #E84D00 100%)',
            color: 'white',
            fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
            fontWeight: 800,
            fontSize: 20,
            letterSpacing: '-0.01em',
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 0 28px rgba(255,98,0,0.55), 0 0 56px rgba(255,98,0,0.2), 0 8px 24px rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            position: 'relative',
            zIndex: 1,
            WebkitAppearance: 'none',
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" style={{ display: 'block', flexShrink: 0 }}>
            <polygon points="5,3 22,12 5,21" fill="white" />
          </svg>
          Start
        </button>

        <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: 12, marginTop: 24, textAlign: 'center', lineHeight: 1.6, maxWidth: 260, position: 'relative', zIndex: 1 }}>
          Selecteer je mediamap (Movies, Series, Collections).<br />
          Houd het logo 3 seconden ingedrukt om later te importeren.
        </p>

        <style>{`
          @keyframes fillProgress {
            from { transform: scaleX(0); transform-origin: left; }
            to   { transform: scaleX(1); transform-origin: left; }
          }
        `}</style>
      </div>
    );
  }

  /* ─── LIBRARY VIEW ─── */
  return (
    <div style={{ minHeight: '100dvh', background: '#0D0D0D', paddingBottom: 24, position: 'relative', overflow: 'hidden' }}>
      <WelcomeBg subtle />
      {/* Hidden inputs */}
      <input ref={fileInputRef} type="file" accept="video/*,image/*" multiple
        // @ts-ignore
        webkitdirectory="" style={{ display: 'none' }} onChange={handleImport} />
      <input ref={reloadInputRef} type="file" accept="video/*" multiple
        // @ts-ignore
        webkitdirectory="" style={{ display: 'none' }} onChange={handleReload} />

      {/* Header */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 40,
        background: 'rgba(13,13,13,0.95)',
        WebkitBackdropFilter: 'blur(12px)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        paddingLeft: 16,
        paddingRight: 16,
        paddingTop: 'env(safe-area-inset-top, 0px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 12, paddingBottom: 12 }}>

          {/* Logo area — long press to import */}
          <div
            style={{ flex: 1, cursor: 'pointer', WebkitUserSelect: 'none', userSelect: 'none', position: 'relative' }}
            onMouseDown={handleLogoLongPressStart}
            onMouseUp={handleLogoLongPressEnd}
            onTouchStart={handleLogoLongPressStart}
            onTouchEnd={handleLogoLongPressEnd}
            onContextMenu={e => e.preventDefault()}
          >
            <Logo size="sm" />
            {longPressActive && (
              <div style={{
                position: 'absolute',
                bottom: -12,
                left: 0,
                right: 0,
                height: 2,
                borderRadius: 2,
                background: '#FF6200',
                opacity: 0.8,
              }} />
            )}
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {isLoading && <Loader2 size={18} style={{ color: '#FF6200', animation: 'spin 1s linear infinite' }} />}
            <button
              onClick={() => { setShowSearch(!showSearch); setTimeout(() => searchRef.current?.focus(), 100); }}
              style={actionBtnStyle}
            >
              {showSearch ? <X size={18} color="white" /> : <Search size={18} color="white" />}
            </button>
            <button onClick={() => reloadInputRef.current?.click()} style={actionBtnStyle} title="Opnieuw laden">
              <RefreshCw size={16} color="white" />
            </button>
            <button onClick={() => fileInputRef.current?.click()} style={{ ...actionBtnStyle, background: 'rgba(255,98,0,0.18)' }}>
              <Plus size={18} color="#FF6200" />
            </button>
          </div>
        </div>

        {/* Search bar */}
        {showSearch && (
          <div style={{ paddingBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: '10px 12px' }}>
              <Search size={16} color="#FF6200" />
              <input
                ref={searchRef}
                type="text"
                placeholder="Zoeken..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'white', fontSize: 14, fontFamily: 'Inter, system-ui, sans-serif' }}
              />
              {search && (
                <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}>
                  <X size={14} color="white" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: 'flex', marginBottom: -1 }}>
          {tabs.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '12px 10px',
                  fontSize: 13,
                  fontWeight: 600,
                  fontFamily: 'Inter, system-ui, sans-serif',
                  border: 'none',
                  borderBottom: active ? '2px solid #FF6200' : '2px solid transparent',
                  background: 'transparent',
                  color: active ? '#FF6200' : 'rgba(255,255,255,0.4)',
                  cursor: 'pointer',
                  WebkitAppearance: 'none',
                  WebkitTapHighlightColor: 'transparent',
                  flexShrink: 0,
                }}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div style={{ paddingTop: 16 }}>
        {continueWatching.length > 0 && !search && (activeTab === 'films' || activeTab === 'series') && (
          <ContinueWatching items={continueWatching} onPlay={playContinueWatching} onRemove={removeProgress} />
        )}

        {activeTab === 'films' && (
          <div className="fade-in">
            {filterBySearch(movies).length === 0
              ? <EmptyState tab="films" hasMedia={movies.length > 0} />
              : <div className="grid grid-cols-3 gap-3 px-4">
                  {filterBySearch(movies).map(movie => (
                    <MediaCard key={movie.id} item={movie}
                      progress={progress.get(movie.id)?.progress}
                      duration={progress.get(movie.id)?.duration}
                      isFavorite={favorites.has(movie.id)}
                      onClick={() => playMovie(movie)}
                      onFavorite={() => toggleFavorite(movie.id)}
                    />
                  ))}
                </div>
            }
          </div>
        )}

        {activeTab === 'series' && (
          <div className="fade-in">
            {filterBySearch(series).length === 0
              ? <EmptyState tab="series" hasMedia={series.length > 0} />
              : <div className="grid grid-cols-3 gap-3 px-4">
                  {filterBySearch(series).map(s => (
                    <MediaCard key={s.id} item={s}
                      isFavorite={favorites.has(s.id)}
                      onClick={() => navigate(`/series/${s.id}`)}
                      onFavorite={() => toggleFavorite(s.id)}
                    />
                  ))}
                </div>
            }
          </div>
        )}

        {activeTab === 'collections' && (
          <div className="fade-in">
            {filterBySearch(collections).length === 0
              ? <EmptyState tab="collections" hasMedia={collections.length > 0} />
              : <div className="grid grid-cols-2 gap-4 px-4">
                  {filterBySearch(collections).map(c => (
                    <MediaCard key={c.id} item={c} size="lg"
                      isFavorite={favorites.has(c.id)}
                      onClick={() => navigate(`/collection/${c.id}`)}
                      onFavorite={() => toggleFavorite(c.id)}
                    />
                  ))}
                </div>
            }
          </div>
        )}

        {activeTab === 'favorieten' && (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {favMovies.length > 0 && (
              <section>
                <h2 style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.4)', padding: '0 16px', marginBottom: 12, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Films</h2>
                <div className="grid grid-cols-3 gap-3 px-4">
                  {filterBySearch(favMovies).map(m => (
                    <MediaCard key={m.id} item={m} isFavorite onClick={() => playMovie(m)} onFavorite={() => toggleFavorite(m.id)} />
                  ))}
                </div>
              </section>
            )}
            {favSeries.length > 0 && (
              <section>
                <h2 style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.4)', padding: '0 16px', marginBottom: 12, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Series</h2>
                <div className="grid grid-cols-3 gap-3 px-4">
                  {filterBySearch(favSeries).map(s => (
                    <MediaCard key={s.id} item={s} isFavorite onClick={() => navigate(`/series/${s.id}`)} onFavorite={() => toggleFavorite(s.id)} />
                  ))}
                </div>
              </section>
            )}
            {favColls.length > 0 && (
              <section>
                <h2 style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.4)', padding: '0 16px', marginBottom: 12, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Collections</h2>
                <div className="grid grid-cols-2 gap-4 px-4">
                  {filterBySearch(favColls).map(c => (
                    <MediaCard key={c.id} item={c} size="lg" isFavorite onClick={() => navigate(`/collection/${c.id}`)} onFavorite={() => toggleFavorite(c.id)} />
                  ))}
                </div>
              </section>
            )}
            {favMovies.length === 0 && favSeries.length === 0 && favColls.length === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 80, paddingLeft: 32, paddingRight: 32, textAlign: 'center' }}>
                <Star size={48} color="#FF6200" style={{ opacity: 0.25, marginBottom: 16 }} />
                <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 14 }}>Nog geen favorieten.<br />Tik op het hartje op een poster.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const actionBtnStyle: React.CSSProperties = {
  width: 36,
  height: 36,
  borderRadius: 10,
  background: 'rgba(255,255,255,0.08)',
  border: 'none',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  WebkitAppearance: 'none',
  WebkitTapHighlightColor: 'transparent',
};

function EmptyState({ tab, hasMedia }: { tab: Tab; hasMedia: boolean }) {
  const messages = {
    films: { icon: '🎬', title: 'Geen films gevonden', sub: 'Zet je films in een map genaamd "Movies"' },
    series: { icon: '📺', title: 'Geen series gevonden', sub: 'Zet je series in een map genaamd "Series"' },
    collections: { icon: '🎭', title: 'Geen collections', sub: 'Maak submappen in een map genaamd "Collections"' },
    favorieten: { icon: '⭐', title: 'Geen favorieten', sub: '' },
  } as const;
  const m = messages[tab];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 80, paddingLeft: 32, paddingRight: 32, textAlign: 'center' }}>
      <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.35 }}>{m.icon}</div>
      <p style={{ color: 'rgba(255,255,255,0.45)', fontWeight: 500, marginBottom: 4 }}>{hasMedia ? 'Geen resultaten' : m.title}</p>
      {!hasMedia && <p style={{ color: 'rgba(255,255,255,0.22)', fontSize: 13 }}>{m.sub}</p>}
    </div>
  );
}
