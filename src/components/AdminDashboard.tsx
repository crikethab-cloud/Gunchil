import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Eye,
  Film,
  LogOut,
  Pencil,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  Trash2,
  Upload,
  X,
  Youtube,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { SEED_MOVIES } from '../data/seedMovies';
import {
  AD_MEDIA_LIMITS,
  ALL_CATEGORIES,
  LANGUAGES,
  QUALITIES,
  VALIDATION_LIMITS,
  VIDEO_AD_DEFAULTS,
  type AdItem,
  type Movie,
  type MovieFormInput,
  type MovieLanguage,
  type MovieQuality,
  type MovieStatus,
  type SiteSettings,
  type SlotAdType,
} from '../types/movie';
import {
  formatPublishDate,
  formatViews,
  isSafeHttpUrl,
  isSafeImageUrl,
  sanitizeMultiline,
  sanitizeText,
  toBanglaDigits,
  validateMovieInput,
} from '../utils/sanitize';
import {
  extractYouTubeId,
  getYouTubeThumbUrl,
  isYouTubeThumbUrl,
  normalizeImageUrl,
} from '../utils/youtube';
import { uploadAdMedia } from '../utils/adMedia';
import { SmartImage } from './SmartImage';
import { AdPlaylistEditor } from './AdPlaylistEditor';
import { AdSlot } from './AdSlot';
import { YouTubeChannelManager } from './YouTubeChannelManager';

interface AdminDashboardProps {
  siteSettings: SiteSettings | null;
  adItems: AdItem[];
  onSettingsUpdated: (next: SiteSettings) => void;
  onAdItemsChanged: () => Promise<void> | void;
  onCatalogMutated: () => void;
  onBackHome: () => void;
}

const EMPTY_FORM: MovieFormInput = {
  title: '',
  posterUrl: '',
  bannerUrl: '',
  videoUrl: '',
  server2Url: '',
  videoType: 'youtube',
  quality: '1080p HD',
  releaseYear: new Date().getFullYear(),
  duration: '২ঘ ০মি',
  language: 'বাংলা',
  categories: ['বাংলা'],
  actors: '',
  tags: '',
  rating: 8.0,
  description: '',
  status: 'draft',
  featured: false,
};

export function AdminDashboard({
  siteSettings,
  adItems,
  onSettingsUpdated,
  onAdItemsChanged,
  onCatalogMutated,
  onBackHome,
}: AdminDashboardProps) {
  const { user, isAdmin, authReady, authBusy, signInWithGoogle, signInWithEmail, logout } =
    useAuth();

  // Login states
  const [loginTab, setLoginTab] = useState<'google' | 'email'>('google');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Dashboard states
  const [activeTab, setActiveTab] = useState<'movies' | 'channels' | 'ads'>('movies');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | MovieStatus>('all');
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [seeding, setSeeding] = useState(false);

  // Add/Edit Form Modal
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<MovieFormInput>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<Movie | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Ad Settings form
  const [adsEnabled, setAdsEnabled] = useState(siteSettings?.adsEnabled ?? true);
  const [bannerAdTitle, setBannerAdTitle] = useState(siteSettings?.bannerAdTitle ?? '');
  const [bannerAdLink, setBannerAdLink] = useState(siteSettings?.bannerAdLink ?? '');
  const [bannerAdImage, setBannerAdImage] = useState(siteSettings?.bannerAdImage ?? '');
  const [bannerAdType, setBannerAdType] = useState<SlotAdType>(siteSettings?.bannerAdType ?? 'image');
  const [bannerAdHtml, setBannerAdHtml] = useState(siteSettings?.bannerAdHtml ?? '');
  const [bannerAdMediaId, setBannerAdMediaId] = useState(siteSettings?.bannerAdMediaId ?? '');
  const [playerAdTitle, setPlayerAdTitle] = useState(siteSettings?.playerAdTitle ?? '');
  const [playerAdLink, setPlayerAdLink] = useState(siteSettings?.playerAdLink ?? '');
  const [playerAdImage, setPlayerAdImage] = useState(siteSettings?.playerAdImage ?? '');
  const [playerAdType, setPlayerAdType] = useState<SlotAdType>(siteSettings?.playerAdType ?? 'image');
  const [playerAdHtml, setPlayerAdHtml] = useState(siteSettings?.playerAdHtml ?? '');
  const [playerAdMediaId, setPlayerAdMediaId] = useState(siteSettings?.playerAdMediaId ?? '');
  const [uploadingSlot, setUploadingSlot] = useState<'banner' | 'player' | null>(null);
  const [videoAdsEnabled, setVideoAdsEnabled] = useState(
    siteSettings?.videoAdsEnabled ?? false
  );
  const [videoAdUrls, setVideoAdUrls] = useState<string[]>(
    siteSettings?.videoAdUrls ?? []
  );
  const [newVideoAdUrl, setNewVideoAdUrl] = useState('');
  const [videoAdIntervalMinutes, setVideoAdIntervalMinutes] = useState<number>(
    siteSettings?.videoAdIntervalMinutes ?? VIDEO_AD_DEFAULTS.intervalMinutes
  );
  const [videoAdSkipSeconds, setVideoAdSkipSeconds] = useState<number>(
    siteSettings?.videoAdSkipSeconds ?? VIDEO_AD_DEFAULTS.skipSeconds
  );
  const [savingAds, setSavingAds] = useState(false);

  useEffect(() => {
    if (siteSettings) {
      setAdsEnabled(siteSettings.adsEnabled);
      setBannerAdTitle(siteSettings.bannerAdTitle);
      setBannerAdLink(siteSettings.bannerAdLink);
      setBannerAdImage(siteSettings.bannerAdImage);
      setBannerAdType(siteSettings.bannerAdType ?? 'image');
      setBannerAdHtml(siteSettings.bannerAdHtml ?? '');
      setBannerAdMediaId(siteSettings.bannerAdMediaId ?? '');
      setPlayerAdTitle(siteSettings.playerAdTitle);
      setPlayerAdLink(siteSettings.playerAdLink);
      setPlayerAdImage(siteSettings.playerAdImage);
      setPlayerAdType(siteSettings.playerAdType ?? 'image');
      setPlayerAdHtml(siteSettings.playerAdHtml ?? '');
      setPlayerAdMediaId(siteSettings.playerAdMediaId ?? '');
      setVideoAdsEnabled(siteSettings.videoAdsEnabled ?? false);
      setVideoAdUrls(siteSettings.videoAdUrls ?? []);
      setVideoAdIntervalMinutes(
        siteSettings.videoAdIntervalMinutes ?? VIDEO_AD_DEFAULTS.intervalMinutes
      );
      setVideoAdSkipSeconds(
        siteSettings.videoAdSkipSeconds ?? VIDEO_AD_DEFAULTS.skipSeconds
      );
    }
  }, [siteSettings]);

  const loadAdminMovies = async () => {
    if (!authReady || !isAdmin) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const q = query(
        collection(db, 'movies'),
        orderBy('createdAt', 'desc')
      );
      const snap = await getDocs(q);
      setMovies(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Movie, 'id'>),
        }))
      );
    } catch (err) {
      console.error('Failed to load admin movies:', err);
      setErrorMsg('ক্যাটালগ লোড করা যায়নি। ইন্টারনেট সংযোগ ও অ্যাডমিন লগইন যাচাই করে আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAdminMovies();
  }, [authReady, isAdmin]);

  const filteredMovies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return movies.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.language.toLowerCase().includes(q) ||
        m.actors.toLowerCase().includes(q) ||
        m.tags.toLowerCase().includes(q) ||
        String(m.releaseYear).includes(q)
      );
    });
  }, [movies, search, statusFilter]);

  const stats = useMemo(() => {
    const published = movies.filter((m) => m.status === 'published').length;
    const draft = movies.length - published;
    const totalViews = movies.reduce((acc, m) => acc + (m.views || 0), 0);
    return { total: movies.length, published, draft, totalViews };
  }, [movies]);

  const flashNotice = (text: string) => {
    setNotice(text);
    window.setTimeout(() => setNotice(''), 4000);
  };

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setFormOpen(true);
  };

  const openEditForm = (m: Movie) => {
    setEditingId(m.id);
    setForm({
      title: m.title,
      posterUrl: m.posterUrl,
      bannerUrl: m.bannerUrl,
      videoUrl: m.videoUrl,
      server2Url: m.server2Url || '',
      videoType: m.videoType,
      quality: m.quality,
      releaseYear: m.releaseYear,
      duration: m.duration,
      language: m.language,
      categories: m.categories,
      actors: m.actors || '',
      tags: m.tags || '',
      rating: m.rating,
      description: m.description,
      status: m.status,
      featured: m.featured,
    });
    setFormError('');
    setFormOpen(true);
  };

  const toggleCategory = (cat: string) => {
    setForm((prev) => {
      const exists = prev.categories.includes(cat);
      if (exists) {
        return {
          ...prev,
          categories: prev.categories.filter((c) => c !== cat),
        };
      }
      if (prev.categories.length >= VALIDATION_LIMITS.categoriesMax) return prev;
      return { ...prev, categories: [...prev.categories, cat] };
    });
  };

  const handleSaveMovie = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setFormError('');
    const detectedYtId = extractYouTubeId(form.videoUrl);
    const fallbackThumb = detectedYtId ? getYouTubeThumbUrl(detectedYtId) : '';
    const resolvedPoster =
      normalizeImageUrl(form.posterUrl) || fallbackThumb;
    const resolvedBanner =
      normalizeImageUrl(form.bannerUrl) || resolvedPoster || fallbackThumb;

    const normalizedForm: MovieFormInput = {
      ...form,
      posterUrl: resolvedPoster,
      bannerUrl: resolvedBanner,
    };

    const validationErr = validateMovieInput(normalizedForm);
    if (validationErr) {
      setFormError(validationErr);
      return;
    }

    const payload = {
      title: sanitizeText(normalizedForm.title, VALIDATION_LIMITS.titleMax),
      posterUrl: normalizedForm.posterUrl.slice(0, VALIDATION_LIMITS.urlMax),
      bannerUrl: normalizedForm.bannerUrl.slice(0, VALIDATION_LIMITS.urlMax),
      videoUrl: normalizedForm.videoUrl.trim().slice(0, VALIDATION_LIMITS.urlMax),
      server2Url: normalizedForm.server2Url.trim().slice(0, VALIDATION_LIMITS.urlMax),
      videoType: 'youtube' as const,
      quality: form.quality,
      releaseYear: Math.floor(Number(form.releaseYear)),
      duration: sanitizeText(form.duration, VALIDATION_LIMITS.durationMax),
      language: form.language,
      categories: form.categories.slice(0, VALIDATION_LIMITS.categoriesMax),
      actors: sanitizeText(form.actors, VALIDATION_LIMITS.actorsMax),
      tags: sanitizeText(form.tags, VALIDATION_LIMITS.tagsMax),
      rating: Number(Number(form.rating).toFixed(1)),
      description: sanitizeMultiline(
        form.description,
        VALIDATION_LIMITS.descriptionMax
      ),
      status: form.status,
      featured: Boolean(form.featured),
      updatedAt: serverTimestamp(),
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, 'movies', editingId), payload);
        flashNotice('মুভির তথ্য সফলভাবে আপডেট করা হয়েছে।');
      } else {
        await addDoc(collection(db, 'movies'), {
          ...payload,
          views: 0,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
        });
        flashNotice('নতুন মুভি সফলভাবে যুক্ত করা হয়েছে।');
      }
      setFormOpen(false);
      await loadAdminMovies();
      onCatalogMutated();
    } catch (err) {
      handleFirestoreError(
        err,
        editingId ? OperationType.UPDATE : OperationType.CREATE,
        editingId ? `movies/${editingId}` : 'movies'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (m: Movie) => {
    const nextStatus: MovieStatus = m.status === 'published' ? 'draft' : 'published';
    try {
      await updateDoc(doc(db, 'movies', m.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setMovies((prev) =>
        prev.map((item) => (item.id === m.id ? { ...item, status: nextStatus } : item))
      );
      onCatalogMutated();
      flashNotice(
        nextStatus === 'published'
          ? `"${m.title}" এখন দর্শকদের জন্য প্রকাশিত।`
          : `"${m.title}" ড্রাফটে সরানো হয়েছে।`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `movies/${m.id}`);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteDoc(doc(db, 'movies', deleteTarget.id));
      setMovies((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
      onCatalogMutated();
      flashNotice('মুভিটি সফলভাবে মুছে ফেলা হয়েছে।');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `movies/${deleteTarget.id}`);
    } finally {
      setDeleting(false);
    }
  };

  const handleSeedMovies = async () => {
    if (!user || !isAdmin) return;
    setSeeding(true);
    setErrorMsg('');
    try {
      const existingIds = new Set(movies.map((m) => m.id));
      const batch = writeBatch(db);
      for (const item of SEED_MOVIES) {
        const docId = `seed-${item.slug}`;
        const ref = doc(db, 'movies', docId);
        if (existingIds.has(docId)) {
          batch.update(ref, {
            videoUrl: item.videoUrl,
            server2Url: item.server2Url,
            videoType: item.videoType,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(
            ref,
            {
              title: item.title,
              posterUrl: item.posterUrl,
              bannerUrl: item.bannerUrl,
              videoUrl: item.videoUrl,
              server2Url: item.server2Url,
              videoType: item.videoType,
              quality: item.quality,
              releaseYear: item.releaseYear,
              duration: item.duration,
              language: item.language,
              categories: item.categories,
              actors: item.actors,
              tags: item.tags,
              rating: item.rating,
              description: item.description,
              status: item.status,
              featured: item.featured,
              views: item.views,
              ownerId: user.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            },
            { merge: false }
          );
        }
      }
      await batch.commit();
      await loadAdminMovies();
      onCatalogMutated();
      flashNotice('সকল নমুনা মুভির ইউটিউব লিংক সফলভাবে সংরক্ষিত হয়েছে।');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'movies');
    } finally {
      setSeeding(false);
    }
  };

  const handleAddVideoAdUrl = () => {
    setErrorMsg('');
    const trimmed = newVideoAdUrl.trim();
    if (!trimmed) return;
    if (!isSafeHttpUrl(trimmed) || !extractYouTubeId(trimmed)) {
      setErrorMsg(
        'সঠিক ইউটিউব ভিডিও লিংক দিন (যেমন: https://youtu.be/... বা https://www.youtube.com/watch?v=...)।'
      );
      return;
    }
    if (videoAdUrls.length >= VIDEO_AD_DEFAULTS.maxUrls) {
      setErrorMsg(`সর্বোচ্চ ${toBanglaDigits(VIDEO_AD_DEFAULTS.maxUrls)}টি ভিডিও বিজ্ঞাপন লিংক যুক্ত করা যাবে।`);
      return;
    }
    const newId = extractYouTubeId(trimmed);
    if (videoAdUrls.some((u) => extractYouTubeId(u) === newId)) {
      setErrorMsg('এই ইউটিউব ভিডিও লিংকটি ইতিমধ্যে তালিকায় আছে।');
      return;
    }
    setVideoAdUrls((prev) => [...prev, trimmed.slice(0, VALIDATION_LIMITS.adUrlMax)]);
    setNewVideoAdUrl('');
  };

  const handleSlotImageUpload = async (slot: 'banner' | 'player', file: File | null) => {
    if (!file) return;
    setErrorMsg('');
    setUploadingSlot(slot);
    try {
      const mediaId = await uploadAdMedia('image', file);
      if (slot === 'banner') {
        setBannerAdMediaId(mediaId);
        setBannerAdType('image');
      } else {
        setPlayerAdMediaId(mediaId);
        setPlayerAdType('image');
      }
      flashNotice('গ্যালারি থেকে ইমেজ আপলোড হয়েছে। পরিবর্তন স্থায়ী করতে নিচের সংরক্ষণ বাটনে ক্লিক করুন।');
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : 'ইমেজ আপলোড করা যায়নি।'
      );
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleSaveAds = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setErrorMsg('');

    if (bannerAdLink.trim() && !isSafeHttpUrl(bannerAdLink)) {
      setErrorMsg('ব্যানার অ্যাড লিংক অবশ্যই https:// দিয়ে শুরু হতে হবে।');
      return;
    }
    if (playerAdLink.trim() && !isSafeHttpUrl(playerAdLink)) {
      setErrorMsg('প্লেয়ার অ্যাড লিংক অবশ্যই https:// দিয়ে শুরু হতে হবে।');
      return;
    }
    if (bannerAdImage.trim() && !isSafeImageUrl(bannerAdImage)) {
      setErrorMsg('ব্যানার অ্যাড ইমেজ URL সঠিক নয়।');
      return;
    }
    if (playerAdImage.trim() && !isSafeImageUrl(playerAdImage)) {
      setErrorMsg('প্লেয়ার অ্যাড ইমেজ URL সঠিক নয়।');
      return;
    }

    let finalVideoAdUrls = [...videoAdUrls];
    const pendingUrl = newVideoAdUrl.trim();
    if (pendingUrl) {
      if (!isSafeHttpUrl(pendingUrl) || !extractYouTubeId(pendingUrl)) {
        setErrorMsg('নতুন বিজ্ঞাপনের ইউটিউব ভিডিও লিংকটি সঠিক নয়।');
        return;
      }
      const pendingId = extractYouTubeId(pendingUrl);
      if (
        !finalVideoAdUrls.some((u) => extractYouTubeId(u) === pendingId) &&
        finalVideoAdUrls.length < VIDEO_AD_DEFAULTS.maxUrls
      ) {
        finalVideoAdUrls = [
          ...finalVideoAdUrls,
          pendingUrl.slice(0, VALIDATION_LIMITS.adUrlMax),
        ];
      }
    }

    const cleanInterval = Math.floor(Number(videoAdIntervalMinutes));
    if (
      !Number.isInteger(cleanInterval) ||
      cleanInterval < VIDEO_AD_DEFAULTS.intervalMin ||
      cleanInterval > VIDEO_AD_DEFAULTS.intervalMax
    ) {
      setErrorMsg('বিজ্ঞাপনের বিরতি ১ থেকে ১২০ মিনিটের মধ্যে হতে হবে।');
      return;
    }

    const cleanSkip = Math.floor(Number(videoAdSkipSeconds));
    if (
      !Number.isInteger(cleanSkip) ||
      cleanSkip < VIDEO_AD_DEFAULTS.skipMin ||
      cleanSkip > VIDEO_AD_DEFAULTS.skipMax
    ) {
      setErrorMsg('স্কিপ বাটন আসার সময় ১ থেকে ৬০ সেকেন্ডের মধ্যে হতে হবে।');
      return;
    }

    const hasEnabledAdItem = adItems.some((item) => item.enabled);
    if (videoAdsEnabled && finalVideoAdUrls.length === 0 && !hasEnabledAdItem) {
      setErrorMsg('বিজ্ঞাপন চালু করতে কমপক্ষে ১টি ইউটিউব লিংক, ইমেজ, ভিডিও বা HTML বিজ্ঞাপন যুক্ত করুন।');
      return;
    }

    setSavingAds(true);
    try {
      const payload = {
        adsEnabled,
        bannerAdTitle: sanitizeText(bannerAdTitle, VALIDATION_LIMITS.adTitleMax),
        bannerAdLink: bannerAdLink.trim().slice(0, VALIDATION_LIMITS.adUrlMax),
        bannerAdImage: bannerAdImage.trim().slice(0, VALIDATION_LIMITS.adUrlMax),
        bannerAdType,
        bannerAdHtml: bannerAdHtml.trim().slice(0, AD_MEDIA_LIMITS.maxHtmlLength),
        bannerAdMediaId,
        playerAdTitle: sanitizeText(playerAdTitle, VALIDATION_LIMITS.adTitleMax),
        playerAdLink: playerAdLink.trim().slice(0, VALIDATION_LIMITS.adUrlMax),
        playerAdImage: playerAdImage.trim().slice(0, VALIDATION_LIMITS.adUrlMax),
        playerAdType,
        playerAdHtml: playerAdHtml.trim().slice(0, AD_MEDIA_LIMITS.maxHtmlLength),
        playerAdMediaId,
        videoAdsEnabled,
        videoAdUrls: finalVideoAdUrls.slice(0, VIDEO_AD_DEFAULTS.maxUrls),
        videoAdIntervalMinutes: cleanInterval,
        videoAdSkipSeconds: cleanSkip,
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'settings', 'site'), payload);
      setVideoAdUrls(finalVideoAdUrls);
      setNewVideoAdUrl('');
      onSettingsUpdated({ ...payload, updatedAt: null });
      flashNotice('মনিটাইজেশন ও বিজ্ঞাপন সেটিংস সংরক্ষিত হয়েছে।');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/site');
    } finally {
      setSavingAds(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('Google লগইন সম্পন্ন করা যায়নি। পপআপ অনুমতি দিয়ে আবার চেষ্টা করুন।');
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      await signInWithEmail(email, password);
    } catch {
      setAuthError(
        'ইমেইল বা পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন অথবা Google লগইন ব্যবহার করুন।'
      );
    }
  };

  // Unauthenticated Login View
  if (!authReady) {
    return (
      <div className="pt-28 pb-20 max-w-md mx-auto px-4">
        <div className="h-64 rounded-2xl skeleton-shimmer" />
      </div>
    );
  }

  if (!user) {
    return (
      <section className="pt-28 pb-20 max-w-md mx-auto px-4">
        <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs text-amber-400 font-semibold mb-1">গাংচিল অ্যাডমিন</p>
            <h1 className="text-2xl font-bold text-white">অ্যাডমিন লগইন</h1>
            <p className="text-sm text-slate-400 mt-1">
              মুভি আপলোড, পাবলিশিং ও অ্যাড স্লট পরিচালনা করতে অনুমোদিত অ্যাকাউন্ট দিয়ে সাইন ইন করুন।
            </p>
          </div>

          <div className="flex gap-1 p-1 bg-white/[0.05] rounded-lg">
            <button
              type="button"
              onClick={() => {
                setLoginTab('google');
                setAuthError('');
              }}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors ${
                loginTab === 'google'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Google লগইন
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginTab('email');
                setAuthError('');
              }}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors ${
                loginTab === 'email'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              ইমেইল ও পাসওয়ার্ড
            </button>
          </div>

          {loginTab === 'google' ? (
            <div className="space-y-4">
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleGoogleLogin()}
                className="w-full h-11 rounded-lg bg-white text-slate-950 font-semibold text-sm hover:bg-slate-100 disabled:opacity-60 transition-colors"
              >
                {authBusy ? 'সাইন ইন হচ্ছে...' : 'Google দিয়ে সাইন ইন করুন'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleEmailLogin} className="space-y-3.5">
              <div>
                <label className="block text-xs text-slate-300 mb-1">ইমেইল</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">পাসওয়ার্ড</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white focus:border-amber-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authBusy}
                className="w-full h-11 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 disabled:opacity-60 transition-colors"
              >
                {authBusy ? 'লগইন হচ্ছে...' : 'লগইন করুন'}
              </button>
            </form>
          )}

          {authError && <p className="text-xs text-rose-400 leading-relaxed">{authError}</p>}

          <button
            type="button"
            onClick={onBackHome}
            className="w-full text-center text-xs text-slate-400 hover:text-white pt-2"
          >
            মূল ওয়েবসাইটে ফিরে যান
          </button>
        </div>
      </section>
    );
  }

  // Authenticated but not an authorized admin
  if (!isAdmin) {
    return (
      <section className="pt-28 pb-20 max-w-lg mx-auto px-4">
        <div className="glass-panel rounded-2xl p-8 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-amber-400 mx-auto" />
          <h1 className="text-xl font-bold text-white">অ্যাডমিন অনুমোদন নেই</h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            এই অ্যাকাউন্টের অ্যাডমিন ড্যাশবোর্ডে প্রবেশাধিকার নেই। অনুমোদিত অ্যাডমিন অ্যাকাউন্ট দিয়ে সাইন ইন করুন।
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onBackHome}
              className="px-4 py-2 rounded-lg bg-white/[0.06] text-white text-sm hover:bg-white/[0.12]"
            >
              হোমে ফিরুন
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400"
            >
              লগআউট
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Authorized Admin Dashboard
  return (
    <section className="pt-[112px] md:pt-24 pb-20 max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 space-y-8">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div>
          <p className="text-xs text-amber-400 font-semibold">অ্যাডমিন ড্যাশবোর্ড</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-0.5">
            গাংচিল কনটেন্ট ম্যানেজার
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleSeedMovies()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/[0.06] border border-white/[0.1] text-white text-sm font-medium hover:bg-white/[0.12] disabled:opacity-60 whitespace-nowrap"
          >
            <Database className="w-4 h-4 text-amber-400" />
            {seeding
              ? 'সিঙ্ক হচ্ছে...'
              : movies.length === 0
              ? 'নমুনা মুভি যুক্ত করুন'
              : 'নমুনা ইউটিউব লিংক আপডেট করুন'}
          </button>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-sm font-semibold hover:bg-amber-400 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন মুভি</span>
          </button>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/[0.05] text-slate-300 text-sm hover:text-white hover:bg-white/[0.1] whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>লগআউট</span>
          </button>
        </div>
      </div>

      {/* Notices */}
      {notice && (
        <div className="glass-subtle rounded-xl px-4 py-3 text-sm text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}
      {errorMsg && (
        <div className="glass-subtle rounded-xl px-4 py-3 text-sm text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* KPI summary row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-subtle rounded-xl p-4 sm:p-5">
          <p className="text-xs text-slate-400">মোট মুভি ও সিরিজ</p>
          <p className="text-2xl sm:text-3xl font-bold text-white mt-1 tabular-nums">
            {toBanglaDigits(stats.total)}
          </p>
        </div>
        <div className="glass-subtle rounded-xl p-4 sm:p-5">
          <p className="text-xs text-slate-400">প্রকাশিত (Published)</p>
          <p className="text-2xl sm:text-3xl font-bold text-emerald-400 mt-1 tabular-nums">
            {toBanglaDigits(stats.published)}
          </p>
        </div>
        <div className="glass-subtle rounded-xl p-4 sm:p-5">
          <p className="text-xs text-slate-400">ড্রাফট (Draft)</p>
          <p className="text-2xl sm:text-3xl font-bold text-amber-400 mt-1 tabular-nums">
            {toBanglaDigits(stats.draft)}
          </p>
        </div>
        <div className="glass-subtle rounded-xl p-4 sm:p-5">
          <p className="text-xs text-slate-400">মোট ভিউ</p>
          <p className="text-2xl sm:text-3xl font-bold text-white mt-1 tabular-nums">
            {formatViews(stats.totalViews)}
          </p>
        </div>
      </div>

      {/* Section tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-white/[0.04] rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('movies')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'movies'
              ? 'bg-amber-500 text-slate-950'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Film className="w-4 h-4" />
          মুভি তালিকা
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('channels')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'channels'
              ? 'bg-amber-500 text-slate-950'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Youtube className="w-4 h-4" />
          ইউটিউব চ্যানেল
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('ads')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'ads'
              ? 'bg-amber-500 text-slate-950'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Settings className="w-4 h-4" />
          মনিটাইজেশন ও অ্যাড স্লট
        </button>
      </div>

      {activeTab === 'movies' ? (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative w-full sm:max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="শিরোনাম, ভাষা, অভিনেতা বা সাল খুঁজুন..."
                className="w-full h-10 pl-9 pr-3 rounded-lg bg-white/[0.05] border border-white/[0.09] text-sm text-white focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-white/[0.04] rounded-lg w-fit">
              {(
                [
                  { id: 'all', label: 'সবগুলো' },
                  { id: 'published', label: 'প্রকাশিত' },
                  { id: 'draft', label: 'ড্রাফট' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    statusFilter === tab.id
                      ? 'bg-white/15 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="glass-subtle rounded-xl overflow-hidden">
            {loading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-12 rounded-lg skeleton-shimmer" />
                ))}
              </div>
            ) : filteredMovies.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <p className="text-sm text-slate-300">
                  {movies.length === 0
                    ? 'এখনও কোনো মুভি যুক্ত করা হয়নি।'
                    : 'ফিল্টারের সাথে মিলে এমন কোনো মুভি পাওয়া যায়নি।'}
                </p>
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={openCreateForm}
                    className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400"
                  >
                    প্রথম মুভি যুক্ত করুন
                  </button>
                  {movies.length === 0 && (
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={() => void handleSeedMovies()}
                      className="px-4 py-2 rounded-lg bg-white/[0.08] text-white text-xs font-medium hover:bg-white/[0.14]"
                    >
                      নমুনা ক্যাটালগ লোড করুন
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.07] text-xs text-slate-400">
                      <th className="py-3 px-4 font-medium">শিরোনাম</th>
                      <th className="py-3 px-4 font-medium">ভাষা / সাল</th>
                      <th className="py-3 px-4 font-medium">কোয়ালিটি</th>
                      <th className="py-3 px-4 font-medium text-right">ভিউ</th>
                      <th className="py-3 px-4 font-medium">স্ট্যাটাস</th>
                      <th className="py-3 px-4 font-medium text-right">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {filteredMovies.map((m) => (
                      <tr key={m.id} className="hover:bg-white/[0.03] transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3 min-w-[200px]">
                            <SmartImage
                              src={m.posterUrl}
                              fallbackSrc={m.bannerUrl}
                              videoUrl={m.videoUrl}
                              alt={m.title}
                              compactFallback
                              className="w-9 h-12 rounded object-cover bg-white/5 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-medium text-white truncate max-w-[240px]">
                                {m.title}
                              </p>
                              <p className="text-xs text-slate-400 truncate max-w-[240px]">
                                {m.categories.join(', ')}
                                {m.featured ? ' · ফিচার্ড' : ''}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-300 tabular-nums whitespace-nowrap">
                          <div>{m.language} · {toBanglaDigits(m.releaseYear)}</div>
                          <div className="text-[11px] text-teal-200/80 mt-0.5">
                            {formatPublishDate(m.createdAt, m.releaseYear)}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-300 whitespace-nowrap">
                          {m.quality}
                        </td>
                        <td className="py-3 px-4 text-right text-slate-200 tabular-nums whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 justify-end">
                            <Eye className="w-3.5 h-3.5 text-slate-500" />
                            {formatViews(m.views)}
                          </span>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => void handleToggleStatus(m)}
                            className={`text-xs font-medium underline underline-offset-4 transition-colors ${
                              m.status === 'published'
                                ? 'text-emerald-400 hover:text-emerald-300'
                                : 'text-amber-400 hover:text-amber-300'
                            }`}
                          >
                            {m.status === 'published' ? 'Published' : 'Draft'}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditForm(m)}
                              aria-label={`${m.title} সম্পাদনা করুন`}
                              className="w-8 h-8 rounded-lg bg-white/[0.05] text-slate-200 hover:bg-white/[0.12] inline-flex items-center justify-center"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(m)}
                              aria-label={`${m.title} মুছে ফেলুন`}
                              className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 inline-flex items-center justify-center"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : activeTab === 'channels' ? (
        <YouTubeChannelManager
          existingMovies={movies}
          onCatalogMutated={() => {
            void loadAdminMovies();
            onCatalogMutated();
          }}
          onNotice={flashNotice}
          onError={setErrorMsg}
        />
      ) : (
        <form onSubmit={handleSaveAds} className="glass-subtle rounded-xl p-6 max-w-3xl space-y-6">
          {/* Mid-roll multi-format ads section */}
          <div className="space-y-4 pb-6 border-b border-white/[0.08]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  ভিডিও বিজ্ঞাপন (শুরুতে, প্রতি ১০ মিনিটে ও শেষে)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  বিজ্ঞাপনগুলো ভিডিওর শুরুতে, প্রতি ১০ মিনিট (বা নির্ধারিত বিরতি) পর পর এবং ভিডিওর শেষে পর্যায়ক্রমে দেখাবে। লাইভ টিভিতে শুরুতে ও নির্ধারিত বিরতিতে দেখাবে।
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-white cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={videoAdsEnabled}
                  onChange={(e) => setVideoAdsEnabled(e.target.checked)}
                  className="w-4 h-4 accent-amber-500"
                />
                <span>চালু</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  বিজ্ঞাপনের বিরতি (মিনিট)
                </label>
                <input
                  type="number"
                  min={VIDEO_AD_DEFAULTS.intervalMin}
                  max={VIDEO_AD_DEFAULTS.intervalMax}
                  value={videoAdIntervalMinutes}
                  onChange={(e) => setVideoAdIntervalMinutes(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white tabular-nums"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  ডিফল্ট: প্রতি ১০ মিনিট পর পর
                </p>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  স্কিপ বাটন আসার সময় (সেকেন্ড)
                </label>
                <input
                  type="number"
                  min={VIDEO_AD_DEFAULTS.skipMin}
                  max={VIDEO_AD_DEFAULTS.skipMax}
                  value={videoAdSkipSeconds}
                  onChange={(e) => setVideoAdSkipSeconds(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white tabular-nums"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  ডিফল্ট: ৫ সেকেন্ড পর স্কিপ করা যাবে
                </p>
              </div>
            </div>

            {/* New multi-format ad composer & saved list */}
            <AdPlaylistEditor
              adItems={adItems}
              onAdItemsChanged={onAdItemsChanged}
              onNotice={flashNotice}
              onError={setErrorMsg}
            />

            {/* Legacy quick YouTube URLs kept for backward compatibility */}
            <div className="space-y-2.5 pt-3 border-t border-white/[0.06]">
              <label className="block text-xs text-slate-400">
                দ্রুত ইউটিউব লিংক তালিকা ({toBanglaDigits(videoAdUrls.length)}/{toBanglaDigits(VIDEO_AD_DEFAULTS.maxUrls)})
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={newVideoAdUrl}
                  maxLength={VALIDATION_LIMITS.adUrlMax}
                  onChange={(e) => setNewVideoAdUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddVideoAdUrl();
                    }
                  }}
                  placeholder="https://youtu.be/... বা https://www.youtube.com/watch?v=..."
                  className="flex-1 h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white"
                />
                <button
                  type="button"
                  onClick={handleAddVideoAdUrl}
                  className="h-10 px-4 rounded-lg bg-white/[0.1] text-white text-xs sm:text-sm font-medium hover:bg-white/[0.16] whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>যুক্ত করুন</span>
                </button>
              </div>

              {videoAdUrls.length > 0 && (
                <ul className="space-y-2 pt-1">
                  {videoAdUrls.map((url, idx) => {
                    const id = extractYouTubeId(url) || url;
                    return (
                      <li
                        key={`${id}-${idx}`}
                        className="flex items-center gap-3 p-2.5 rounded-lg bg-white/[0.04] border border-white/[0.08]"
                      >
                        <SmartImage
                          src={getYouTubeThumbUrl(id)}
                          videoUrl={url}
                          preferWide
                          compactFallback
                          alt={`বিজ্ঞাপন ${idx + 1}`}
                          className="w-20 h-11 rounded object-cover bg-black shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-white">
                            বিজ্ঞাপন #{toBanglaDigits(idx + 1)}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate font-mono">
                            {url}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setVideoAdUrls((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="বিজ্ঞাপন লিংক মুছে ফেলুন"
                          className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 inline-flex items-center justify-center shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Existing banner & player ad slots (image URL, gallery upload, or HTML code) */}
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-white/[0.07]">
            <div>
              <h2 className="text-base font-semibold text-white">ব্যানার ও প্লেয়ার অ্যাড স্লট</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                লিংক, গ্যালারি ইমেজ আপলোড অথবা HTML কোড দিয়ে ব্যানার ও প্লেয়ার অ্যাড সাজান।
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-white cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={adsEnabled}
                onChange={(e) => setAdsEnabled(e.target.checked)}
                className="w-4 h-4 accent-amber-500"
              />
              <span>সক্রিয়</span>
            </label>
          </div>

          {/* Banner Ad Slot */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-medium text-amber-300">
                  ব্যানার অ্যাড স্লট (হিরোর নিচে) — সাইজ ৪×২
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  প্রস্তাবিত অনুপাত ৪:২ (যেমন: ৮০০×৪০০ বা ১২০০×৬০০ পিক্সেল)
                </p>
              </div>
              <div className="flex gap-1 p-0.5 bg-white/[0.05] rounded-lg text-xs shrink-0">
                <button
                  type="button"
                  onClick={() => setBannerAdType('image')}
                  className={`px-2.5 py-1 rounded-md ${bannerAdType === 'image' ? 'bg-amber-500 text-slate-950 font-semibold' : 'text-slate-300'}`}
                >
                  ইমেজ / লিংক
                </button>
                <button
                  type="button"
                  onClick={() => setBannerAdType('html')}
                  className={`px-2.5 py-1 rounded-md ${bannerAdType === 'html' ? 'bg-amber-500 text-slate-950 font-semibold' : 'text-slate-300'}`}
                >
                  HTML কোড
                </button>
              </div>
            </div>
            <input
              type="text"
              value={bannerAdTitle}
              maxLength={VALIDATION_LIMITS.adTitleMax}
              onChange={(e) => setBannerAdTitle(e.target.value)}
              placeholder="বিজ্ঞাপনের শিরোনাম"
              className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white"
            />
            {bannerAdType === 'html' ? (
              <textarea
                rows={4}
                value={bannerAdHtml}
                maxLength={AD_MEDIA_LIMITS.maxHtmlLength}
                onChange={(e) => setBannerAdHtml(e.target.value)}
                placeholder="ব্যানার অ্যাডের HTML কোড লিখুন..."
                className="w-full p-3 rounded-lg bg-[#05070C] border border-white/[0.12] text-xs text-slate-100 font-mono"
              />
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="url"
                    value={bannerAdLink}
                    maxLength={VALIDATION_LIMITS.adUrlMax}
                    onChange={(e) => setBannerAdLink(e.target.value)}
                    placeholder="লিংক URL (https://...)"
                    className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white"
                  />
                  <input
                    type="text"
                    value={bannerAdImage}
                    maxLength={VALIDATION_LIMITS.adUrlMax}
                    onChange={(e) => setBannerAdImage(e.target.value)}
                    placeholder="ইমেজ URL (ঐচ্ছিক)"
                    className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.12] text-xs text-white cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-amber-400" />
                    <span>{uploadingSlot === 'banner' ? 'আপলোড হচ্ছে...' : 'গ্যালারি থেকে ইমেজ আপলোড'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={(e) => void handleSlotImageUpload('banner', e.target.files?.[0] ?? null)}
                      className="sr-only"
                    />
                  </label>
                  {bannerAdMediaId && (
                    <span className="inline-flex items-center gap-2 text-xs text-emerald-300">
                      গ্যালারি ইমেজ সংযুক্ত
                      <button
                        type="button"
                        onClick={() => setBannerAdMediaId('')}
                        className="text-rose-400 hover:underline"
                      >
                        সরান
                      </button>
                    </span>
                  )}
                </div>
              </div>
            )}
            <div className="pt-1">
              <p className="text-[11px] text-slate-400 mb-1.5">লাইভ প্রিভিউ (৪×২):</p>
              <AdSlot
                variant="banner"
                contained
                settings={{
                  adsEnabled: true,
                  bannerAdType,
                  bannerAdTitle,
                  bannerAdImage,
                  bannerAdMediaId,
                  bannerAdLink,
                  bannerAdHtml,
                  playerAdTitle: '',
                  playerAdLink: '',
                  playerAdImage: '',
                }}
              />
            </div>
          </div>

          {/* Player Ad Slot */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-medium text-amber-300">
                  প্লেয়ার অ্যাড স্লট (ভিডিওর নিচে) — সাইজ ৯×৪
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  প্রস্তাবিত অনুপাত ৯:৪ (যেমন: ৯০০×৪০০ পিক্সেল)
                </p>
              </div>
              <div className="flex gap-1 p-0.5 bg-white/[0.05] rounded-lg text-xs shrink-0">
                <button
                  type="button"
                  onClick={() => setPlayerAdType('image')}
                  className={`px-2.5 py-1 rounded-md ${playerAdType === 'image' ? 'bg-amber-500 text-slate-950 font-semibold' : 'text-slate-300'}`}
                >
                  ইমেজ / লিংক
                </button>
                <button
                  type="button"
                  onClick={() => setPlayerAdType('html')}
                  className={`px-2.5 py-1 rounded-md ${playerAdType === 'html' ? 'bg-amber-500 text-slate-950 font-semibold' : 'text-slate-300'}`}
                >
                  HTML কোড
                </button>
              </div>
            </div>
            <input
              type="text"
              value={playerAdTitle}
              maxLength={VALIDATION_LIMITS.adTitleMax}
              onChange={(e) => setPlayerAdTitle(e.target.value)}
              placeholder="বিজ্ঞাপনের শিরোনাম"
              className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white"
            />
            {playerAdType === 'html' ? (
              <textarea
                rows={4}
                value={playerAdHtml}
                maxLength={AD_MEDIA_LIMITS.maxHtmlLength}
                onChange={(e) => setPlayerAdHtml(e.target.value)}
                placeholder="প্লেয়ার অ্যাডের HTML কোড লিখুন..."
                className="w-full p-3 rounded-lg bg-[#05070C] border border-white/[0.12] text-xs text-slate-100 font-mono"
              />
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="url"
                    value={playerAdLink}
                    maxLength={VALIDATION_LIMITS.adUrlMax}
                    onChange={(e) => setPlayerAdLink(e.target.value)}
                    placeholder="লিংক URL (https://...)"
                    className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white"
                  />
                  <input
                    type="text"
                    value={playerAdImage}
                    maxLength={VALIDATION_LIMITS.adUrlMax}
                    onChange={(e) => setPlayerAdImage(e.target.value)}
                    placeholder="ইমেজ URL (ঐচ্ছিক)"
                    className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.12] text-xs text-white cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-amber-400" />
                    <span>{uploadingSlot === 'player' ? 'আপলোড হচ্ছে...' : 'গ্যালারি থেকে ইমেজ আপলোড'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={(e) => void handleSlotImageUpload('player', e.target.files?.[0] ?? null)}
                      className="sr-only"
                    />
                  </label>
                  {playerAdMediaId && (
                    <span className="inline-flex items-center gap-2 text-xs text-emerald-300">
                      গ্যালারি ইমেজ সংযুক্ত
                      <button
                        type="button"
                        onClick={() => setPlayerAdMediaId('')}
                        className="text-rose-400 hover:underline"
                      >
                        সরান
                      </button>
                    </span>
                  )}
                </div>
              </div>
            )}
            <div className="pt-1">
              <p className="text-[11px] text-slate-400 mb-1.5">লাইভ প্রিভিউ (৯×৪):</p>
              <AdSlot
                variant="player"
                contained
                settings={{
                  adsEnabled: true,
                  bannerAdTitle: '',
                  bannerAdLink: '',
                  bannerAdImage: '',
                  playerAdType,
                  playerAdTitle,
                  playerAdImage,
                  playerAdMediaId,
                  playerAdLink,
                  playerAdHtml,
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingAds}
            className="px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 text-sm font-semibold hover:bg-amber-400 disabled:opacity-60"
          >
            {savingAds ? 'সংরক্ষণ হচ্ছে...' : 'অ্যাড সেটিংস সংরক্ষণ করুন'}
          </button>
        </form>
      )}

      {/* Add/Edit Movie Modal */}
      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'মুভি সম্পাদনা' : 'নতুন মুভি যুক্ত করুন'}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-start justify-center overflow-y-auto p-4 sm:p-6"
        >
          <form
            onSubmit={handleSaveMovie}
            className="glass-panel w-full max-w-3xl rounded-2xl p-5 sm:p-7 my-6 space-y-5"
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-white/[0.08]">
              <h2 className="text-xl font-bold text-white">
                {editingId ? 'মুভি সম্পাদনা করুন' : 'নতুন মুভি যুক্ত করুন'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="বন্ধ করুন"
                className="w-9 h-9 rounded-lg hover:bg-white/10 inline-flex items-center justify-center text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-300 mb-1">শিরোনাম *</label>
                <input
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.titleMax}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="যেমন: মেঘের আড়ালে"
                  className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  পোস্টার URL {extractYouTubeId(form.videoUrl) ? '(ইউটিউব থেকে অটো)' : '*'}
                </label>
                <input
                  type="text"
                  required={!extractYouTubeId(form.videoUrl)}
                  maxLength={VALIDATION_LIMITS.urlMax}
                  value={form.posterUrl}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      posterUrl: normalizeImageUrl(e.target.value),
                    })
                  }
                  placeholder="https://... বা /src/assets/..."
                  className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  ব্যানার URL {extractYouTubeId(form.videoUrl) ? '(ইউটিউব থেকে অটো)' : '*'}
                </label>
                <input
                  type="text"
                  required={!extractYouTubeId(form.videoUrl)}
                  maxLength={VALIDATION_LIMITS.urlMax}
                  value={form.bannerUrl}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      bannerUrl: normalizeImageUrl(e.target.value),
                    })
                  }
                  placeholder="https://... বা /src/assets/..."
                  className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white"
                />
              </div>

              {(form.posterUrl.trim() ||
                form.bannerUrl.trim() ||
                extractYouTubeId(form.videoUrl)) && (
                <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                  <div className="flex items-center gap-3">
                    <SmartImage
                      src={form.posterUrl}
                      fallbackSrc={form.bannerUrl}
                      videoUrl={form.videoUrl}
                      alt="পোস্টার প্রিভিউ"
                      compactFallback
                      className="w-14 h-20 rounded-lg object-cover bg-white/5 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-white">পোস্টার প্রিভিউ</p>
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                        {form.posterUrl || 'ইউটিউব থাম্বনেইল ব্যবহৃত হবে'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <SmartImage
                      src={form.bannerUrl}
                      fallbackSrc={form.posterUrl}
                      videoUrl={form.videoUrl}
                      preferWide
                      alt="ব্যানার প্রিভিউ"
                      compactFallback
                      className="w-28 h-16 rounded-lg object-cover bg-white/5 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-white">ব্যানার প্রিভিউ</p>
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                        {form.bannerUrl || 'ইউটিউব থাম্বনেইল ব্যবহৃত হবে'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-300 mb-1">
                  ইউটিউব ভিডিও লিংক *
                </label>
                <input
                  type="url"
                  required
                  maxLength={VALIDATION_LIMITS.urlMax}
                  value={form.videoUrl}
                  onChange={(e) => {
                    const nextUrl = e.target.value;
                    const detectedYt = extractYouTubeId(nextUrl);
                    const autoThumb = detectedYt ? getYouTubeThumbUrl(detectedYt) : '';
                    setForm((prev) => ({
                      ...prev,
                      videoUrl: nextUrl,
                      videoType: 'youtube',
                      posterUrl:
                        autoThumb && (!prev.posterUrl.trim() || isYouTubeThumbUrl(prev.posterUrl))
                          ? autoThumb
                          : prev.posterUrl,
                      bannerUrl:
                        autoThumb && (!prev.bannerUrl.trim() || isYouTubeThumbUrl(prev.bannerUrl))
                          ? autoThumb
                          : prev.bannerUrl,
                    }));
                  }}
                  placeholder="https://youtu.be/... অথবা https://www.youtube.com/watch?v=..."
                  className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white"
                />
                {extractYouTubeId(form.videoUrl) && (
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-400">
                    <span>ইউটিউব ভিডিও ও থাম্বনেইল শনাক্ত হয়েছে</span>
                    <button
                      type="button"
                      onClick={() => {
                        const ytId = extractYouTubeId(form.videoUrl);
                        if (!ytId) return;
                        const thumb = getYouTubeThumbUrl(ytId);
                        setForm((prev) => ({
                          ...prev,
                          posterUrl: thumb,
                          bannerUrl: thumb,
                        }));
                      }}
                      className="text-amber-400 hover:text-amber-300 underline underline-offset-2"
                    >
                      থাম্বনেইল রিসেট করুন
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  ব্যাকআপ ইউটিউব লিংক (ঐচ্ছিক)
                </label>
                <input
                  type="url"
                  maxLength={VALIDATION_LIMITS.urlMax}
                  value={form.server2Url}
                  onChange={(e) => setForm({ ...form, server2Url: e.target.value })}
                  placeholder="https://youtu.be/..."
                  className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">কোয়ালিটি</label>
                <select
                  value={form.quality}
                  onChange={(e) =>
                    setForm({ ...form, quality: e.target.value as MovieQuality })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#101626] border border-white/[0.1] text-sm text-white"
                >
                  {QUALITIES.map((q) => (
                    <option key={q} value={q}>
                      {q}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">রিলিজ সাল</label>
                <input
                  type="number"
                  min={VALIDATION_LIMITS.yearMin}
                  max={VALIDATION_LIMITS.yearMax}
                  value={form.releaseYear}
                  onChange={(e) =>
                    setForm({ ...form, releaseYear: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">দৈর্ঘ্য / পর্ব</label>
                <input
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.durationMax}
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  placeholder="যেমন: ২ঘ ১৫মি বা ৮ পর্ব"
                  className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">ভাষা</label>
                <select
                  value={form.language}
                  onChange={(e) =>
                    setForm({ ...form, language: e.target.value as MovieLanguage })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#101626] border border-white/[0.1] text-sm text-white"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">রেটিং (০ - ১০)</label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={10}
                  value={form.rating}
                  onChange={(e) =>
                    setForm({ ...form, rating: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">অভিনয়ে</label>
                <input
                  type="text"
                  maxLength={VALIDATION_LIMITS.actorsMax}
                  value={form.actors}
                  onChange={(e) => setForm({ ...form, actors: e.target.value })}
                  placeholder="কমা দিয়ে নাম লিখুন"
                  className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">ট্যাগ</label>
                <input
                  type="text"
                  maxLength={VALIDATION_LIMITS.tagsMax}
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="থ্রিলার, রহস্য, অরিজিনাল"
                  className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-300 mb-2">
                  ক্যাটাগরি নির্বাচন (১ - ৬টি) *
                </label>
                <div className="flex flex-wrap gap-2">
                  {ALL_CATEGORIES.map((cat) => {
                    const active = form.categories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleCategory(cat)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          active
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-300 mb-1">বিবরণ *</label>
                <textarea
                  rows={3}
                  required
                  maxLength={VALIDATION_LIMITS.descriptionMax}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="মুভির সংক্ষিপ্ত গল্প..."
                  className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white resize-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">স্ট্যাটাস</label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as MovieStatus })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#101626] border border-white/[0.1] text-sm text-white"
                >
                  <option value="draft">Draft (শুধু অ্যাডমিন)</option>
                  <option value="published">Published (সবার জন্য)</option>
                </select>
              </div>

              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm({ ...form, featured: e.target.checked })
                    }
                    className="w-4 h-4 accent-amber-500"
                  />
                  <span>হিরো ব্যানার স্লাইডারে দেখান</span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="px-4 py-2 rounded-lg bg-white/[0.06] text-slate-200 text-sm hover:bg-white/[0.12]"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-lg bg-amber-500 text-slate-950 text-sm font-semibold hover:bg-amber-400 disabled:opacity-60"
              >
                {saving
                  ? 'সংরক্ষণ হচ্ছে...'
                  : editingId
                  ? 'আপডেট করুন'
                  : 'মুভি সংরক্ষণ করুন'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="মুছে ফেলার নিশ্চিতকরণ"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="glass-panel max-w-sm w-full rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">মুভিটি মুছে ফেলবেন?</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              আপনি কি নিশ্চিত যে <span className="text-white font-semibold">{deleteTarget.title}</span> স্থায়ীভাবে মুছে ফেলতে চান? এটি পুনরুদ্ধার করা যাবে না।
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg bg-white/[0.06] text-slate-200 text-sm hover:bg-white/[0.12]"
              >
                না, থাক
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 rounded-lg bg-rose-500 text-white text-sm font-semibold hover:bg-rose-400 disabled:opacity-60"
              >
                {deleting ? 'মুছে ফেলা হচ্ছে...' : 'হ্যাঁ, মুছুন'}
              </button>
            </div>
          </div>
        </div>
      )}

      <AdSlot variant="banner" contained settings={siteSettings} />
    </section>
  );
}
