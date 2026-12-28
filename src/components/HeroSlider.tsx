import { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Play,
  Star,
} from 'lucide-react';
import type { Movie } from '../types/movie';
import { toBanglaDigits } from '../utils/sanitize';
import { SmartImage } from './SmartImage';

interface HeroSliderProps {
  movies: Movie[];
  watchlistIds: Set<string>;
  onPlay: (movie: Movie) => void;
  onToggleWatchlist: (movieId: string) => void;
}

export function HeroSlider({
  movies,
  watchlistIds,
  onPlay,
  onToggleWatchlist,
}: HeroSliderProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeMovies = movies.slice(0, 5);
  const current = safeMovies[index % Math.max(1, safeMovies.length)];

  useEffect(() => {
    if (safeMovies.length <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % safeMovies.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [safeMovies.length, paused]);

  if (!current) return null;

  const isSaved = watchlistIds.has(current.id);

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % safeMovies.length);
  };

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + safeMovies.length) % safeMovies.length);
  };

  return (
    <section
      aria-label="ফিচার্ড চলচ্চিত্র"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full min-h-[380px] sm:min-h-[64vh] lg:min-h-[78vh] flex items-end overflow-hidden bg-transparent"
    >
      {/* Background artwork with subtle cinematic slow zoom */}
      <SmartImage
        key={current.id}
        src={current.bannerUrl}
        fallbackSrc={current.posterUrl}
        videoUrl={current.videoUrl}
        preferWide
        loading="eager"
        alt={current.title}
        className="hero-kenburns absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
      />

      {/* Measured cosmic galaxy contrast scrims blending softly into the starfield */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#06071F]/95 via-[#070822]/45 to-[#05061A]/25"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#05061A]/90 via-[#070822]/42 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_55%_48%_at_18%_82%,rgba(45,212,191,0.18),rgba(99,102,241,0.12)_45%,transparent_72%)]"
      />

      {/* Foreground content */}
      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-3.5 sm:px-6 lg:px-8 pt-[112px] sm:pt-28 pb-7 sm:pb-16 flex flex-col gap-5 sm:flex-row sm:items-end justify-between">
        <div className="max-w-2xl min-w-0">
          {/* Unboxed clean metadata line (zero pill clutter) */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-sm text-slate-200/90 mb-2 sm:mb-3 tabular-nums">
            <span className="text-amber-400 font-semibold tracking-wide">
              {current.featured ? 'ফিচার্ড' : 'সর্বশেষ'}
            </span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span>{current.language}</span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span>{toBanglaDigits(current.releaseYear)}</span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span>{current.duration}</span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span>{current.quality}</span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
              <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-400 text-amber-400" />
              {toBanglaDigits((Number(current.rating) || 0).toFixed(1))}
            </span>
          </div>

          <h1
            className="text-2xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-[1.14] mb-2.5 sm:mb-4 drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)]"
            style={{ textWrap: 'balance' }}
          >
            {current.title}
          </h1>

          <p className="text-xs sm:text-base text-slate-200/90 leading-relaxed line-clamp-2 sm:line-clamp-3 max-w-xl mb-4 sm:mb-7">
            {current.description}
          </p>

          <div className="flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => onPlay(current)}
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-7 py-2.5 sm:py-3.5 rounded-xl bg-gradient-to-b from-amber-400 to-amber-500 text-slate-950 font-bold text-xs sm:text-sm hover:from-amber-300 hover:to-amber-400 shadow-[0_12px_32px_rgba(245,158,11,0.34)] active:scale-[0.98] transition-all whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-slate-950" />
                <span>এখনই দেখুন</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWatchlist(current.id)}
                className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2.5 sm:py-3.5 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap glass-subtle ${
                  isSaved
                    ? 'text-amber-300 border-amber-500/45 bg-amber-500/12'
                    : 'text-white hover:bg-white/[0.12]'
                }`}
              >
                {isSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>ওয়াচলিস্টে আছে</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>ওয়াচলিস্ট</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Desktop-aligned slider controls */}
        {safeMovies.length > 1 && (
          <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 shrink-0 w-full sm:w-auto pt-1 sm:pt-0">
            <div className="flex items-center gap-1.5 sm:mr-1">
              {safeMovies.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`স্লাইড ${i + 1}: ${item.title}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index
                      ? 'w-6 sm:w-7 bg-amber-400'
                      : 'w-2 bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="আগের মুভি"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg glass-subtle inline-flex items-center justify-center text-white hover:bg-white/15 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="পরের মুভি"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg glass-subtle inline-flex items-center justify-center text-white hover:bg-white/15 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
