import {
  ALL_CATEGORIES,
  HTTP_URL_REGEX,
  IMAGE_URL_REGEX,
  VALIDATION_LIMITS,
  type MovieFormInput,
} from '../types/movie';
import { extractYouTubeId } from './youtube';

export function sanitizeText(raw: string, maxLength: number): string {
  // Strip control characters and angle brackets to keep plain text clean
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeMultiline(raw: string, maxLength: number): string {
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.length > 0 &&
    trimmed.length <= VALIDATION_LIMITS.urlMax &&
    IMAGE_URL_REGEX.test(trimmed)
  );
}

export function isSafeHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.length > 0 &&
    trimmed.length <= VALIDATION_LIMITS.urlMax &&
    HTTP_URL_REGEX.test(trimmed)
  );
}

export function toBanglaDigits(value: string | number): string {
  const map: Record<string, string> = {
    '0': '০',
    '1': '১',
    '2': '২',
    '3': '৩',
    '4': '৪',
    '5': '৫',
    '6': '৬',
    '7': '৭',
    '8': '৮',
    '9': '৯',
  };
  return String(value).replace(/[0-9]/g, (d) => map[d] || d);
}

export function formatViews(count: number): string {
  if (count >= 1000000) {
    return `${toBanglaDigits((count / 1000000).toFixed(1))} মি.`;
  }
  if (count >= 1000) {
    return `${toBanglaDigits((count / 1000).toFixed(1))} হা.`;
  }
  return toBanglaDigits(count);
}

const BANGLA_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

export function getTimestampMs(
  value?: { toDate?: () => Date; seconds?: number; nanoseconds?: number } | Date | string | number | null
): number {
  if (!value) return 0;
  if (value instanceof Date) {
    const ms = value.getTime();
    return Number.isNaN(ms) ? 0 : ms;
  }
  if (typeof value === 'object') {
    if (typeof value.toDate === 'function') {
      const d = value.toDate();
      const ms = d instanceof Date ? d.getTime() : 0;
      return Number.isNaN(ms) ? 0 : ms;
    }
    if (typeof value.seconds === 'number') {
      const nanos = typeof value.nanoseconds === 'number' ? value.nanoseconds / 1e6 : 0;
      return value.seconds * 1000 + nanos;
    }
    return 0;
  }
  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    const ms = parsed.getTime();
    return Number.isNaN(ms) ? 0 : ms;
  }
  return 0;
}

export function sortByNewest<
  T extends {
    createdAt?: { toDate?: () => Date; seconds?: number; nanoseconds?: number } | Date | string | number | null;
    updatedAt?: { toDate?: () => Date; seconds?: number; nanoseconds?: number } | Date | string | number | null;
    releaseYear: number;
    views: number;
  },
>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const aTime = getTimestampMs(a.createdAt) || getTimestampMs(a.updatedAt);
    const bTime = getTimestampMs(b.createdAt) || getTimestampMs(b.updatedAt);
    if (bTime !== aTime) return bTime - aTime;
    const aYear = Number(a.releaseYear) || 0;
    const bYear = Number(b.releaseYear) || 0;
    if (bYear !== aYear) return bYear - aYear;
    return (Number(b.views) || 0) - (Number(a.views) || 0);
  });
}

function getBanglaDayPeriod(hour: number): string {
  if (hour >= 4 && hour < 6) return 'ভোর';
  if (hour >= 6 && hour < 12) return 'সকাল';
  if (hour >= 12 && hour < 15) return 'দুপুর';
  if (hour >= 15 && hour < 18) return 'বিকাল';
  if (hour >= 18 && hour < 20) return 'সন্ধ্যা';
  return 'রাত';
}

export function formatPublishDate(
  createdAt?: { toDate?: () => Date; seconds?: number } | Date | string | number | null,
  fallbackYear?: number
): string {
  const ms = getTimestampMs(createdAt);
  if (ms > 0) {
    const date = new Date(ms);
    if (!Number.isNaN(date.getTime())) {
      const day = toBanglaDigits(date.getDate());
      const month = BANGLA_MONTHS[date.getMonth()] || '';
      const year = toBanglaDigits(date.getFullYear());
      const rawHour = date.getHours();
      const period = getBanglaDayPeriod(rawHour);
      const hour12 = toBanglaDigits(rawHour % 12 || 12);
      const mins = toBanglaDigits(String(date.getMinutes()).padStart(2, '0'));
      return `${day} ${month} ${year}, ${period} ${hour12}:${mins}`;
    }
  }
  return fallbackYear ? toBanglaDigits(fallbackYear) : '';
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  if (hrs > 0) return `${hrs}:${mm}:${ss}`;
  return `${mm}:${ss}`;
}

export function validateMovieInput(input: MovieFormInput): string | null {
  const title = sanitizeText(input.title, VALIDATION_LIMITS.titleMax);
  if (!title) return 'মুভির শিরোনাম দেওয়া আবশ্যক।';
  if (!isSafeImageUrl(input.posterUrl)) {
    return 'সঠিক পোস্টার URL দিন (https:// অথবা /src/assets/ দিয়ে শুরু)।';
  }
  if (!isSafeImageUrl(input.bannerUrl)) {
    return 'সঠিক ব্যানার URL দিন (https:// অথবা /src/assets/ দিয়ে শুরু)।';
  }
  if (!isSafeHttpUrl(input.videoUrl) || !extractYouTubeId(input.videoUrl)) {
    return 'সঠিক ইউটিউব ভিডিও লিংক দিন (যেমন: https://youtu.be/... বা https://www.youtube.com/watch?v=...)।';
  }
  if (
    input.server2Url.trim() &&
    (!isSafeHttpUrl(input.server2Url) || !extractYouTubeId(input.server2Url))
  ) {
    return 'ব্যাকআপ ইউটিউব লিংকটি সঠিক নয় (https://youtu.be/... বা youtube.com/watch?v=...)।';
  }
  const year = Number(input.releaseYear);
  if (
    !Number.isInteger(year) ||
    year < VALIDATION_LIMITS.yearMin ||
    year > VALIDATION_LIMITS.yearMax
  ) {
    return 'রিলিজ সাল ১৯২০ থেকে ২০৩৫-এর মধ্যে হতে হবে।';
  }
  if (!sanitizeText(input.duration, VALIDATION_LIMITS.durationMax)) {
    return 'দৈর্ঘ্য বা পর্ব সংখ্যা উল্লেখ করুন।';
  }
  const allowedSet = new Set<string>(ALL_CATEGORIES);
  const validCats = input.categories.filter((c) => allowedSet.has(c));
  if (validCats.length === 0 || validCats.length > VALIDATION_LIMITS.categoriesMax) {
    return 'কমপক্ষে ১টি এবং সর্বোচ্চ ৬টি ক্যাটাগরি নির্বাচন করুন।';
  }
  const rating = Number(input.rating);
  if (Number.isNaN(rating) || rating < 0 || rating > 10) {
    return 'রেটিং ০ থেকে ১০-এর মধ্যে হতে হবে।';
  }
  if (!sanitizeMultiline(input.description, VALIDATION_LIMITS.descriptionMax)) {
    return 'মুভির সংক্ষিপ্ত বিবরণ দেওয়া আবশ্যক।';
  }
  return null;
}

const PROGRESS_KEY_PREFIX = 'gangchil_progress_';
const GUEST_WATCHLIST_KEY = 'gangchil_watchlist_v1';

export function getSavedProgress(movieId: string): number {
  try {
    const raw = localStorage.getItem(`${PROGRESS_KEY_PREFIX}${movieId}`);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { time?: number; updatedAt?: number };
    return typeof parsed.time === 'number' && parsed.time > 5 ? parsed.time : 0;
  } catch {
    return 0;
  }
}

export function saveProgress(movieId: string, time: number, duration: number): void {
  try {
    if (!Number.isFinite(time) || !Number.isFinite(duration) || duration <= 0) return;
    if (time / duration > 0.96 || time < 5) {
      localStorage.removeItem(`${PROGRESS_KEY_PREFIX}${movieId}`);
      return;
    }
    localStorage.setItem(
      `${PROGRESS_KEY_PREFIX}${movieId}`,
      JSON.stringify({ time: Math.floor(time), duration: Math.floor(duration), updatedAt: Date.now() })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function getGuestWatchlist(): string[] {
  try {
    const raw = localStorage.getItem(GUEST_WATCHLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function setGuestWatchlist(ids: string[]): void {
  try {
    localStorage.setItem(GUEST_WATCHLIST_KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {
    // Ignore storage quota errors
  }
}
