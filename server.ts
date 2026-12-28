import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ALLOWED_YT_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com']);
const RESERVED_YT_PATHS = new Set([
  'watch',
  'playlist',
  'shorts',
  'feed',
  'results',
  'live',
  'embed',
  'clip',
  'gaming',
  'music',
  'premium',
  'about',
  't',
  'account',
  'upload',
  'redirect',
  'logout',
  'signin',
]);
const CHANNEL_ID_REGEX = /^UC[a-zA-Z0-9_-]{22}$/;
const VIDEO_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;
const HANDLE_REGEX = /^@[^\s/?#]{1,80}$/u;

const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 50;
const FETCH_TIMEOUT_MS = 12_000;
const MAX_REDIRECTS = 3;
const DEFAULT_INNERTUBE_VERSION = '2.20250101.00.00';

interface FetchedVideo {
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

interface FetchedChannel {
  channelId: string;
  channelName: string;
  channelUrl: string;
  avatarUrl: string;
  description: string;
  videos: FetchedVideo[];
  continuationToken?: string;
  innertubeVersion?: string;
}

interface CacheEntry {
  expiresAt: number;
  data: FetchedChannel;
}

const channelCache = new Map<string, CacheEntry>();

function sanitizePlain(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function safeImageUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return '';
  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    return trimmed;
  } catch {
    return '';
  }
}

function parseCompactNumber(raw: string): number {
  if (!raw) return 0;
  // Normalize Bengali digits if any
  const normalized = raw
    .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
    .replace(/,/g, '')
    .trim();

  const match = normalized.match(/(\d+(?:\.\d+)?)\s*([kKmMbB])?/);
  if (!match) return 0;
  const num = Number.parseFloat(match[1]);
  if (!Number.isFinite(num) || num < 0) return 0;
  const unit = (match[2] || '').toUpperCase();
  if (unit === 'K') return Math.round(num * 1_000);
  if (unit === 'M') return Math.round(num * 1_000_000);
  if (unit === 'B') return Math.round(num * 1_000_000_000);
  return Math.round(num);
}

function estimateReleaseYear(publishedText: string): number {
  const currentYear = new Date().getFullYear();
  if (!publishedText) return currentYear;
  const normalized = publishedText
    .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
    .toLowerCase();

  const yearMatch = normalized.match(/(\d+)\s*(?:y|yr|year|years|বছর)/);
  if (yearMatch) {
    const ago = Number.parseInt(yearMatch[1], 10);
    if (Number.isFinite(ago) && ago >= 0 && ago <= 30) {
      return Math.max(1990, currentYear - ago);
    }
  }
  return currentYear;
}

function extractVideoIdFromUrl(parsed: URL): string | null {
  const host = parsed.hostname.replace(/^(www\.|m\.|music\.)/i, '').toLowerCase();
  if (host === 'youtu.be') {
    const first = parsed.pathname.split('/').filter(Boolean)[0] || '';
    return VIDEO_ID_REGEX.test(first) ? first : null;
  }
  if (host === 'youtube.com') {
    const v = parsed.searchParams.get('v');
    if (v && VIDEO_ID_REGEX.test(v)) return v;
    const parts = parsed.pathname.split('/').filter(Boolean);
    const idx = parts.findIndex((p) => ['shorts', 'live', 'embed', 'v'].includes(p.toLowerCase()));
    if (idx !== -1 && parts[idx + 1] && VIDEO_ID_REGEX.test(parts[idx + 1])) {
      return parts[idx + 1];
    }
  }
  return null;
}

/**
 * Strictly parses and normalizes user-supplied YouTube channel URLs, handles, IDs,
 * or even video URLs onto canonical https://www.youtube.com/... URLs to prevent SSRF.
 */
function normalizeYouTubeTarget(rawInput: string): { kind: 'channel' | 'video'; url: string } | null {
  const trimmed = rawInput.trim();
  if (!trimmed || trimmed.length > 500) return null;

  if (CHANNEL_ID_REGEX.test(trimmed)) {
    return { kind: 'channel', url: `https://www.youtube.com/channel/${trimmed}/videos` };
  }

  if (HANDLE_REGEX.test(trimmed) && !trimmed.includes('://')) {
    return {
      kind: 'channel',
      url: `https://www.youtube.com/@${encodeURIComponent(trimmed.slice(1))}/videos`,
    };
  }

  let candidate = trimmed;
  if (/^(?:www\.|m\.|music\.)?(?:youtube\.com|youtu\.be)\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
  if (parsed.username || parsed.password || parsed.port) return null;

  const host = parsed.hostname.toLowerCase();
  if (host === 'youtu.be' || host === 'www.youtu.be') {
    const vid = extractVideoIdFromUrl(parsed);
    return vid ? { kind: 'video', url: `https://www.youtube.com/watch?v=${vid}` } : null;
  }

  if (!ALLOWED_YT_HOSTS.has(host)) return null;

  const maybeVideoId = extractVideoIdFromUrl(parsed);
  if (maybeVideoId) {
    return { kind: 'video', url: `https://www.youtube.com/watch?v=${maybeVideoId}` };
  }

  const segments = parsed.pathname.split('/').filter(Boolean);
  if (segments.length === 0) return null;

  const first = segments[0];
  const firstLower = first.toLowerCase();

  if (firstLower === 'channel' && segments[1] && CHANNEL_ID_REGEX.test(segments[1])) {
    return { kind: 'channel', url: `https://www.youtube.com/channel/${segments[1]}/videos` };
  }

  if ((firstLower === 'c' || firstLower === 'user') && segments[1]) {
    let slug: string;
    try {
      slug = decodeURIComponent(segments[1]);
    } catch {
      return null;
    }
    if (!/[\s/?#]/.test(slug) && slug.length >= 1 && slug.length <= 100) {
      return {
        kind: 'channel',
        url: `https://www.youtube.com/${firstLower}/${encodeURIComponent(slug)}/videos`,
      };
    }
    return null;
  }

  if (first.startsWith('@')) {
    let decodedHandle: string;
    try {
      decodedHandle = decodeURIComponent(first);
    } catch {
      return null;
    }
    if (HANDLE_REGEX.test(decodedHandle)) {
      return {
        kind: 'channel',
        url: `https://www.youtube.com/@${encodeURIComponent(decodedHandle.slice(1))}/videos`,
      };
    }
    return null;
  }

  if (!RESERVED_YT_PATHS.has(firstLower)) {
    let slug: string;
    try {
      slug = decodeURIComponent(first);
    } catch {
      return null;
    }
    if (!/[\s/?#]/.test(slug) && slug.length >= 2 && slug.length <= 100) {
      return {
        kind: 'channel',
        url: `https://www.youtube.com/${encodeURIComponent(slug)}/videos`,
      };
    }
  }

  return null;
}

function extractChannelIdFromHtml(html: string): string | null {
  const patterns = [
    /"externalId"\s*:\s*"(UC[a-zA-Z0-9_-]{22})"/,
    /"channelId"\s*:\s*"(UC[a-zA-Z0-9_-]{22})"/,
    /channel_id=(UC[a-zA-Z0-9_-]{22})/,
    /\/channel\/(UC[a-zA-Z0-9_-]{22})/,
  ];
  for (const pat of patterns) {
    const m = html.match(pat);
    if (m?.[1] && CHANNEL_ID_REGEX.test(m[1])) {
      return m[1];
    }
  }
  return null;
}

async function fetchYouTubeHtmlSafe(initialUrl: string): Promise<string> {
  let currentUrl = initialUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const parsed = new URL(currentUrl);
    if (parsed.protocol !== 'https:' || parsed.hostname.toLowerCase() !== 'www.youtube.com') {
      throw new Error('অবৈধ YouTube ঠিকানা।');
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    let res: globalThis.Response;
    try {
      res = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
          Accept: 'text/html,application/xhtml+xml',
        },
      });
    } finally {
      clearTimeout(timer);
    }

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) throw new Error('YouTube রিডাইরেক্ট ব্যর্থ হয়েছে।');
      const nextUrl = new URL(loc, currentUrl);
      if (nextUrl.protocol !== 'https:' || !ALLOWED_YT_HOSTS.has(nextUrl.hostname.toLowerCase())) {
        throw new Error('অনুমোদিত নয় এমন রিডাইরেক্ট।');
      }
      nextUrl.hostname = 'www.youtube.com';
      currentUrl = nextUrl.toString();
      continue;
    }

    if (!res.ok) {
      const err = new Error(`YouTube HTTP ${res.status}`) as Error & { status?: number };
      err.status = res.status;
      throw err;
    }

    const html = await res.text();
    if (html.length > 6_000_000) {
      return html.slice(0, 6_000_000);
    }
    return html;
  }

  throw new Error('অতিরিক্ত রিডাইরেক্ট হয়েছে।');
}

function extractYtInitialData(html: string): Record<string, unknown> | null {
  const marker = 'var ytInitialData = ';
  const startIdx = html.indexOf(marker);
  if (startIdx === -1) return null;

  const jsonStart = html.indexOf('{', startIdx + marker.length);
  if (jsonStart === -1) return null;

  const scriptEnd = html.indexOf(';</script>', jsonStart);
  if (scriptEnd === -1) return null;

  try {
    return JSON.parse(html.slice(jsonStart, scriptEnd)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function extractVideosFromRichItem(
  item: Record<string, unknown>
): FetchedVideo | null {
  const rich = item.richItemRenderer as Record<string, unknown> | undefined;
  const content = rich?.content as Record<string, unknown> | undefined;
  if (!content) return null;

  // 1) Modern YouTube lockupViewModel
  const lockup = content.lockupViewModel as Record<string, unknown> | undefined;
  if (lockup) {
    const contentId = typeof lockup.contentId === 'string' ? lockup.contentId : '';
    if (!VIDEO_ID_REGEX.test(contentId)) return null;

    const metaWrap = lockup.metadata as Record<string, unknown> | undefined;
    const lockupMeta = metaWrap?.lockupMetadataViewModel as Record<string, unknown> | undefined;
    const titleObj = lockupMeta?.title as Record<string, unknown> | undefined;
    const title = sanitizePlain(titleObj?.content, 160);
    if (!title) return null;

    let duration = '';
    const contentImage = lockup.contentImage as Record<string, unknown> | undefined;
    const thumbModel = contentImage?.thumbnailViewModel as Record<string, unknown> | undefined;
    const overlays = Array.isArray(thumbModel?.overlays) ? thumbModel.overlays : [];
    for (const ov of overlays) {
      const bottom = (ov as Record<string, unknown>)?.thumbnailBottomOverlayViewModel as
        | Record<string, unknown>
        | undefined;
      const badges = Array.isArray(bottom?.badges) ? bottom.badges : [];
      for (const b of badges) {
        const badgeVm = (b as Record<string, unknown>)?.thumbnailBadgeViewModel as
          | Record<string, unknown>
          | undefined;
        if (typeof badgeVm?.text === 'string' && badgeVm.text.trim()) {
          duration = sanitizePlain(badgeVm.text, 40);
          break;
        }
      }
      if (duration) break;
    }

    let viewsText = '';
    let publishedText = '';
    const metaInner = lockupMeta?.metadata as Record<string, unknown> | undefined;
    const cmvm = metaInner?.contentMetadataViewModel as Record<string, unknown> | undefined;
    const rows = Array.isArray(cmvm?.metadataRows) ? cmvm.metadataRows : [];
    for (const row of rows) {
      const parts = Array.isArray((row as Record<string, unknown>)?.metadataParts)
        ? ((row as Record<string, unknown>).metadataParts as Array<Record<string, unknown>>)
        : [];
      for (const part of parts) {
        const txt = sanitizePlain((part?.text as Record<string, unknown>)?.content, 60);
        const a11y = sanitizePlain(part?.accessibilityLabel, 80).toLowerCase();
        if (!txt) continue;
        if (a11y.includes('view') || /view/i.test(txt) || (!viewsText && /^\d/.test(txt) && !/ago|stream/i.test(txt))) {
          viewsText = txt;
        } else if (a11y.includes('ago') || /ago|stream/i.test(txt)) {
          publishedText = txt;
        }
      }
    }

    return {
      videoId: contentId,
      title,
      videoUrl: `https://www.youtube.com/watch?v=${contentId}`,
      thumbnailUrl: `https://i.ytimg.com/vi/${contentId}/maxresdefault.jpg`,
      duration: duration || 'ভিডিও',
      views: parseCompactNumber(viewsText),
      publishedText,
      releaseYear: estimateReleaseYear(publishedText),
      description: title,
    };
  }

  // 2) Legacy YouTube videoRenderer
  const vr = content.videoRenderer as Record<string, unknown> | undefined;
  if (vr) {
    const videoId = typeof vr.videoId === 'string' ? vr.videoId : '';
    if (!VIDEO_ID_REGEX.test(videoId)) return null;

    const titleObj = vr.title as Record<string, unknown> | undefined;
    const titleRuns = Array.isArray(titleObj?.runs)
      ? (titleObj.runs as Array<Record<string, unknown>>)
      : [];
    const rawTitle =
      titleRuns.map((r) => (typeof r.text === 'string' ? r.text : '')).join('') ||
      (typeof titleObj?.simpleText === 'string' ? titleObj.simpleText : '');
    const title = sanitizePlain(rawTitle, 160);
    if (!title) return null;

    const lengthObj = vr.lengthText as Record<string, unknown> | undefined;
    const duration = sanitizePlain(lengthObj?.simpleText, 40) || 'ভিডিও';

    const viewObj = vr.viewCountText as Record<string, unknown> | undefined;
    const viewsText = sanitizePlain(viewObj?.simpleText, 60);

    const pubObj = vr.publishedTimeText as Record<string, unknown> | undefined;
    const publishedText = sanitizePlain(pubObj?.simpleText, 60);

    const descObj = vr.descriptionSnippet as Record<string, unknown> | undefined;
    const descRuns = Array.isArray(descObj?.runs)
      ? (descObj.runs as Array<Record<string, unknown>>)
      : [];
    const rawDesc = descRuns
      .map((r) => (typeof r.text === 'string' ? r.text : ''))
      .join('');
    const description = sanitizePlain(rawDesc, 400) || title;

    return {
      videoId,
      title,
      videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
      thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
      duration,
      views: parseCompactNumber(viewsText),
      publishedText,
      releaseYear: estimateReleaseYear(publishedText),
      description,
    };
  }

  return null;
}

function parseChannelFromData(
  data: Record<string, unknown>,
  fallbackUrl: string
): FetchedChannel | null {
  const metadata = data.metadata as Record<string, unknown> | undefined;
  const metaRenderer = metadata?.channelMetadataRenderer as Record<string, unknown> | undefined;
  if (!metaRenderer) return null;

  const channelId = typeof metaRenderer.externalId === 'string' ? metaRenderer.externalId : '';
  if (!CHANNEL_ID_REGEX.test(channelId)) return null;

  const channelName = sanitizePlain(metaRenderer.title, 120) || 'YouTube Channel';
  const description = sanitizePlain(metaRenderer.description, 400);
  const avatarThumbs = (metaRenderer.avatar as Record<string, unknown> | undefined)?.thumbnails;
  const avatarUrl = Array.isArray(avatarThumbs)
    ? safeImageUrl((avatarThumbs[0] as Record<string, unknown>)?.url)
    : '';
  const channelUrl =
    typeof metaRenderer.channelUrl === 'string' && /^https:\/\/www\.youtube\.com\//i.test(metaRenderer.channelUrl)
      ? metaRenderer.channelUrl.slice(0, 500)
      : fallbackUrl.replace(/\/videos$/, '');

  const contents = data.contents as Record<string, unknown> | undefined;
  const twoCol = contents?.twoColumnBrowseResultsRenderer as Record<string, unknown> | undefined;
  const tabs = Array.isArray(twoCol?.tabs)
    ? (twoCol.tabs as Array<Record<string, unknown>>)
    : [];

  const videos: FetchedVideo[] = [];
  const seen = new Set<string>();

  let continuationToken: string | undefined;

  for (const tab of tabs) {
    const renderer = tab.tabRenderer as Record<string, unknown> | undefined;
    const grid = (renderer?.content as Record<string, unknown> | undefined)?.richGridRenderer as
      | Record<string, unknown>
      | undefined;
    const items = Array.isArray(grid?.contents)
      ? (grid.contents as Array<Record<string, unknown>>)
      : [];
    if (items.length === 0) continue;

    for (const item of items) {
      const video = extractVideosFromRichItem(item);
      if (video && !seen.has(video.videoId)) {
        seen.add(video.videoId);
        videos.push(video);
      }
      const nextToken = extractContinuationToken(item);
      if (nextToken) {
        continuationToken = nextToken;
      }
    }
    if (videos.length > 0) break;
  }

  return {
    channelId,
    channelName,
    channelUrl,
    avatarUrl,
    description,
    videos,
    continuationToken,
  };
}

function extractContinuationToken(item: Record<string, unknown>): string | undefined {
  const contItem = item.continuationItemRenderer as Record<string, unknown> | undefined;
  if (!contItem) return undefined;
  const endpoint = contItem.continuationEndpoint as Record<string, unknown> | undefined;
  const cmd = endpoint?.continuationCommand as Record<string, unknown> | undefined;
  const token = typeof cmd?.token === 'string' ? cmd.token.trim() : '';
  if (token && token.length <= 2000 && !/\s/.test(token)) {
    return token;
  }
  return undefined;
}

function extractInnertubeVersion(html: string): string {
  const m = html.match(/"INNERTUBE_CLIENT_VERSION"\s*:\s*"([0-9.a-zA-Z_-]+)"/);
  return m?.[1] && m[1].length <= 40 ? m[1] : DEFAULT_INNERTUBE_VERSION;
}

async function fetchYouTubeContinuation(
  continuationToken: string,
  clientVersion?: string
): Promise<{ videos: FetchedVideo[]; continuationToken?: string }> {
  const safeVersion =
    clientVersion && /^[0-9.a-zA-Z_-]{1,40}$/.test(clientVersion)
      ? clientVersion
      : DEFAULT_INNERTUBE_VERSION;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  let res: globalThis.Response;
  try {
    res = await fetch('https://www.youtube.com/youtubei/v1/browse?prettyPrint=false', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      body: JSON.stringify({
        context: {
          client: {
            clientName: 'WEB',
            clientVersion: safeVersion,
            hl: 'en',
            gl: 'BD',
          },
        },
        continuation: continuationToken,
      }),
    });
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    return { videos: [] };
  }

  const json = (await res.json()) as Record<string, unknown>;
  const actionLists: Array<Record<string, unknown>> = [];
  if (Array.isArray(json.onResponseReceivedActions)) {
    actionLists.push(...(json.onResponseReceivedActions as Array<Record<string, unknown>>));
  }
  if (Array.isArray(json.onResponseReceivedEndpoints)) {
    actionLists.push(...(json.onResponseReceivedEndpoints as Array<Record<string, unknown>>));
  }

  const videos: FetchedVideo[] = [];
  const seen = new Set<string>();
  let nextContinuation: string | undefined;

  for (const action of actionLists) {
    const append = action.appendContinuationItemsAction as Record<string, unknown> | undefined;
    const reload = action.reloadContinuationItemsCommand as Record<string, unknown> | undefined;
    const items: Array<Record<string, unknown>> = [];
    if (Array.isArray(append?.continuationItems)) {
      items.push(...(append.continuationItems as Array<Record<string, unknown>>));
    }
    if (Array.isArray(reload?.continuationItems)) {
      items.push(...(reload.continuationItems as Array<Record<string, unknown>>));
    }
    for (const item of items) {
      const video = extractVideosFromRichItem(item);
      if (video && !seen.has(video.videoId)) {
        seen.add(video.videoId);
        videos.push(video);
      }
      const nextToken = extractContinuationToken(item);
      if (nextToken) {
        nextContinuation = nextToken;
      }
    }
  }

  return { videos, continuationToken: nextContinuation };
}

function storeInCache(key: string, data: FetchedChannel): void {
  if (channelCache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = channelCache.keys().next().value;
    if (firstKey) channelCache.delete(firstKey);
  }
  channelCache.set(key, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    data,
  });
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // Scoped CORS for Capacitor Android APK & PWA clients calling the published backend
  app.use('/api/youtube', (req: Request, res: Response, next) => {
    const origin = req.headers.origin;
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    } else {
      res.setHeader('Access-Control-Allow-Origin', '*');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.get('/api/youtube/channel', async (req: Request, res: Response) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const forceRefresh = req.query.refresh === '1';

    const target = normalizeYouTubeTarget(rawUrl);
    if (!target) {
      res.status(400).json({
        error:
          'সঠিক ইউটিউব চ্যানেল লিংক দিন (যেমন: https://www.youtube.com/@ChannelName, https://www.youtube.com/channel/UC... অথবা যেকোনো ভিডিও লিংক)।',
      });
      return;
    }

    const cacheKey = target.url;
    if (!forceRefresh) {
      const cached = channelCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) {
        res.json(cached.data);
        return;
      }
    }

    try {
      let channelVideosUrl = target.url;

      // If user pasted a video link (watch?v=... / youtu.be/...), resolve its parent channel ID first
      if (target.kind === 'video') {
        const videoHtml = await fetchYouTubeHtmlSafe(target.url);
        const resolvedId = extractChannelIdFromHtml(videoHtml);
        if (!resolvedId) {
          res.status(404).json({
            error: 'এই ভিডিও লিংক থেকে চ্যানেল খুঁজে পাওয়া যায়নি। সরাসরি চ্যানেলের লিংক দিন।',
          });
          return;
        }
        channelVideosUrl = `https://www.youtube.com/channel/${resolvedId}/videos`;
      }

      let html: string;
      try {
        html = await fetchYouTubeHtmlSafe(channelVideosUrl);
      } catch (fetchErr) {
        const status = (fetchErr as { status?: number })?.status;
        // Fallback: try channel root page if /videos returned 404
        const rootUrl = channelVideosUrl.replace(/\/videos$/, '');
        if (rootUrl !== channelVideosUrl) {
          try {
            const rootHtml = await fetchYouTubeHtmlSafe(rootUrl);
            const fallbackId = extractChannelIdFromHtml(rootHtml);
            if (fallbackId) {
              html = await fetchYouTubeHtmlSafe(
                `https://www.youtube.com/channel/${fallbackId}/videos`
              );
              channelVideosUrl = `https://www.youtube.com/channel/${fallbackId}/videos`;
            } else {
              html = rootHtml;
            }
          } catch {
            if (status === 404) {
              res.status(404).json({
                error:
                  'এই ইউটিউব চ্যানেলটি পাওয়া যায়নি (লিংক বা @হ্যান্ডেলটি আরেকবার মিলিয়ে দেখুন)।',
              });
              return;
            }
            throw fetchErr;
          }
        } else {
          if (status === 404) {
            res.status(404).json({
              error:
                'এই ইউটিউব চ্যানেলটি পাওয়া যায়নি (লিংক বা @হ্যান্ডেলটি আরেকবার মিলিয়ে দেখুন)।',
            });
            return;
          }
          throw fetchErr;
        }
      }

      const initialData = extractYtInitialData(html);
      if (!initialData) {
        res.status(502).json({
          error: 'চ্যানেলের তথ্য পড়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
        });
        return;
      }

      const channel = parseChannelFromData(initialData, channelVideosUrl);
      if (!channel) {
        res.status(404).json({
          error: 'এই লিংক থেকে কোনো ইউটিউব চ্যানেল খুঁজে পাওয়া যায়নি।',
        });
        return;
      }

      channel.innertubeVersion = extractInnertubeVersion(html);
      storeInCache(cacheKey, channel);
      storeInCache(channelVideosUrl, channel);
      res.json(channel);
    } catch (err) {
      const status = (err as { status?: number })?.status;
      const message =
        err instanceof Error && err.name === 'AbortError'
          ? 'YouTube সার্ভারের সাড়া পেতে সময় বেশি লাগছে। আবার চেষ্টা করুন।'
          : status === 404
          ? 'এই ইউটিউব চ্যানেলটি পাওয়া যায়নি। সঠিক লিংক বা @হ্যান্ডেল দিন।'
          : 'চ্যানেলের ভিডিও লোড করা যায়নি। লিংকটি সঠিক কি না দেখে আবার চেষ্টা করুন।';
      res.status(status === 404 ? 404 : 502).json({ error: message });
    }
  });

  app.post('/api/youtube/channel/more', async (req: Request, res: Response) => {
    const rawToken =
      typeof req.body?.continuationToken === 'string'
        ? req.body.continuationToken.trim()
        : '';
    const rawVersion =
      typeof req.body?.innertubeVersion === 'string'
        ? req.body.innertubeVersion.trim()
        : undefined;

    if (!rawToken || rawToken.length > 2000 || /\s/.test(rawToken)) {
      res.status(400).json({ videos: [] });
      return;
    }

    try {
      const page = await fetchYouTubeContinuation(rawToken, rawVersion);
      res.json(page);
    } catch {
      res.status(502).json({ videos: [] });
    }
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, watch: null },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('App not built yet.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Gangchil server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
