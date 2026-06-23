export type MediaType = 'movie' | 'episode' | 'collection-item';

export interface MediaItem {
  id: string;
  title: string;
  coverDataUrl?: string;
  file?: File;
  webkitRelativePath?: string;
  duration?: number;
  type: MediaType;
}

export interface Movie extends MediaItem {
  type: 'movie';
  isFavorite: boolean;
  progress: number;
}

export interface Episode extends MediaItem {
  type: 'episode';
  seriesId: string;
  seriesTitle: string;
  seasonNum: number;
  episodeNum: number;
  progress: number;
}

export interface Series {
  id: string;
  title: string;
  coverDataUrl?: string;
  episodes: Episode[];
  isFavorite: boolean;
}

export interface CollectionItem extends MediaItem {
  type: 'collection-item';
  collectionId: string;
  collectionTitle: string;
  progress: number;
}

export interface Collection {
  id: string;
  title: string;
  coverDataUrl?: string;
  items: CollectionItem[];
  isFavorite: boolean;
}

export interface Library {
  movies: Movie[];
  series: Series[];
  collections: Collection[];
}

export interface ProgressRecord {
  id: string;
  title: string;
  parentTitle?: string;
  coverDataUrl?: string;
  progress: number;
  duration: number;
  type: MediaType;
  updatedAt: number;
  webkitRelativePath?: string;
}

export interface PlayerTarget {
  item: MediaItem;
  playlist?: MediaItem[];
  playlistIndex?: number;
  parentTitle?: string;
  parentId?: string;
}
