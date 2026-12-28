import { useCallback, useEffect, useState } from 'react';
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
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Link2,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  Trash2,
  Youtube,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import {
  ALL_CATEGORIES,
  LANGUAGES,
  QUALITIES,
  VALIDATION_LIMITS,
  type Movie,
  type MovieLanguage,
  type MovieQuality,
  type YouTubeChannel,
} from '../types/movie';
import { sanitizeText, toBanglaDigits } from '../utils/sanitize';
import { extractYouTubeId } from '../utils/youtube';
import {
  buildMoviePayloadFromVideo,
  fetchYouTubeChannel,
  isValidYouTubeChannelInput,
  normalizeChannelCategories,
} from '../utils/youtubeChannel';

interface YouTubeChannelManagerProps {
  existingMovies: Movie[];
  onCatalogMutated: () => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

function formatSyncTime(ts?: YouTubeChannel['lastSyncedAt']): string {
  if (!ts) return 'সদ্য যুক্ত হয়েছে';
  try {
    const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date();
    return date.toLocaleString('bn-BD', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'সম্প্রতি';
  }
}

export function YouTubeChannelManager({
  existingMovies,
  onCatalogMutated,
  onNotice,
  onError,
}: YouTubeChannelManagerProps) {
  const { user, isAdmin } = useAuth();
  const [channels, setChannels] = useState<YouTubeChannel[]>([]);
  const [loading, setLoading] = useState(true);
  const [channelUrl, setChannelUrl] = useState('');
  const [language, setLanguage] = useState<MovieLanguage>('বাংলা');
  const [quality, setQuality] = useState<MovieQuality>('1080p HD');
  const [categories, setCategories] = useState<string[]>(['বাংলা']);
  const [adding, setAdding] = useState(false);
  const [statusStep, setStatusStep] = useState('');
  const [localError, setLocalError] = useState('');
  const [localNotice, setLocalNotice] = useState('');
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const reportError = (msg: string) => {
    setLocalError(msg);
    if (msg) setLocalNotice('');
    onError(msg);
  };

  const reportNotice = (msg: string) => {
    setLocalNotice(msg);
    if (msg) setLocalError('');
    onNotice(msg);
  };

  const loadChannels = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const q = query(collection(db, 'youtubeChannels'));
      const snap = await getDocs(q);
      const list = snap.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<YouTubeChannel, 'id'>),
        }))
        .sort((a, b) => a.channelName.localeCompare(b.channelName));
      setChannels(list);
    } catch (err) {
      console.error('Failed to load youtubeChannels:', err);
      setLocalError('চ্যানেল তালিকা লোড করা যায়নি। পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadChannels();
  }, [loadChannels]);

  const toggleCategory = (cat: string) => {
    setCategories((prev) => {
      if (prev.includes(cat)) {
        return prev.length > 1 ? prev.filter((c) => c !== cat) : prev;
      }
      if (prev.length >= VALIDATION_LIMITS.categoriesMax) return prev;
      return [...prev, cat];
    });
  };

  const syncVideosIntoCatalog = async (
    channelData: Awaited<ReturnType<typeof fetchYouTubeChannel>>,
    meta: {
      language: MovieLanguage;
      quality: MovieQuality;
      categories: string[];
    }
  ): Promise<number> => {
    if (!user) return 0;

    // Deduplicate against already loaded movies by YouTube video ID
    const knownVideoIds = new Set<string>();
    for (const m of existingMovies) {
      const vid = extractYouTubeId(m.videoUrl);
      if (vid) knownVideoIds.add(vid);
      if (m.id.startsWith('yt-')) knownVideoIds.add(m.id.slice(3));
    }

    const candidates = channelData.videos
      .filter((v) => !knownVideoIds.has(v.videoId));

    if (candidates.length === 0) return 0;

    // Verify docs don't already exist in Firestore so we never fail immutable createdAt rule
    const existenceChecks = await Promise.allSettled(
      candidates.map(async (v) => {
        const snap = await getDoc(doc(db, 'movies', `yt-${v.videoId}`));
        return { video: v, exists: snap.exists() };
      })
    );

    const freshVideos = existenceChecks
      .filter(
        (r): r is PromiseFulfilledResult<{ video: (typeof candidates)[number]; exists: boolean }> =>
          r.status === 'fulfilled' && !r.value.exists
      )
      .map((r) => r.value.video);

    if (freshVideos.length === 0) return 0;

    let written = 0;
    const CHUNK = 10;
    for (let i = 0; i < freshVideos.length; i += CHUNK) {
      const slice = freshVideos.slice(i, i + CHUNK);
      const batch = writeBatch(db);
      for (const video of slice) {
        const movieDocId = `yt-${video.videoId}`;
        const payload = buildMoviePayloadFromVideo(
          video,
          {
            channelName: channelData.channelName,
            language: meta.language,
            quality: meta.quality,
            categories: meta.categories,
          },
          user.uid
        );
        batch.set(doc(db, 'movies', movieDocId), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      written += slice.length;
    }

    return written;
  };

  const handleAddChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setLocalNotice('');
    onError('');

    if (!isAdmin || !user) {
      reportError('চ্যানেল যুক্ত করতে অ্যাডমিন অ্যাকাউন্ট দিয়ে সাইন ইন করুন।');
      return;
    }

    const raw = channelUrl.trim();
    if (!raw) {
      reportError('অনুগ্রহ করে একটি ইউটিউব চ্যানেল লিংক বা @হ্যান্ডেল লিখুন।');
      return;
    }
    if (!isValidYouTubeChannelInput(raw)) {
      reportError(
        'সঠিক ইউটিউব চ্যানেল লিংক দিন (যেমন: https://www.youtube.com/@ChannelName বা https://www.youtube.com/channel/UC...)।'
      );
      return;
    }

    const safeCategories = normalizeChannelCategories(categories);
    setAdding(true);
    setStatusStep('চ্যানেলের তথ্য আনা হচ্ছে...');
    try {
      const fetched = await fetchYouTubeChannel(raw, true);

      setStatusStep('চ্যানেল সংরক্ষণ করা হচ্ছে...');
      const channelRef = doc(db, 'youtubeChannels', fetched.channelId);
      const existingSnap = await getDoc(channelRef);
      const safeName = sanitizeText(fetched.channelName, 120) || 'YouTube Channel';
      const safeAvatar =
        fetched.avatarUrl && /^https?:\/\//i.test(fetched.avatarUrl)
          ? fetched.avatarUrl.slice(0, 500)
          : '';
      const safeUrl = /^https?:\/\//i.test(fetched.channelUrl)
        ? fetched.channelUrl.slice(0, 500)
        : `https://www.youtube.com/channel/${fetched.channelId}`;

      if (existingSnap.exists()) {
        await updateDoc(channelRef, {
          channelName: safeName,
          channelUrl: safeUrl,
          avatarUrl: safeAvatar,
          language,
          quality,
          categories: safeCategories,
          enabled: true,
          videoCount: Math.min(10000, fetched.videos.length),
          lastSyncedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(channelRef, {
          channelId: fetched.channelId,
          channelName: safeName,
          channelUrl: safeUrl,
          avatarUrl: safeAvatar,
          language,
          quality,
          categories: safeCategories,
          enabled: true,
          videoCount: Math.min(10000, fetched.videos.length),
          lastSyncedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      setStatusStep('ভিডিওগুলো অটো-সিঙ্ক করা হচ্ছে...');
      let addedCount = 0;
      let syncWarning = '';
      try {
        addedCount = await syncVideosIntoCatalog(fetched, {
          language,
          quality,
          categories: safeCategories,
        });
      } catch (syncErr) {
        console.error('Video batch sync warning:', syncErr);
        syncWarning = ' (ভিডিওগুলো মূল পেজে স্বয়ংক্রিয়ভাবে প্রদর্শিত হবে।)';
      }

      setChannelUrl('');
      await loadChannels();
      onCatalogMutated();

      reportNotice(
        addedCount > 0
          ? `"${safeName}" যুক্ত হয়েছে এবং ${toBanglaDigits(addedCount)}টি নতুন ভিডিও স্বয়ংক্রিয়ভাবে যুক্ত হয়েছে।`
          : `"${safeName}" যুক্ত ও সিঙ্ক করা হয়েছে (মোট ${toBanglaDigits(fetched.videos.length)}টি ভিডিও পাওয়া গেছে)।${syncWarning}`
      );
    } catch (err) {
      console.error('Add channel failed:', err);
      const rawMsg = err instanceof Error ? err.message : '';
      const msg =
        rawMsg.includes('permission') || rawMsg.includes('PERMISSION_DENIED')
          ? 'ডেটাবেস অনুমতির কারণে চ্যানেল সংরক্ষণ করা যায়নি। ভেরিফায়েড অ্যাডমিন অ্যাকাউন্ট দিয়ে আবার লগইন করুন।'
          : rawMsg && !rawMsg.startsWith('{')
          ? rawMsg
          : 'চ্যানেল যুক্ত করা যায়নি। লিংকটি সঠিক কি না দেখে আবার চেষ্টা করুন।';
      reportError(msg);
    } finally {
      setAdding(false);
      setStatusStep('');
    }
  };

  const handleManualSync = async (channel: YouTubeChannel) => {
    if (!isAdmin || !user) return;
    reportError('');
    setSyncingId(channel.id);
    try {
      const fetched = await fetchYouTubeChannel(channel.channelUrl, true);
      let addedCount = 0;
      try {
        addedCount = await syncVideosIntoCatalog(fetched, {
          language: channel.language,
          quality: channel.quality,
          categories: channel.categories,
        });
      } catch (syncErr) {
        console.error('Manual sync video write warning:', syncErr);
      }

      await updateDoc(doc(db, 'youtubeChannels', channel.id), {
        channelName: sanitizeText(fetched.channelName, 120) || channel.channelName,
        avatarUrl:
          fetched.avatarUrl && /^https?:\/\//i.test(fetched.avatarUrl)
            ? fetched.avatarUrl.slice(0, 500)
            : channel.avatarUrl,
        videoCount: Math.min(10000, Math.max(channel.videoCount, fetched.videos.length)),
        lastSyncedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await loadChannels();
      onCatalogMutated();

      reportNotice(
        addedCount > 0
          ? `"${channel.channelName}" থেকে ${toBanglaDigits(addedCount)}টি নতুন ভিডিও যুক্ত হয়েছে।`
          : `"${channel.channelName}" ইতিমধ্যে হালনাগাদ আছে — নতুন কোনো ভিডিও পাওয়া যায়নি।`
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'সিঙ্ক সম্পন্ন করা যায়নি।';
      reportError(msg);
    } finally {
      setSyncingId(null);
    }
  };

  const handleToggleEnabled = async (channel: YouTubeChannel) => {
    if (!isAdmin) return;
    onError('');
    try {
      await updateDoc(doc(db, 'youtubeChannels', channel.id), {
        enabled: !channel.enabled,
        updatedAt: serverTimestamp(),
      });
      setChannels((prev) =>
        prev.map((c) =>
          c.id === channel.id ? { ...c, enabled: !channel.enabled } : c
        )
      );
      onCatalogMutated();
      onNotice(
        !channel.enabled
          ? `"${channel.channelName}" অটো-সিঙ্ক চালু হয়েছে।`
          : `"${channel.channelName}" অটো-সিঙ্ক সাময়িকভাবে বন্ধ করা হয়েছে।`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `youtubeChannels/${channel.id}`);
    }
  };

  const handleDeleteChannel = async (channel: YouTubeChannel) => {
    if (!isAdmin) return;
    onError('');
    try {
      await deleteDoc(doc(db, 'youtubeChannels', channel.id));
      setChannels((prev) => prev.filter((c) => c.id !== channel.id));
      setConfirmDeleteId(null);
      onCatalogMutated();
      onNotice(`"${channel.channelName}" তালিকা থেকে সরানো হয়েছে।`);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `youtubeChannels/${channel.id}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Add channel form */}
      <form
        noValidate
        onSubmit={(e) => void handleAddChannel(e)}
        className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 inline-flex items-center justify-center shrink-0">
            <Youtube className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">
              ইউটিউব চ্যানেল অটো-সিঙ্ক যুক্ত করুন
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
              যেকোনো ইউটিউব চ্যানেলের লিংক বসালে ওই চ্যানেলের সর্বশেষ ভিডিওগুলো স্বয়ংক্রিয়ভাবে যুক্ত হবে এবং ভবিষ্যতে নতুন ভিডিও আপলোড হলে তা নিজে থেকেই এখানে চলে আসবে। সব ভিডিও এখনকার মতো একই প্লেয়ার ও বিজ্ঞাপন ব্যবস্থাসহ চলবে।
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-6 space-y-1.5">
            <label htmlFor="yt-channel-url" className="text-xs font-medium text-slate-300">
              ইউটিউব চ্যানেল লিংক বা @হ্যান্ডেল
            </label>
            <div className="relative">
              <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="yt-channel-url"
                type="text"
                required
                value={channelUrl}
                onChange={(e) => setChannelUrl(e.target.value)}
                placeholder="https://www.youtube.com/@ChannelName"
                className="w-full h-11 pl-9 pr-3 rounded-lg bg-white/[0.06] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <label htmlFor="yt-channel-lang" className="text-xs font-medium text-slate-300">
              ভাষা
            </label>
            <select
              id="yt-channel-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value as MovieLanguage)}
              className="w-full h-11 px-3 rounded-lg bg-[#0F1422] border border-white/[0.1] text-sm text-white focus:border-amber-500 focus:outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <label htmlFor="yt-channel-quality" className="text-xs font-medium text-slate-300">
              মান (Quality)
            </label>
            <select
              id="yt-channel-quality"
              value={quality}
              onChange={(e) => setQuality(e.target.value as MovieQuality)}
              className="w-full h-11 px-3 rounded-lg bg-[#0F1422] border border-white/[0.1] text-sm text-white focus:border-amber-500 focus:outline-none"
            >
              {QUALITIES.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-300">
            ক্যাটাগরি নির্বাচন করুন ({toBanglaDigits(categories.length)}/{toBanglaDigits(VALIDATION_LIMITS.categoriesMax)})
          </p>
          <div className="flex flex-wrap gap-2">
            {ALL_CATEGORIES.map((cat) => {
              const active = categories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    active
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {localNotice && (
          <div
            role="status"
            className="rounded-xl bg-emerald-500/12 border border-emerald-500/30 px-4 py-3 text-xs sm:text-sm text-emerald-300 flex items-start gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{localNotice}</span>
          </div>
        )}

        {localError && (
          <div
            role="alert"
            className="rounded-xl bg-rose-500/12 border border-rose-500/30 px-4 py-3 text-xs sm:text-sm text-rose-300 flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{localError}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-xs text-slate-400 inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            সমর্থিত: @handle, /channel/UC..., /c/..., বা যেকোনো ভিডিও লিংক
          </span>
          <button
            type="submit"
            disabled={adding}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold disabled:opacity-60 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${adding ? 'animate-spin' : ''}`} />
            {adding ? statusStep || 'চ্যানেল সিঙ্ক হচ্ছে...' : 'চ্যানেল যুক্ত ও সিঙ্ক করুন'}
          </button>
        </div>
      </form>

      {/* Connected channels list */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            যুক্ত করা চ্যানেলসমূহ ({toBanglaDigits(channels.length)})
          </h3>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-28 rounded-xl skeleton-shimmer" />
            <div className="h-28 rounded-xl skeleton-shimmer" />
          </div>
        ) : channels.length === 0 ? (
          <div className="glass-subtle rounded-2xl p-8 text-center text-sm text-slate-400">
            এখনো কোনো ইউটিউব চ্যানেল যুক্ত করা হয়নি। উপরের বক্সে চ্যানেল লিংক দিয়ে শুরু করুন।
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {channels.map((ch) => {
              const isSyncing = syncingId === ch.id;
              return (
                <div
                  key={ch.id}
                  className={`glass-subtle rounded-2xl p-4 sm:p-5 flex flex-col gap-4 border ${
                    ch.enabled ? 'border-white/[0.08]' : 'border-white/[0.04] opacity-70'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    {ch.avatarUrl ? (
                      <img
                        src={ch.avatarUrl}
                        alt={ch.channelName}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-full object-cover bg-slate-800 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-amber-500/15 text-amber-400 inline-flex items-center justify-center shrink-0">
                        <Youtube className="w-5 h-5" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm sm:text-base font-bold text-white truncate">
                          {ch.channelName}
                        </h4>
                        <span
                          className={`text-[11px] font-medium ${
                            ch.enabled ? 'text-emerald-400' : 'text-slate-400'
                          }`}
                        >
                          {ch.enabled ? '● অটো-সিঙ্ক চালু' : '○ বন্ধ'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 mt-1">
                        <span>{ch.language}</span>
                        <span>•</span>
                        <span>{ch.quality}</span>
                        <span>•</span>
                        <span>সর্বশেষ {toBanglaDigits(ch.videoCount)}টি ভিডিও</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        {ch.categories.map((cat) => (
                          <span
                            key={cat}
                            className="px-2 py-0.5 rounded bg-white/[0.06] text-[11px] text-slate-300"
                          >
                            {cat}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/[0.07]">
                    <span className="text-[11px] text-slate-500">
                      সিঙ্ক: {formatSyncTime(ch.lastSyncedAt)}
                    </span>

                    <div className="flex items-center gap-2 flex-wrap">
                      <a
                        href={ch.channelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 hover:text-white inline-flex items-center justify-center transition-colors"
                        title="চ্যানেল দেখুন"
                        aria-label="চ্যানেল দেখুন"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>

                      <button
                        type="button"
                        onClick={() => void handleToggleEnabled(ch)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs text-slate-200 transition-colors"
                      >
                        {ch.enabled ? (
                          <>
                            <PauseCircle className="w-3.5 h-3.5 text-amber-400" />
                            <span>বন্ধ</span>
                          </>
                        ) : (
                          <>
                            <PlayCircle className="w-3.5 h-3.5 text-emerald-400" />
                            <span>চালু</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isSyncing}
                        onClick={() => void handleManualSync(ch)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-medium disabled:opacity-60 transition-colors"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                        <span>{isSyncing ? 'হচ্ছে...' : 'সিঙ্ক'}</span>
                      </button>

                      {confirmDeleteId === ch.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => void handleDeleteChannel(ch)}
                            className="px-2 py-1.5 rounded-lg bg-rose-500 text-white text-xs font-semibold hover:bg-rose-400"
                          >
                            নিশ্চিত
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1.5 rounded-lg bg-white/[0.08] text-slate-300 text-xs hover:bg-white/[0.14]"
                          >
                            না
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(ch.id)}
                          className="w-8 h-8 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 inline-flex items-center justify-center transition-colors"
                          title="চ্যানেল সরান"
                          aria-label="চ্যানেল সরান"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
