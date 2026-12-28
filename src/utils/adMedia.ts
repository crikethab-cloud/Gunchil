import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { AD_MEDIA_LIMITS, type AdItem } from '../types/movie';
import { extractYouTubeId } from './youtube';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const ALLOWED_VIDEO_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

const mediaUrlCache = new Map<string, string>();

function makeSafeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : `${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}-${Date.now()}-${rand}`;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const step = 0x8000;
  for (let i = 0; i < bytes.length; i += step) {
    binary += String.fromCharCode(...bytes.subarray(i, i + step));
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

/**
 * Compresses an uploaded gallery image using Canvas so it loads fast on all devices
 * and stays safely within document storage size limits.
 */
async function compressImageToDataUrl(
  file: File
): Promise<{ dataUrl: string; mimeType: string; size: number }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('ইমেজ ফাইলটি পড়া যায়নি।'));
      el.src = objectUrl;
    });

    const maxWidth = 1280;
    const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('ইমেজ প্রসেস করা যায়নি।');
    ctx.drawImage(img, 0, 0, w, h);

    const attempts: Array<{ mime: 'image/webp' | 'image/jpeg'; q: number }> = [
      { mime: 'image/webp', q: 0.84 },
      { mime: 'image/webp', q: 0.7 },
      { mime: 'image/jpeg', q: 0.78 },
      { mime: 'image/jpeg', q: 0.6 },
      { mime: 'image/jpeg', q: 0.45 },
    ];

    for (const a of attempts) {
      const dataUrl = canvas.toDataURL(a.mime, a.q);
      if (dataUrl.length <= AD_MEDIA_LIMITS.maxInlineChars) {
        return { dataUrl, mimeType: a.mime, size: Math.min(file.size, dataUrl.length) };
      }
    }

    throw new Error('ইমেজটি অনেক বড়। অনুগ্রহ করে আরও ছোট একটি ইমেজ নির্বাচন করুন।');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Uploads an image (compressed inline) or video (binary chunks up to 8 MB)
 * picked from the user's gallery and returns its stored mediaId.
 */
export async function uploadAdMedia(
  kind: 'image' | 'video',
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  if (kind === 'image') {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      throw new Error('সঠিক ইমেজ ফাইল দিন (JPG, PNG, WebP বা GIF)।');
    }
    if (file.size > AD_MEDIA_LIMITS.maxImageBytes) {
      throw new Error('ইমেজ ফাইলের সাইজ সর্বোচ্চ ৫ MB হতে পারবে।');
    }
    onProgress?.(20);
    const { dataUrl, mimeType, size } = await compressImageToDataUrl(file);
    onProgress?.(65);
    const mediaId = makeSafeId('img');
    await setDoc(doc(db, 'adMedia', mediaId), {
      kind: 'image',
      mimeType,
      size: Math.max(1, size),
      chunkCount: 0,
      inlineData: dataUrl,
      createdAt: serverTimestamp(),
    });
    mediaUrlCache.set(mediaId, dataUrl);
    onProgress?.(100);
    return mediaId;
  }

  // Video upload with automatic safe chunking
  const mimeType = ALLOWED_VIDEO_TYPES.has(file.type)
    ? file.type
    : file.name.toLowerCase().endsWith('.webm')
    ? 'video/webm'
    : 'video/mp4';

  if (!ALLOWED_VIDEO_TYPES.has(mimeType)) {
    throw new Error('সঠিক ভিডিও ফাইল দিন (MP4, WebM বা MOV)।');
  }
  if (file.size <= 0) {
    throw new Error('খালি ভিডিও ফাইল আপলোড করা যাবে না।');
  }
  if (file.size > AD_MEDIA_LIMITS.maxVideoBytes) {
    throw new Error(
      'গ্যালারি ভিডিওর সাইজ সর্বোচ্চ ৮ MB হতে পারবে। বড় ভিডিওর জন্য ইউটিউব বা ডাইরেক্ট ভিডিও লিংক ব্যবহার করুন।'
    );
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  const chunkSize = AD_MEDIA_LIMITS.chunkRawBytes;
  const totalChunks = Math.ceil(buffer.length / chunkSize);
  if (totalChunks > AD_MEDIA_LIMITS.maxChunks) {
    throw new Error('ভিডিও ফাইলটি অনুমোদিত সীমার চেয়ে বড়।');
  }

  const mediaId = makeSafeId('vid');
  onProgress?.(10);

  await setDoc(doc(db, 'adMedia', mediaId), {
    kind: 'video',
    mimeType,
    size: buffer.length,
    chunkCount: totalChunks,
    inlineData: '',
    createdAt: serverTimestamp(),
  });

  for (let i = 0; i < totalChunks; i++) {
    const slice = buffer.subarray(i * chunkSize, (i + 1) * chunkSize);
    const encoded = bytesToBase64(slice);
    await setDoc(doc(db, 'adMedia', mediaId, 'chunks', `c${i}`), {
      index: i,
      data: encoded,
      createdAt: serverTimestamp(),
    });
    onProgress?.(10 + Math.round(((i + 1) / totalChunks) * 90));
  }

  const blob = new Blob([buffer], { type: mimeType });
  mediaUrlCache.set(mediaId, URL.createObjectURL(blob));
  return mediaId;
}

/**
 * Resolves a stored mediaId into a playable data URL (for images) or cached Blob URL (for videos).
 */
export async function resolveAdMediaUrl(mediaId: string): Promise<string | null> {
  if (!mediaId) return null;
  const cached = mediaUrlCache.get(mediaId);
  if (cached) return cached;

  try {
    const metaSnap = await getDoc(doc(db, 'adMedia', mediaId));
    if (!metaSnap.exists()) return null;
    const meta = metaSnap.data() as {
      kind?: string;
      mimeType?: string;
      chunkCount?: number;
      inlineData?: string;
    };

    if (meta.kind === 'image' && meta.inlineData && meta.inlineData.startsWith('data:image/')) {
      mediaUrlCache.set(mediaId, meta.inlineData);
      return meta.inlineData;
    }

    if (meta.kind === 'video' && (meta.chunkCount ?? 0) > 0) {
      const q = query(
        collection(db, 'adMedia', mediaId, 'chunks'),
        orderBy('index', 'asc')
      );
      const snap = await getDocs(q);
      if (snap.empty) return null;
      const parts: ArrayBuffer[] = [];
      snap.docs.forEach((d) => {
        const chunkData = d.data() as { data?: string };
        if (chunkData.data) {
          const bytes = base64ToBytes(chunkData.data);
          parts.push(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
        }
      });
      if (parts.length === 0) return null;
      const blob = new Blob(parts, { type: meta.mimeType || 'video/mp4' });
      const blobUrl = URL.createObjectURL(blob);
      mediaUrlCache.set(mediaId, blobUrl);
      return blobUrl;
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Deletes an uploaded ad media entry and all of its video chunks.
 */
export async function deleteAdMedia(mediaId: string): Promise<void> {
  if (!mediaId) return;
  try {
    const existingUrl = mediaUrlCache.get(mediaId);
    if (existingUrl && existingUrl.startsWith('blob:')) {
      URL.revokeObjectURL(existingUrl);
    }
    mediaUrlCache.delete(mediaId);

    const chunkSnap = await getDocs(collection(db, 'adMedia', mediaId, 'chunks'));
    const batch = writeBatch(db);
    chunkSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'adMedia', mediaId));
    await batch.commit();
  } catch {
    // Non-blocking cleanup error
  }
}

/**
 * Wraps admin-supplied HTML ad code in a clean responsive document intended strictly
 * for a sandboxed iframe WITHOUT allow-same-origin, isolating it from the main app.
 */
export function wrapHtmlAdDocument(rawHtml: string, compact = false): string {
  const safeHtml = rawHtml.slice(0, AD_MEDIA_LIMITS.maxHtmlLength);
  return `<!doctype html>
<html lang="bn">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<base target="_blank" rel="noopener noreferrer sponsored" />
<style>
  *,*::before,*::after{box-sizing:border-box}
  html,body{margin:0;padding:0;width:100%;height:100%;background:${compact ? 'transparent' : '#07090F'};color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans Bengali',sans-serif;overflow:hidden}
  body{display:flex;align-items:center;justify-content:center;${compact ? 'padding:4px;' : 'padding:16px;'}}
  img,video,iframe{max-width:100%;max-height:100%;object-fit:contain}
  a{color:#fbbf24}
</style>
</head>
<body>${safeHtml}</body>
</html>`;
}

/**
 * Builds the unified active mid-roll ad playlist from multi-type AdItems plus
 * any legacy YouTube URLs saved before multi-format ads were added.
 */
export function buildActiveAdPlaylist(
  items: AdItem[] | undefined,
  legacyYoutubeUrls: string[] | undefined
): AdItem[] {
  const result: AdItem[] = [];
  const seenYtIds = new Set<string>();

  const enabledItems = (items ?? [])
    .filter((item) => item.enabled)
    .sort((a, b) => a.order - b.order);

  for (const item of enabledItems) {
    if (item.type === 'youtube') {
      const ytId = extractYouTubeId(item.url);
      if (!ytId) continue;
      if (seenYtIds.has(ytId)) continue;
      seenYtIds.add(ytId);
      result.push(item);
    } else if (item.type === 'image') {
      if (item.mediaId || item.url) result.push(item);
    } else if (item.type === 'video') {
      if (item.mediaId || item.url) result.push(item);
    } else if (item.type === 'html') {
      if (item.htmlCode.trim()) result.push(item);
    }
  }

  for (let i = 0; i < (legacyYoutubeUrls ?? []).length; i++) {
    const url = legacyYoutubeUrls?.[i] ?? '';
    const ytId = extractYouTubeId(url);
    if (!ytId || seenYtIds.has(ytId)) continue;
    seenYtIds.add(ytId);
    result.push({
      id: `legacy-yt-${ytId}`,
      type: 'youtube',
      title: `বিজ্ঞাপন #${i + 1}`,
      url,
      clickUrl: '',
      htmlCode: '',
      mediaId: '',
      durationSeconds: AD_MEDIA_LIMITS.defaultDurationSeconds,
      order: 1000 + i,
      enabled: true,
    });
  }

  return result;
}

const AD_SERIAL_CURSOR_KEY = 'gangchil_ad_serial_cursor_v1';

/**
 * Returns the next ad strictly following serial order (#1 -> #2 -> #3 -> ... -> #1)
 * and persists the cursor so order continues seamlessly across movies and Live TV channels.
 */
export function pickNextSerialAd(playlist: AdItem[]): AdItem | null {
  if (playlist.length === 0) return null;
  let cursor = 0;
  try {
    const raw = localStorage.getItem(AD_SERIAL_CURSOR_KEY);
    if (raw) {
      const parsed = Number.parseInt(raw, 10);
      if (Number.isFinite(parsed) && parsed >= 0) {
        cursor = parsed;
      }
    }
  } catch {
    cursor = 0;
  }

  const index = cursor % playlist.length;
  const chosen = playlist[index];

  try {
    localStorage.setItem(AD_SERIAL_CURSOR_KEY, String((index + 1) % playlist.length));
  } catch {
    // Ignore storage quota errors
  }

  return chosen;
}

export function resetSerialAdCursor(): void {
  try {
    localStorage.removeItem(AD_SERIAL_CURSOR_KEY);
  } catch {
    // Ignore storage errors
  }
}
