import type { Timestamp } from 'firebase/firestore';

export type VideoType = 'mp4' | 'hls' | 'embed' | 'youtube';
export type MovieQuality = '4K UHD' | '1080p HD' | '720p HD' | '480p';
export type MovieLanguage = 'বাংলা' | 'হিন্দি' | 'ইংরেজি' | 'দক্ষিণী' | 'অন্যান্য';
export type MovieStatus = 'draft' | 'published';

export const ALL_CATEGORIES = [
  'বাংলা',
  'হিন্দি',
  'ইংরেজি',
  'দক্ষিণী',
  'অ্যাকশন',
  'থ্রিলার',
  'কমেডি',
  'সিরিজ',
  'ড্রামা',
  'সাই-ফাই',
  'রোমান্স',
] as const;

export const NAV_CATEGORIES = [
  'বাংলা',
  'হিন্দি',
  'ইংরেজি',
  'দক্ষিণী',
  'অ্যাকশন',
  'থ্রিলার',
  'কমেডি',
  'সিরিজ',
] as const;

export const LANGUAGES: MovieLanguage[] = [
  'বাংলা',
  'হিন্দি',
  'ইংরেজি',
  'দক্ষিণী',
  'অন্যান্য',
];

export const QUALITIES: MovieQuality[] = [
  '4K UHD',
  '1080p HD',
  '720p HD',
  '480p',
];

export const VIDEO_TYPES: { value: VideoType; label: string }[] = [
  { value: 'youtube', label: 'ইউটিউব ভিডিও লিংক' },
];

export const VALIDATION_LIMITS = {
  titleMax: 160,
  urlMax: 1000,
  adUrlMax: 500,
  adTitleMax: 120,
  durationMax: 40,
  actorsMax: 300,
  tagsMax: 300,
  descriptionMax: 2000,
  categoriesMax: 6,
  yearMin: 1920,
  yearMax: 2035,
  reviewNameMax: 80,
  reviewCommentMax: 600,
} as const;

export const IMAGE_URL_REGEX = /^(https?:\/\/|\/src\/assets\/).+/i;
export const HTTP_URL_REGEX = /^https?:\/\/.+/i;
export const ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export interface Movie {
  id: string;
  title: string;
  posterUrl: string;
  bannerUrl: string;
  videoUrl: string;
  server2Url: string;
  videoType: VideoType;
  quality: MovieQuality;
  releaseYear: number;
  duration: string;
  language: MovieLanguage;
  categories: string[];
  actors: string;
  tags: string;
  rating: number;
  description: string;
  status: MovieStatus;
  featured: boolean;
  views: number;
  ownerId: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  isLocalDemo?: boolean;
  isChannelAutoSync?: boolean;
}

export interface MovieFormInput {
  title: string;
  posterUrl: string;
  bannerUrl: string;
  videoUrl: string;
  server2Url: string;
  videoType: VideoType;
  quality: MovieQuality;
  releaseYear: number;
  duration: string;
  language: MovieLanguage;
  categories: string[];
  actors: string;
  tags: string;
  rating: number;
  description: string;
  status: MovieStatus;
  featured: boolean;
}

export interface Review {
  id: string;
  movieId: string;
  authorId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt?: Timestamp | null;
}

export type AdCreativeType = 'youtube' | 'image' | 'video' | 'html';
export type SlotAdType = 'image' | 'html';

export interface AdItem {
  id: string;
  type: AdCreativeType;
  title: string;
  url: string;
  clickUrl: string;
  htmlCode: string;
  mediaId: string;
  durationSeconds: number;
  order: number;
  enabled: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export const AD_MEDIA_LIMITS = {
  maxItems: 50,
  maxImageBytes: 5 * 1024 * 1024,
  maxVideoBytes: 8 * 1024 * 1024,
  chunkRawBytes: 450 * 1024,
  maxChunks: 20,
  maxInlineChars: 700000,
  maxHtmlLength: 25000,
  defaultDurationSeconds: 15,
  minDurationSeconds: 5,
  maxDurationSeconds: 120,
} as const;

export interface SiteSettings {
  adsEnabled: boolean;
  bannerAdTitle: string;
  bannerAdLink: string;
  bannerAdImage: string;
  bannerAdType?: SlotAdType;
  bannerAdHtml?: string;
  bannerAdMediaId?: string;
  playerAdTitle: string;
  playerAdLink: string;
  playerAdImage: string;
  playerAdType?: SlotAdType;
  playerAdHtml?: string;
  playerAdMediaId?: string;
  videoAdsEnabled?: boolean;
  videoAdUrls?: string[];
  videoAdIntervalMinutes?: number;
  videoAdSkipSeconds?: number;
  updatedAt?: Timestamp | null;
}

export const VIDEO_AD_DEFAULTS = {
  maxUrls: 10,
  intervalMinutes: 10,
  intervalMin: 1,
  intervalMax: 120,
  skipSeconds: 5,
  skipMin: 1,
  skipMax: 60,
} as const;

export interface YouTubeChannel {
  id: string;
  channelId: string;
  channelName: string;
  channelUrl: string;
  avatarUrl: string;
  language: MovieLanguage;
  quality: MovieQuality;
  categories: string[];
  enabled: boolean;
  videoCount: number;
  lastSyncedAt?: Timestamp | null;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface FetchedYouTubeVideo {
  videoId: string;
  title: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: string;
  views: number;
  publishedText: string;
  releaseYear: number;
  description: string;
}

export interface FetchedYouTubeChannel {
  channelId: string;
  channelName: string;
  channelUrl: string;
  avatarUrl: string;
  description: string;
  videos: FetchedYouTubeVideo[];
  continuationToken?: string;
  innertubeVersion?: string;
}

export type AppView = 'home' | 'trending' | 'watchlist' | 'live' | 'admin';
