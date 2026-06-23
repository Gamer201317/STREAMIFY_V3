import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { Library, Movie, Series, Collection, Episode, CollectionItem, ProgressRecord, PlayerTarget, MediaItem } from '@/lib/types';
import { saveLibrary, loadLibrary, loadProgress, saveProgress, loadFavorites, saveFavorite, deleteProgress } from '@/lib/db';
import { buildLibraryFromFiles, reattachFiles } from '@/lib/library';

interface LibraryContextValue {
  library: Library | null;
  progress: Map<string, ProgressRecord>;
  favorites: Set<string>;
  hasFiles: boolean;
  isLoading: boolean;
  importFiles: (files: FileList | File[]) => Promise<void>;
  reloadFiles: (files: FileList | File[]) => Promise<void>;
  clearLibrary: () => void;
  updateProgress: (id: string, prog: number, duration: number, item: MediaItem, parentTitle?: string) => Promise<void>;
  removeProgress: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  getItemFile: (item: MediaItem) => File | undefined;
  playerTarget: PlayerTarget | null;
  setPlayerTarget: (t: PlayerTarget | null) => void;
  continueWatching: ProgressRecord[];
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const [library, setLibrary] = useState<Library | null>(null);
  const [progress, setProgress] = useState<Map<string, ProgressRecord>>(new Map());
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [playerTarget, setPlayerTarget] = useState<PlayerTarget | null>(null);
  const fileMapRef = useRef<Map<string, File>>(new Map());

  useEffect(() => {
    async function init() {
      try {
        const [savedLib, savedProgress, savedFavs] = await Promise.all([
          loadLibrary(),
          loadProgress(),
          loadFavorites(),
        ]);
        if (savedLib) setLibrary(savedLib);
        const progressMap = new Map(savedProgress.map(p => [p.id, p]));
        setProgress(progressMap);
        setFavorites(savedFavs);
      } catch (e) {
        console.error('Failed to load from IndexedDB', e);
      } finally {
        setIsLoading(false);
      }
    }
    init();
  }, []);

  const importFiles = useCallback(async (files: FileList | File[]) => {
    setIsLoading(true);
    try {
      const fileArray = Array.from(files);
      fileArray.forEach(f => {
        if (f.webkitRelativePath) fileMapRef.current.set(f.webkitRelativePath, f);
        fileMapRef.current.set(f.name, f);
      });
      const newLib = await buildLibraryFromFiles(files);
      setLibrary(newLib);
      await saveLibrary(newLib);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const reloadFiles = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    fileArray.forEach(f => {
      if (f.webkitRelativePath) fileMapRef.current.set(f.webkitRelativePath, f);
      fileMapRef.current.set(f.name, f);
    });
    if (library) {
      const updated = reattachFiles(library, files);
      setLibrary(updated);
    } else {
      await importFiles(files);
    }
  }, [library, importFiles]);

  const clearLibraryFn = useCallback(() => {
    setLibrary(null);
    setProgress(new Map());
    fileMapRef.current.clear();
  }, []);

  const getItemFile = useCallback((item: MediaItem): File | undefined => {
    if (item.file) return item.file;
    if (item.webkitRelativePath) return fileMapRef.current.get(item.webkitRelativePath);
    return fileMapRef.current.get(item.title);
  }, []);

  const updateProgress = useCallback(async (
    id: string,
    prog: number,
    duration: number,
    item: MediaItem,
    parentTitle?: string
  ) => {
    const record: ProgressRecord = {
      id,
      title: item.title,
      parentTitle,
      coverDataUrl: item.coverDataUrl,
      progress: prog,
      duration,
      type: item.type,
      updatedAt: Date.now(),
      webkitRelativePath: item.webkitRelativePath,
    };
    setProgress(prev => new Map(prev).set(id, record));
    await saveProgress(record);
  }, []);

  const removeProgress = useCallback(async (id: string) => {
    setProgress(prev => {
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
    await deleteProgress(id);
  }, []);

  const toggleFavorite = useCallback(async (id: string) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setFavorites(prev => {
      saveFavorite(id, prev.has(id));
      return prev;
    });
  }, []);

  const continueWatching = Array.from(progress.values())
    .filter(p => p.progress > 10 && p.duration > 0 && p.progress / p.duration < 0.95)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 20);

  const hasFiles = fileMapRef.current.size > 0;

  return (
    <LibraryContext.Provider value={{
      library,
      progress,
      favorites,
      hasFiles,
      isLoading,
      importFiles,
      reloadFiles,
      clearLibrary: clearLibraryFn,
      updateProgress,
      removeProgress,
      toggleFavorite,
      getItemFile,
      playerTarget,
      setPlayerTarget,
      continueWatching,
    }}>
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be inside LibraryProvider');
  return ctx;
}
