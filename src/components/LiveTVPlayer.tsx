import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GangchilLoader } from './GangchilLoader';
import Hls from 'hls.js';
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  Radio,
  RotateCw,
  Tv,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  resolveChannelSources,
  type LiveChannel,
} from '../data/liveChannels';
import type { AdItem } from '../types/movie';
import { buildActiveAdPlaylist, pickNextSerialAd } from '../utils/adMedia';
import type { VideoAdConfig } from './YouTubeCustomPlayer';
import { VideoAdOverlay } from './VideoAdOverlay';

interface LiveTVPlayerProps {
  channel: LiveChannel;
  relatedChannels: LiveChannel[];
  categoryLabel: string;
  videoAds?: VideoAdConfig;
  onClose: () => void;
  onSelectChannel: (channel: LiveChannel) => void;
}

/**
 * Full-screen/modal 16:9 Live TV player using hls.js with silent multi-source failover,
 * 5-second auto-hiding controls, mobile landscape auto-fullscreen, and the exact same
 * mid-roll YouTube video ad playlist used by movie playback.
 * Stream URLs are decoded strictly in memory and never exposed in the DOM or UI copy.
 */
export function LiveTVPlayer({
  channel,
  relatedChannels,
  categoryLabel,
  videoAds,
  onClose,
  onSelectChannel,
}: LiveTVPlayerProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const controlsTimerRef = useRef<number | null>(null);
  const stallTimerRef = useRef<number | null>(null);
  const adTickTimerRef = useRef<number | null>(null);
  const watchedSinceAdRef = useRef(0);
  const lastTickRef = useRef<number | null>(null);
  const sourcesRef = useRef<string[]>([]);

  const adPlaylist = useMemo(() => {
    if (!videoAds?.enabled) return [];
    return buildActiveAdPlaylist(videoAds.items, videoAds.urls);
  }, [videoAds]);

  const adIntervalSeconds = Math.max(
    60,
    Math.min(7200, Math.floor((videoAds?.intervalMinutes ?? 10) * 60))
  );
  const adSkipSeconds = Math.max(
    1,
    Math.min(60, Math.floor(videoAds?.skipSeconds ?? 5))
  );

  const [sourceIndex, setSourceIndex] = useState(0);
  const [retryToken, setRetryToken] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [needsTapToPlay, setNeedsTapToPlay] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isPseudoFullscreen, setIsPseudoFullscreen] = useState(false);
  const [activeAd, setActiveAd] = useState<{ item: AdItem; key: number } | null>(null);
  const [logoFailed, setLogoFailed] = useState(false);
  const [streamQualityLabel, setStreamQualityLabel] = useState<string>('HD');

  const isPlayingRef = useRef(false);
  const activeAdRef = useRef(activeAd);
  const preRollShownRef = useRef(false);
  const adPlaylistRef = useRef(adPlaylist);
  isPlayingRef.current = isPlaying;
  activeAdRef.current = activeAd;
  adPlaylistRef.current = adPlaylist;

  const isFullscreen = isNativeFullscreen || isPseudoFullscreen;

  const clearStallTimer = useCallback(() => {
    if (stallTimerRef.current) {
      window.clearTimeout(stallTimerRef.current);
      stallTimerRef.current = null;
    }
  }, []);

  const scheduleHideControls = useCallback(() => {
    if (controlsTimerRef.current) {
      window.clearTimeout(controlsTimerRef.current);
      controlsTimerRef.current = null;
    }
    controlsTimerRef.current = window.setTimeout(() => {
      if (isPlayingRef.current && !activeAdRef.current) {
        setShowControls(false);
      }
    }, 5000);
  }, []);

  const wakeControls = useCallback(() => {
    setShowControls(true);
    if (controlsTimerRef.current) {
      window.clearTimeout(controlsTimerRef.current);
      controlsTimerRef.current = null;
    }
    if (isPlayingRef.current) {
      scheduleHideControls();
    }
  }, [scheduleHideControls]);

  // Decode sources strictly in memory on channel switch
  useEffect(() => {
    sourcesRef.current = resolveChannelSources(channel);
    setSourceIndex(0);
    setRetryToken(0);
    setIsOffline(sourcesRef.current.length === 0);
    setIsLoading(sourcesRef.current.length > 0);
    setIsPlaying(false);
    setNeedsTapToPlay(false);
    setLogoFailed(false);
    setShowControls(true);
    watchedSinceAdRef.current = 0;
    lastTickRef.current = null;
    preRollShownRef.current = false;
    if (adPlaylistRef.current.length > 0 && sourcesRef.current.length > 0) {
      const startAd = pickNextSerialAd(adPlaylistRef.current);
      if (startAd) {
        preRollShownRef.current = true;
        setActiveAd({ item: startAd, key: Date.now() });
      } else {
        setActiveAd(null);
      }
    } else {
      setActiveAd(null);
    }
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [channel]);

  // Escape & body scroll lock
  useEffect(() => {
    const orig = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isPseudoFullscreen) {
          setIsPseudoFullscreen(false);
        } else if (!document.fullscreenElement) {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = orig;
      window.removeEventListener('keydown', onKey);
    };
  }, [isPseudoFullscreen, onClose]);

  useEffect(() => {
    const onFs = () => {
      const active = Boolean(document.fullscreenElement);
      setIsNativeFullscreen(active);
      if (!active) setIsPseudoFullscreen(false);
    };
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Auto-fullscreen when rotating mobile device to landscape
  useEffect(() => {
    const mql = window.matchMedia('(orientation: landscape)');
    const handleOrientation = () => {
      const isMobileLike =
        window.matchMedia('(pointer: coarse)').matches ||
        Math.min(window.innerWidth, window.innerHeight) <= 640;
      if (!isMobileLike) return;
      const el = stageRef.current;
      if (!el) return;

      if (mql.matches) {
        if (!document.fullscreenElement) {
          const req = el.requestFullscreen?.();
          if (req && typeof req.catch === 'function') {
            req.catch(() => setIsPseudoFullscreen(true));
          } else if (!document.fullscreenElement) {
            setIsPseudoFullscreen(true);
          }
        }
      } else {
        setIsPseudoFullscreen(false);
        if (document.fullscreenElement === el) {
          document.exitFullscreen?.().catch(() => {});
        }
      }
    };

    window.addEventListener('orientationchange', handleOrientation);
    window.screen?.orientation?.addEventListener?.('change', handleOrientation);
    mql.addEventListener?.('change', handleOrientation);
    return () => {
      window.removeEventListener('orientationchange', handleOrientation);
      window.screen?.orientation?.removeEventListener?.('change', handleOrientation);
      mql.removeEventListener?.('change', handleOrientation);
    };
  }, []);

  const tryNextSource = useCallback(() => {
    clearStallTimer();
    setSourceIndex((prev) => {
      const next = prev + 1;
      if (next < sourcesRef.current.length) {
        setIsLoading(true);
        return next;
      }
      setIsLoading(false);
      setIsPlaying(false);
      setIsOffline(true);
      return prev;
    });
  }, [clearStallTimer]);

  // Attach HLS stream and auto-play
  useEffect(() => {
    const video = videoRef.current;
    const sources = sourcesRef.current;
    const currentUrl = sources[sourceIndex];
    if (!video || !currentUrl || isOffline) return;

    let cancelled = false;
    setIsLoading(true);
    setNeedsTapToPlay(false);

    const attemptAutoPlay = () => {
      if (cancelled || activeAdRef.current) return;
      const p = video.play();
      if (p && typeof p.catch === 'function') {
        p.then(() => {
          if (!cancelled) {
            setNeedsTapToPlay(false);
          }
        }).catch(() => {
          if (!cancelled) {
            // Try muted autoplay as a smooth fallback on strict mobile browsers
            video.muted = true;
            setIsMuted(true);
            video.play().catch(() => {
              if (!cancelled) setNeedsTapToPlay(true);
            });
          }
        });
      }
    };

    // Destroy previous instance
    if (hlsRef.current) {
      try {
        hlsRef.current.destroy();
      } catch {
        // Ignore teardown glitch
      }
      hlsRef.current = null;
    }

    clearStallTimer();
    stallTimerRef.current = window.setTimeout(() => {
      if (!cancelled && video.readyState < 2) {
        tryNextSource();
      }
    }, 10000);

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        capLevelToPlayerSize: false,
        abrEwmaDefaultEstimate: 5_000_000,
        manifestLoadingTimeOut: 9000,
        manifestLoadingMaxRetry: 1,
        levelLoadingTimeOut: 9000,
        fragLoadingTimeOut: 12000,
        backBufferLength: 30,
      });
      hlsRef.current = hls;

      hls.on(Hls.Events.MANIFEST_PARSED, (_evt, data) => {
        if (cancelled) return;
        const levels = data?.levels || hls.levels || [];
        if (levels.length > 0) {
          let bestIdx = -1;
          let bestScore = -1;
          levels.forEach((lvl, idx) => {
            const h = lvl.height || 0;
            const br = lvl.bitrate || 0;
            const score = h * 1_000_000 + br;
            if (score > bestScore) {
              bestScore = score;
              bestIdx = idx;
            }
          });
          if (bestIdx >= 0) {
            hls.startLevel = bestIdx;
            hls.nextLoadLevel = bestIdx;
            const bestH = levels[bestIdx]?.height || 0;
            if (bestH >= 2160) setStreamQualityLabel('4K UHD');
            else if (bestH >= 1080) setStreamQualityLabel('Full HD');
            else if (bestH >= 720) setStreamQualityLabel('HD');
            else setStreamQualityLabel('HD');
          }
        }
        attemptAutoPlay();
      });

      hls.on(Hls.Events.ERROR, (_evt, data) => {
        if (cancelled) return;
        if (data.fatal) {
          if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            try {
              hls.recoverMediaError();
              return;
            } catch {
              // Fall through to backup source
            }
          }
          hls.destroy();
          if (hlsRef.current === hls) hlsRef.current = null;
          tryNextSource();
        }
      });

      hls.loadSource(currentUrl);
      hls.attachMedia(video);
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = currentUrl;
      video.load();
      attemptAutoPlay();
    } else {
      setIsLoading(false);
      setIsOffline(true);
    }

    return () => {
      cancelled = true;
      clearStallTimer();
      if (hlsRef.current) {
        try {
          hlsRef.current.destroy();
        } catch {
          // Ignore teardown glitch
        }
        hlsRef.current = null;
      }
      video.removeAttribute('src');
    };
  }, [channel, sourceIndex, retryToken, isOffline, clearStallTimer, tryNextSource]);

  // Mid-roll multi-format ad scheduler during active live playback
  useEffect(() => {
    if (!isPlaying || activeAd || adPlaylist.length === 0) {
      lastTickRef.current = null;
      if (adTickTimerRef.current) {
        window.clearInterval(adTickTimerRef.current);
        adTickTimerRef.current = null;
      }
      return;
    }

    lastTickRef.current = Date.now();
    adTickTimerRef.current = window.setInterval(() => {
      const now = Date.now();
      const prev = lastTickRef.current ?? now;
      lastTickRef.current = now;
      const delta = Math.min(2, Math.max(0, (now - prev) / 1000));
      watchedSinceAdRef.current += delta;

      if (watchedSinceAdRef.current >= adIntervalSeconds) {
        watchedSinceAdRef.current = 0;
        lastTickRef.current = null;
        const nextItem = pickNextSerialAd(adPlaylist);
        if (nextItem) {
          const video = videoRef.current;
          if (video) {
            video.pause();
          }
          setActiveAd({ item: nextItem, key: now });
        }
      }
    }, 500);

    return () => {
      if (adTickTimerRef.current) {
        window.clearInterval(adTickTimerRef.current);
        adTickTimerRef.current = null;
      }
    };
  }, [isPlaying, activeAd, adPlaylist, adIntervalSeconds]);

  const handleAdFinish = useCallback(() => {
    setActiveAd(null);
    watchedSinceAdRef.current = 0;
    lastTickRef.current = null;
    try {
      hlsRef.current?.startLoad(-1);
    } catch {
      // Ignore if native HLS
    }
    const video = videoRef.current;
    if (video) {
      video.play().catch(() => {
        setNeedsTapToPlay(true);
      });
    }
    scheduleHideControls();
  }, [scheduleHideControls]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video || isOffline || activeAd) return;
    if (video.paused) {
      video.play().catch(() => setNeedsTapToPlay(true));
      wakeControls();
    } else {
      video.pause();
      setShowControls(true);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.muted || volume === 0) {
      video.muted = false;
      const next = volume > 0 ? volume : 0.85;
      video.volume = next;
      setVolume(next);
      setIsMuted(false);
    } else {
      video.muted = true;
      setIsMuted(true);
    }
  };

  const handleVolumeChange = (next: number) => {
    const video = videoRef.current;
    setVolume(next);
    if (!video) return;
    video.volume = next;
    if (next === 0) {
      video.muted = true;
      setIsMuted(true);
    } else {
      video.muted = false;
      setIsMuted(false);
    }
  };

  const toggleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    if (isPseudoFullscreen) {
      setIsPseudoFullscreen(false);
      return;
    }
    if (!document.fullscreenElement) {
      try {
        await el.requestFullscreen?.();
      } catch {
        setIsPseudoFullscreen(true);
      }
    } else {
      await document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleManualRetry = () => {
    setSourceIndex(0);
    setIsOffline(sourcesRef.current.length === 0);
    setRetryToken((n) => n + 1);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={channel.name}
      className="fixed inset-0 z-50 bg-[#04061A]/72 backdrop-blur-xl flex flex-col overflow-hidden"
    >
      {/* Fixed / non-scrolling larger Live TV player area */}
      <div className="shrink-0 w-full bg-gradient-to-b from-[#070926]/82 via-[#05061C]/72 to-[#040516]/62 border-b border-indigo-300/20">
        <div className="w-full max-w-[1360px] mx-auto px-2 sm:px-5 pt-2.5 pb-3 sm:pt-4 sm:pb-4">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-white/[0.92] border border-white/15 flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
              {channel.logo && !logoFailed ? (
                <img
                  src={channel.logo}
                  alt={channel.name}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <Tv className="w-5 h-5 text-slate-700" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-bold text-white truncate">
                {channel.name}
              </h2>
              <p className="text-xs text-slate-400 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
                  <Radio className="w-3.5 h-3.5" />
                  সরাসরি
                </span>
                <span aria-hidden="true">·</span>
                <span>{categoryLabel}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="লাইভ প্লেয়ার বন্ধ করুন"
            className="w-10 h-10 rounded-lg glass-subtle inline-flex items-center justify-center text-white hover:bg-white/15 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Exact 16:9 Live TV Player Stage */}
        <div
          ref={stageRef}
          onMouseEnter={wakeControls}
          onMouseMove={wakeControls}
          onTouchStart={wakeControls}
          onMouseLeave={() => {
            if (controlsTimerRef.current) {
              window.clearTimeout(controlsTimerRef.current);
              controlsTimerRef.current = null;
            }
            if (isPlaying && !activeAd) setShowControls(false);
          }}
          className={
            isPseudoFullscreen
              ? 'fixed inset-0 z-[100] w-screen h-[100dvh] bg-black overflow-hidden select-none'
              : 'relative w-full mx-auto aspect-video max-h-[78dvh] rounded-xl sm:rounded-2xl overflow-hidden bg-black border border-indigo-300/25 shadow-[0_0_55px_-12px_rgba(99,102,241,0.38),0_26px_90px_rgba(0,0,0,0.8)] select-none'
          }
        >
          <video
            ref={videoRef}
            playsInline
            autoPlay
            controls={false}
            disablePictureInPicture={false}
            onPlaying={() => {
              if (activeAdRef.current) {
                videoRef.current?.pause();
                return;
              }
              if (!preRollShownRef.current && adPlaylistRef.current.length > 0) {
                const startAd = pickNextSerialAd(adPlaylistRef.current);
                if (startAd) {
                  preRollShownRef.current = true;
                  watchedSinceAdRef.current = 0;
                  lastTickRef.current = null;
                  videoRef.current?.pause();
                  setIsLoading(false);
                  setIsPlaying(false);
                  setActiveAd({ item: startAd, key: Date.now() });
                  return;
                }
              }
              clearStallTimer();
              setIsLoading(false);
              setIsPlaying(true);
              setIsOffline(false);
              setNeedsTapToPlay(false);
              scheduleHideControls();
            }}
            onWaiting={() => {
              if (!activeAd) setIsLoading(true);
            }}
            onPause={() => {
              setIsPlaying(false);
              setShowControls(true);
            }}
            onError={() => {
              if (!activeAd && !isOffline) {
                tryNextSource();
              }
            }}
            onClick={togglePlay}
            className="w-full h-full object-contain bg-black cursor-pointer"
          />

          {/* Top floating title bar (no dark shadow overlay) */}
          <div
            className={`pointer-events-none absolute top-0 inset-x-0 z-20 px-4 pt-3 flex items-start justify-between gap-3 transition-opacity duration-200 ${
              showControls || isLoading || isOffline ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-white truncate drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]">
                {channel.name}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="inline-flex items-center px-1.5 py-0.5 rounded border border-white/35 text-[10px] font-semibold tracking-wider text-amber-300 drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]">
                {streamQualityLabel}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-600/90 text-[11px] font-semibold text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]">
                লাইভ
              </span>
            </div>
          </div>

          {/* Animated Gangchil logo loader (no dark dim overlay) */}
          {isLoading && !isOffline && !activeAd && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
              <GangchilLoader label="চ্যানেল চালু হচ্ছে..." />
            </div>
          )}

          {/* Tap-to-play fallback if browser blocks autoplay */}
          {needsTapToPlay && !isPlaying && !isOffline && !activeAd && (
            <div className="absolute inset-0 z-[25] flex items-center justify-center bg-black/55">
              <button
                type="button"
                onClick={() => {
                  const v = videoRef.current;
                  if (!v) return;
                  v.muted = false;
                  setIsMuted(false);
                  v.play().catch(() => {});
                  setNeedsTapToPlay(false);
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 shadow-2xl"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                লাইভ চালু করুন
              </button>
            </div>
          )}

          {/* Offline message (never shows stream URLs or domains) */}
          {isOffline && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#07090F]/95 p-6 text-center">
              <div className="max-w-sm space-y-3">
                <div className="w-12 h-12 rounded-xl bg-white/[0.06] inline-flex items-center justify-center text-slate-300 mx-auto">
                  <Tv className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-white">
                  এই চ্যানেলটি এখন অফলাইন আছে
                </p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন অথবা নিচ থেকে অন্য একটি চ্যানেল বেছে নিন।
                </p>
                <button
                  type="button"
                  onClick={handleManualRetry}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 transition-colors"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  আবার চেষ্টা করুন
                </button>
              </div>
            </div>
          )}

          {/* Controls Bar (auto-hides after 5s, no dark shadow scrim) */}
          <div
            className={`absolute bottom-0 inset-x-0 z-30 px-3 sm:px-5 pt-6 pb-3 transition-opacity duration-200 drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)] ${
              showControls || !isPlaying
                ? 'opacity-100'
                : 'opacity-0 pointer-events-none'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-white">
              <div className="flex items-center gap-1.5 sm:gap-2.5">
                <button
                  type="button"
                  disabled={isOffline}
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'পজ' : 'প্লে'}
                  className="w-9 h-9 rounded-lg hover:bg-white/10 inline-flex items-center justify-center disabled:opacity-40"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-white" />
                  ) : (
                    <Play className="w-4 h-4 fill-white" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'সাউন্ড চালু' : 'মিউট'}
                  className="w-9 h-9 rounded-lg hover:bg-white/10 inline-flex items-center justify-center"
                >
                  {isMuted ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>

                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  aria-label="ভলিউম"
                  className="w-14 sm:w-20 h-1 accent-amber-500 cursor-pointer"
                />

                <span className="text-xs text-amber-300 font-medium ml-1 whitespace-nowrap">
                  সরাসরি সম্প্রচার
                </span>
              </div>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="ফুলস্ক্রিন"
                className="w-9 h-9 rounded-lg hover:bg-white/10 inline-flex items-center justify-center"
              >
                {isFullscreen ? (
                  <Minimize className="w-4 h-4" />
                ) : (
                  <Maximize className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Shared mid-roll multi-format ad overlay (YouTube, image, video, or sandboxed HTML) */}
          {activeAd && (
            <VideoAdOverlay
              key={activeAd.key}
              adItem={activeAd.item}
              skipSeconds={adSkipSeconds}
              onFinish={handleAdFinish}
            />
          )}
        </div>

        </div>
      </div>

      {/* Independently scrollable channel list below the fixed player */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain"
      >
        <div className="w-full max-w-[1120px] mx-auto px-3 sm:px-6 py-5 sm:py-6">
          {relatedChannels.length > 0 && (
            <section>
              <h3 className="text-sm sm:text-base font-semibold text-white mb-4">
                {categoryLabel} ক্যাটাগরির আরও চ্যানেল
              </h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3">
                {relatedChannels.slice(0, 12).map((ch) => (
                  <QuickChannelTile
                    key={ch.id}
                    channel={ch}
                    active={ch.id === channel.id}
                    onClick={() => onSelectChannel(ch)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function QuickChannelTile({
  channel,
  active,
  onClick,
}: {
  channel: LiveChannel;
  active: boolean;
  onClick: () => void;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex flex-col items-center gap-2 p-3 rounded-xl border text-center transition-colors ${
        active
          ? 'bg-amber-500/15 border-amber-500/50'
          : 'bg-white/[0.03] border-white/[0.07] hover:bg-white/[0.07] hover:border-amber-500/35'
      }`}
    >
      <div className="w-full h-12 rounded-lg bg-white/[0.92] flex items-center justify-center p-2 overflow-hidden">
        {channel.logo && !failed ? (
          <img
            src={channel.logo}
            alt={channel.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="max-w-full max-h-full object-contain"
          />
        ) : (
          <span className="text-xs font-bold text-slate-800 line-clamp-1">
            {channel.name.slice(0, 2).toUpperCase()}
          </span>
        )}
      </div>
      <span className="text-xs font-medium text-slate-100 group-hover:text-amber-300 line-clamp-1 w-full">
        {channel.name}
      </span>
    </button>
  );
}
