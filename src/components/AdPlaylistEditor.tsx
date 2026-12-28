import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Code2,
  Eye,
  Film,
  Image as ImageIcon,
  Plus,
  RotateCcw,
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
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  AD_MEDIA_LIMITS,
  VALIDATION_LIMITS,
  type AdCreativeType,
  type AdItem,
} from '../types/movie';
import {
  deleteAdMedia,
  resetSerialAdCursor,
  resolveAdMediaUrl,
  uploadAdMedia,
  wrapHtmlAdDocument,
} from '../utils/adMedia';
import { isSafeHttpUrl, sanitizeText, toBanglaDigits } from '../utils/sanitize';
import { extractYouTubeId, getYouTubeThumbUrl } from '../utils/youtube';
import { SmartImage } from './SmartImage';

interface AdPlaylistEditorProps {
  adItems: AdItem[];
  onAdItemsChanged: () => Promise<void> | void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

const TYPE_META: Record<
  AdCreativeType,
  { label: string; shortLabel: string; icon: typeof Youtube }
> = {
  youtube: { label: 'ইউটিউব লিংক', shortLabel: 'ইউটিউব', icon: Youtube },
  image: { label: 'ইমেজ (গ্যালারি/লিংক)', shortLabel: 'ইমেজ', icon: ImageIcon },
  video: { label: 'ভিডিও (গ্যালারি/লিংক)', shortLabel: 'ভিডিও', icon: Film },
  html: { label: 'HTML কোড', shortLabel: 'HTML', icon: Code2 },
};

function parseBulkLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function AdPlaylistEditor({
  adItems,
  onAdItemsChanged,
  onNotice,
  onError,
}: AdPlaylistEditorProps) {
  const [mode, setMode] = useState<AdCreativeType>('youtube');
  const [title, setTitle] = useState('');
  const [bulkUrls, setBulkUrls] = useState('');
  const [clickUrl, setClickUrl] = useState('');
  const [htmlCode, setHtmlCode] = useState('');
  const [durationSeconds, setDurationSeconds] = useState<number>(
    AD_MEDIA_LIMITS.defaultDurationSeconds
  );
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [filePreviews, setFilePreviews] = useState<string[]>([]);
  const [showHtmlPreview, setShowHtmlPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploadPct, setUploadPct] = useState(0);

  // Manage local preview object URLs for multiple selected gallery files
  useEffect(() => {
    if (selectedFiles.length === 0) {
      setFilePreviews([]);
      return;
    }
    const urls = selectedFiles.map((f) => URL.createObjectURL(f));
    setFilePreviews(urls);
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [selectedFiles]);

  const resetComposer = () => {
    setTitle('');
    setBulkUrls('');
    setClickUrl('');
    setHtmlCode('');
    setDurationSeconds(AD_MEDIA_LIMITS.defaultDurationSeconds);
    setSelectedFiles([]);
    setShowHtmlPreview(false);
    setUploadPct(0);
    setUploadStatus('');
  };

  const handleModeSwitch = (next: AdCreativeType) => {
    setMode(next);
    setBulkUrls('');
    setSelectedFiles([]);
    setShowHtmlPreview(false);
    onError('');
  };

  const handleFilesPick = (list: FileList | null, expectedKind: 'image' | 'video') => {
    onError('');
    if (!list || list.length === 0) return;
    const valid: File[] = [];
    const rejected: string[] = [];

    Array.from(list).forEach((file) => {
      if (expectedKind === 'image') {
        if (!file.type.startsWith('image/')) {
          rejected.push(`${file.name} (ইমেজ নয়)`);
        } else if (file.size > AD_MEDIA_LIMITS.maxImageBytes) {
          rejected.push(`${file.name} (৫ MB এর বেশি)`);
        } else {
          valid.push(file);
        }
      } else {
        const okType =
          file.type.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(file.name);
        if (!okType) {
          rejected.push(`${file.name} (ভিডিও নয়)`);
        } else if (file.size > AD_MEDIA_LIMITS.maxVideoBytes) {
          rejected.push(`${file.name} (৮ MB এর বেশি)`);
        } else {
          valid.push(file);
        }
      }
    });

    if (rejected.length > 0) {
      onError(`বাদ দেওয়া হয়েছে: ${rejected.slice(0, 3).join(', ')}`);
    }
    if (valid.length > 0) {
      setSelectedFiles((prev) => [...prev, ...valid].slice(0, 20));
    }
  };

  const handleAddBulk = async () => {
    onError('');
    const remainingSlots = AD_MEDIA_LIMITS.maxItems - adItems.length;
    if (remainingSlots <= 0) {
      onError(`সর্বোচ্চ ${toBanglaDigits(AD_MEDIA_LIMITS.maxItems)}টি বিজ্ঞাপন যুক্ত করা যাবে।`);
      return;
    }

    const baseTitle = sanitizeText(title, VALIDATION_LIMITS.adTitleMax);
    const cleanClick = clickUrl.trim();
    if (cleanClick && !isSafeHttpUrl(cleanClick)) {
      onError('ক্লিক লিংক অবশ্যই https:// দিয়ে শুরু হতে হবে।');
      return;
    }

    const cleanDur = Math.max(
      AD_MEDIA_LIMITS.minDurationSeconds,
      Math.min(AD_MEDIA_LIMITS.maxDurationSeconds, Math.floor(Number(durationSeconds) || 15))
    );

    const lines = parseBulkLines(bulkUrls);
    let nextOrder = adItems.reduce((m, it) => Math.max(m, it.order), -1) + 1;

    setSubmitting(true);
    let addedCount = 0;

    try {
      if (mode === 'youtube') {
        if (lines.length === 0) {
          onError('এক বা একাধিক ইউটিউব ভিডিও লিংক দিন (প্রতি লাইনে ১টি লিংক)।');
          return;
        }
        const existingYtIds = new Set(
          adItems
            .filter((it) => it.type === 'youtube')
            .map((it) => extractYouTubeId(it.url))
            .filter(Boolean)
        );
        const toAdd: string[] = [];
        let invalidCount = 0;

        for (const line of lines) {
          const ytId = extractYouTubeId(line);
          if (!isSafeHttpUrl(line) || !ytId) {
            invalidCount += 1;
            continue;
          }
          if (existingYtIds.has(ytId)) continue;
          existingYtIds.add(ytId);
          toAdd.push(line.slice(0, VALIDATION_LIMITS.urlMax));
          if (toAdd.length >= remainingSlots) break;
        }

        if (toAdd.length === 0) {
          onError(
            invalidCount > 0
              ? 'কোনো সঠিক নতুন ইউটিউব লিংক পাওয়া যায়নি।'
              : 'দেওয়া লিংকগুলো ইতিমধ্যে প্লেলিস্টে আছে।'
          );
          return;
        }

        setUploadStatus(`লিংক যুক্ত হচ্ছে (${toBanglaDigits(toAdd.length)}টি)...`);
        setUploadPct(40);
        const batch = writeBatch(db);
        toAdd.forEach((link, idx) => {
          const ref = doc(collection(db, 'adItems'));
          const serialLabel = toBanglaDigits(adItems.length + idx + 1);
          batch.set(ref, {
            type: 'youtube',
            title: baseTitle
              ? toAdd.length > 1
                ? `${baseTitle} #${serialLabel}`
                : baseTitle
              : `ইউটিউব বিজ্ঞাপন #${serialLabel}`,
            url: link,
            clickUrl: cleanClick.slice(0, VALIDATION_LIMITS.adUrlMax),
            htmlCode: '',
            mediaId: '',
            durationSeconds: cleanDur,
            order: Math.min(1000, nextOrder++),
            enabled: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          addedCount += 1;
        });
        await batch.commit();
        setUploadPct(100);
        if (invalidCount > 0) {
          onError(`${toBanglaDigits(invalidCount)}টি ভুল লিংক বাদ দিয়ে বাকিগুলো যুক্ত করা হয়েছে।`);
        }
      } else if (mode === 'image' || mode === 'video') {
        const validUrls = lines.filter((l) => isSafeHttpUrl(l)).slice(0, remainingSlots);
        const filesToUpload = selectedFiles.slice(
          0,
          Math.max(0, remainingSlots - validUrls.length)
        );

        if (filesToUpload.length === 0 && validUrls.length === 0) {
          onError(
            mode === 'image'
              ? 'গ্যালারি থেকে এক বা একাধিক ইমেজ নির্বাচন করুন অথবা প্রতি লাইনে ইমেজ লিংক দিন।'
              : 'গ্যালারি থেকে এক বা একাধিক ভিডিও নির্বাচন করুন অথবা প্রতি লাইনে ভিডিও লিংক দিন।'
          );
          return;
        }

        const totalOps = filesToUpload.length + validUrls.length;
        let doneOps = 0;

        for (let i = 0; i < filesToUpload.length; i++) {
          const file = filesToUpload[i];
          setUploadStatus(
            `ফাইল ${toBanglaDigits(i + 1)}/${toBanglaDigits(filesToUpload.length)} আপলোড হচ্ছে...`
          );
          const mediaId = await uploadAdMedia(mode, file, (filePct) => {
            const overall = Math.round(((doneOps + filePct / 100) / totalOps) * 100);
            setUploadPct(overall);
          });
          const serialLabel = toBanglaDigits(adItems.length + addedCount + 1);
          const derivedTitle = baseTitle
            ? totalOps > 1
              ? `${baseTitle} #${serialLabel}`
              : baseTitle
            : file.name.replace(/\.[^.]+$/, '').slice(0, 60) || `${TYPE_META[mode].shortLabel} বিজ্ঞাপন #${serialLabel}`;

          await addDoc(collection(db, 'adItems'), {
            type: mode,
            title: sanitizeText(derivedTitle, VALIDATION_LIMITS.adTitleMax),
            url: '',
            clickUrl: cleanClick.slice(0, VALIDATION_LIMITS.adUrlMax),
            htmlCode: '',
            mediaId,
            durationSeconds: cleanDur,
            order: Math.min(1000, nextOrder++),
            enabled: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          doneOps += 1;
          addedCount += 1;
          setUploadPct(Math.round((doneOps / totalOps) * 100));
        }

        if (validUrls.length > 0) {
          const batch = writeBatch(db);
          validUrls.forEach((link) => {
            const ref = doc(collection(db, 'adItems'));
            const serialLabel = toBanglaDigits(adItems.length + addedCount + 1);
            batch.set(ref, {
              type: mode,
              title: baseTitle
                ? totalOps > 1
                  ? `${baseTitle} #${serialLabel}`
                  : baseTitle
                : `${TYPE_META[mode].shortLabel} বিজ্ঞাপন #${serialLabel}`,
              url: link.slice(0, VALIDATION_LIMITS.urlMax),
              clickUrl: cleanClick.slice(0, VALIDATION_LIMITS.adUrlMax),
              htmlCode: '',
              mediaId: '',
              durationSeconds: cleanDur,
              order: Math.min(1000, nextOrder++),
              enabled: true,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            addedCount += 1;
          });
          await batch.commit();
        }
      } else if (mode === 'html') {
        const trimmedHtml = htmlCode.trim();
        if (!trimmedHtml) {
          onError('বিজ্ঞাপনের HTML কোড লিখুন।');
          return;
        }
        if (trimmedHtml.length > AD_MEDIA_LIMITS.maxHtmlLength) {
          onError(`HTML কোড সর্বোচ্চ ${toBanglaDigits(AD_MEDIA_LIMITS.maxHtmlLength)} অক্ষরের হতে পারবে।`);
          return;
        }
        const serialLabel = toBanglaDigits(adItems.length + 1);
        await addDoc(collection(db, 'adItems'), {
          type: 'html',
          title: baseTitle || `HTML বিজ্ঞাপন #${serialLabel}`,
          url: '',
          clickUrl: cleanClick.slice(0, VALIDATION_LIMITS.adUrlMax),
          htmlCode: trimmedHtml,
          mediaId: '',
          durationSeconds: cleanDur,
          order: Math.min(1000, nextOrder++),
          enabled: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        addedCount = 1;
      }

      if (addedCount > 0) {
        resetComposer();
        await onAdItemsChanged();
        onNotice(
          `মোট ${toBanglaDigits(addedCount)}টি বিজ্ঞাপন সিরিয়াল অনুযায়ী প্লেলিস্টে যুক্ত হয়েছে।`
        );
      }
    } catch (err) {
      onError(
        err instanceof Error && err.message && !err.message.includes('permission')
          ? err.message
          : 'বিজ্ঞাপন যুক্ত করা যায়নি। আবার চেষ্টা করুন।'
      );
    } finally {
      setSubmitting(false);
      setUploadPct(0);
      setUploadStatus('');
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= adItems.length || reordering) return;
    setReordering(true);
    try {
      const reordered = [...adItems];
      const [moved] = reordered.splice(index, 1);
      reordered.splice(target, 0, moved);

      const batch = writeBatch(db);
      reordered.forEach((item, idx) => {
        batch.update(doc(db, 'adItems', item.id), {
          order: idx,
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      await onAdItemsChanged();
    } catch {
      onError('সিরিয়াল পরিবর্তন করা যায়নি। আবার চেষ্টা করুন।');
    } finally {
      setReordering(false);
    }
  };

  const handleToggleEnabled = async (item: AdItem) => {
    try {
      await updateDoc(doc(db, 'adItems', item.id), {
        enabled: !item.enabled,
        updatedAt: serverTimestamp(),
      });
      await onAdItemsChanged();
    } catch {
      onError('বিজ্ঞাপনের অবস্থা পরিবর্তন করা যায়নি।');
    }
  };

  const handleDeleteItem = async (item: AdItem) => {
    try {
      await deleteDoc(doc(db, 'adItems', item.id));
      if (item.mediaId) {
        await deleteAdMedia(item.mediaId);
      }
      await onAdItemsChanged();
      onNotice('বিজ্ঞাপনটি মুছে ফেলা হয়েছে।');
    } catch {
      onError('বিজ্ঞাপনটি মুছে ফেলা যায়নি।');
    }
  };

  const urlCount = parseBulkLines(bulkUrls).length;
  const totalQueued = selectedFiles.length + (mode === 'html' ? (htmlCode.trim() ? 1 : 0) : urlCount);

  return (
    <div className="space-y-4">
      {/* Mode selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-white/[0.04] border border-white/[0.07] rounded-xl">
        {(Object.keys(TYPE_META) as AdCreativeType[]).map((key) => {
          const MetaIcon = TYPE_META[key].icon;
          const active = mode === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => handleModeSwitch(key)}
              className={`py-2 px-2.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                active
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-[0_4px_16px_rgba(245,158,11,0.28)]'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <MetaIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{TYPE_META[key].shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Bulk composer */}
      <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-300 mb-1">
              বিজ্ঞাপনের শিরোনাম (ঐচ্ছিক)
            </label>
            <input
              type="text"
              value={title}
              maxLength={VALIDATION_LIMITS.adTitleMax}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="যেমন: ঈদ অফার (একাধিক হলে স্বয়ংক্রিয় #১, #২...)"
              className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white"
            />
          </div>

          {mode !== 'html' && (
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                ক্লিক লিংক (ঐচ্ছিক — সবগুলোতে যুক্ত হবে)
              </label>
              <input
                type="url"
                value={clickUrl}
                maxLength={VALIDATION_LIMITS.adUrlMax}
                onChange={(e) => setClickUrl(e.target.value)}
                placeholder="https://your-offer-link.com"
                className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white"
              />
            </div>
          )}

          {(mode === 'image' || mode === 'html') && (
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                বিজ্ঞাপন চলার সময় (সেকেন্ড)
              </label>
              <input
                type="number"
                min={AD_MEDIA_LIMITS.minDurationSeconds}
                max={AD_MEDIA_LIMITS.maxDurationSeconds}
                value={durationSeconds}
                onChange={(e) => setDurationSeconds(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg bg-white/[0.05] border border-white/[0.1] text-sm text-white tabular-nums"
              />
            </div>
          )}
        </div>

        {/* Multi-line YouTube links */}
        {mode === 'youtube' && (
          <div className="space-y-1.5">
            <label className="block text-xs text-slate-300">
              একসাথে অনেক ইউটিউব লিংক দিন (প্রতি লাইনে ১টি লিংক) *
            </label>
            <textarea
              rows={4}
              value={bulkUrls}
              onChange={(e) => setBulkUrls(e.target.value)}
              placeholder={'https://youtu.be/VIDEO_1\nhttps://www.youtube.com/watch?v=VIDEO_2\nhttps://youtu.be/VIDEO_3'}
              className="w-full p-3 rounded-lg bg-[#05070C] border border-white/[0.12] text-xs text-slate-100 font-mono leading-relaxed focus:border-amber-500 focus:outline-none resize-y"
            />
            {urlCount > 0 && (
              <p className="text-[11px] text-amber-300 tabular-nums">
                {toBanglaDigits(urlCount)}টি লিংক সিরিয়াল অনুযায়ী যুক্ত হওয়ার জন্য প্রস্তুত।
              </p>
            )}
          </div>
        )}

        {/* Multi-file Gallery Upload + optional multi-line URLs */}
        {(mode === 'image' || mode === 'video') && (
          <div className="space-y-3">
            <label className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-dashed border-amber-500/30 bg-amber-500/[0.03] hover:bg-amber-500/[0.07] hover:border-amber-500/55 transition-colors cursor-pointer text-center">
              <Upload className="w-5 h-5 text-amber-400" />
              <span className="text-xs sm:text-sm font-medium text-white">
                {mode === 'image'
                  ? 'গ্যালারি থেকে একসাথে একাধিক ইমেজ বেছে নিন (সর্বোচ্চ ৫ MB/টি)'
                  : 'গ্যালারি থেকে একসাথে একাধিক ভিডিও বেছে নিন (MP4/WebM · সর্বোচ্চ ৮ MB/টি)'}
              </span>
              <input
                type="file"
                multiple
                accept={
                  mode === 'image'
                    ? 'image/jpeg,image/png,image/webp,image/gif'
                    : 'video/mp4,video/webm,video/quicktime'
                }
                onChange={(e) => {
                  handleFilesPick(e.target.files, mode);
                  e.target.value = '';
                }}
                className="sr-only"
              />
            </label>

            {selectedFiles.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] text-emerald-300 tabular-nums">
                  নির্বাচিত ফাইল ({toBanglaDigits(selectedFiles.length)}টি — এই সিরিয়ালেই আপলোড হবে):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                  {selectedFiles.map((file, idx) => (
                    <div
                      key={`${file.name}-${idx}`}
                      className="flex items-center gap-2.5 p-2 rounded-lg bg-black/45 border border-white/[0.08]"
                    >
                      <span className="text-[10px] font-bold text-amber-300 bg-amber-500/15 px-1.5 py-0.5 rounded tabular-nums shrink-0">
                        #{toBanglaDigits(idx + 1)}
                      </span>
                      {mode === 'image' ? (
                        <img
                          src={filePreviews[idx]}
                          alt={file.name}
                          className="w-14 h-9 rounded object-contain bg-black shrink-0"
                        />
                      ) : (
                        <video
                          src={filePreviews[idx]}
                          muted
                          className="w-14 h-9 rounded bg-black object-cover shrink-0"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] text-slate-200 truncate">{file.name}</p>
                        <p className="text-[10px] text-slate-400 tabular-nums">
                          {toBanglaDigits((file.size / (1024 * 1024)).toFixed(2))} MB
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedFiles((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label="ফাইল সরান"
                        className="w-6 h-6 rounded hover:bg-white/10 inline-flex items-center justify-center text-slate-400 hover:text-rose-400 shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <span className="h-px flex-1 bg-white/[0.08]" />
              <span>অথবা একসাথে অনেক লিংক দিন (প্রতি লাইনে ১টি)</span>
              <span className="h-px flex-1 bg-white/[0.08]" />
            </div>

            <textarea
              rows={3}
              value={bulkUrls}
              maxLength={8000}
              onChange={(e) => setBulkUrls(e.target.value)}
              placeholder={
                mode === 'image'
                  ? 'https://example.com/ad-1.jpg\nhttps://example.com/ad-2.jpg'
                  : 'https://example.com/ad-1.mp4\nhttps://example.com/ad-2.mp4'
              }
              className="w-full p-3 rounded-lg bg-[#05070C] border border-white/[0.12] text-xs text-slate-100 font-mono leading-relaxed focus:border-amber-500 focus:outline-none resize-y"
            />
          </div>
        )}

        {/* HTML Code Ad */}
        {mode === 'html' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs text-slate-300">HTML / CSS বিজ্ঞাপন কোড *</label>
              <button
                type="button"
                onClick={() => setShowHtmlPreview((v) => !v)}
                className="inline-flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showHtmlPreview ? 'কোড লিখুন' : 'প্রিভিউ দেখুন'}</span>
              </button>
            </div>

            {showHtmlPreview && htmlCode.trim() ? (
              <div className="aspect-video w-full max-w-md rounded-xl overflow-hidden border border-white/[0.1] bg-[#07090F]">
                <iframe
                  title="HTML বিজ্ঞাপন প্রিভিউ"
                  sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
                  referrerPolicy="no-referrer"
                  srcDoc={wrapHtmlAdDocument(htmlCode)}
                  className="w-full h-full border-0"
                />
              </div>
            ) : (
              <textarea
                rows={6}
                value={htmlCode}
                maxLength={AD_MEDIA_LIMITS.maxHtmlLength}
                onChange={(e) => setHtmlCode(e.target.value)}
                placeholder={'<div style="text-align:center">\n  <h2 style="color:#fbbf24">বিশেষ অফার!</h2>\n  <p>আজই ঘুরে আসুন</p>\n  <a href="https://example.com">বিস্তারিত দেখুন</a>\n</div>'}
                className="w-full p-3 rounded-lg bg-[#05070C] border border-white/[0.12] text-xs text-slate-100 font-mono leading-relaxed focus:border-amber-500 focus:outline-none resize-y"
              />
            )}
            <p className="text-[11px] text-slate-400">
              নিরাপত্তার জন্য HTML বিজ্ঞাপন আলাদা স্যান্ডবক্স ফ্রেমে প্রদর্শিত হয়।
            </p>
          </div>
        )}

        {/* Progress bar during upload */}
        {submitting && (uploadPct > 0 || uploadStatus) && (
          <div className="space-y-1.5">
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-[width] duration-200"
                style={{ width: `${uploadPct}%` }}
              />
            </div>
            <p className="text-[11px] text-amber-300 tabular-nums">
              {uploadStatus || 'আপলোড হচ্ছে...'} {uploadPct > 0 ? `${toBanglaDigits(uploadPct)}%` : ''}
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <p className="text-[11px] text-slate-400">
            বিজ্ঞাপনগুলো মুভি ও লাইভ টিভিতে কঠোরভাবে সিরিয়াল (#১ → #২ → #৩...) মেনে চলবে।
          </p>
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleAddBulk()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs sm:text-sm font-semibold hover:bg-amber-400 disabled:opacity-60 shadow-[0_6px_20px_rgba(245,158,11,0.25)]"
          >
            <Plus className="w-4 h-4" />
            <span>
              {submitting
                ? 'যুক্ত হচ্ছে...'
                : totalQueued > 1
                ? `${toBanglaDigits(totalQueued)}টি একসাথে যুক্ত করুন`
                : 'প্লেলিস্টে যুক্ত করুন'}
            </span>
          </button>
        </div>
      </div>

      {/* Saved playlist items with serial ordering controls */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-slate-200 font-semibold tabular-nums">
            সংরক্ষিত সিরিয়াল প্লেলিস্ট ({toBanglaDigits(adItems.length)}/{toBanglaDigits(AD_MEDIA_LIMITS.maxItems)})
          </p>
          {adItems.length > 0 && (
            <button
              type="button"
              onClick={() => {
                resetSerialAdCursor();
                onNotice('পরবর্তী বিজ্ঞাপন আবার #১ নম্বর সিরিয়াল থেকে শুরু হবে।');
              }}
              className="inline-flex items-center gap-1 text-[11px] text-amber-400 hover:text-amber-300"
            >
              <RotateCcw className="w-3 h-3" />
              <span>সিরিয়াল #১ থেকে রিসেট</span>
            </button>
          )}
        </div>

        {adItems.length === 0 ? (
          <p className="text-xs text-slate-400 py-2">
            এখনও কোনো ইমেজ, ভিডিও, ইউটিউব বা HTML বিজ্ঞাপন যুক্ত করা হয়নি।
          </p>
        ) : (
          <ul className="space-y-2">
            {adItems.map((item, idx) => (
              <AdItemRow
                key={item.id}
                item={item}
                serial={idx + 1}
                isFirst={idx === 0}
                isLast={idx === adItems.length - 1}
                reordering={reordering}
                onMoveUp={() => void handleMove(idx, -1)}
                onMoveDown={() => void handleMove(idx, 1)}
                onToggle={() => void handleToggleEnabled(item)}
                onDelete={() => void handleDeleteItem(item)}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function AdItemRow({
  item,
  serial,
  isFirst,
  isLast,
  reordering,
  onMoveUp,
  onMoveDown,
  onToggle,
  onDelete,
}: {
  item: AdItem;
  serial: number;
  isFirst: boolean;
  isLast: boolean;
  reordering: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const [thumbUrl, setThumbUrl] = useState('');
  const MetaIcon = TYPE_META[item.type].icon;

  useEffect(() => {
    if (item.type !== 'image' || !item.mediaId) {
      setThumbUrl(item.type === 'image' ? item.url : '');
      return;
    }
    let cancelled = false;
    resolveAdMediaUrl(item.mediaId)
      .then((u) => {
        if (!cancelled && u) setThumbUrl(u);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [item]);

  const ytId = item.type === 'youtube' ? extractYouTubeId(item.url) : null;

  return (
    <li className="flex items-center gap-2.5 sm:gap-3 p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:border-white/[0.15] transition-colors">
      {/* Serial number badge */}
      <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-300 text-xs font-bold tabular-nums inline-flex items-center justify-center shrink-0">
        {toBanglaDigits(serial)}
      </div>

      {/* Reorder arrows */}
      <div className="flex flex-col gap-0.5 shrink-0">
        <button
          type="button"
          disabled={isFirst || reordering}
          onClick={onMoveUp}
          aria-label="উপরে তুলুন"
          className="w-6 h-4 rounded bg-white/[0.05] hover:bg-white/[0.14] text-slate-300 inline-flex items-center justify-center disabled:opacity-25"
        >
          <ArrowUp className="w-3 h-3" />
        </button>
        <button
          type="button"
          disabled={isLast || reordering}
          onClick={onMoveDown}
          aria-label="নিচে নামান"
          className="w-6 h-4 rounded bg-white/[0.05] hover:bg-white/[0.14] text-slate-300 inline-flex items-center justify-center disabled:opacity-25"
        >
          <ArrowDown className="w-3 h-3" />
        </button>
      </div>

      {/* Preview thumb */}
      <div className="hidden sm:flex w-20 h-11 rounded-lg bg-black/70 overflow-hidden items-center justify-center shrink-0">
        {ytId ? (
          <SmartImage
            src={getYouTubeThumbUrl(ytId)}
            videoUrl={item.url}
            preferWide
            compactFallback
            alt={item.title}
            className="w-full h-full object-cover"
          />
        ) : thumbUrl ? (
          <img
            src={thumbUrl}
            alt={item.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        ) : (
          <MetaIcon className="w-5 h-5 text-amber-400" />
        )}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <p className="text-xs sm:text-sm font-medium text-white truncate">
          {item.title}
        </p>
        <p className="text-[11px] text-slate-400 truncate">
          {TYPE_META[item.type].label}
          {item.mediaId ? ' · গ্যালারি আপলোড' : ''}
          {(item.type === 'image' || item.type === 'html')
            ? ` · ${toBanglaDigits(item.durationSeconds)} সে.`
            : ''}
        </p>
      </div>

      <button
        type="button"
        onClick={onToggle}
        className={`text-[11px] font-medium px-2.5 py-1 rounded-md whitespace-nowrap shrink-0 transition-colors ${
          item.enabled
            ? 'bg-emerald-500/15 text-emerald-300'
            : 'bg-white/[0.07] text-slate-400'
        }`}
      >
        {item.enabled ? 'চালু' : 'বন্ধ'}
      </button>

      <button
        type="button"
        onClick={onDelete}
        aria-label="বিজ্ঞাপন মুছে ফেলুন"
        className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 inline-flex items-center justify-center shrink-0"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </li>
  );
}
