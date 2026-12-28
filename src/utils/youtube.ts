const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Extracts the 11-character YouTube video ID from common YouTube URL formats:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * - https://www.youtube.com/shorts/VIDEO_ID
 * - https://www.youtube.com/live/VIDEO_ID
 * - https://m.youtube.com/watch?v=VIDEO_ID
 * - https://www.youtube-nocookie.com/embed/VIDEO_ID
 */
export function extractYouTubeId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^(www\.|m\.|music\.)/i, '').toLowerCase();

    if (host === 'youtu.be') {
      const candidate = parsed.pathname.split('/').filter(Boolean)[0] || '';
      return YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
    }

    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && YOUTUBE_ID_REGEX.test(vParam)) {
        return vParam;
      }

      const parts = parsed.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) =>
        ['embed', 'shorts', 'live', 'v'].includes(p.toLowerCase())
      );
      if (markerIdx !== -1 && parts[markerIdx + 1]) {
        const candidate = parts[markerIdx + 1];
        return YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function isYouTubeUrl(url: string): boolean {
  return extractYouTubeId(url) !== null;
}

export function isYouTubeThumbUrl(url: string): boolean {
  return /^https?:\/\/(i|img)\.ytimg\.com\/vi\//i.test(url.trim()) ||
    /^https?:\/\/img\.youtube\.com\/vi\//i.test(url.trim());
}

export function getYouTubeThumbUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
}

export function getYouTubeThumbCandidates(
  videoId: string,
  preferWide = false
): string[] {
  if (preferWide) {
    return [
      `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
      `https://i.ytimg.com/vi/${videoId}/sddefault.jpg`,
      `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
    ];
  }
  return [
    `https://i.ytimg.com/vi/${videoId}/sddefault.jpg`,
    `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
  ];
}

/**
 * Converts common non-direct sharing URLs (YouTube video links, Google Drive links)
 * into direct loadable image URLs when pasted into poster/banner fields.
 */
export function normalizeImageUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  const ytId = extractYouTubeId(trimmed);
  if (ytId) {
    return getYouTubeThumbUrl(ytId);
  }

  // Google Drive file share link -> direct thumbnail endpoint
  const driveMatch =
    trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i) ||
    trimmed.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/i);
  if (driveMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1280`;
  }

  return trimmed;
}

/**
 * Builds an ordered list of thumbnail candidates for resilient HD rendering.
 * Automatically upgrades lower-res YouTube thumbnails (hqdefault/mqdefault) to HD maxresdefault first.
 */
export function buildImageCandidates(
  primaryUrl?: string,
  secondaryUrl?: string,
  videoUrl?: string,
  preferWide = false
): string[] {
  const list: string[] = [];
  const pushUnique = (u?: string) => {
    if (!u) return;
    const norm = normalizeImageUrl(u);
    if (norm && !list.includes(norm)) list.push(norm);
  };

  // Detect any YouTube video ID across primary/secondary/videoUrl so HD resolutions come first
  const ytThumbMatch = (primaryUrl || secondaryUrl || '').match(
    /(?:ytimg\.com|img\.youtube\.com)\/vi\/([a-zA-Z0-9_-]{11})\//i
  );
  const detectedYtId =
    (videoUrl ? extractYouTubeId(videoUrl) : null) || ytThumbMatch?.[1] || null;

  // Keep custom non-YouTube posters highest priority (e.g. uploaded studio artwork)
  if (primaryUrl && !isYouTubeThumbUrl(primaryUrl)) {
    pushUnique(primaryUrl);
  }
  if (secondaryUrl && !isYouTubeThumbUrl(secondaryUrl)) {
    pushUnique(secondaryUrl);
  }

  // Always prefer HD YouTube resolutions (maxresdefault -> sddefault -> hqdefault)
  if (detectedYtId) {
    for (const cand of getYouTubeThumbCandidates(detectedYtId, preferWide)) {
      if (!list.includes(cand)) list.push(cand);
    }
  }

  // Append original YouTube URLs as final safety fallback if non-standard
  pushUnique(primaryUrl);
  pushUnique(secondaryUrl);

  return list;
}
