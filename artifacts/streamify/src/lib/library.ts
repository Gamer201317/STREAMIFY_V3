import type { Library, Movie, Series, Collection, Episode, CollectionItem } from './types';

const VIDEO_EXTS = ['.mp4', '.mkv', '.avi', '.mov', '.m4v', '.webm', '.ts', '.m2ts'];
const IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.avif'];

function isVideo(name: string) {
  return VIDEO_EXTS.some(e => name.toLowerCase().endsWith(e));
}

function isImage(name: string) {
  return IMAGE_EXTS.some(e => name.toLowerCase().endsWith(e));
}

function slugId(title: string) {
  return title.toLowerCase().replace(/[^a-z0-9]/g, '-');
}

function stripExt(name: string) {
  return name.replace(/\.[^.]+$/, '');
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function parseEpisodeInfo(name: string): { season: number; episode: number } {
  const match = name.match(/[Ss](\d+)[Ee](\d+)/) || name.match(/(\d+)x(\d+)/);
  if (match) return { season: parseInt(match[1]), episode: parseInt(match[2]) };
  const epOnly = name.match(/[Ee]p?\.?\s*(\d+)/i) || name.match(/Episode\s*(\d+)/i);
  if (epOnly) return { season: 1, episode: parseInt(epOnly[1]) };
  return { season: 1, episode: 1 };
}

export async function buildLibraryFromFiles(files: FileList | File[]): Promise<Library> {
  const fileArray = Array.from(files);

  const movieFiles: File[] = [];
  const movieCovers: File[] = [];
  const seriesFolders: Map<string, { videos: File[]; cover?: File }> = new Map();
  const collectionFolders: Map<string, { videos: File[]; cover?: File }> = new Map();

  for (const file of fileArray) {
    const path = file.webkitRelativePath || file.name;
    const parts = path.split('/').filter(Boolean);

    if (parts.length < 2) continue;
    const rootFolder = parts[0].toLowerCase();
    const isMovieRoot = rootFolder === 'movies' || rootFolder === 'films';
    const isSeriesRoot = rootFolder === 'series';
    const isCollectionRoot = rootFolder === 'collections';

    if (isMovieRoot) {
      if (parts.length === 2) {
        if (isVideo(parts[1])) movieFiles.push(file);
        else if (isImage(parts[1])) movieCovers.push(file);
      }
    } else if (isSeriesRoot && parts.length >= 3) {
      const showName = parts[1];
      if (!seriesFolders.has(showName)) seriesFolders.set(showName, { videos: [] });
      const entry = seriesFolders.get(showName)!;
      if (isVideo(parts[parts.length - 1])) entry.videos.push(file);
      else if (isImage(parts[parts.length - 1]) && parts[parts.length - 1].toLowerCase().startsWith('cover')) {
        entry.cover = file;
      }
    } else if (isCollectionRoot && parts.length >= 3) {
      const collName = parts[1];
      if (!collectionFolders.has(collName)) collectionFolders.set(collName, { videos: [] });
      const entry = collectionFolders.get(collName)!;
      if (isVideo(parts[parts.length - 1])) entry.videos.push(file);
      else if (isImage(parts[parts.length - 1]) && parts[parts.length - 1].toLowerCase().startsWith('cover')) {
        entry.cover = file;
      }
    }
  }

  const movies: Movie[] = [];
  for (const file of movieFiles) {
    const title = stripExt(file.name);
    const coverId = slugId(title);
    const coverFile = movieCovers.find(c => {
      const cName = stripExt(c.name).toLowerCase();
      return cName === title.toLowerCase() || cName.includes(title.toLowerCase().substring(0, 5));
    });
    const coverDataUrl = coverFile ? await fileToDataUrl(coverFile) : undefined;
    movies.push({
      id: `movie-${coverId}-${file.size}`,
      title,
      type: 'movie',
      file,
      webkitRelativePath: file.webkitRelativePath,
      coverDataUrl,
      isFavorite: false,
      progress: 0,
    });
  }

  const seriesList: Series[] = [];
  for (const [showName, { videos, cover }] of seriesFolders.entries()) {
    const seriesId = `series-${slugId(showName)}`;
    const coverDataUrl = cover ? await fileToDataUrl(cover) : undefined;
    const episodes: Episode[] = videos
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((file, idx) => {
        const info = parseEpisodeInfo(file.name);
        return {
          id: `ep-${seriesId}-${idx}`,
          title: stripExt(file.name),
          type: 'episode' as const,
          file,
          webkitRelativePath: file.webkitRelativePath,
          seriesId,
          seriesTitle: showName,
          seasonNum: info.season,
          episodeNum: info.episode,
          coverDataUrl,
          progress: 0,
          isFavorite: false,
        };
      });
    seriesList.push({ id: seriesId, title: showName, coverDataUrl, episodes, isFavorite: false });
  }

  const collections: Collection[] = [];
  for (const [collName, { videos, cover }] of collectionFolders.entries()) {
    const collId = `coll-${slugId(collName)}`;
    const coverDataUrl = cover ? await fileToDataUrl(cover) : undefined;
    const items: CollectionItem[] = videos
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((file, idx) => ({
        id: `ci-${collId}-${idx}`,
        title: stripExt(file.name),
        type: 'collection-item' as const,
        file,
        webkitRelativePath: file.webkitRelativePath,
        collectionId: collId,
        collectionTitle: collName,
        coverDataUrl,
        progress: 0,
        isFavorite: false,
      }));
    collections.push({ id: collId, title: collName, coverDataUrl, items, isFavorite: false });
  }

  return { movies, series: seriesList, collections };
}

export function reattachFiles(library: Library, files: FileList | File[]): Library {
  const fileArray = Array.from(files);
  const byPath = new Map(fileArray.map(f => [f.webkitRelativePath || f.name, f]));

  return {
    movies: library.movies.map(m => ({
      ...m,
      file: m.webkitRelativePath ? byPath.get(m.webkitRelativePath) : undefined,
    })),
    series: library.series.map(s => ({
      ...s,
      episodes: s.episodes.map(e => ({
        ...e,
        file: e.webkitRelativePath ? byPath.get(e.webkitRelativePath) : undefined,
      })),
    })),
    collections: library.collections.map(c => ({
      ...c,
      items: c.items.map(i => ({
        ...i,
        file: i.webkitRelativePath ? byPath.get(i.webkitRelativePath) : undefined,
      })),
    })),
  };
}
