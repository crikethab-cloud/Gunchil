import type { Movie } from '../types/movie';
import { getTimestampMs } from './sanitize';

const PROFILE_STORAGE_KEY = 'gangchil_watch_profile_v1';
const MAX_WATCHED_ENTRIES = 180;
const MAX_MAP_KEYS = 80;

export interface WatchedEntry {
  count: number;
  lastWatchedAt: number;
}

export interface WatchProfile {
  totalWatches: number;
  categories: Record<string, number>;
  languages: Record<string, number>;
  channels: Record<string, number>;
  keywords: Record<string, number>;
  watched: Record<string, WatchedEntry>;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'your', 'our', 'are', 'was',
  'were', 'has', 'have', 'had', 'not', 'but', 'all', 'new', 'full', 'video', 'official',
  'hd', 'uhd', '4k', '1080p', '720p', '480p', 'part', 'ep', 'episode', 'season', 'vol',
  'clip', 'shorts', 'short', 'live', 'stream', 'streaming', 'youtube', 'channel',
  'auto', 'sync', 'watch', 'online', 'free', 'best', 'top', 'latest', 'trending',
  'এর', 'এবং', 'করে', 'করা', 'হয়েছে', 'হয়েছে', 'হবে', 'থেকে', 'জন্য', 'সাথে', 'দিয়ে',
  'দিয়ে', 'নিয়ে', 'নিয়ে', 'এই', 'ওই', 'একটি', 'একটা', 'সব', 'সবার', 'আরও', 'খুব',
  'ভিডিও', 'ফুল', 'নতুন', 'অফিসিয়াল', 'অফিশিয়াল', 'ইউটিউব', 'অটো', 'সিঙ্ক', 'পর্ব',
]);

function createEmptyProfile(): WatchProfile {
  return {
    totalWatches: 0,
    categories: {},
    languages: {},
    channels: {},
    keywords: {},
    watched: {},
  };
}

function getChannelKey(movie: Movie): string {
  const actorRaw = (movie.actors || '').trim();
  if (!actorRaw) return '';
  const first = actorRaw.split(',')[0]?.trim().toLowerCase() || '';
  return first.length >= 2 ? first : '';
}

function extractTokens(movie: Movie): string[] {
  const combined = `${movie.title || ''} ${movie.tags || ''} ${movie.actors || ''}`
    .toLowerCase()
    // Keep Bengali Unicode range, ASCII letters, and digits
    .replace(/[^\u0980-\u09FFa-z0-9\s]/gi, ' ');

  const rawTokens = combined.split(/\s+/);
  const unique = new Set<string>();
  for (const tok of rawTokens) {
    const clean = tok.trim();
    if (clean.length < 2 || clean.length > 32) continue;
    if (/^\d+$/.test(clean)) continue;
    if (STOP_WORDS.has(clean)) continue;
    unique.add(clean);
    if (unique.size >= 18) break;
  }
  return Array.from(unique);
}

function pruneRecord(record: Record<string, number>, maxKeys: number): Record<string, number> {
  const entries = Object.entries(record).filter(([, v]) => Number.isFinite(v) && v > 0.05);
  if (entries.length <= maxKeys) {
    return Object.fromEntries(entries);
  }
  entries.sort((a, b) => b[1] - a[1]);
  return Object.fromEntries(entries.slice(0, maxKeys));
}

function decayRecord(record: Record<string, number>, factor: number): Record<string, number> {
  const next: Record<string, number> = {};
  for (const [k, v] of Object.entries(record)) {
    const decayed = v * factor;
    if (decayed > 0.05) {
      next[k] = Number(decayed.toFixed(3));
    }
  }
  return next;
}

export function loadWatchProfile(): WatchProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return createEmptyProfile();
    const parsed = JSON.parse(raw) as Partial<WatchProfile>;
    if (!parsed || typeof parsed !== 'object') return createEmptyProfile();
    return {
      totalWatches: Math.max(0, Number(parsed.totalWatches) || 0),
      categories: parsed.categories && typeof parsed.categories === 'object' ? parsed.categories : {},
      languages: parsed.languages && typeof parsed.languages === 'object' ? parsed.languages : {},
      channels: parsed.channels && typeof parsed.channels === 'object' ? parsed.channels : {},
      keywords: parsed.keywords && typeof parsed.keywords === 'object' ? parsed.keywords : {},
      watched: parsed.watched && typeof parsed.watched === 'object' ? parsed.watched : {},
    };
  } catch {
    return createEmptyProfile();
  }
}

export function saveWatchProfile(profile: WatchProfile): void {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota/privacy mode errors
  }
}

/**
 * Records a viewer watch event so future home feed ordering and player suggestions
 * adapt automatically to the kinds of videos this viewer prefers.
 */
export function recordMovieWatch(movie: Movie): WatchProfile {
  const profile = loadWatchProfile();
  const now = Date.now();

  // Gentle decay keeps recent interests stronger than very old ones
  const categories = decayRecord(profile.categories, 0.96);
  const languages = decayRecord(profile.languages, 0.96);
  const channels = decayRecord(profile.channels, 0.96);
  const keywords = decayRecord(profile.keywords, 0.94);

  if (movie.language) {
    languages[movie.language] = Number(((languages[movie.language] || 0) + 1.4).toFixed(3));
  }

  for (const cat of movie.categories || []) {
    if (!cat) continue;
    categories[cat] = Number(((categories[cat] || 0) + 2.2).toFixed(3));
  }

  const chKey = getChannelKey(movie);
  if (chKey) {
    channels[chKey] = Number(((channels[chKey] || 0) + 3.0).toFixed(3));
  }

  for (const tok of extractTokens(movie)) {
    keywords[tok] = Number(((keywords[tok] || 0) + 1.1).toFixed(3));
  }

  const watched: Record<string, WatchedEntry> = { ...profile.watched };
  const prev = watched[movie.id];
  watched[movie.id] = {
    count: (prev?.count || 0) + 1,
    lastWatchedAt: now,
  };

  // Cap watched history entries
  const watchedEntries = Object.entries(watched);
  if (watchedEntries.length > MAX_WATCHED_ENTRIES) {
    watchedEntries.sort((a, b) => b[1].lastWatchedAt - a[1].lastWatchedAt);
    const trimmed = Object.fromEntries(watchedEntries.slice(0, MAX_WATCHED_ENTRIES));
    const nextProfile: WatchProfile = {
      totalWatches: profile.totalWatches + 1,
      categories: pruneRecord(categories, MAX_MAP_KEYS),
      languages: pruneRecord(languages, 20),
      channels: pruneRecord(channels, MAX_MAP_KEYS),
      keywords: pruneRecord(keywords, MAX_MAP_KEYS),
      watched: trimmed,
    };
    saveWatchProfile(nextProfile);
    return nextProfile;
  }

  const nextProfile: WatchProfile = {
    totalWatches: profile.totalWatches + 1,
    categories: pruneRecord(categories, MAX_MAP_KEYS),
    languages: pruneRecord(languages, 20),
    channels: pruneRecord(channels, MAX_MAP_KEYS),
    keywords: pruneRecord(keywords, MAX_MAP_KEYS),
    watched,
  };
  saveWatchProfile(nextProfile);
  return nextProfile;
}

/**
 * Computes a personalized affinity score for a video against the viewer's watch history
 * and optionally against the currently playing movie.
 */
export function scoreMovieAffinity(
  movie: Movie,
  profile: WatchProfile,
  anchorMovie?: Movie | null
): number {
  let score = 0;

  // 1) Taste match against viewer's watch history
  if (profile.totalWatches > 0) {
    if (movie.language && profile.languages[movie.language]) {
      score += Math.min(8, profile.languages[movie.language] * 1.6);
    }

    for (const cat of movie.categories || []) {
      const w = profile.categories[cat];
      if (w) score += Math.min(14, w * 2.4);
    }

    const chKey = getChannelKey(movie);
    if (chKey && profile.channels[chKey]) {
      score += Math.min(18, profile.channels[chKey] * 3.2);
    }

    let tokenMatches = 0;
    for (const tok of extractTokens(movie)) {
      const w = profile.keywords[tok];
      if (w) {
        score += Math.min(6, w * 1.5);
        tokenMatches++;
        if (tokenMatches >= 6) break;
      }
    }
  }

  // 2) Direct similarity to the currently playing video (if inside player modal)
  if (anchorMovie && movie.id !== anchorMovie.id) {
    if (movie.language && movie.language === anchorMovie.language) {
      score += 5;
    }
    const anchorCats = new Set(anchorMovie.categories || []);
    for (const cat of movie.categories || []) {
      if (anchorCats.has(cat)) score += 6;
    }
    const anchorCh = getChannelKey(anchorMovie);
    const movieCh = getChannelKey(movie);
    if (anchorCh && movieCh && anchorCh === movieCh) {
      score += 12;
    }
    const anchorTokens = new Set(extractTokens(anchorMovie));
    let overlap = 0;
    for (const tok of extractTokens(movie)) {
      if (anchorTokens.has(tok)) {
        overlap++;
        if (overlap >= 6) break;
      }
    }
    score += overlap * 3.5;
  }

  // 3) Subtle popularity & rating tie-breaker
  score += Math.min(3, (Number(movie.rating) || 0) * 0.25);
  score += Math.min(2.5, Math.log10(Math.max(1, Number(movie.views) || 0)) * 0.4);

  // 4) Keep already-watched videos from monopolizing fresh suggestions
  const seen = profile.watched[movie.id];
  if (seen) {
    const hoursAgo = (Date.now() - seen.lastWatchedAt) / (1000 * 60 * 60);
    if (hoursAgo < 24) {
      score -= 10;
    } else if (hoursAgo < 72) {
      score -= 4;
    } else {
      score -= 1.5;
    }
  }

  return score;
}

function getMovieTimestampMs(movie: Movie): number {
  const ts = getTimestampMs(movie.createdAt) || getTimestampMs(movie.updatedAt);
  if (ts > 0) return ts;
  const year = Number(movie.releaseYear);
  if (Number.isFinite(year) && year >= 1900 && year <= 2100) {
    return Date.UTC(year, 0, 1);
  }
  return 0;
}

/**
 * Returns personalized suggestions ranked specifically for the viewer.
 */
export function getPersonalizedSuggestions(
  movies: Movie[],
  profile: WatchProfile,
  options?: { limit?: number; excludeIds?: Set<string>; anchorMovie?: Movie | null }
): Movie[] {
  const maxItems = options?.limit ?? 8;
  const exclude = options?.excludeIds;
  const anchor = options?.anchorMovie ?? null;

  const pool = movies.filter(
    (m) => m.status === 'published' && (!exclude || !exclude.has(m.id)) && (!anchor || m.id !== anchor.id)
  );

  if (pool.length === 0) return [];

  return pool
    .map((movie) => ({
      movie,
      score: scoreMovieAffinity(movie, profile, anchor),
      ts: getMovieTimestampMs(movie),
    }))
    .sort((a, b) => {
      if (Math.abs(b.score - a.score) > 0.35) return b.score - a.score;
      return b.ts - a.ts;
    })
    .slice(0, maxItems)
    .map((entry) => entry.movie);
}

/**
 * Smart Home feed ordering:
 * - Always keeps the newest freshly posted videos at the very top (topPinnedCount).
 * - When the viewer has watch history, intelligently blends taste affinity with recency
 *   for the rest of the unlimited feed so videos matching their taste surface naturally.
 */
export function rankHomeFeed(
  movies: Movie[],
  profile: WatchProfile,
  topPinnedCount = 4
): Movie[] {
  if (movies.length <= topPinnedCount || profile.totalWatches === 0) {
    return movies;
  }

  const newestTop = movies.slice(0, topPinnedCount);
  const rest = movies.slice(topPinnedCount);
  const now = Date.now();

  const rankedRest = rest
    .map((movie) => {
      const affinity = scoreMovieAffinity(movie, profile);
      const ts = getMovieTimestampMs(movie);
      const ageDays = Math.max(0, (now - ts) / (1000 * 60 * 60 * 24));
      // Freshness bonus decays gently over 14 days so recent uploads stay competitive
      const recencyBonus = Math.max(0, 12 * Math.exp(-ageDays / 10));
      return {
        movie,
        total: affinity + recencyBonus,
        ts,
      };
    })
    .sort((a, b) => {
      if (Math.abs(b.total - a.total) > 0.5) return b.total - a.total;
      return b.ts - a.ts;
    })
    .map((entry) => entry.movie);

  return [...newestTop, ...rankedRest];
}
