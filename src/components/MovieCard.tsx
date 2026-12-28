import { Bookmark, Check, Play } from 'lucide-react';
import type { Movie } from '../types/movie';
import { formatPublishDate, formatViews } from '../utils/sanitize';
import { extractYouTubeId, isYouTubeThumbUrl } from '../utils/youtube';
import { SmartImage } from './SmartImage';

interface MovieCardProps {
  movie: Movie;
  isSaved: boolean;
  onPlay: (movie: Movie) => void;
  onToggleWatchlist: (movieId: string) => void;
}

export function MovieCard({
  movie,
  isSaved,
  onPlay,
  onToggleWatchlist,
}: MovieCardProps) {
  const hasYtVideo = Boolean(extractYouTubeId(movie.videoUrl));
  const isYtPoster =
    !movie.posterUrl ||
    isYouTubeThumbUrl(movie.posterUrl) ||
    isYouTubeThumbUrl(movie.bannerUrl) ||
    (hasYtVideo && !movie.posterUrl.startsWith('/src/assets/'));

  const cardPrimary = isYtPoster
    ? movie.posterUrl || movie.bannerUrl
    : movie.bannerUrl || movie.posterUrl;
  const cardFallback = isYtPoster ? movie.bannerUrl : movie.posterUrl;

  const isSingleChannelName =
    Boolean(movie.actors?.trim()) && !movie.actors.includes(',');
  const channelLabel = isSingleChannelName
    ? movie.actors.trim()
    : movie.language;
  const avatarChar = (channelLabel || movie.title || 'গ').trim().charAt(0).toUpperCase();
  const publishDateLabel = formatPublishDate(movie.createdAt, movie.releaseYear);

  return (
    <article className="card-cv group flex flex-col">
      {/* YouTube-style 16:9 rounded thumbnail */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onPlay(movie)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPlay(movie);
          }
        }}
        className="relative aspect-video w-full rounded-xl overflow-hidden bg-[#090B20] ring-1 ring-indigo-300/15 group-hover:ring-teal-400/55 group-hover:shadow-[0_0_28px_-6px_rgba(45,212,191,0.35)] transition-all duration-300 cursor-pointer"
      >
        <SmartImage
          src={cardPrimary}
          fallbackSrc={cardFallback}
          videoUrl={movie.videoUrl}
          preferWide
          alt={movie.title}
          fallbackTitle={movie.title}
          fallbackSubtitle={movie.language}
          className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />

        {/* Duration badge (bottom-right YouTube style) */}
        {movie.duration && (
          <span className="absolute bottom-2 right-2 z-10 px-1.5 py-0.5 rounded-[5px] bg-black/80 text-[11px] font-semibold text-white tabular-nums leading-tight tracking-wide">
            {movie.duration}
          </span>
        )}

        {/* Subtle centered play cue on hover (no dark full-card cover) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200"
        >
          <span className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-300 via-cyan-400 to-indigo-500 text-slate-950 inline-flex items-center justify-center shadow-[0_0_24px_rgba(45,212,191,0.55)]">
            <Play className="w-5 h-5 fill-slate-950 ml-0.5" />
          </span>
        </span>
      </div>

      {/* YouTube-style metadata row below thumbnail */}
      <div className="mt-2.5 sm:mt-3 flex items-start gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => onPlay(movie)}
          aria-label={channelLabel}
          className="w-9 h-9 rounded-full shrink-0 bg-gradient-to-br from-indigo-500/35 via-violet-500/25 to-teal-500/30 border border-indigo-300/30 text-teal-200 font-bold text-sm inline-flex items-center justify-center hover:border-teal-300/70 transition-colors cursor-pointer"
        >
          {avatarChar}
        </button>

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onPlay(movie)}
            className="text-left text-sm sm:text-[15px] font-semibold text-white group-hover:text-teal-300 transition-colors line-clamp-2 leading-[1.35] cursor-pointer"
          >
            {movie.title}
          </button>
          <p className="text-xs text-slate-400 mt-1 truncate">
            {channelLabel} · {formatViews(movie.views)} ভিউ
          </p>
          {publishDateLabel && (
            <p className="text-[11px] text-teal-200/80 mt-0.5 tabular-nums truncate">
              প্রকাশ: {publishDateLabel}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleWatchlist(movie.id)}
          aria-label={isSaved ? 'ওয়াচলিস্ট থেকে সরান' : 'ওয়াচলিস্টে যুক্ত করুন'}
          title={isSaved ? 'ওয়াচলিস্টে আছে' : 'ওয়াচলিস্টে যুক্ত করুন'}
          className={`shrink-0 w-8 h-8 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer ${
            isSaved
              ? 'text-amber-400 bg-amber-500/12'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.08]'
          }`}
        >
          {isSaved ? (
            <Check className="w-4 h-4" />
          ) : (
            <Bookmark className="w-4 h-4" />
          )}
        </button>
      </div>
    </article>
  );
}
