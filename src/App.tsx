import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  where,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { Bookmark, Flame, Loader2, Search, Sparkles } from 'lucide-react';
import { db } from './lib/firebase';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SEED_MOVIES } from './data/seedMovies';
import {
  NAV_CATEGORIES,
  type AdItem,
  type AppView,
  type Movie,
  type SiteSettings,
  type YouTubeChannel,
} from './types/movie';
import {
  getGuestWatchlist,
  setGuestWatchlist,
  sortByNewest,
  toBanglaDigits,
} from './utils/sanitize';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroSlider } from './components/HeroSlider';
import { MovieCard } from './components/MovieCard';
import { AdSlot } from './components/AdSlot';
import { HeroSkeleton, MovieGridSkeleton } from './components/Skeletons';
import { Footer } from './components/Footer';
import { SplashIntro } from './components/SplashIntro';
import { InlineLiveTVStrip } from './components/InlineLiveTVStrip';
import { GalaxyBackground } from './components/GalaxyBackground';
import { GangchilLoader } from './components/GangchilLoader';
import { OfflineIndicator } from './components/OfflineIndicator';

const MoviePlayerModal = lazy(() =>
  import('./components/MoviePlayerModal').then((m) => ({ default: m.MoviePlayerModal }))
);
const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const LiveTVSection = lazy(() =>
  import('./components/LiveTVSection').then((m) => ({ default: m.LiveTVSection }))
);
const LiveTVPlayer = lazy(() =>
  import('./components/LiveTVPlayer').then((m) => ({ default: m.LiveTVPlayer }))
);
import {
  LIVE_CATEGORIES,
  LIVE_CHANNELS,
  type LiveChannel,
} from './data/liveChannels';
import { extractYouTubeId } from './utils/youtube';
import {
  buildLiveAutoSyncMovie,
  fetchMoreYouTubeChannelVideos,
  fetchYouTubeChannel,
} from './utils/youtubeChannel';
import {
  getPersonalizedSuggestions,
  loadWatchProfile,
  rankHomeFeed,
  recordMovieWatch,
  type WatchProfile,
} from './utils/recommendations';

const LOCAL_PUBLISHED_PREVIEW: Movie[] = SEED_MOVIES.filter(
  (m) => m.status === 'published'
).map((m) => ({
  id: `demo-${m.slug}`,
  title: m.title,
  posterUrl: m.posterUrl,
  bannerUrl: m.bannerUrl,
  videoUrl: m.videoUrl,
  server2Url: m.server2Url,
  videoType: m.videoType,
  quality: m.quality,
  releaseYear: m.releaseYear,
  duration: m.duration,
  language: m.language,
  categories: m.categories,
  actors: m.actors,
  tags: m.tags,
  rating: m.rating,
  description: m.description,
  status: m.status,
  featured: m.featured,
  views: m.views,
  ownerId: 'demo',
  isLocalDemo: true,
}));

interface FeedEntry {
  feedKey: string;
  movie: Movie;
}

interface FeedSegment<T> {
  items: T[];
  showBannerAfter: boolean;
  liveTvBatchAfter: number | null;
}

function buildEndlessWave(source: Movie[], cycleIndex: number): Movie[] {
  if (source.length <= 1) return source;
  // Deterministic rotation + stride permutation so consecutive waves feel fresh
  const len = source.length;
  const shift = ((cycleIndex * 7) % len + len) % len;
  const out: Movie[] = [];
  const step = len % 3 === 0 ? (len % 5 === 0 ? 1 : 5) : 3;
  for (let i = 0; i < len; i++) {
    out.push(source[(shift + i * step) % len]);
  }
  return out;
}

function buildFeedSegments<T>(items: T[]): FeedSegment<T>[] {
  const segments: FeedSegment<T>[] = [];
  let start = 0;
  let tvBatch = 0;
  while (start < items.length) {
    let end = start + 1;
    while (end < items.length && end % 10 !== 0 && end % 15 !== 0) {
      end++;
    }
    const showBannerAfter = end % 10 === 0 || end === items.length;
    const liveTvBatchAfter = end % 15 === 0 ? tvBatch++ : null;
    segments.push({
      items: items.slice(start, end),
      showBannerAfter,
      liveTvBatchAfter,
    });
    start = end;
  }
  return segments;
}

function GangchilApp() {
  const { user, authReady, isAdmin } = useAuth();
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [activeCategory, setActiveCategory] = useState<string>('সবগুলো');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [moviesLoading, setMoviesLoading] = useState(true);
  const [isPreviewFallback, setIsPreviewFallback] = useState(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [adItems, setAdItems] = useState<AdItem[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [activeLiveChannel, setActiveLiveChannel] = useState<LiveChannel | null>(null);
  const [watchlistIds, setWatchlistIds] = useState<Set<string>>(
    () => new Set(getGuestWatchlist())
  );
  const [toast, setToast] = useState('');
  const [showSplash, setShowSplash] = useState(true);
  const [visibleLimit, setVisibleLimit] = useState(24);
  const [extraCycles, setExtraCycles] = useState(0);
  const [watchProfile, setWatchProfile] = useState<WatchProfile>(() => loadWatchProfile());
  const [loadingMoreRemote, setLoadingMoreRemote] = useState(false);
  const [hasMoreRemote, setHasMoreRemote] = useState(false);

  const firestoreCursorRef = useRef<QueryDocumentSnapshot | null>(null);
  const hasMoreFirestoreRef = useRef(false);
  const channelContinuationsRef = useRef<
    Map<
      string,
      {
        channel: YouTubeChannel;
        token: string;
        innertubeVersion?: string;
      }
    >
  >(new Map());
  const loadingMoreRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const knownVideoIdsRef = useRef<Set<string>>(new Set());

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2800);
  }, []);

  const refreshHasMoreRemote = useCallback(() => {
    setHasMoreRemote(
      hasMoreFirestoreRef.current || channelContinuationsRef.current.size > 0
    );
  }, []);

  const syncLiveChannelVideos = useCallback(async (baseMovies: Movie[]) => {
    try {
      const chSnap = await getDocs(
        query(
          collection(db, 'youtubeChannels'),
          where('enabled', '==', true)
        )
      );
      if (chSnap.empty) return;

      const enabledChannels = chSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<YouTubeChannel, 'id'>),
      }));

      const knownVideoIds = new Set<string>(knownVideoIdsRef.current);
      for (const m of baseMovies) {
        const vid = extractYouTubeId(m.videoUrl);
        if (vid) knownVideoIds.add(vid);
      }

      const fetchedResults = await Promise.allSettled(
        enabledChannels.map(async (ch) => {
          const data = await fetchYouTubeChannel(ch.channelUrl, false);
          return { ch, data };
        })
      );

      channelContinuationsRef.current.clear();
      const autoMovies: Movie[] = [];
      for (const res of fetchedResults) {
        if (res.status !== 'fulfilled') continue;
        const { ch, data } = res.value;
        if (data.continuationToken) {
          channelContinuationsRef.current.set(ch.id, {
            channel: ch,
            token: data.continuationToken,
            innertubeVersion: data.innertubeVersion,
          });
        }
        for (const v of data.videos) {
          if (knownVideoIds.has(v.videoId)) continue;
          knownVideoIds.add(v.videoId);
          autoMovies.push(buildLiveAutoSyncMovie(v, ch));
        }
      }

      knownVideoIdsRef.current = knownVideoIds;
      refreshHasMoreRemote();

      if (autoMovies.length > 0) {
        setMovies((prev) => {
          const existingIds = new Set(prev.map((m) => extractYouTubeId(m.videoUrl) || m.id));
          const uniqueFresh = autoMovies.filter((m) => {
            const vid = extractYouTubeId(m.videoUrl);
            return vid ? !existingIds.has(vid) : !existingIds.has(m.id);
          });
          if (uniqueFresh.length === 0) return prev;
          return sortByNewest([...uniqueFresh, ...prev]);
        });
      }
    } catch {
      // Non-blocking: catalog continues displaying normally if channel sync is offline
    }
  }, [refreshHasMoreRemote]);

  const loadMoreRemoteVideos = useCallback(async () => {
    if (loadingMoreRef.current) return;
    if (!hasMoreFirestoreRef.current && channelContinuationsRef.current.size === 0) {
      return;
    }

    loadingMoreRef.current = true;
    setLoadingMoreRemote(true);
    const newlyLoaded: Movie[] = [];

    try {
      // 1) Fetch next Firestore batch if available
      if (hasMoreFirestoreRef.current && firestoreCursorRef.current) {
        const nextQuery = query(
          collection(db, 'movies'),
          where('status', '==', 'published'),
          startAfter(firestoreCursorRef.current),
          limit(200)
        );
        const snap = await getDocs(nextQuery);
        if (snap.empty) {
          hasMoreFirestoreRef.current = false;
          firestoreCursorRef.current = null;
        } else {
          firestoreCursorRef.current = snap.docs[snap.docs.length - 1];
          hasMoreFirestoreRef.current = snap.docs.length === 200;
          for (const d of snap.docs) {
            const item = {
              id: d.id,
              ...(d.data() as Omit<Movie, 'id'>),
            };
            const vid = extractYouTubeId(item.videoUrl);
            if (vid) knownVideoIdsRef.current.add(vid);
            newlyLoaded.push(item);
          }
        }
      }

      // 2) Fetch next continuation page from all connected YouTube channels (unlimited feed)
      const contEntries = Array.from(channelContinuationsRef.current.entries());
      if (contEntries.length > 0) {
        const results = await Promise.allSettled(
          contEntries.map(async ([chId, state]) => {
            const page = await fetchMoreYouTubeChannelVideos(
              state.token,
              state.innertubeVersion
            );
            return { chId, state, page };
          })
        );

        for (const res of results) {
          if (res.status !== 'fulfilled') continue;
          const { chId, state, page } = res.value;
          if (page.continuationToken && page.videos.length > 0) {
            channelContinuationsRef.current.set(chId, {
              channel: state.channel,
              token: page.continuationToken,
              innertubeVersion: state.innertubeVersion,
            });
          } else {
            channelContinuationsRef.current.delete(chId);
          }

          for (const v of page.videos) {
            if (knownVideoIdsRef.current.has(v.videoId)) continue;
            knownVideoIdsRef.current.add(v.videoId);
            newlyLoaded.push(buildLiveAutoSyncMovie(v, state.channel));
          }
        }
      }

      if (newlyLoaded.length > 0) {
        setMovies((prev) => {
          const existingKeys = new Set(
            prev.map((m) => extractYouTubeId(m.videoUrl) || m.id)
          );
          const unique = newlyLoaded.filter((m) => {
            const key = extractYouTubeId(m.videoUrl) || m.id;
            if (existingKeys.has(key)) return false;
            existingKeys.add(key);
            return true;
          });
          if (unique.length === 0) return prev;
          return [...prev, ...sortByNewest(unique)];
        });
      }
    } catch {
      // Non-blocking: silently retain already loaded videos
    } finally {
      loadingMoreRef.current = false;
      setLoadingMoreRemote(false);
      refreshHasMoreRemote();
    }
  }, [refreshHasMoreRemote]);

  const loadPublishedMovies = useCallback(async () => {
    setMoviesLoading(true);
    firestoreCursorRef.current = null;
    hasMoreFirestoreRef.current = false;
    channelContinuationsRef.current.clear();
    knownVideoIdsRef.current = new Set();

    let baseList: Movie[] = LOCAL_PUBLISHED_PREVIEW;
    try {
      const batchSize = 200;
      const q = query(
        collection(db, 'movies'),
        where('status', '==', 'published'),
        limit(batchSize)
      );
      const snap = await getDocs(q);
      if (snap.empty) {
        baseList = LOCAL_PUBLISHED_PREVIEW;
        setMovies(LOCAL_PUBLISHED_PREVIEW);
        setIsPreviewFallback(true);
      } else {
        firestoreCursorRef.current = snap.docs[snap.docs.length - 1];
        hasMoreFirestoreRef.current = snap.docs.length === batchSize;
        const fetched = sortByNewest(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Movie, 'id'>),
          }))
        );
        for (const m of fetched) {
          const vid = extractYouTubeId(m.videoUrl);
          if (vid) knownVideoIdsRef.current.add(vid);
        }
        baseList = fetched;
        setMovies(fetched);
        setIsPreviewFallback(false);
      }
    } catch {
      // Graceful preview fallback if Firestore is empty or offline
      baseList = LOCAL_PUBLISHED_PREVIEW;
      setMovies(LOCAL_PUBLISHED_PREVIEW);
      setIsPreviewFallback(true);
    } finally {
      setMoviesLoading(false);
      refreshHasMoreRemote();
    }

    // Pull any newly uploaded videos from connected YouTube channels seamlessly
    void syncLiveChannelVideos(baseList);
  }, [refreshHasMoreRemote, syncLiveChannelVideos]);

  const loadSiteSettings = useCallback(async () => {
    try {
      const snap = await getDoc(doc(db, 'settings', 'site'));
      if (snap.exists()) {
        setSiteSettings(snap.data() as SiteSettings);
      }
    } catch {
      // Default placeholder ad slot displays gracefully
    }
  }, []);

  const loadAdItems = useCallback(async () => {
    try {
      const q = isAdmin
        ? query(collection(db, 'adItems'), limit(60))
        : query(
            collection(db, 'adItems'),
            where('enabled', '==', true),
            limit(60)
          );
      const snap = await getDocs(q);
      const items = snap.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AdItem, 'id'>),
        }))
        .sort((a, b) => a.order - b.order);
      setAdItems(items);
    } catch {
      // Keep current/empty ad list if offline
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadPublishedMovies();
    void loadSiteSettings();
  }, [loadPublishedMovies, loadSiteSettings]);

  useEffect(() => {
    void loadAdItems();
  }, [loadAdItems]);

  // Sync user watchlist when authenticated
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setWatchlistIds(new Set(getGuestWatchlist()));
      return;
    }
    let cancelled = false;
    const loadWatchlist = async () => {
      try {
        const snap = await getDocs(
          query(collection(db, 'users', user.uid, 'watchlist'))
        );
        if (!cancelled) {
          const merged = new Set(getGuestWatchlist());
          snap.docs.forEach((d) => merged.add(d.id));
          setWatchlistIds(merged);
        }
      } catch {
        // Keep local watchlist
      }
    };
    void loadWatchlist();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const handleToggleWatchlist = useCallback(
    async (movieId: string) => {
      const currentlySaved = watchlistIds.has(movieId);
      const next = new Set(watchlistIds);
      if (currentlySaved) {
        next.delete(movieId);
      } else {
        next.add(movieId);
      }
      setWatchlistIds(next);
      setGuestWatchlist(Array.from(next));
      showToast(
        currentlySaved ? 'ওয়াচলিস্ট থেকে সরানো হয়েছে।' : 'ওয়াচলিস্টে যুক্ত করা হয়েছে।'
      );

      const targetMovie = movies.find((m) => m.id === movieId);
      if (
        user?.emailVerified &&
        !movieId.startsWith('demo-') &&
        !targetMovie?.isChannelAutoSync
      ) {
        try {
          const ref = doc(db, 'users', user.uid, 'watchlist', movieId);
          if (currentlySaved) {
            await deleteDoc(ref);
          } else {
            await setDoc(ref, {
              movieId,
              userId: user.uid,
              addedAt: serverTimestamp(),
            });
          }
        } catch {
          // Non-blocking sync; local copy remains intact
        }
      }
    },
    [watchlistIds, user, movies, showToast]
  );

  const handleViewIncremented = useCallback((movieId: string) => {
    setMovies((prev) =>
      prev.map((m) => (m.id === movieId ? { ...m, views: m.views + 1 } : m))
    );
    setSelectedMovie((prev) =>
      prev && prev.id === movieId ? { ...prev, views: prev.views + 1 } : prev
    );
  }, []);

  const handleMovieWatched = useCallback((movie: Movie) => {
    const updated = recordMovieWatch(movie);
    setWatchProfile(updated);
  }, []);

  const heroMovies = useMemo(() => {
    const featured = movies.filter((m) => m.featured);
    return featured.length > 0 ? featured : movies.slice(0, 4);
  }, [movies]);

  const personalizedMovies = useMemo(() => {
    if (watchProfile.totalWatches === 0 || movies.length === 0) return [];
    return getPersonalizedSuggestions(movies, watchProfile, { limit: 4 });
  }, [movies, watchProfile]);

  const visibleMovies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = [...movies];

    if (currentView === 'watchlist') {
      list = list.filter((m) => watchlistIds.has(m.id));
    } else if (currentView === 'trending') {
      list.sort((a, b) => b.views - a.views || b.rating - a.rating);
    } else if (activeCategory !== 'সবগুলো') {
      list = list.filter(
        (m) =>
          m.language === activeCategory || m.categories.includes(activeCategory)
      );
    } else if (!q && watchProfile.totalWatches > 0) {
      // Keep the newest 4 posts pinned at top, personalize the rest seamlessly
      list = rankHomeFeed(list, watchProfile, 4);
    }

    if (q) {
      list = list.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.actors.toLowerCase().includes(q) ||
          m.tags.toLowerCase().includes(q) ||
          m.language.toLowerCase().includes(q) ||
          String(m.releaseYear).includes(q)
      );
    }

    return list;
  }, [movies, currentView, activeCategory, searchQuery, watchlistIds, watchProfile]);

  useEffect(() => {
    setVisibleLimit(24);
    setExtraCycles(0);
  }, [currentView, activeCategory, searchQuery]);

  const isEndlessHome =
    currentView === 'home' && !searchQuery.trim() && visibleMovies.length > 0;

  const feedEntries = useMemo<FeedEntry[]>(() => {
    const baseEntries: FeedEntry[] = visibleMovies.map((movie) => ({
      feedKey: movie.id,
      movie,
    }));

    if (!isEndlessHome || extraCycles === 0) {
      return baseEntries;
    }

    const result: FeedEntry[] = [...baseEntries];
    for (let c = 1; c <= extraCycles; c++) {
      const wave = buildEndlessWave(visibleMovies, c);
      for (let i = 0; i < wave.length; i++) {
        const movie = wave[i];
        result.push({
          feedKey: `${movie.id}__w${c}_${i}`,
          movie,
        });
      }
    }
    return result;
  }, [visibleMovies, isEndlessHome, extraCycles]);

  const displayedEntries = useMemo(
    () => feedEntries.slice(0, visibleLimit),
    [feedEntries, visibleLimit]
  );

  const cycleCooldownRef = useRef(0);

  const triggerAdvanceFeed = useCallback(() => {
    if (currentView === 'admin' || currentView === 'live') return;
    if (visibleMovies.length === 0) return;

    // 1) Reveal next batch of already-loaded entries immediately
    if (visibleLimit < feedEntries.length) {
      const nextLimit = visibleLimit + 24;
      setVisibleLimit(nextLimit);
      // Prefetch more real Firestore/YouTube videos early while the viewer scrolls
      if (
        isEndlessHome &&
        hasMoreRemote &&
        !loadingMoreRef.current &&
        (feedEntries.length - nextLimit <= 96 || nextLimit >= 48)
      ) {
        void loadMoreRemoteVideos();
      }
      return;
    }

    // 2) Try fetching real new videos from Firestore / YouTube continuation pages first
    if (isEndlessHome && hasMoreRemote && !loadingMoreRef.current) {
      void loadMoreRemoteVideos();
      return;
    }

    // 3) Seamless never-ending Home waves once current remote pages are caught up
    if (isEndlessHome && !loadingMoreRef.current) {
      const now = Date.now();
      if (now - cycleCooldownRef.current < 260) return;
      cycleCooldownRef.current = now;
      setExtraCycles((prev) => prev + 1);
      setVisibleLimit((prev) => prev + 24);
    }
  }, [
    currentView,
    visibleMovies.length,
    visibleLimit,
    feedEntries.length,
    isEndlessHome,
    hasMoreRemote,
    loadMoreRemoteVideos,
  ]);

  // Automatic infinite scroll via both IntersectionObserver and rAF-throttled scroll fallback
  useEffect(() => {
    if (currentView === 'admin' || currentView === 'live') return;
    if (moviesLoading || visibleMovies.length === 0) return;

    const node = sentinelRef.current;
    let observer: IntersectionObserver | null = null;
    if (node) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            triggerAdvanceFeed();
          }
        },
        { rootMargin: '900px 0px' }
      );
      observer.observe(node);
    }

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const remaining =
          document.documentElement.scrollHeight -
          (window.scrollY + window.innerHeight);
        if (remaining < 1100) {
          triggerAdvanceFeed();
        }
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [currentView, moviesLoading, visibleMovies.length, triggerAdvanceFeed]);

  const trendingMovies = useMemo(() => {
    return [...movies].sort((a, b) => b.views - a.views).slice(0, 5);
  }, [movies]);

  const handleSelectCategory = (cat: string) => {
    setActiveCategory(cat);
    setCurrentView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: AppView) => {
    setCurrentView(view);
    if (view === 'home') {
      setActiveCategory('সবগুলো');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <div className="relative min-h-screen bg-transparent text-[#F1F5F9] flex flex-col">
      <GalaxyBackground />
      <Header
        currentView={currentView}
        activeCategory={activeCategory}
        searchQuery={searchQuery}
        watchlistCount={watchlistIds.size}
        isAdmin={isAdmin}
        onNavigate={handleNavigate}
        onSelectCategory={handleSelectCategory}
        onSearchChange={setSearchQuery}
      />

      <main className="relative z-10 flex-1 pb-[76px] sm:pb-16">
        {currentView === 'admin' ? (
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center pt-24">
                <GangchilLoader label="অ্যাডমিন প্যানেল লোড হচ্ছে..." />
              </div>
            }
          >
            <AdminDashboard
              siteSettings={siteSettings}
              adItems={adItems}
              onSettingsUpdated={setSiteSettings}
              onAdItemsChanged={() => void loadAdItems()}
              onCatalogMutated={() => void loadPublishedMovies()}
              onBackHome={() => handleNavigate('home')}
            />
          </Suspense>
        ) : currentView === 'live' ? (
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center pt-24">
                <GangchilLoader label="লাইভ টিভি লোড হচ্ছে..." />
              </div>
            }
          >
            <LiveTVSection siteSettings={siteSettings} adItems={adItems} />
          </Suspense>
        ) : (
          <>
            {/* Hero banner slider on Home view when not searching */}
            {currentView === 'home' && !searchQuery.trim() && (
              moviesLoading ? (
                <HeroSkeleton />
              ) : (
                <HeroSlider
                  movies={heroMovies}
                  watchlistIds={watchlistIds}
                  onPlay={setSelectedMovie}
                  onToggleWatchlist={(id) => void handleToggleWatchlist(id)}
                />
              )
            )}

            {/* Top spacer when hero is hidden */}
            {(currentView !== 'home' || Boolean(searchQuery.trim())) && (
              <div className="h-[104px] md:h-20" />
            )}

            {/* Banner ad slot on every listing page (below hero on home, or top of other views) */}
            {currentView === 'home' && !searchQuery.trim() && (
              <AdSlot variant="banner" settings={siteSettings} />
            )}

            {/* Personalized Auto-Suggested Rail (appears once viewer watches any video) */}
            {currentView === 'home' &&
              !searchQuery.trim() &&
              activeCategory === 'সবগুলো' &&
              !moviesLoading &&
              personalizedMovies.length > 0 && (
                <section className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 pt-6 pb-2">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div>
                      <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-teal-300" />
                        আপনার পছন্দের অনুযায়ী
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5">
                        আপনার দেখা ভিডিওর ধরনের ওপর ভিত্তি করে অটো সাজেস্টেড
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-6 sm:gap-x-5">
                    {personalizedMovies.map((movie) => (
                      <MovieCard
                        key={`rec-${movie.id}`}
                        movie={movie}
                        isSaved={watchlistIds.has(movie.id)}
                        onPlay={setSelectedMovie}
                        onToggleWatchlist={(id) => void handleToggleWatchlist(id)}
                      />
                    ))}
                  </div>
                </section>
              )}

            {/* Catalog / Filter section */}
            <section className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 pt-5 sm:pt-6 pb-8 space-y-4 sm:space-y-6">
              {/* Interactive category filter bar & heading */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                    {currentView === 'trending' && (
                      <Flame className="w-5 h-5 text-amber-400" />
                    )}
                    {currentView === 'watchlist' && (
                      <Bookmark className="w-5 h-5 text-amber-400" />
                    )}
                    {searchQuery.trim()
                      ? `সার্চ ফলাফল: "${searchQuery.trim()}"`
                      : currentView === 'trending'
                      ? 'ট্রেন্ডিং চলচ্চিত্র'
                      : currentView === 'watchlist'
                      ? 'আপনার ওয়াচলিস্ট'
                      : activeCategory === 'সবগুলো'
                      ? 'সর্বশেষ প্রকাশিত'
                      : `${activeCategory} কালেকশন`}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1 tabular-nums">
                    {toBanglaDigits(visibleMovies.length)}
                    {isEndlessHome && hasMoreRemote ? '+' : ''}টি ভিডিও লোড হয়েছে
                    {isEndlessHome ? ' · নিচে স্ক্রল করলে আনলিমিটেড চলবে' : ''}
                    {isPreviewFallback ? ' · ডেমো প্রিভিউ' : ''}
                  </p>
                </div>

                {/* Inline desktop search input for quick filtering */}
                <div className="relative w-full md:w-72 shrink-0">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="নাম, অভিনেতা, সাল বা ট্যাগ..."
                    className="w-full h-10 pl-9 pr-3 rounded-lg bg-white/[0.05] border border-white/[0.09] text-sm text-white placeholder:text-slate-400 focus:border-amber-500/70 focus:outline-none"
                  />
                </div>
              </div>

              {/* Scrollable category filter buttons on Home */}
              {currentView === 'home' && (
                <div
                  role="tablist"
                  aria-label="ক্যাটাগরি ফিল্টার"
                  className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
                >
                  {['সবগুলো', ...NAV_CATEGORIES].map((cat) => {
                    const active = activeCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                          active
                            ? 'bg-amber-500 text-slate-950 font-semibold'
                            : 'bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.09]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Grid */}
              {moviesLoading ? (
                <MovieGridSkeleton count={10} />
              ) : visibleMovies.length === 0 ? (
                <div className="space-y-6">
                  <div className="glass-subtle rounded-2xl p-12 text-center space-y-3">
                    <p className="text-base font-medium text-white">
                      {currentView === 'watchlist'
                        ? 'আপনার ওয়াচলিস্টে এখনও কোনো মুভি নেই।'
                        : 'এই খোঁজ বা ক্যাটাগরিতে কোনো মুভি পাওয়া যায়নি।'}
                    </p>
                    <p className="text-xs text-slate-400">
                      অন্য কোনো নাম, অভিনেতা, সাল অথবা ক্যাটাগরি দিয়ে আবার চেষ্টা করুন।
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setActiveCategory('সবগুলো');
                        setCurrentView('home');
                      }}
                      className="mt-2 px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400"
                    >
                      সব মুভি দেখুন
                    </button>
                  </div>
                  <AdSlot variant="banner" contained settings={siteSettings} />
                </div>
              ) : (
                <div className="space-y-6">
                  {buildFeedSegments(displayedEntries).map((segment, segIdx) => (
                    <div key={`feed-seg-${segIdx}`} className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-6 sm:gap-x-5 sm:gap-y-7">
                        {segment.items.map((entry) => (
                          <MovieCard
                            key={entry.feedKey}
                            movie={entry.movie}
                            isSaved={watchlistIds.has(entry.movie.id)}
                            onPlay={setSelectedMovie}
                            onToggleWatchlist={(id) => void handleToggleWatchlist(id)}
                          />
                        ))}
                      </div>
                      {segment.liveTvBatchAfter !== null && (
                        <InlineLiveTVStrip
                          batchIndex={segment.liveTvBatchAfter}
                          onSelectChannel={setActiveLiveChannel}
                          onViewAll={() => handleNavigate('live')}
                        />
                      )}
                      {segment.showBannerAfter && (
                        <AdSlot variant="banner" contained settings={siteSettings} />
                      )}
                    </div>
                  ))}
                  {/* Automatic infinite scroll sentinel & smooth status */}
                  <div
                    ref={sentinelRef}
                    aria-live="polite"
                    className="flex flex-col items-center justify-center gap-3 pt-4 pb-2"
                  >
                    {(loadingMoreRemote ||
                      isEndlessHome ||
                      visibleLimit < feedEntries.length) && (
                      <button
                        type="button"
                        disabled={loadingMoreRemote}
                        onClick={triggerAdvanceFeed}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl glass-subtle text-sm font-semibold text-teal-200 hover:text-white hover:border-teal-400/50 transition-colors disabled:opacity-70"
                      >
                        <Loader2 className="w-4 h-4 animate-spin text-teal-300" />
                        আরও ভিডিও লোড হচ্ছে...
                      </button>
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* Secondary Trending rail on Home view */}
            {currentView === 'home' &&
              !searchQuery.trim() &&
              activeCategory === 'সবগুলো' &&
              trendingMovies.length > 0 && (
                <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-4 border-t border-white/[0.06]">
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <Flame className="w-5 h-5 text-amber-400" />
                      এখন সবচেয়ে জনপ্রিয়
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleNavigate('trending')}
                      className="text-xs sm:text-sm text-amber-400 hover:text-amber-300 font-medium whitespace-nowrap"
                    >
                      সবগুলো দেখুন
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-6 sm:gap-x-5 sm:gap-y-7">
                    {trendingMovies.map((movie) => (
                      <MovieCard
                        key={`trend-${movie.id}`}
                        movie={movie}
                        isSaved={watchlistIds.has(movie.id)}
                        onPlay={setSelectedMovie}
                        onToggleWatchlist={(id) => void handleToggleWatchlist(id)}
                      />
                    ))}
                  </div>
                  <AdSlot variant="banner" contained settings={siteSettings} />
                </section>
              )}
          </>
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onSelectCategory={handleSelectCategory}
      />

      {/* Movie Player Modal */}
      {selectedMovie && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 bg-[#04061A]/85 flex items-center justify-center">
              <GangchilLoader label="প্লেয়ার লোড হচ্ছে..." />
            </div>
          }
        >
          <MoviePlayerModal
            movie={selectedMovie}
            allMovies={movies}
            watchlistIds={watchlistIds}
            watchProfile={watchProfile}
            siteSettings={siteSettings}
            adItems={adItems}
            onClose={() => setSelectedMovie(null)}
            onSelectMovie={setSelectedMovie}
            onToggleWatchlist={(id) => void handleToggleWatchlist(id)}
            onViewIncremented={handleViewIncremented}
            onMovieWatched={handleMovieWatched}
          />
        </Suspense>
      )}

      {/* Inline Live TV Player Modal */}
      {activeLiveChannel && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 bg-[#04061A]/85 flex items-center justify-center">
              <GangchilLoader label="চ্যানেল লোড হচ্ছে..." />
            </div>
          }
        >
          <LiveTVPlayer
            channel={activeLiveChannel}
            relatedChannels={LIVE_CHANNELS.filter(
              (c) =>
                c.category === activeLiveChannel.category &&
                c.id !== activeLiveChannel.id
            )}
            categoryLabel={
              LIVE_CATEGORIES.find((c) => c.key === activeLiveChannel.category)
                ?.label ?? ''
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
            onClose={() => setActiveLiveChannel(null)}
            onSelectChannel={setActiveLiveChannel}
          />
        </Suspense>
      )}

      {/* Subtle toast feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-[76px] sm:bottom-14 left-1/2 -translate-x-1/2 z-[60] glass-panel rounded-lg px-4 py-2.5 text-xs sm:text-sm text-white shadow-2xl whitespace-nowrap"
        >
          {toast}
        </div>
      )}

      {/* Offline connectivity indicator */}
      <OfflineIndicator />

      {/* Opening brand & logo splash animation */}
      {showSplash && <SplashIntro onComplete={handleSplashComplete} />}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <GangchilApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
