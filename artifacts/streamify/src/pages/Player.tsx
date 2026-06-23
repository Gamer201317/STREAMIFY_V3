import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation } from 'wouter';
import { ArrowLeft, Play, Pause, Volume2, VolumeX, Maximize, SkipForward, PictureInPicture, SkipBack } from 'lucide-react';
import { useLibrary } from '@/contexts/LibraryContext';

export default function Player() {
  const [, navigate] = useLocation();
  const { playerTarget, updateProgress, getItemFile } = useLibrary();

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const blobUrlRef = useRef<string | null>(null);
  const progressSaveTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const hideControlsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [noFile, setNoFile] = useState(false);
  const [autoplayCountdown, setAutoplayCountdown] = useState<number | null>(null);
  const [showSkipIntro, setShowSkipIntro] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(playerTarget?.playlistIndex ?? 0);
  const [volume, setVolume] = useState(1);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const skipIntroTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const target = playerTarget;
  const playlist = target?.playlist;
  const currentItem = playlist ? playlist[currentIdx] : target?.item;
  const hasNext = playlist && currentIdx < playlist.length - 1;
  const hasPrev = playlist && currentIdx > 0;

  function loadItem(idx: number) {
    const item = playlist ? playlist[idx] : target?.item;
    if (!item) return;
    const file = getItemFile(item) ?? item.file;
    if (!file) { setNoFile(true); return; }
    setNoFile(false);
    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    const url = URL.createObjectURL(file);
    blobUrlRef.current = url;
    const vid = videoRef.current;
    if (!vid) return;
    vid.src = url;
    vid.currentTime = 0;
    vid.load();
    vid.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    setIsEnded(false);
    setCurrentTime(0);
    setDuration(0);
    setAutoplayCountdown(null);
    if (countdownRef.current) clearInterval(countdownRef.current);
  }

  useEffect(() => {
    if (!target?.item) { navigate('/'); return; }
    setCurrentIdx(target.playlistIndex ?? 0);
    loadItem(target.playlistIndex ?? 0);

    return () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
      if (progressSaveTimer.current) clearInterval(progressSaveTimer.current);
      if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
      if (skipIntroTimeout.current) clearTimeout(skipIntroTimeout.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    progressSaveTimer.current = setInterval(() => {
      const vid = videoRef.current;
      if (!vid || !currentItem) return;
      if (vid.currentTime > 5 && vid.duration > 0) {
        updateProgress(currentItem.id, vid.currentTime, vid.duration, currentItem, target?.parentTitle);
      }
    }, 5000);
    return () => { if (progressSaveTimer.current) clearInterval(progressSaveTimer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIdx, currentItem]);

  // Skip intro: show button between 30s and 90s
  useEffect(() => {
    const showAt = 30;
    const hideAt = 90;
    if (currentTime >= showAt && currentTime < hideAt) {
      setShowSkipIntro(true);
    } else {
      setShowSkipIntro(false);
    }
  }, [currentTime]);

  function resetHideTimer() {
    if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
    setShowControls(true);
    hideControlsTimer.current = setTimeout(() => setShowControls(false), 3500);
  }

  function handleVideoTap() {
    if (showControls) {
      const vid = videoRef.current;
      if (!vid) return;
      if (vid.paused) { vid.play(); setIsPlaying(true); }
      else { vid.pause(); setIsPlaying(false); }
    }
    resetHideTimer();
  }

  function skipForward() {
    const vid = videoRef.current;
    if (vid) vid.currentTime = Math.min(vid.currentTime + 10, vid.duration);
    resetHideTimer();
  }

  function skipBack() {
    const vid = videoRef.current;
    if (vid) vid.currentTime = Math.max(vid.currentTime - 10, 0);
    resetHideTimer();
  }

  function skipIntro() {
    const vid = videoRef.current;
    if (vid) vid.currentTime = 90;
    setShowSkipIntro(false);
  }

  function handleScrub(e: React.ChangeEvent<HTMLInputElement>) {
    const vid = videoRef.current;
    if (vid && duration > 0) {
      const t = parseFloat(e.target.value);
      vid.currentTime = t;
      setCurrentTime(t);
    }
  }

  function handleEnded() {
    setIsPlaying(false);
    setIsEnded(true);
    if (hasNext) {
      let count = 5;
      setAutoplayCountdown(count);
      countdownRef.current = setInterval(() => {
        count--;
        setAutoplayCountdown(count);
        if (count <= 0) {
          if (countdownRef.current) clearInterval(countdownRef.current);
          setAutoplayCountdown(null);
          const nextIdx = currentIdx + 1;
          setCurrentIdx(nextIdx);
          loadItem(nextIdx);
        }
      }, 1000);
    }
  }

  function cancelAutoplay() {
    if (countdownRef.current) clearInterval(countdownRef.current);
    setAutoplayCountdown(null);
  }

  function playNext() {
    cancelAutoplay();
    const nextIdx = currentIdx + 1;
    if (playlist && nextIdx < playlist.length) {
      setCurrentIdx(nextIdx);
      loadItem(nextIdx);
    }
  }

  function playPrev() {
    if (currentIdx > 0) {
      const prevIdx = currentIdx - 1;
      setCurrentIdx(prevIdx);
      loadItem(prevIdx);
    }
  }

  function togglePiP() {
    const vid = videoRef.current;
    if (!vid) return;
    if (document.pictureInPictureElement === vid) {
      document.exitPictureInPicture().catch(() => {});
    } else if (document.pictureInPictureEnabled) {
      vid.requestPictureInPicture().catch(() => {});
    }
  }

  function toggleMute() {
    const vid = videoRef.current;
    if (vid) { vid.muted = !vid.muted; setIsMuted(vid.muted); }
  }

  function goBack() {
    const vid = videoRef.current;
    if (vid && currentItem) {
      updateProgress(currentItem.id, vid.currentTime, vid.duration, currentItem, target?.parentTitle);
    }
    navigate('/');
  }

  function formatTime(s: number) {
    if (isNaN(s)) return '0:00';
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = Math.floor(s % 60);
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (!target) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <p className="text-white/50">Geen media geselecteerd</p>
      </div>
    );
  }

  if (noFile) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4 px-8 text-center">
        <div className="text-5xl opacity-50">📂</div>
        <p className="text-white font-semibold">Bestand niet beschikbaar</p>
        <p className="text-white/40 text-sm">Gebruik de ↺ knop op het startscherm om je mediamap opnieuw te laden.</p>
        <button
          onClick={goBack}
          className="mt-4 px-6 py-3 bg-[#FF6200] rounded-xl text-white font-semibold active:scale-95 transition-transform"
        >
          Terug
        </button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 bg-black z-50 flex flex-col"
      onTouchStart={resetHideTimer}
    >
      {/* Video */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-contain"
        playsInline
        onClick={handleVideoTap}
        onTimeUpdate={e => setCurrentTime(e.currentTarget.currentTime)}
        onDurationChange={e => setDuration(e.currentTarget.duration)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={handleEnded}
        onVolumeChange={e => setIsMuted(e.currentTarget.muted)}
      />

      {/* Controls overlay */}
      <div
        className={`absolute inset-0 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={handleVideoTap}
      >
        {/* Top gradient */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/80 to-transparent" />

        {/* Bottom gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-black/90 to-transparent" />

        {/* Top bar */}
        <div className="absolute top-0 left-0 right-0 flex items-center gap-3 px-4 pt-12 safe-top">
          <button
            onClick={e => { e.stopPropagation(); goBack(); }}
            className="w-10 h-10 rounded-full bg-black/50 flex items-center justify-center active:bg-black/80"
          >
            <ArrowLeft size={20} color="white" />
          </button>
          <div className="flex-1 min-w-0">
            {target.parentTitle && (
              <p className="text-white/60 text-xs truncate">{target.parentTitle}</p>
            )}
            <p className="text-white font-semibold text-sm truncate">{currentItem?.title}</p>
          </div>
          <button
            onClick={e => { e.stopPropagation(); togglePiP(); }}
            className="w-10 h-10 rounded-full bg-black/50 flex items-center justify-center active:bg-black/80"
          >
            <PictureInPicture size={18} color="white" />
          </button>
        </div>

        {/* Center controls */}
        <div className="absolute inset-0 flex items-center justify-center gap-10 pointer-events-none">
          <button
            onClick={e => { e.stopPropagation(); skipBack(); }}
            className="w-14 h-14 rounded-full bg-black/40 flex items-center justify-center pointer-events-auto active:bg-black/70"
          >
            <SkipBack size={26} color="white" />
          </button>
          <button
            onClick={e => { e.stopPropagation(); handleVideoTap(); }}
            className="w-20 h-20 rounded-full bg-white/15 flex items-center justify-center pointer-events-auto border-2 border-white/30 active:bg-white/25"
          >
            {isPlaying
              ? <Pause size={36} fill="white" color="white" />
              : <Play size={36} fill="white" color="white" className="ml-1" />
            }
          </button>
          <button
            onClick={e => { e.stopPropagation(); skipForward(); }}
            className="w-14 h-14 rounded-full bg-black/40 flex items-center justify-center pointer-events-auto active:bg-black/70"
          >
            <SkipForward size={26} color="white" />
          </button>
        </div>

        {/* Bottom controls */}
        <div
          className="absolute bottom-0 left-0 right-0 px-4 pb-10 safe-bottom"
          onClick={e => e.stopPropagation()}
        >
          {/* Progress bar */}
          <div className="mb-3 flex items-center gap-3">
            <span className="text-white/60 text-xs w-10 text-right">{formatTime(currentTime)}</span>
            <div className="flex-1 relative h-8 flex items-center">
              <div className="w-full h-1 bg-white/20 rounded-full">
                <div className="h-full bg-[#FF6200] rounded-full" style={{ width: `${progressPct}%` }} />
              </div>
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.5}
                value={currentTime}
                onChange={handleScrub}
                className="absolute inset-0 w-full opacity-0 cursor-pointer"
                style={{ height: '32px' }}
              />
            </div>
            <span className="text-white/60 text-xs w-10">{formatTime(duration)}</span>
          </div>

          {/* Bottom row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={toggleMute}
                className="w-9 h-9 rounded-full bg-black/40 flex items-center justify-center active:bg-black/70"
              >
                {isMuted ? <VolumeX size={18} color="white" /> : <Volume2 size={18} color="white" />}
              </button>
              {hasPrev && (
                <button
                  onClick={playPrev}
                  className="px-3 py-1.5 rounded-lg bg-black/40 text-white/80 text-xs font-medium active:bg-black/70 flex items-center gap-1"
                >
                  ← Vorige
                </button>
              )}
            </div>
            {hasNext && (
              <button
                onClick={playNext}
                className="px-3 py-1.5 rounded-lg bg-black/40 text-white/80 text-xs font-medium active:bg-black/70 flex items-center gap-1"
              >
                Volgende →
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Skip intro button */}
      {showSkipIntro && (
        <button
          onClick={skipIntro}
          className="absolute bottom-28 right-4 px-4 py-2.5 border border-white/50 text-white font-semibold text-sm rounded-lg bg-black/60 backdrop-blur-sm active:bg-white/20 fade-in"
        >
          Intro overslaan →
        </button>
      )}

      {/* Autoplay countdown */}
      {autoplayCountdown !== null && hasNext && (
        <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center fade-in">
          <p className="text-white/60 text-sm mb-2">Volgende aflevering over</p>
          <div className="relative w-20 h-20 mb-4">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 60 60">
              <circle cx="30" cy="30" r="27" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
              <circle
                cx="30" cy="30" r="27" fill="none"
                stroke="#FF6200" strokeWidth="4"
                strokeDasharray="170"
                strokeDashoffset={170 - (autoplayCountdown / 5) * 170}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 0.9s linear' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white text-2xl font-bold">{autoplayCountdown}</span>
            </div>
          </div>
          <p className="text-white font-medium text-sm mb-6">
            {playlist && playlist[currentIdx + 1]?.title}
          </p>
          <div className="flex gap-3">
            <button
              onClick={cancelAutoplay}
              className="px-5 py-2.5 rounded-xl border border-white/30 text-white text-sm font-medium active:bg-white/10"
            >
              Annuleren
            </button>
            <button
              onClick={playNext}
              className="px-5 py-2.5 rounded-xl bg-[#FF6200] text-white text-sm font-bold active:scale-95 transition-transform"
            >
              ▶ Nu afspelen
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
