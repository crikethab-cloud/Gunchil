import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GangchilLoader } from './GangchilLoader';
import {
  Check,
  Gauge,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AdItem } from '../types/movie';
import { buildActiveAdPlaylist, pickNextSerialAd } from '../utils/adMedia';
import { formatTime, getSavedProgress, saveProgress, toBanglaDigits } from '../utils/sanitize';
import { loadYouTubeIframeApi, type YTPlayerInstance } from '../utils/youtubeApi';
import { SmartImage } from './SmartImage';
import { VideoAdOverlay } from './VideoAdOverlay';

export interface VideoAdConfig {
  enabled: boolean;
  urls: string[];
  items?: AdItem[];
  intervalMinutes: number;
  skipSeconds: number;
}

interface YouTubeCustomPlayerProps {
  videoId: string;
  movieId: string;
  title: string;
  posterUrl: string;
  autoPlay?: boolean;
  videoAds?: VideoAdConfig;
  onErrorFallback?: () => void;
}

interface HudFeedback {
  id: number;
  kind: 'play' | 'pause' | 'back' | 'forward' | 'mute' | 'unmute' | 'speed';
  label: string;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];
const HD_PRIORITY = ['highres', 'hd2160', 'hd1440', 'hd1080', 'hd720'];

function formatQualityBadge(q?: string): string {
  switch (q) {
    case 'highres':
    case 'hd2160':
      return '4K UHD';
    case 'hd1440':
      return '2K QHD';
    case 'hd1080':
      return 'Full HD';
    case 'hd720':
      return 'HD 720p';
    default:
      return 'Full HD';
  }
}

function enforceHdPlayback(player: YTPlayerInstance): string | null {
  try {
    const levels = player.getAvailableQualityLevels?.() || [];
    const best =
      HD_PRIORITY.find((lvl) => levels.includes(lvl)) ||
      (levels.length > 0 ? levels[0] : 'hd1080');
    const minHd = levels.includes('hd1080')
      ? 'hd1080'
      : levels.includes('hd720')
      ? 'hd720'
      : best;
    player.setPlaybackQualityRange?.(minHd, best);
    player.setPlaybackQuality?.(best);
    return best;
  } catch {
    return null;
  }
}

/**
 * Standard cinema wrapper around YouTube's privacy-enhanced iframe API.
 * Features custom hover-preview scrubber, keyboard shortcuts, double-tap ±10s seek,
 * speed popover menu, auto-hiding controls & cursor (5s), mobile landscape auto-fullscreen,
 * subtle zoom eliminating side black bars, and serial multi-format mid-roll ads.
 */
export function YouTubeCustomPlayer({
  videoId,
  movieId,
  title,
  posterUrl,
  autoPlay = false,
  videoAds,
  onErrorFallback,
}: YouTubeCustomPlayerProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const speedMenuRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const controlsTimerRef = useRef<number | null>(null);
  const progressTimerRef = useRef<number | null>(null);
  const brandTimerRef = useRef<number | null>(null);
  const hudTimerRef = useRef<number | null>(null);
  const tapTimerRef = useRef<number | null>(null);
  const lastTapRef = useRef<{ time: number; zone: 'left' | 'center' | 'right' }>({
    time: 0,
    zone: 'center',
  });
  const brandTriggeredRef = useRef(false);
  const watchedSinceAdRef = useRef(0);
  const lastTickRef = useRef<number | null>(null);
  const movieResumeTimeRef = useRef(0);
  const preRollShownRef = useRef(false);
  const postRollShownRef = useRef(false);
  const playWhenReadyRef = useRef(false);

  const adPlaylist = useMemo(() => {
    if (!videoAds?.enabled) return [];
    return buildActiveAdPlaylist(videoAds.items, videoAds.urls);
  }, [videoAds]);

  const adPlaylistRef = useRef(adPlaylist);
  adPlaylistRef.current = adPlaylist;

  const adIntervalSeconds = Math.max(
    60,
    Math.min(7200, Math.floor((videoAds?.intervalMinutes ?? 10) * 60))
  );
  const adSkipSeconds = Math.max(
    1,
    Math.min(60, Math.floor(videoAds?.skipSeconds ?? 5))
  );

  const [activeAd, setActiveAd] = useState<{
    item: AdItem;
    key: number;
    phase: 'preroll' | 'midroll' | 'postroll';
  } | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [ready, setReady] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [showStartBrand, setShowStartBrand] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [speedOpen, setSpeedOpen] = useState(false);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [hoverRatio, setHoverRatio] = useState<number | null>(null);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isPseudoFullscreen, setIsPseudoFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [resumePrompt, setResumePrompt] = useState(0);
  const [loadError, setLoadError] = useState('');
  const [hud, setHud] = useState<HudFeedback | null>(null);
  const [activeQualityLabel, setActiveQualityLabel] = useState('Full HD');

  const isPlayingRef = useRef(false);
  const hasStartedRef = useRef(false);
  const readyRef = useRef(false);
  const activeAdRef = useRef(activeAd);
  const speedOpenRef = useRef(speedOpen);
  const isScrubbingRef = useRef(isScrubbing);
  isPlayingRef.current = isPlaying;
  hasStartedRef.current = hasStarted;
  readyRef.current = ready;
  activeAdRef.current = activeAd;
  speedOpenRef.current = speedOpen;
  isScrubbingRef.current = isScrubbing;

  const isFullscreen = isNativeFullscreen || isPseudoFullscreen;
  const effectiveVolume = isMuted ? 0 : volume;
  const progressPct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const triggerHud = useCallback((kind: HudFeedback['kind'], label: string) => {
    if (hudTimerRef.current) {
      window.clearTimeout(hudTimerRef.current);
    }
    setHud({ id: Date.now(), kind, label });
    hudTimerRef.current = window.setTimeout(() => {
      setHud(null);
    }, 680);
  }, []);

  const scheduleHideControls = useCallback(() => {
    if (controlsTimerRef.current) {
      window.clearTimeout(controlsTimerRef.current);
      controlsTimerRef.current = null;
    }
    controlsTimerRef.current = window.setTimeout(() => {
      if (isPlayingRef.current && !speedOpenRef.current && !isScrubbingRef.current) {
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
    if (isPlayingRef.current && !speedOpenRef.current && !isScrubbingRef.current) {
      scheduleHideControls();
    }
  }, [scheduleHideControls]);

  // Close speed menu when clicking outside
  useEffect(() => {
    if (!speedOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (speedMenuRef.current && !speedMenuRef.current.contains(e.target as Node)) {
        setSpeedOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [speedOpen]);

  useEffect(() => {
    const onFs = () => {
      const active = Boolean(document.fullscreenElement);
      setIsNativeFullscreen(active);
      if (!active) {
        setIsPseudoFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Auto-enter fullscreen on mobile landscape rotation (with CSS fallback if OS blocks API)
  useEffect(() => {
    const mql = window.matchMedia('(orientation: landscape)');

    const handleOrientation = () => {
      const isMobileLike =
        window.matchMedia('(pointer: coarse)').matches ||
        Math.min(window.innerWidth, window.innerHeight) <= 640;
      if (!isMobileLike) return;

      const el = wrapperRef.current;
      if (!el) return;

      if (mql.matches && (isPlayingRef.current || hasStartedRef.current)) {
        if (!document.fullscreenElement) {
          const req = (
            el as HTMLDivElement & {
              webkitRequestFullscreen?: () => Promise<void> | void;
            }
          ).requestFullscreen
            ? el.requestFullscreen()
            : (
                el as HTMLDivElement & {
                  webkitRequestFullscreen?: () => Promise<void> | void;
                }
              ).webkitRequestFullscreen?.();

          if (req && typeof (req as Promise<void>).catch === 'function') {
            (req as Promise<void>).catch(() => {
              setIsPseudoFullscreen(true);
            });
          } else if (!document.fullscreenElement) {
            setIsPseudoFullscreen(true);
          }
        }
      } else if (!mql.matches) {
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

  // Sync Escape key exit when pseudo-fullscreen is active on mobile
  useEffect(() => {
    if (!isPseudoFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsPseudoFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isPseudoFullscreen]);

  // Cleanup ephemeral UI timers on unmount
  useEffect(() => {
    return () => {
      if (hudTimerRef.current) window.clearTimeout(hudTimerRef.current);
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    };
  }, []);

  // Initialize YouTube IFrame API player
  useEffect(() => {
    let cancelled = false;
    brandTriggeredRef.current = false;
    watchedSinceAdRef.current = 0;
    lastTickRef.current = null;
    movieResumeTimeRef.current = 0;
    preRollShownRef.current = false;
    postRollShownRef.current = false;
    playWhenReadyRef.current = false;
    setActiveAd(null);
    setReady(false);
    setHasStarted(false);
    setIsStarting(false);
    setIsPlaying(false);
    setIsPaused(false);
    setIsEnded(false);
    setIsBuffering(false);
    setShowStartBrand(false);
    setShowControls(true);
    setSpeedOpen(false);
    setCurrentTime(0);
    setDuration(0);
    setLoadError('');
    setResumePrompt(getSavedProgress(movieId));

    const mountNode = mountRef.current;
    if (!mountNode) return;
    mountNode.innerHTML = '';
    const innerTarget = document.createElement('div');
    mountNode.appendChild(innerTarget);

    let autoPlayFallbackTimer: number | null = null;
    const shouldStartWithPreRoll = autoPlay && adPlaylistRef.current.length > 0;
    if (shouldStartWithPreRoll) {
      const firstAd = pickNextSerialAd(adPlaylistRef.current);
      if (firstAd) {
        preRollShownRef.current = true;
        setActiveAd({ item: firstAd, key: Date.now(), phase: 'preroll' });
      }
    } else if (autoPlay) {
      setIsStarting(true);
    }

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled) return;
        const player = new YT.Player(innerTarget, {
          host: 'https://www.youtube-nocookie.com',
          width: '100%',
          height: '100%',
          videoId,
          playerVars: {
            autoplay: autoPlay && !preRollShownRef.current ? 1 : 0,
            controls: 0,
            rel: 0,
            modestbranding: 1,
            iv_load_policy: 3,
            disablekb: 1,
            fs: 0,
            playsinline: 1,
            cc_load_policy: 0,
            enablejsapi: 1,
            vq: 'hd1080',
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              playerRef.current = event.target;
              const bestQ = enforceHdPlayback(event.target);
              if (bestQ) setActiveQualityLabel(formatQualityBadge(bestQ));
              setDuration(event.target.getDuration() || 0);
              setReady(true);
              if (autoPlay && !activeAdRef.current) {
                const startAllowed = !playWhenReadyRef.current;
                if (preRollShownRef.current && startAllowed) {
                  // Pre-roll already completed before iframe finished initializing
                  try {
                    event.target.playVideo();
                  } catch {
                    setIsStarting(false);
                  }
                } else if (!preRollShownRef.current) {
                  if (adPlaylistRef.current.length > 0) {
                    const firstAd = pickNextSerialAd(adPlaylistRef.current);
                    if (firstAd) {
                      preRollShownRef.current = true;
                      setIsStarting(false);
                      setActiveAd({ item: firstAd, key: Date.now(), phase: 'preroll' });
                    }
                  } else {
                    try {
                      event.target.playVideo();
                    } catch {
                      setIsStarting(false);
                    }
                    autoPlayFallbackTimer = window.setTimeout(() => {
                      if (cancelled) return;
                      try {
                        const state = event.target.getPlayerState?.();
                        if (state !== YT.PlayerState.PLAYING && state !== YT.PlayerState.BUFFERING) {
                          setIsStarting(false);
                        }
                      } catch {
                        setIsStarting(false);
                      }
                    }, 2600);
                  }
                }
              } else if (playWhenReadyRef.current && !activeAdRef.current) {
                playWhenReadyRef.current = false;
                try {
                  event.target.playVideo();
                } catch {
                  setIsStarting(false);
                }
                autoPlayFallbackTimer = window.setTimeout(() => {
                  if (cancelled) return;
                  try {
                    const state = event.target.getPlayerState?.();
                    if (state !== YT.PlayerState.PLAYING && state !== YT.PlayerState.BUFFERING) {
                      setIsStarting(false);
                    }
                  } catch {
                    setIsStarting(false);
                  }
                }, 2600);
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              const S = YT.PlayerState;
              if (event.data === S.PLAYING) {
                // If an ad is active or pre-roll hasn't fired yet (e.g. ads loaded asynchronously), pause immediately
                if (activeAdRef.current) {
                  try {
                    event.target.pauseVideo();
                  } catch {
                    // Ignore pause error
                  }
                  return;
                }
                if (!preRollShownRef.current && adPlaylistRef.current.length > 0) {
                  const firstAd = pickNextSerialAd(adPlaylistRef.current);
                  if (firstAd) {
                    preRollShownRef.current = true;
                    setIsStarting(false);
                    setIsPlaying(false);
                    watchedSinceAdRef.current = 0;
                    lastTickRef.current = null;
                    try {
                      event.target.pauseVideo();
                    } catch {
                      // Ignore pause error
                    }
                    setActiveAd({ item: firstAd, key: Date.now(), phase: 'preroll' });
                    return;
                  }
                }
                setHasStarted(true);
                setIsStarting(false);
                setIsPlaying(true);
                setIsPaused(false);
                setIsEnded(false);
                setIsBuffering(false);
                if (!brandTriggeredRef.current) {
                  brandTriggeredRef.current = true;
                  setShowStartBrand(true);
                  if (brandTimerRef.current) {
                    window.clearTimeout(brandTimerRef.current);
                  }
                  brandTimerRef.current = window.setTimeout(() => {
                    setShowStartBrand(false);
                  }, 10000);
                }
                setShowControls(true);
                if (controlsTimerRef.current) {
                  window.clearTimeout(controlsTimerRef.current);
                }
                controlsTimerRef.current = window.setTimeout(() => {
                  if (!speedOpenRef.current && !isScrubbingRef.current) {
                    setShowControls(false);
                  }
                }, 5000);
                const bestQ = enforceHdPlayback(event.target);
                if (bestQ) setActiveQualityLabel(formatQualityBadge(bestQ));
                const d = event.target.getDuration?.() || 0;
                if (d > 0) setDuration(d);
              } else if (event.data === S.PAUSED) {
                setIsStarting(false);
                setIsPlaying(false);
                setIsPaused(true);
                setIsBuffering(false);
                setShowControls(true);
              } else if (event.data === S.BUFFERING) {
                enforceHdPlayback(event.target);
                setIsBuffering(true);
              } else if (event.data === S.ENDED) {
                setIsStarting(false);
                setIsPlaying(false);
                setIsPaused(false);
                setIsEnded(true);
                setIsBuffering(false);
                setShowStartBrand(false);
                setShowControls(true);
                saveProgress(movieId, 0, event.target.getDuration?.() || 0);
                // Show post-roll ad once at the end of the video
                if (!postRollShownRef.current && adPlaylistRef.current.length > 0) {
                  const endAd = pickNextSerialAd(adPlaylistRef.current);
                  if (endAd) {
                    postRollShownRef.current = true;
                    watchedSinceAdRef.current = 0;
                    lastTickRef.current = null;
                    setActiveAd({ item: endAd, key: Date.now(), phase: 'postroll' });
                  }
                }
              }
            },
            onError: () => {
              if (cancelled) return;
              setIsStarting(false);
              setLoadError(
                'ভিডিওটি চালু করা যায়নি। লিংকটি এম্বেড অনুমোদিত কি না যাচাই করুন অথবা সার্ভার ২ ব্যবহার করুন।'
              );
            },
          },
        });
        playerRef.current = player;
      })
      .catch(() => {
        if (!cancelled) {
          setIsStarting(false);
          setLoadError('ভিডিও প্লেয়ার লোড করা যায়নি। ইন্টারনেট সংযোগ যাচাই করুন।');
        }
      });

    return () => {
      cancelled = true;
      if (progressTimerRef.current) {
        window.clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
      if (controlsTimerRef.current) {
        window.clearTimeout(controlsTimerRef.current);
        controlsTimerRef.current = null;
      }
      if (brandTimerRef.current) {
        window.clearTimeout(brandTimerRef.current);
        brandTimerRef.current = null;
      }
      if (autoPlayFallbackTimer) {
        window.clearTimeout(autoPlayFallbackTimer);
        autoPlayFallbackTimer = null;
      }
      try {
        playerRef.current?.destroy();
      } catch {
        // Ignore cleanup errors
      }
      playerRef.current = null;
    };
  }, [videoId, movieId, autoPlay, reloadToken]);

  // Poll playback position for smooth custom seek bar, resume storage & serial mid-roll ad breaks
  useEffect(() => {
    if (!isPlaying || activeAd || isScrubbing) {
      lastTickRef.current = null;
      if (progressTimerRef.current) {
        window.clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
      return;
    }

    lastTickRef.current = Date.now();
    progressTimerRef.current = window.setInterval(() => {
      const p = playerRef.current;
      if (!p) return;
      try {
        const now = Date.now();
        const prevTick = lastTickRef.current ?? now;
        lastTickRef.current = now;
        const deltaSec = Math.min(2, Math.max(0, (now - prevTick) / 1000));

        const t = p.getCurrentTime() || 0;
        const d = p.getDuration() || 0;
        setCurrentTime(t);
        if (d > 0) {
          setDuration(d);
          if (Math.floor(t) % 5 === 0) {
            saveProgress(movieId, t, d);
          }
        }

        if (adPlaylist.length > 0) {
          watchedSinceAdRef.current += deltaSec;
          if (watchedSinceAdRef.current >= adIntervalSeconds) {
            watchedSinceAdRef.current = 0;
            lastTickRef.current = null;
            movieResumeTimeRef.current = t;
            const nextItem = pickNextSerialAd(adPlaylist);
            if (nextItem) {
              p.pauseVideo();
              setActiveAd({ item: nextItem, key: now, phase: 'midroll' });
            }
          }
        }
      } catch {
        // Ignore polling glitches during teardown
      }
    }, 300);

    return () => {
      if (progressTimerRef.current) {
        window.clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
    };
  }, [isPlaying, activeAd, isScrubbing, movieId, adPlaylist, adIntervalSeconds]);

  const handleAdFinish = useCallback(() => {
    const finishedPhase = activeAdRef.current?.phase;
    setActiveAd(null);
    watchedSinceAdRef.current = 0;
    lastTickRef.current = null;

    if (finishedPhase === 'postroll') {
      // Video has ended; keep it cleanly on the ended state without replaying
      setIsStarting(false);
      setIsPlaying(false);
      setIsPaused(false);
      setIsEnded(true);
      setShowControls(true);
      return;
    }

    const p = playerRef.current;
    if (!p || !readyRef.current) {
      if (finishedPhase === 'preroll') {
        playWhenReadyRef.current = true;
        setIsStarting(true);
      }
      return;
    }

    try {
      if (finishedPhase === 'midroll' && movieResumeTimeRef.current > 0) {
        p.seekTo(movieResumeTimeRef.current, true);
      } else if (finishedPhase === 'preroll') {
        setIsStarting(true);
      }
      p.playVideo();
      setShowControls(false);
    } catch {
      // Ignore resume glitches if modal closed
    }
  }, []);

  const togglePlay = useCallback(
    (showPulse = true) => {
      const p = playerRef.current;
      if (!p || !readyRef.current) return;
      if (isPlayingRef.current || isStarting) {
        p.pauseVideo();
        setIsStarting(false);
        setShowControls(true);
        if (showPulse) triggerHud('pause', 'পজ');
      } else {
        if (isEnded) {
          brandTriggeredRef.current = false;
          preRollShownRef.current = false;
          postRollShownRef.current = false;
          watchedSinceAdRef.current = 0;
          movieResumeTimeRef.current = 0;
          p.seekTo(0, true);
        }
        const startingFresh = !hasStartedRef.current || isEnded;
        if (startingFresh && !preRollShownRef.current && adPlaylistRef.current.length > 0) {
          const startAd = pickNextSerialAd(adPlaylistRef.current);
          if (startAd) {
            preRollShownRef.current = true;
            setIsEnded(false);
            setIsStarting(false);
            setShowControls(false);
            setActiveAd({ item: startAd, key: Date.now(), phase: 'preroll' });
            return;
          }
        }
        if (startingFresh) {
          setIsStarting(true);
          setShowControls(false);
        } else if (showPulse) {
          triggerHud('play', 'প্লে');
        }
        p.playVideo();
        setIsEnded(false);
        if (!startingFresh) {
          wakeControls();
        }
      }
    },
    [isEnded, isStarting, triggerHud, wakeControls]
  );

  const handleSeek = useCallback(
    (next: number, showFeedback = false, delta = 0) => {
      const p = playerRef.current;
      if (!p || !readyRef.current) return;
      const clamped = Math.min(Math.max(0, next), duration || 0);
      p.seekTo(clamped, true);
      setCurrentTime(clamped);
      if (showFeedback && delta !== 0) {
        triggerHud(
          delta < 0 ? 'back' : 'forward',
          `${delta < 0 ? '-' : '+'}${toBanglaDigits(Math.abs(delta))} সে.`
        );
      }
      wakeControls();
    },
    [duration, triggerHud, wakeControls]
  );

  const skipBy = useCallback(
    (delta: number) => {
      const p = playerRef.current;
      const liveNow = p && readyRef.current ? p.getCurrentTime?.() || currentTime : currentTime;
      handleSeek(liveNow + delta, true, delta);
    },
    [currentTime, handleSeek]
  );

  const toggleMute = useCallback(() => {
    const p = playerRef.current;
    if (!p || !readyRef.current) return;
    if (isMuted) {
      const targetVol = volume > 0 ? volume : 0.8;
      p.unMute();
      p.setVolume(Math.round(targetVol * 100));
      setIsMuted(false);
      if (volume === 0) setVolume(0.8);
      triggerHud('unmute', `${toBanglaDigits(Math.round(targetVol * 100))}%`);
    } else {
      p.mute();
      setIsMuted(true);
      triggerHud('mute', 'মিউট');
    }
    wakeControls();
  }, [isMuted, volume, triggerHud, wakeControls]);

  const handleVolumeChange = useCallback(
    (next: number) => {
      const clamped = Math.min(1, Math.max(0, next));
      const p = playerRef.current;
      setVolume(clamped);
      if (!p || !readyRef.current) return;
      if (clamped === 0) {
        p.mute();
        setIsMuted(true);
      } else {
        p.unMute();
        p.setVolume(Math.round(clamped * 100));
        setIsMuted(false);
      }
      wakeControls();
    },
    [wakeControls]
  );

  const applySpeed = (speed: number) => {
    setPlaybackRate(speed);
    setSpeedOpen(false);
    if (playerRef.current && ready) {
      playerRef.current.setPlaybackRate(speed);
    }
    triggerHud('speed', `${speed}x`);
    wakeControls();
  };

  const toggleFullscreen = useCallback(async () => {
    const el = wrapperRef.current;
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
  }, [isPseudoFullscreen]);

  // Standard pro keyboard shortcuts (Space/K, ArrowLeft/J, ArrowRight/L, ArrowUp/Down, M, F)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeAdRef.current || !readyRef.current) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === ' ' || key === 'k') {
        e.preventDefault();
        togglePlay(true);
      } else if (key === 'arrowleft' || key === 'j') {
        e.preventDefault();
        skipBy(-10);
      } else if (key === 'arrowright' || key === 'l') {
        e.preventDefault();
        skipBy(10);
      } else if (key === 'arrowup') {
        e.preventDefault();
        handleVolumeChange(effectiveVolume + 0.1);
        triggerHud('unmute', `${toBanglaDigits(Math.round(Math.min(1, effectiveVolume + 0.1) * 100))}%`);
      } else if (key === 'arrowdown') {
        e.preventDefault();
        const next = Math.max(0, effectiveVolume - 0.1);
        handleVolumeChange(next);
        triggerHud(next === 0 ? 'mute' : 'unmute', next === 0 ? 'মিউট' : `${toBanglaDigits(Math.round(next * 100))}%`);
      } else if (key === 'm') {
        e.preventDefault();
        toggleMute();
      } else if (key === 'f') {
        e.preventDefault();
        void toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [effectiveVolume, handleVolumeChange, skipBy, toggleFullscreen, toggleMute, togglePlay, triggerHud]);

  // Single-click play/pause, double-click left/right ±10s skip, double-click center fullscreen
  const handleStageTap = (e: React.MouseEvent<HTMLButtonElement>) => {
    wakeControls();
    const rect = e.currentTarget.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / Math.max(1, rect.width);
    const zone: 'left' | 'center' | 'right' =
      xRatio < 0.3 ? 'left' : xRatio > 0.7 ? 'right' : 'center';

    const now = Date.now();
    const prev = lastTapRef.current;

    if (hasStarted && now - prev.time < 280 && prev.zone === zone) {
      if (tapTimerRef.current) {
        window.clearTimeout(tapTimerRef.current);
        tapTimerRef.current = null;
      }
      lastTapRef.current = { time: 0, zone: 'center' };
      if (zone === 'left') {
        skipBy(-10);
      } else if (zone === 'right') {
        skipBy(10);
      } else {
        void toggleFullscreen();
      }
      return;
    }

    lastTapRef.current = { time: now, zone };
    if (!hasStarted || isPaused || isEnded) {
      togglePlay(false);
      return;
    }

    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    tapTimerRef.current = window.setTimeout(() => {
      togglePlay(true);
    }, 220);
  };

  // Pointer-driven custom timeline scrubbing
  const ratioFromClientX = (clientX: number) => {
    const el = timelineRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
  };

  const handleTimelinePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!ready || duration <= 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsScrubbing(true);
    const ratio = ratioFromClientX(e.clientX);
    setHoverRatio(ratio);
    setCurrentTime(ratio * duration);
    wakeControls();
  };

  const handleTimelinePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (duration <= 0) return;
    const ratio = ratioFromClientX(e.clientX);
    setHoverRatio(ratio);
    if (isScrubbing) {
      setCurrentTime(ratio * duration);
    }
  };

  const handleTimelinePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
    }
    const ratio = ratioFromClientX(e.clientX);
    setIsScrubbing(false);
    if (duration > 0) {
      handleSeek(ratio * duration);
    }
  };

  const handleResume = () => {
    const p = playerRef.current;
    if (!p || !ready) return;
    brandTriggeredRef.current = false;
    setIsStarting(true);
    p.seekTo(resumePrompt, true);
    p.playVideo();
    setResumePrompt(0);
  };

  const showPosterShield = !hasStarted || isPaused || isEnded;
  const hideCursor = isPlaying && !showControls && !activeAd && !showPosterShield;

  return (
    <div
      ref={wrapperRef}
      onMouseEnter={wakeControls}
      onMouseMove={wakeControls}
      onTouchStart={wakeControls}
      onMouseLeave={() => {
        if (controlsTimerRef.current) {
          window.clearTimeout(controlsTimerRef.current);
          controlsTimerRef.current = null;
        }
        if (isPlaying && !speedOpen && !isScrubbing) setShowControls(false);
      }}
      className={`${
        isPseudoFullscreen
          ? 'fixed inset-0 z-[100] w-screen h-[100dvh] bg-black overflow-hidden select-none'
          : 'relative w-full h-full bg-black overflow-hidden select-none'
      } ${hideCursor ? 'cursor-none' : ''}`}
    >
      {/* Exact 100% accurate centered 16:9 YouTube iframe matching thumbnail bounds exactly */}
      <div
        ref={mountRef}
        aria-label={title}
        className="pointer-events-none absolute inset-0 w-full h-full bg-black [&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:w-full [&_iframe]:h-full [&_iframe]:border-0 [&_iframe]:block"
      />

      {/* Gangchil poster shield when idle, paused, or ended */}
      {showPosterShield && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-black"
        >
          <SmartImage
            src={posterUrl}
            videoUrl={`https://www.youtube.com/watch?v=${videoId}`}
            preferWide
            loading="eager"
            alt={title}
            className="w-full h-full object-cover object-center opacity-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25" />
        </div>
      )}

      {/* Interactive gesture surface (single click play/pause, double-tap ±10s / fullscreen) */}
      <button
        type="button"
        onClick={handleStageTap}
        aria-label={isPlaying ? 'পজ করুন' : 'প্লে করুন'}
        className={`absolute inset-0 z-20 flex items-center justify-center bg-transparent focus-visible:outline-none ${
          hideCursor ? 'cursor-none' : 'cursor-pointer'
        }`}
      >
        {showPosterShield && !isStarting && !loadError && (
          <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-teal-300 via-cyan-400 to-indigo-500 text-slate-950 inline-flex items-center justify-center shadow-[0_0_40px_rgba(45,212,191,0.5),0_12px_36px_rgba(79,70,229,0.45)] ring-1 ring-white/30 transition-transform duration-200 hover:scale-108 active:scale-95">
            {isEnded ? (
              <RotateCcw className="w-7 h-7 sm:w-8 sm:h-8 stroke-[2.4]" />
            ) : (
              <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-slate-950 ml-1" />
            )}
          </span>
        )}
      </button>

      {/* Transient center action feedback pill */}
      {hud && !showPosterShield && !activeAd && (
        <div
          key={hud.id}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[27] flex items-center justify-center"
        >
          <div className="px-4 py-2 text-white inline-flex items-center gap-2 text-xs sm:text-sm font-semibold drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
            {hud.kind === 'play' && <Play className="w-4 h-4 fill-amber-400 text-amber-400" />}
            {hud.kind === 'pause' && <Pause className="w-4 h-4 fill-amber-400 text-amber-400" />}
            {hud.kind === 'back' && <RotateCcw className="w-4 h-4 text-amber-400" />}
            {hud.kind === 'forward' && <RotateCw className="w-4 h-4 text-amber-400" />}
            {hud.kind === 'mute' && <VolumeX className="w-4 h-4 text-amber-400" />}
            {hud.kind === 'unmute' && <Volume2 className="w-4 h-4 text-amber-400" />}
            {hud.kind === 'speed' && <Gauge className="w-4 h-4 text-amber-400" />}
            <span className="tabular-nums">{hud.label}</span>
          </div>
        </div>
      )}

      {/* Transparent bottom-right Gangchil logo & name (no background box) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-14 right-3 sm:bottom-16 sm:right-5 z-[26] transition-opacity duration-700 ${
          showStartBrand && !showPosterShield ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="inline-flex items-center gap-2 sm:gap-2.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
          <img
            src="/gangchil-mark.png"
            alt=""
            aria-hidden="true"
            className="w-8 sm:w-9 h-auto object-contain shrink-0"
          />
          <span className="flex flex-col leading-none">
            <span className="text-sm sm:text-base font-bold text-white tracking-tight">
              গাংচিল
            </span>
            <span className="text-[9px] sm:text-[10px] font-medium text-teal-300 uppercase tracking-[0.14em] mt-0.5">
              Gangchil
            </span>
          </span>
        </div>
      </div>

      {/* Top floating title bar (no dark shadow overlay during playback) */}
      <div
        className={`pointer-events-none absolute top-0 inset-x-0 z-[25] px-4 pt-3 flex items-start justify-between gap-3 transition-opacity duration-200 ${
          showControls || showPosterShield ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <p className="text-xs sm:text-sm font-semibold text-white truncate drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]">
          {title}
        </p>
        <span className="inline-flex items-center px-1.5 py-0.5 rounded border border-white/35 text-[10px] font-semibold tracking-wider text-amber-300 shrink-0 drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]">
          {activeQualityLabel}
        </span>
      </div>

      {/* Resume prompt */}
      {resumePrompt > 5 && !hasStarted && !isStarting && !loadError && (
        <div className="absolute top-12 left-4 right-4 sm:right-auto z-30 glass-panel rounded-xl px-4 py-3 flex flex-wrap items-center gap-3">
          <span className="text-xs sm:text-sm text-slate-100 tabular-nums">
            আগের অবস্থান: {formatTime(resumePrompt)}
          </span>
          <button
            type="button"
            disabled={!ready}
            onClick={handleResume}
            className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 disabled:opacity-50"
          >
            চালিয়ে যান
          </button>
          <button
            type="button"
            onClick={() => setResumePrompt(0)}
            className="text-xs text-slate-300 hover:text-white"
          >
            শুরু থেকে
          </button>
        </div>
      )}

      {/* Starting / Buffering animated Gangchil logo */}
      {(isStarting || (isBuffering && hasStarted)) && !loadError && (
        <div className="pointer-events-none absolute inset-0 z-[28] flex items-center justify-center">
          <GangchilLoader label={isStarting ? 'ভিডিও লোড হচ্ছে...' : 'বাফারিং হচ্ছে...'} />
        </div>
      )}

      {/* Error state with Retry & Server 2 actions */}
      {loadError && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/92 p-6 text-center">
          <div className="max-w-sm space-y-3.5">
            <p className="text-xs sm:text-sm text-rose-300 leading-relaxed">{loadError}</p>
            <div className="flex items-center justify-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={() => setReloadToken((n) => n + 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/10 border border-white/15 text-white text-xs font-semibold hover:bg-white/20"
              >
                <RotateCw className="w-3.5 h-3.5" />
                আবার চেষ্টা করুন
              </button>
              {onErrorFallback && (
                <button
                  type="button"
                  onClick={onErrorFallback}
                  className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400"
                >
                  অন্য সার্ভার চেষ্টা করুন
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cinema Standard Custom Controls Bar (transparent floating, no dark shadow scrim) */}
      <div
        className={`absolute bottom-0 inset-x-0 z-30 px-3 sm:px-5 pt-6 pb-2.5 sm:pb-3 transition-opacity duration-200 drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)] ${
          showControls || showPosterShield ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Custom interactive scrubber bar with hover time preview */}
        <div
          ref={timelineRef}
          role="slider"
          aria-label="ভিডিও টাইমলাইন"
          aria-valuemin={0}
          aria-valuemax={Math.floor(duration || 0)}
          aria-valuenow={Math.floor(currentTime)}
          tabIndex={0}
          onPointerDown={handleTimelinePointerDown}
          onPointerMove={handleTimelinePointerMove}
          onPointerUp={handleTimelinePointerUp}
          onPointerLeave={() => {
            if (!isScrubbing) setHoverRatio(null);
          }}
          className="group/bar relative py-2.5 -my-1.5 mb-1 cursor-pointer touch-none focus-visible:outline-none"
        >
          {/* Floating hover timestamp preview */}
          {hoverRatio !== null && duration > 0 && (
            <div
              style={{ left: `${Math.min(96, Math.max(4, hoverRatio * 100))}%` }}
              className="pointer-events-none absolute -top-7 -translate-x-1/2 px-2 py-0.5 rounded-md bg-[#06081A]/90 border border-indigo-300/25 text-[10px] font-semibold text-teal-300 tabular-nums shadow-lg whitespace-nowrap"
            >
              {formatTime(hoverRatio * duration)}
            </div>
          )}

          {/* Rail background */}
          <div className="relative h-1 group-hover/bar:h-1.5 w-full rounded-full bg-white/25 transition-all duration-150 overflow-hidden">
            {hoverRatio !== null && (
              <div
                style={{ width: `${hoverRatio * 100}%` }}
                className="absolute inset-y-0 left-0 bg-white/35"
              />
            )}
            <div
              style={{ width: `${progressPct}%` }}
              className="relative h-full bg-gradient-to-r from-indigo-400 via-cyan-400 to-teal-300 rounded-full"
            />
          </div>

          {/* Glowing scrubber thumb */}
          <span
            style={{ left: `${progressPct}%` }}
            className={`pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 rounded-full bg-teal-300 shadow-[0_0_14px_rgba(45,212,191,0.9)] ring-2 ring-white/40 transition-transform duration-150 ${
              isScrubbing
                ? 'w-4 h-4 scale-100'
                : 'w-3 h-3 scale-75 group-hover/bar:scale-100'
            }`}
          />
        </div>

        {/* Transport buttons row */}
        <div className="flex items-center justify-between gap-2 text-white">
          <div className="flex items-center gap-0.5 sm:gap-2 min-w-0">
            <button
              type="button"
              disabled={!ready}
              onClick={() => togglePlay(false)}
              aria-label={isPlaying ? 'পজ' : 'প্লে'}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg hover:bg-white/12 inline-flex items-center justify-center disabled:opacity-50 shrink-0 transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-white" />
              ) : (
                <Play className="w-4 h-4 fill-white" />
              )}
            </button>

            <button
              type="button"
              disabled={!ready}
              onClick={() => skipBy(-10)}
              title="১০ সেকেন্ড পেছনে (J / ←)"
              aria-label="১০ সেকেন্ড পেছনে"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg hover:bg-white/12 inline-flex items-center justify-center disabled:opacity-50 shrink-0 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            <button
              type="button"
              disabled={!ready}
              onClick={() => skipBy(10)}
              title="১০ সেকেন্ড সামনে (L / →)"
              aria-label="১০ সেকেন্ড সামনে"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg hover:bg-white/12 inline-flex items-center justify-center disabled:opacity-50 shrink-0 transition-colors"
            >
              <RotateCw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            <button
              type="button"
              disabled={!ready}
              onClick={toggleMute}
              title="মিউট / আনমিউট (M)"
              aria-label={isMuted ? 'সাউন্ড চালু' : 'মিউট'}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg hover:bg-white/12 inline-flex items-center justify-center disabled:opacity-50 shrink-0 transition-colors"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-slate-300" />
              ) : volume < 0.5 ? (
                <Volume1 className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>

            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={effectiveVolume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              aria-label="ভলিউম"
              style={{
                background: `linear-gradient(to right, #f59e0b ${effectiveVolume * 100}%, rgba(255,255,255,0.22) ${effectiveVolume * 100}%)`,
              }}
              className="w-12 sm:w-20 h-1 rounded-full appearance-none accent-amber-400 cursor-pointer shrink-0"
            />

            <span className="text-[10px] sm:text-xs text-slate-200 tabular-nums ml-1 whitespace-nowrap truncate">
              {formatTime(currentTime)} <span className="text-slate-500">/</span> {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Speed popover selector */}
            <div ref={speedMenuRef} className="relative">
              <button
                type="button"
                disabled={!ready}
                onClick={() => {
                  setSpeedOpen((v) => !v);
                  wakeControls();
                }}
                aria-expanded={speedOpen}
                aria-label="প্লেব্যাক গতি"
                className="px-2 py-1 rounded-md text-[11px] sm:text-xs font-semibold hover:bg-white/12 tabular-nums whitespace-nowrap disabled:opacity-50 transition-colors inline-flex items-center gap-1"
              >
                <span>{playbackRate}x</span>
              </button>

              {speedOpen && (
                <div className="absolute right-0 bottom-full mb-2 w-28 rounded-xl bg-[#0B101D]/95 border border-white/15 backdrop-blur-xl p-1 shadow-2xl">
                  <p className="px-2.5 py-1 text-[10px] text-slate-400 border-b border-white/[0.07] mb-1">
                    গতি (Speed)
                  </p>
                  {SPEED_OPTIONS.map((spd) => {
                    const active = spd === playbackRate;
                    return (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => applySpeed(spd)}
                        className={`w-full px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between transition-colors tabular-nums ${
                          active
                            ? 'bg-amber-500/20 text-amber-300 font-semibold'
                            : 'text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        <span>{spd === 1 ? 'স্বাভাবিক' : `${spd}x`}</span>
                        {active && <Check className="w-3 h-3" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              title="ফুলস্ক্রিন (F)"
              aria-label="ফুলস্ক্রিন"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg hover:bg-white/12 inline-flex items-center justify-center transition-colors"
            >
              {isFullscreen ? (
                <Minimize className="w-4 h-4" />
              ) : (
                <Maximize className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Skippable mid-roll multi-format ad overlay (YouTube, image, video, or sandboxed HTML) */}
      {activeAd && (
        <VideoAdOverlay
          key={activeAd.key}
          adItem={activeAd.item}
          skipSeconds={adSkipSeconds}
          onFinish={handleAdFinish}
        />
      )}
    </div>
  );
}
