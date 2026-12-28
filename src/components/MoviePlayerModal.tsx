import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Calendar,
  Check,
  Eye,
  Maximize2,
  Minimize2,
  Send,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import {
  VALIDATION_LIMITS,
  type AdItem,
  type Movie,
  type Review,
  type SiteSettings,
} from '../types/movie';
import {
  formatPublishDate,
  formatViews,
  isSafeHttpUrl,
  sanitizeMultiline,
  sanitizeText,
  toBanglaDigits,
} from '../utils/sanitize';
import { extractYouTubeId, normalizeImageUrl } from '../utils/youtube';
import {
  getPersonalizedSuggestions,
  loadWatchProfile,
  type WatchProfile,
} from '../utils/recommendations';
import { AdSlot } from './AdSlot';
import { MovieCard } from './MovieCard';
import { YouTubeCustomPlayer } from './YouTubeCustomPlayer';

interface MoviePlayerModalProps {
  movie: Movie;
  allMovies: Movie[];
  watchlistIds: Set<string>;
  watchProfile?: WatchProfile;
  siteSettings: SiteSettings | null;
  adItems: AdItem[];
  onClose: () => void;
  onSelectMovie: (movie: Movie) => void;
  onToggleWatchlist: (movieId: string) => void;
  onViewIncremented: (movieId: string) => void;
  onMovieWatched?: (movie: Movie) => void;
}

export function MoviePlayerModal({
  movie,
  allMovies,
  watchlistIds,
  watchProfile,
  siteSettings,
  adItems,
  onClose,
  onSelectMovie,
  onToggleWatchlist,
  onViewIncremented,
  onMovieWatched,
}: MoviePlayerModalProps) {
  const { user, signInWithGoogle } = useAuth();
  const viewedRef = useRef<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [server, setServer] = useState<1 | 2>(1);
  const [theaterMode, setTheaterMode] = useState(false);

  // Reviews
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const activeUrl = useMemo(() => {
    const chosen =
      server === 2 && movie.server2Url ? movie.server2Url : movie.videoUrl;
    return isSafeHttpUrl(chosen) ? chosen : '';
  }, [movie.videoUrl, movie.server2Url, server]);

  const youtubeId = useMemo(() => extractYouTubeId(activeUrl), [activeUrl]);
  const hasBackupYouTube = useMemo(
    () => Boolean(movie.server2Url && extractYouTubeId(movie.server2Url)),
    [movie.server2Url]
  );

  const relatedMovies = useMemo(() => {
    const profile = watchProfile ?? loadWatchProfile();
    return getPersonalizedSuggestions(allMovies, profile, {
      limit: 8,
      anchorMovie: movie,
    });
  }, [allMovies, movie, watchProfile]);

  // Escape key & scroll lock
  useEffect(() => {
    const orig = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = orig;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  useEffect(() => {
    setServer(1);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [movie.id]);

  // Increment view counter & record watch taste once per movie open
  useEffect(() => {
    if (viewedRef.current === movie.id) return;
    viewedRef.current = movie.id;
    onViewIncremented(movie.id);
    onMovieWatched?.(movie);

    if (!movie.isLocalDemo && !movie.isChannelAutoSync && user?.emailVerified && movie.status === 'published') {
      updateDoc(doc(db, 'movies', movie.id), {
        views: movie.views + 1,
        updatedAt: serverTimestamp(),
      }).catch(() => {
        // Non-blocking view sync
      });
    }
  }, [movie, onViewIncremented, onMovieWatched, user]);

  // Load reviews
  useEffect(() => {
    if (movie.isLocalDemo || movie.isChannelAutoSync) {
      setReviews([]);
      return;
    }
    let cancelled = false;
    const loadReviews = async () => {
      setReviewsLoading(true);
      try {
        const q = query(
          collection(db, 'movies', movie.id, 'reviews'),
          orderBy('createdAt', 'desc'),
          limit(25)
        );
        const snap = await getDocs(q);
        if (!cancelled) {
          setReviews(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<Review, 'id'>),
            }))
          );
        }
      } catch {
        if (!cancelled) setReviews([]);
      } finally {
        if (!cancelled) setReviewsLoading(false);
      }
    };
    void loadReviews();
    return () => {
      cancelled = true;
    };
  }, [movie.id, movie.isLocalDemo, movie.isChannelAutoSync]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');

    if (!user) {
      setReviewError('মন্তব্য পোস্ট করতে আগে Google দিয়ে সাইন ইন করুন।');
      return;
    }
    if (!user.emailVerified) {
      setReviewError('রিভিউ দেওয়ার জন্য ভেরিফায়েড ইমেইল প্রয়োজন।');
      return;
    }
    const cleanComment = sanitizeMultiline(
      reviewComment,
      VALIDATION_LIMITS.reviewCommentMax
    );
    if (!cleanComment) {
      setReviewError('আপনার মতামত লিখুন।');
      return;
    }

    if (movie.isLocalDemo || movie.isChannelAutoSync) {
      const localRev: Review = {
        id: `local-${Date.now()}`,
        movieId: movie.id,
        authorId: user.uid,
        authorName: sanitizeText(
          user.displayName || 'দর্শক',
          VALIDATION_LIMITS.reviewNameMax
        ),
        rating: reviewRating,
        comment: cleanComment,
        createdAt: null,
      };
      setReviews((prev) => [localRev, ...prev]);
      setReviewComment('');
      setReviewSuccess(
        'রিভিউ যুক্ত হয়েছে (অ্যাডমিন থেকে ডেটাবেসে সিঙ্ক করলে স্থায়ীভাবে সংরক্ষিত হবে)।'
      );
      return;
    }

    setReviewSubmitting(true);
    try {
      const authorName = sanitizeText(
        user.displayName || 'গাংচিল দর্শক',
        VALIDATION_LIMITS.reviewNameMax
      );
      const ref = await addDoc(collection(db, 'movies', movie.id, 'reviews'), {
        movieId: movie.id,
        authorId: user.uid,
        authorName,
        rating: reviewRating,
        comment: cleanComment,
        createdAt: serverTimestamp(),
      });
      setReviews((prev) => [
        {
          id: ref.id,
          movieId: movie.id,
          authorId: user.uid,
          authorName,
          rating: reviewRating,
          comment: cleanComment,
          createdAt: null,
        },
        ...prev,
      ]);
      setReviewComment('');
      setReviewSuccess('আপনার রিভিউ সফলভাবে প্রকাশিত হয়েছে।');
    } catch {
      setReviewError('রিভিউ জমা দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const isSaved = watchlistIds.has(movie.id);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={movie.title}
      className="fixed inset-0 z-50 bg-[#04061A]/72 backdrop-blur-xl flex flex-col overflow-hidden"
    >
      {/* Fixed / non-scrolling larger modern cinema player area */}
      <div className="shrink-0 w-full bg-gradient-to-b from-[#070926]/82 via-[#05061C]/72 to-[#040516]/62 border-b border-indigo-300/20">
        <div
          className={`mx-auto transition-all duration-300 ${
            theaterMode
              ? 'w-full max-w-[1520px] px-1.5 sm:px-4 lg:px-6 pt-2.5 pb-3 sm:pt-3.5 sm:pb-4'
              : 'w-full max-w-[1280px] px-2 sm:px-5 pt-2.5 pb-3 sm:pt-4 sm:pb-4'
          }`}
        >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 mb-3 px-1 sm:px-0">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-2xl font-bold text-white truncate">
              {movie.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300/90 tabular-nums truncate">
              {movie.language} · প্রকাশ: {formatPublishDate(movie.createdAt, movie.releaseYear)} · {movie.duration} · {movie.quality}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTheaterMode((v) => !v)}
              title={theaterMode ? 'স্বাভাবিক আকার' : 'বড় থিয়েটার ভিউ'}
              aria-label={theaterMode ? 'স্বাভাবিক আকার' : 'বড় থিয়েটার ভিউ'}
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-lg glass-subtle text-xs font-medium text-slate-200 hover:text-white hover:bg-white/15 transition-colors"
            >
              {theaterMode ? (
                <>
                  <Minimize2 className="w-4 h-4" />
                  <span>স্বাভাবিক</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-4 h-4" />
                  <span>বড় ভিউ</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="প্লেয়ার বন্ধ করুন"
              className="w-10 h-10 rounded-lg glass-subtle inline-flex items-center justify-center text-white hover:bg-white/15 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Exact 16:9 player container matched 100% with the full-width thumbnail frame */}
        <div
          className={`relative w-full mx-auto aspect-video max-h-[78dvh] rounded-xl sm:rounded-2xl overflow-hidden bg-black border border-indigo-300/25 shadow-[0_0_55px_-12px_rgba(99,102,241,0.38),0_26px_90px_rgba(0,0,0,0.8)] transition-all duration-300`}
        >
          {youtubeId ? (
            <YouTubeCustomPlayer
              videoId={youtubeId}
              movieId={movie.id}
              title={movie.title}
              autoPlay
              posterUrl={
                normalizeImageUrl(movie.bannerUrl) ||
                normalizeImageUrl(movie.posterUrl)
              }
              videoAds={
                siteSettings
                  ? {
                      enabled: Boolean(siteSettings.videoAdsEnabled),
                      urls: siteSettings.videoAdUrls ?? [],
                      items: adItems,
                      intervalMinutes: siteSettings.videoAdIntervalMinutes ?? 10,
                      skipSeconds: siteSettings.videoAdSkipSeconds ?? 5,
                    }
                  : adItems.length > 0
                  ? {
                      enabled: true,
                      urls: [],
                      items: adItems,
                      intervalMinutes: 10,
                      skipSeconds: 5,
                    }
                  : undefined
              }
              onErrorFallback={
                hasBackupYouTube && server === 1 ? () => setServer(2) : undefined
              }
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 text-center text-slate-300 text-sm">
              এই মুভিটিতে এখনও সঠিক ইউটিউব ভিডিও লিংক যুক্ত করা হয়নি। অ্যাডমিন প্যানেল থেকে লিংক আপডেট করুন।
            </div>
          )}
        </div>

        </div>
      </div>

      {/* Independently scrollable content below the fixed player */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain"
      >
        <div
          className={`mx-auto transition-all duration-300 pb-10 ${
            theaterMode
              ? 'w-full max-w-[1520px] px-4 sm:px-6'
              : 'w-full max-w-[1280px] px-4 sm:px-6'
          }`}
        >
        {/* Server switcher & action strip */}
        <div className="pt-4 flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-white/[0.07]">
          <div className="flex flex-wrap items-center gap-2">
            {hasBackupYouTube && (
              <>
                <span className="text-xs text-slate-400 mr-1">সার্ভার:</span>
                <button
                  type="button"
                  onClick={() => setServer(1)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    server === 1
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-white/[0.06] text-slate-200 hover:bg-white/[0.12]'
                  }`}
                >
                  সার্ভার ১ ({movie.quality})
                </button>
                <button
                  type="button"
                  onClick={() => setServer(2)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    server === 2
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-white/[0.06] text-slate-200 hover:bg-white/[0.12]'
                  }`}
                >
                  সার্ভার ২ (ব্যাকআপ)
                </button>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-slate-300 tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-teal-200/90">
              <Calendar className="w-4 h-4 text-teal-300" />
              প্রকাশ: {formatPublishDate(movie.createdAt, movie.releaseYear)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-slate-400" />
              {formatViews(movie.views)} ভিউ
            </span>
            <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              {toBanglaDigits((Number(movie.rating) || 0).toFixed(1))}
            </span>
            <button
              type="button"
              onClick={() => onToggleWatchlist(movie.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                isSaved
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/40'
                  : 'bg-white/[0.06] text-white hover:bg-white/[0.12]'
              }`}
            >
              {isSaved ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Bookmark className="w-3.5 h-3.5" />
              )}
              {isSaved ? 'ওয়াচলিস্টে আছে' : 'ওয়াচলিস্ট'}
            </button>
          </div>
        </div>

        {/* Optional monetization slot below player */}
        <AdSlot variant="player" settings={siteSettings} />

        {/* Details & Reviews split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-base font-semibold text-white">গল্পের সংক্ষেপ</h3>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {movie.description}
            </p>
            <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-white/[0.07] text-xs sm:text-sm">
              <div>
                <dt className="text-xs text-slate-400">ক্যাটাগরি</dt>
                <dd className="text-slate-100 mt-0.5">
                  {movie.categories.join(' · ')}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">অভিনয়ে</dt>
                <dd className="text-slate-100 mt-0.5">
                  {movie.actors || 'উল্লেখ নেই'}
                </dd>
              </div>
              {movie.tags && (
                <div className="col-span-2">
                  <dt className="text-xs text-slate-400">ট্যাগ</dt>
                  <dd className="text-slate-300 mt-0.5">{movie.tags}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-base font-semibold text-white">
              দর্শক রিভিউ ({toBanglaDigits(reviews.length)})
            </h3>

            <form
              onSubmit={handleReviewSubmit}
              className="glass-subtle rounded-xl p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-300">আপনার রেটিং</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      aria-label={`${star} স্টার`}
                      className="p-0.5"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          star <= reviewRating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={3}
                value={reviewComment}
                maxLength={VALIDATION_LIMITS.reviewCommentMax}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="মুভিটি সম্পর্কে আপনার মতামত লিখুন..."
                className="w-full rounded-lg bg-white/[0.05] border border-white/[0.09] px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-amber-500/70 focus:outline-none resize-none"
              />

              {reviewError && <p className="text-xs text-rose-400">{reviewError}</p>}
              {reviewSuccess && (
                <p className="text-xs text-emerald-400">{reviewSuccess}</p>
              )}

              <div className="flex items-center justify-between gap-2">
                {user ? (
                  <span className="text-xs text-slate-400 truncate">
                    {user.displayName || user.email}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="text-xs text-amber-400 hover:text-amber-300 font-medium"
                  >
                    রিভিউ দিতে সাইন ইন করুন
                  </button>
                )}

                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 disabled:opacity-60 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  {reviewSubmitting ? 'পাঠানো হচ্ছে...' : 'মন্তব্য দিন'}
                </button>
              </div>
            </form>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {reviewsLoading ? (
                <div className="h-16 rounded-xl skeleton-shimmer" />
              ) : reviews.length === 0 ? (
                <p className="text-xs text-slate-400 py-4">
                  এখনও কোনো রিভিউ নেই। প্রথম মতামতটি আপনিই লিখুন।
                </p>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="pb-3 border-b border-white/[0.06] last:border-0"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="min-w-0">
                        <span className="text-sm font-medium text-white truncate block">
                          {rev.authorName}
                        </span>
                        {rev.createdAt && (
                          <span className="text-[10px] text-slate-400 tabular-nums block">
                            {formatPublishDate(rev.createdAt)}
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs text-amber-400 tabular-nums shrink-0">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        {toBanglaDigits(rev.rating)}/৫
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Smart Personalized Related Videos */}
        {relatedMovies.length > 0 && (
          <section className="mt-12 pt-8 border-t border-white/[0.07]">
            <h3 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
              <Sparkles className="w-4.5 h-4.5 text-teal-300" />
              আপনার জন্য অটো সাজেস্টেড
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-6">
              {relatedMovies.map((rel) => (
                <MovieCard
                  key={rel.id}
                  movie={rel}
                  isSaved={watchlistIds.has(rel.id)}
                  onPlay={onSelectMovie}
                  onToggleWatchlist={onToggleWatchlist}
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
