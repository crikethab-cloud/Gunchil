import type { Timestamp } from 'firebase/firestore';
import {
  ALL_CATEGORIES,
  VALIDATION_LIMITS,
  type FetchedYouTubeChannel,
  type FetchedYouTubeVideo,
  type Movie,
  type MovieLanguage,
  type MovieQuality,
  type YouTubeChannel,
} from '../types/movie';
import { sanitizeMultiline, sanitizeText } from './sanitize';
import { getYouTubeThumbUrl } from './youtube';

const ALLOWED_CATEGORY_SET = new Set<string>(ALL_CATEGORIES);

function estimatePublishedTimestamp(publishedText: string, releaseYear: number): Timestamp {
  const nowMs = Date.now();
  const normalized = (publishedText || '').toLowerCase();
  const match = normalized.match(
    /(\d+)\s*(second|sec|minute|min|hour|hr|day|week|month|year)/i
  );
  let targetMs = nowMs;
  if (match) {
    const amount = Number(match[1]);
    const unit = match[2];
    if (Number.isFinite(amount) && amount >= 0) {
      if (unit.startsWith('sec')) targetMs = nowMs - amount * 1000;
      else if (unit.startsWith('min')) targetMs = nowMs - amount * 60 * 1000;
      else if (unit.startsWith('hour') || unit === 'hr') targetMs = nowMs - amount * 3600 * 1000;
      else if (unit.startsWith('day')) targetMs = nowMs - amount * 86400 * 1000;
      else if (unit.startsWith('week')) targetMs = nowMs - amount * 7 * 86400 * 1000;
      else if (unit.startsWith('month')) targetMs = nowMs - amount * 30 * 86400 * 1000;
      else if (unit.startsWith('year')) targetMs = nowMs - amount * 365 * 86400 * 1000;
    }
  } else if (Number.isInteger(releaseYear) && releaseYear < new Date().getFullYear()) {
    targetMs = Date.UTC(releaseYear, 0, 1);
  } else {
    // Unknown fresh text: keep slightly older than brand-new manual posts
    targetMs = nowMs - 60 * 60 * 1000;
  }
  const seconds = Math.floor(targetMs / 1000);
  const dateObj = new Date(targetMs);
  return {
    seconds,
    nanoseconds: 0,
    toDate: () => dateObj,
    toMillis: () => targetMs,
  } as Timestamp;
}

export function isValidYouTubeChannelInput(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (/^UC[a-zA-Z0-9_-]{22}$/.test(trimmed)) return true;
  if (/^@[^\s/?#]{1,80}$/u.test(trimmed) && !trimmed.includes('://')) return true;
  let candidate = trimmed;
  if (/^(?:www\.|m\.|music\.)?(?:youtube\.com|youtu\.be)\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'www.youtu.be'].includes(host) &&
      parsed.pathname.split('/').filter(Boolean).length > 0
    );
  } catch {
    return false;
  }
}

const YT_CHANNEL_CACHE_TTL_MS = 5 * 60 * 1000;
const YT_CHANNEL_CACHE_PREFIX = 'gangchil_yt_ch_';

function readCachedChannel(url: string): FetchedYouTubeChannel | null {
  try {
    const raw = sessionStorage.getItem(`${YT_CHANNEL_CACHE_PREFIX}${url}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { expiresAt?: number; data?: FetchedYouTubeChannel };
    if (
      parsed &&
      typeof parsed.expiresAt === 'number' &&
      parsed.expiresAt > Date.now() &&
      parsed.data &&
      typeof parsed.data === 'object' &&
      'channelId' in parsed.data
    ) {
      return parsed.data;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function writeCachedChannel(url: string, data: FetchedYouTubeChannel): void {
  try {
    sessionStorage.setItem(
      `${YT_CHANNEL_CACHE_PREFIX}${url}`,
      JSON.stringify({ expiresAt: Date.now() + YT_CHANNEL_CACHE_TTL_MS, data })
    );
  } catch {
    // Ignore quota/storage errors
  }
}

const API_BASE_URL = String(import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export async function fetchYouTubeChannel(
  rawUrl: string,
  forceRefresh = false
): Promise<FetchedYouTubeChannel> {
  const normalizedKey = rawUrl.trim();
  if (!forceRefresh) {
    const cached = readCachedChannel(normalizedKey);
    if (cached) return cached;
  }

  const params = new URLSearchParams({ url: normalizedKey });
  if (forceRefresh) params.set('refresh', '1');

  const res = await fetch(`${API_BASE_URL}/api/youtube/channel?${params.toString()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    const msg =
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      typeof (payload as { error: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : 'ইউটিউব চ্যানেলের ভিডিও লোড করা যায়নি।';
    throw new Error(msg);
  }

  if (!payload || typeof payload !== 'object' || !('channelId' in payload)) {
    throw new Error('অপ্রত্যাশিত সার্ভার প্রতিক্রিয়া পাওয়া গেছে।');
  }

  const data = payload as FetchedYouTubeChannel;
  writeCachedChannel(normalizedKey, data);
  return data;
}

export async function fetchMoreYouTubeChannelVideos(
  continuationToken: string,
  innertubeVersion?: string
): Promise<{ videos: FetchedYouTubeVideo[]; continuationToken?: string }> {
  const token = continuationToken.trim();
  if (!token) return { videos: [] };

  const res = await fetch(`${API_BASE_URL}/api/youtube/channel/more`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      continuationToken: token,
      innertubeVersion: innertubeVersion || undefined,
    }),
  });

  if (!res.ok) {
    return { videos: [] };
  }

  const payload = (await res.json()) as {
    videos?: FetchedYouTubeVideo[];
    continuationToken?: string;
  };
  return {
    videos: Array.isArray(payload?.videos) ? payload.videos : [],
    continuationToken:
      typeof payload?.continuationToken === 'string' && payload.continuationToken.trim()
        ? payload.continuationToken
        : undefined,
  };
}

export function normalizeChannelCategories(categories: string[]): string[] {
  const cleaned = Array.from(
    new Set(categories.filter((c) => ALLOWED_CATEGORY_SET.has(c)))
  ).slice(0, VALIDATION_LIMITS.categoriesMax);
  return cleaned.length > 0 ? cleaned : ['বাংলা'];
}

export function buildMoviePayloadFromVideo(
  video: FetchedYouTubeVideo,
  channelMeta: {
    channelName: string;
    language: MovieLanguage;
    quality: MovieQuality;
    categories: string[];
  },
  ownerId: string
): Omit<Movie, 'id' | 'createdAt' | 'updatedAt' | 'isLocalDemo' | 'isChannelAutoSync'> {
  const cleanTitle =
    sanitizeText(video.title, VALIDATION_LIMITS.titleMax) || 'ইউটিউব ভিডিও';
  const cleanChannelName = sanitizeText(channelMeta.channelName, 80) || 'ইউটিউব চ্যানেল';
  const cleanDesc =
    sanitizeMultiline(
      video.description && video.description.trim().length > 0
        ? video.description
        : `${cleanChannelName} চ্যানেলের নতুন আপলোড: ${cleanTitle}`,
      VALIDATION_LIMITS.descriptionMax
    ) || cleanTitle;
  const cleanDuration =
    sanitizeText(video.duration || 'ভিডিও', VALIDATION_LIMITS.durationMax) || 'ভিডিও';
  const thumb = getYouTubeThumbUrl(video.videoId);
  const yearNum = Number.isInteger(video.releaseYear)
    ? Math.min(VALIDATION_LIMITS.yearMax, Math.max(VALIDATION_LIMITS.yearMin, video.releaseYear))
    : new Date().getFullYear();

  return {
    title: cleanTitle,
    posterUrl: thumb,
    bannerUrl: thumb,
    videoUrl: `https://www.youtube.com/watch?v=${video.videoId}`,
    server2Url: '',
    videoType: 'youtube',
    quality: channelMeta.quality,
    releaseYear: yearNum,
    duration: cleanDuration,
    language: channelMeta.language,
    categories: normalizeChannelCategories(channelMeta.categories),
    actors: sanitizeText(cleanChannelName, VALIDATION_LIMITS.actorsMax),
    tags: sanitizeText(`${cleanChannelName}, ইউটিউব, অটো সিঙ্ক`, VALIDATION_LIMITS.tagsMax),
    rating: 8.5,
    description: cleanDesc,
    status: 'published',
    featured: false,
    views: Math.max(0, Math.floor(Number.isFinite(video.views) ? video.views : 0)),
    ownerId,
  };
}

export function buildLiveAutoSyncMovie(
  video: FetchedYouTubeVideo,
  channel: Pick<YouTubeChannel, 'channelName' | 'language' | 'quality' | 'categories'>
): Movie {
  const base = buildMoviePayloadFromVideo(video, channel, 'autosync');
  const estimatedCreatedAt = estimatePublishedTimestamp(video.publishedText, base.releaseYear);
  return {
    id: `yt-${video.videoId}`,
    ...base,
    createdAt: estimatedCreatedAt,
    updatedAt: estimatedCreatedAt,
    isChannelAutoSync: true,
  };
}
