import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Play, SkipForward, Volume2, VolumeX } from 'lucide-react';
import type { AdItem } from '../types/movie';
import { resolveAdMediaUrl, wrapHtmlAdDocument } from '../utils/adMedia';
import { isSafeHttpUrl, toBanglaDigits } from '../utils/sanitize';
import { extractYouTubeId } from '../utils/youtube';
import { loadYouTubeIframeApi, type YTPlayerInstance } from '../utils/youtubeApi';

interface VideoAdOverlayProps {
  adItem: AdItem;
  skipSeconds: number;
  onFinish: () => void;
}

/**
 * Full-frame skippable mid-roll ad overlay inside the 16:9 cinema / Live TV player stage.
 * Supports four creative formats side by side:
 * - YouTube video links (privacy-enhanced iframe API)
 * - Gallery-uploaded or direct URL images
 * - Gallery-uploaded (chunked Blob URL) or direct MP4/WebM videos
 * - Custom HTML ad code isolated in a strictly sandboxed iframe (no allow-same-origin)
 */
export function VideoAdOverlay({
  adItem,
  skipSeconds,
  onFinish,
}: VideoAdOverlayProps) {
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  const [resolvedMediaUrl, setResolvedMediaUrl] = useState<string>('');
  const [mediaLoading, setMediaLoading] = useState(
    Boolean((adItem.type === 'image' || adItem.type === 'video') && adItem.mediaId)
  );
  const [mediaFailed, setMediaFailed] = useState(false);

  // Resolve uploaded gallery mediaId once when needed
  useEffect(() => {
    if (adItem.type !== 'image' && adItem.type !== 'video') {
      setResolvedMediaUrl('');
      setMediaLoading(false);
      return;
    }

    if (!adItem.mediaId) {
      setResolvedMediaUrl(isSafeHttpUrl(adItem.url) ? adItem.url : '');
      setMediaLoading(false);
      return;
    }

    let cancelled = false;
    setMediaLoading(true);
    setMediaFailed(false);
    resolveAdMediaUrl(adItem.mediaId)
      .then((url) => {
        if (cancelled) return;
        if (url) {
          setResolvedMediaUrl(url);
        } else if (isSafeHttpUrl(adItem.url)) {
          setResolvedMediaUrl(adItem.url);
        } else {
          setMediaFailed(true);
          finishRef.current();
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMediaFailed(true);
          finishRef.current();
        }
      })
      .finally(() => {
        if (!cancelled) setMediaLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [adItem]);

  if (mediaFailed) return null;

  if (adItem.type === 'youtube') {
    const ytId = extractYouTubeId(adItem.url);
    if (!ytId) {
      return null;
    }
    return (
      <YouTubeAdStage
        adVideoId={ytId}
        clickUrl={adItem.clickUrl}
        skipSeconds={skipSeconds}
        onFinish={onFinish}
      />
    );
  }

  if (adItem.type === 'video') {
    return (
      <NativeVideoAdStage
        src={resolvedMediaUrl}
        loading={mediaLoading}
        title={adItem.title}
        clickUrl={adItem.clickUrl}
        skipSeconds={skipSeconds}
        onFinish={onFinish}
      />
    );
  }

  if (adItem.type === 'image') {
    return (
      <ImageOrHtmlAdStage
        mode="image"
        imageSrc={resolvedMediaUrl}
        loading={mediaLoading}
        title={adItem.title}
        clickUrl={adItem.clickUrl}
        htmlCode=""
        durationSeconds={adItem.durationSeconds || 15}
        skipSeconds={skipSeconds}
        onFinish={onFinish}
      />
    );
  }

  return (
    <ImageOrHtmlAdStage
      mode="html"
      imageSrc=""
      loading={false}
      title={adItem.title}
      clickUrl={adItem.clickUrl}
      htmlCode={adItem.htmlCode}
      durationSeconds={adItem.durationSeconds || 15}
      skipSeconds={skipSeconds}
      onFinish={onFinish}
    />
  );
}

/* ───────────────────────── Shared Chrome Bars ───────────────────────── */

function AdTopBar({
  remainingDuration,
  title,
  clickUrl,
}: {
  remainingDuration: number | null;
  title?: string;
  clickUrl?: string;
}) {
  const safeClick = clickUrl && isSafeHttpUrl(clickUrl) ? clickUrl : '';
  return (
    <div className="pointer-events-none absolute top-0 inset-x-0 z-20 h-20 bg-gradient-to-b from-[#07090F] via-[#07090F]/80 to-transparent px-3 sm:px-5 pt-3 flex items-start justify-between gap-3">
      <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#07090F]/90 border border-amber-500/35 text-xs font-semibold text-amber-300 max-w-[65%]">
        <span className="shrink-0">বিজ্ঞাপন</span>
        {title && (
          <span className="text-slate-200 font-normal truncate hidden sm:inline">
            · {title}
          </span>
        )}
        {remainingDuration !== null && remainingDuration > 0 && (
          <span className="text-slate-300 font-normal tabular-nums shrink-0">
            · {toBanglaDigits(Math.max(0, Math.ceil(remainingDuration)))} সে.
          </span>
        )}
      </div>

      {safeClick && (
        <a
          href={safeClick}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#07090F]/90 border border-white/15 text-xs font-medium text-white hover:bg-white/15 transition-colors shrink-0"
        >
          <span>বিস্তারিত</span>
          <ExternalLink className="w-3 h-3 text-amber-400" />
        </a>
      )}
    </div>
  );
}

function AdBottomBar({
  showMute,
  isMuted,
  onToggleMute,
  remainingSkip,
  onSkip,
  progressPct,
}: {
  showMute: boolean;
  isMuted: boolean;
  onToggleMute?: () => void;
  remainingSkip: number;
  onSkip: () => void;
  progressPct: number;
}) {
  const canSkip = remainingSkip <= 0;
  return (
    <div className="absolute bottom-0 inset-x-0 z-30 bg-gradient-to-t from-[#07090F] via-[#07090F]/85 to-transparent pt-8 pb-3 px-3 sm:px-5">
      <div className="flex items-center justify-between gap-3">
        {showMute && onToggleMute ? (
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'সাউন্ড চালু করুন' : 'মিউট করুন'}
            className="w-9 h-9 rounded-lg bg-[#07090F]/85 border border-white/[0.12] text-white hover:bg-white/15 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
        ) : (
          <span />
        )}

        {canSkip ? (
          <button
            type="button"
            onClick={onSkip}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 text-xs sm:text-sm font-bold hover:bg-amber-400 shadow-[0_8px_24px_rgba(245,158,11,0.35)] transition-colors cursor-pointer"
          >
            <span>বিজ্ঞাপন স্কিপ করুন</span>
            <SkipForward className="w-4 h-4 fill-slate-950" />
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg bg-[#07090F]/95 border border-white/[0.14] text-xs sm:text-sm font-medium text-slate-100 tabular-nums">
            <span>
              স্কিপ করতে অপেক্ষা করুন: {toBanglaDigits(remainingSkip)} সে.
            </span>
          </div>
        )}
      </div>

      <div className="mt-2.5 h-1 w-full rounded-full bg-white/15 overflow-hidden">
        <div
          className="h-full bg-amber-400 transition-[width] duration-300 ease-linear"
          style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
        />
      </div>
    </div>
  );
}

/* ───────────────────────── YouTube Ad Stage ───────────────────────── */

function YouTubeAdStage({
  adVideoId,
  clickUrl,
  skipSeconds,
  onFinish,
}: {
  adVideoId: string;
  clickUrl: string;
  skipSeconds: number;
  onFinish: () => void;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const countdownStartedRef = useRef(false);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  const [isPlaying, setIsPlaying] = useState(false);
  const [needsTapToPlay, setNeedsTapToPlay] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [remainingSkip, setRemainingSkip] = useState(skipSeconds);
  const [adElapsed, setAdElapsed] = useState(0);
  const [adDuration, setAdDuration] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let countdownTimer: number | null = null;
    let progressTimer: number | null = null;
    let stallTimer: number | null = null;
    let autoplayFallbackTimer: number | null = null;

    countdownStartedRef.current = false;
    setIsPlaying(false);
    setNeedsTapToPlay(false);
    setRemainingSkip(skipSeconds);
    setAdElapsed(0);
    setAdDuration(0);

    const startCountdown = () => {
      if (countdownStartedRef.current || cancelled) return;
      countdownStartedRef.current = true;
      if (stallTimer) {
        window.clearTimeout(stallTimer);
        stallTimer = null;
      }
      countdownTimer = window.setInterval(() => {
        setRemainingSkip((prev) => {
          if (prev <= 1) {
            if (countdownTimer) {
              window.clearInterval(countdownTimer);
              countdownTimer = null;
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    };

    stallTimer = window.setTimeout(() => {
      startCountdown();
    }, 3500);

    const mountNode = mountRef.current;
    if (!mountNode) return;
    mountNode.innerHTML = '';
    const inner = document.createElement('div');
    mountNode.appendChild(inner);

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled) return;
        const player = new YT.Player(inner, {
          host: 'https://www.youtube-nocookie.com',
          width: '100%',
          height: '100%',
          videoId: adVideoId,
          playerVars: {
            autoplay: 1,
            controls: 0,
            rel: 0,
            modestbranding: 1,
            iv_load_policy: 3,
            disablekb: 1,
            fs: 0,
            playsinline: 1,
            cc_load_policy: 0,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              playerRef.current = event.target;
              const d = event.target.getDuration?.() || 0;
              if (d > 0) setAdDuration(d);
              try {
                event.target.playVideo();
              } catch {
                // Ignore autoplay refusal
              }
              autoplayFallbackTimer = window.setTimeout(() => {
                if (cancelled) return;
                try {
                  const state = event.target.getPlayerState?.();
                  if (state !== YT.PlayerState.PLAYING) {
                    setNeedsTapToPlay(true);
                  }
                } catch {
                  setNeedsTapToPlay(true);
                }
              }, 1600);
            },
            onStateChange: (event) => {
              if (cancelled) return;
              const S = YT.PlayerState;
              if (event.data === S.PLAYING) {
                setIsPlaying(true);
                setNeedsTapToPlay(false);
                if (autoplayFallbackTimer) {
                  window.clearTimeout(autoplayFallbackTimer);
                  autoplayFallbackTimer = null;
                }
                const d = event.target.getDuration?.() || 0;
                if (d > 0) setAdDuration(d);
                startCountdown();
              } else if (event.data === S.ENDED) {
                finishRef.current();
              }
            },
            onError: () => {
              if (!cancelled) finishRef.current();
            },
          },
        });
        playerRef.current = player;

        progressTimer = window.setInterval(() => {
          const p = playerRef.current;
          if (!p) return;
          try {
            const t = p.getCurrentTime?.() || 0;
            const d = p.getDuration?.() || 0;
            setAdElapsed(t);
            if (d > 0) setAdDuration(d);
          } catch {
            // Ignore polling glitch during teardown
          }
        }, 400);
      })
      .catch(() => {
        if (!cancelled) finishRef.current();
      });

    return () => {
      cancelled = true;
      if (countdownTimer) window.clearInterval(countdownTimer);
      if (progressTimer) window.clearInterval(progressTimer);
      if (stallTimer) window.clearTimeout(stallTimer);
      if (autoplayFallbackTimer) window.clearTimeout(autoplayFallbackTimer);
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore cleanup errors
      }
      playerRef.current = null;
    };
  }, [adVideoId, skipSeconds]);

  const progressPct = adDuration > 0 ? (adElapsed / adDuration) * 100 : 0;

  return (
    <div
      role="region"
      aria-label="ভিডিও বিজ্ঞাপন"
      className="absolute inset-0 z-[45] bg-black overflow-hidden select-none"
    >
      <div
        ref={mountRef}
        className="pointer-events-none absolute inset-0 w-full h-full [&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:w-full [&_iframe]:h-full [&_iframe]:border-0 [&_iframe]:block"
      />
      <div className="absolute inset-0 z-10 bg-transparent" />

      {needsTapToPlay && !isPlaying && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/55">
          <button
            type="button"
            onClick={() => {
              const p = playerRef.current;
              if (!p) return;
              try {
                p.unMute();
                p.playVideo();
                setIsMuted(false);
                setNeedsTapToPlay(false);
              } catch {
                // Ignore
              }
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 shadow-2xl cursor-pointer"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            বিজ্ঞাপন চালু করুন
          </button>
        </div>
      )}

      <AdTopBar
        remainingDuration={adDuration > 0 ? adDuration - adElapsed : null}
        clickUrl={clickUrl}
      />
      <AdBottomBar
        showMute
        isMuted={isMuted}
        onToggleMute={() => {
          const p = playerRef.current;
          if (!p) return;
          if (isMuted) {
            p.unMute();
            setIsMuted(false);
          } else {
            p.mute();
            setIsMuted(true);
          }
        }}
        remainingSkip={remainingSkip}
        onSkip={onFinish}
        progressPct={progressPct}
      />
    </div>
  );
}

/* ───────────────────────── Gallery / Direct Video Ad Stage ───────────────────────── */

function NativeVideoAdStage({
  src,
  loading,
  title,
  clickUrl,
  skipSeconds,
  onFinish,
}: {
  src: string;
  loading: boolean;
  title: string;
  clickUrl: string;
  skipSeconds: number;
  onFinish: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const countdownStartedRef = useRef(false);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  const [isPlaying, setIsPlaying] = useState(false);
  const [needsTapToPlay, setNeedsTapToPlay] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [remainingSkip, setRemainingSkip] = useState(skipSeconds);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    let countdownTimer: number | null = null;
    countdownStartedRef.current = false;
    setRemainingSkip(skipSeconds);
    setElapsed(0);
    setDuration(0);

    const startCountdown = () => {
      if (countdownStartedRef.current || cancelled) return;
      countdownStartedRef.current = true;
      countdownTimer = window.setInterval(() => {
        setRemainingSkip((prev) => {
          if (prev <= 1) {
            if (countdownTimer) {
              window.clearInterval(countdownTimer);
              countdownTimer = null;
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    };

    const stallTimer = window.setTimeout(startCountdown, 3000);

    const video = videoRef.current;
    if (video) {
      video.play().then(() => {
        if (!cancelled) {
          setIsPlaying(true);
          startCountdown();
        }
      }).catch(() => {
        if (!cancelled) {
          video.muted = true;
          setIsMuted(true);
          video.play().then(() => {
            if (!cancelled) {
              setIsPlaying(true);
              startCountdown();
            }
          }).catch(() => {
            if (!cancelled) setNeedsTapToPlay(true);
          });
        }
      });
    }

    return () => {
      cancelled = true;
      window.clearTimeout(stallTimer);
      if (countdownTimer) window.clearInterval(countdownTimer);
    };
  }, [src, skipSeconds]);

  const progressPct = duration > 0 ? (elapsed / duration) * 100 : 0;

  return (
    <div
      role="region"
      aria-label="ভিডিও বিজ্ঞাপন"
      className="absolute inset-0 z-[45] bg-black overflow-hidden select-none"
    >
      {loading || !src ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-9 h-9 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <video
          ref={videoRef}
          src={src}
          playsInline
          autoPlay
          controls={false}
          onLoadedMetadata={(e) => {
            if (Number.isFinite(e.currentTarget.duration)) {
              setDuration(e.currentTarget.duration);
            }
          }}
          onTimeUpdate={(e) => {
            setElapsed(e.currentTarget.currentTime || 0);
            if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
              setDuration(e.currentTarget.duration);
            }
          }}
          onEnded={() => finishRef.current()}
          onError={() => finishRef.current()}
          className="w-full h-full object-contain bg-black"
        />
      )}

      {needsTapToPlay && !isPlaying && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/55">
          <button
            type="button"
            onClick={() => {
              const v = videoRef.current;
              if (!v) return;
              v.muted = false;
              setIsMuted(false);
              v.play().then(() => {
                setIsPlaying(true);
                setNeedsTapToPlay(false);
              }).catch(() => {});
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 shadow-2xl cursor-pointer"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            বিজ্ঞাপন চালু করুন
          </button>
        </div>
      )}

      <AdTopBar
        remainingDuration={duration > 0 ? duration - elapsed : null}
        title={title}
        clickUrl={clickUrl}
      />
      <AdBottomBar
        showMute
        isMuted={isMuted}
        onToggleMute={() => {
          const v = videoRef.current;
          if (!v) return;
          v.muted = !v.muted;
          setIsMuted(v.muted);
        }}
        remainingSkip={remainingSkip}
        onSkip={onFinish}
        progressPct={progressPct}
      />
    </div>
  );
}

/* ───────────────────────── Image & Sandboxed HTML Ad Stage ───────────────────────── */

function ImageOrHtmlAdStage({
  mode,
  imageSrc,
  loading,
  title,
  clickUrl,
  htmlCode,
  durationSeconds,
  skipSeconds,
  onFinish,
}: {
  mode: 'image' | 'html';
  imageSrc: string;
  loading: boolean;
  title: string;
  clickUrl: string;
  htmlCode: string;
  durationSeconds: number;
  skipSeconds: number;
  onFinish: () => void;
}) {
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  const totalSec = Math.max(5, Math.min(120, Math.floor(durationSeconds || 15)));
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (loading) return;
    setElapsed(0);
    const start = Date.now();
    const timer = window.setInterval(() => {
      const next = (Date.now() - start) / 1000;
      setElapsed(next);
      if (next >= totalSec) {
        window.clearInterval(timer);
        finishRef.current();
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [loading, totalSec]);

  const remainingSkip = Math.max(0, Math.ceil(skipSeconds - elapsed));
  const safeClick = clickUrl && isSafeHttpUrl(clickUrl) ? clickUrl : '';
  const progressPct = (elapsed / totalSec) * 100;

  return (
    <div
      role="region"
      aria-label="বিজ্ঞাপন"
      className="absolute inset-0 z-[45] bg-[#07090F] overflow-hidden select-none"
    >
      {mode === 'image' ? (
        loading || !imageSrc ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-9 h-9 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
            {/* Soft blurred fill so portrait/4:3 images stay uncropped and elegant */}
            <img
              src={imageSrc}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-40"
            />
            {safeClick ? (
              <a
                href={safeClick}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="relative z-10 w-full h-full flex items-center justify-center"
              >
                <img
                  src={imageSrc}
                  alt={title || 'বিজ্ঞাপন'}
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-full object-contain"
                />
              </a>
            ) : (
              <img
                src={imageSrc}
                alt={title || 'বিজ্ঞাপন'}
                referrerPolicy="no-referrer"
                className="relative z-10 max-w-full max-h-full object-contain"
              />
            )}
          </div>
        )
      ) : (
        /* Strictly sandboxed iframe WITHOUT allow-same-origin to isolate custom HTML ads */
        <iframe
          title={title || 'কাস্টম HTML বিজ্ঞাপন'}
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
          referrerPolicy="no-referrer"
          srcDoc={wrapHtmlAdDocument(htmlCode)}
          className="w-full h-full border-0 bg-[#07090F]"
        />
      )}

      <AdTopBar
        remainingDuration={totalSec - elapsed}
        title={title}
        clickUrl={clickUrl}
      />
      <AdBottomBar
        showMute={false}
        isMuted={false}
        remainingSkip={remainingSkip}
        onSkip={onFinish}
        progressPct={progressPct}
      />
    </div>
  );
}
