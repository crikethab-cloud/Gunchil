import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type { SiteSettings } from '../types/movie';
import { resolveAdMediaUrl, wrapHtmlAdDocument } from '../utils/adMedia';
import { isSafeHttpUrl, isSafeImageUrl } from '../utils/sanitize';

interface AdSlotProps {
  variant: 'banner' | 'player';
  settings: SiteSettings | null;
  contained?: boolean;
}

/**
 * নিরাপদ মনিটাইজেশন / অ্যাড স্লট কম্পোনেন্ট।
 * লিংক ইমেজ, গ্যালারি থেকে আপলোড করা ইমেজ অথবা স্যান্ডবক্সড HTML কোড—সবই সমর্থন করে।
 */
export function AdSlot({ variant, settings, contained = false }: AdSlotProps) {
  const isBanner = variant === 'banner';
  const adType = isBanner ? settings?.bannerAdType : settings?.playerAdType;
  const htmlCode = (isBanner ? settings?.bannerAdHtml : settings?.playerAdHtml)?.trim() || '';
  const mediaId = (isBanner ? settings?.bannerAdMediaId : settings?.playerAdMediaId)?.trim() || '';
  const rawImage = (isBanner ? settings?.bannerAdImage : settings?.playerAdImage)?.trim() || '';
  const title = (isBanner ? settings?.bannerAdTitle : settings?.playerAdTitle)?.trim() || '';
  const link = (isBanner ? settings?.bannerAdLink : settings?.playerAdLink)?.trim() || '';

  const [uploadedImg, setUploadedImg] = useState('');

  useEffect(() => {
    if (adType === 'html' || !mediaId) {
      setUploadedImg('');
      return;
    }
    let cancelled = false;
    resolveAdMediaUrl(mediaId)
      .then((url) => {
        if (!cancelled && url) setUploadedImg(url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [adType, mediaId]);

  if (settings && !settings.adsEnabled) {
    return null;
  }

  const effectiveImage = uploadedImg || (rawImage && isSafeImageUrl(rawImage) ? rawImage : '');
  const validLink = link && isSafeHttpUrl(link) ? link : '';
  const outerClass = isBanner
    ? contained
      ? 'w-full max-w-[720px] sm:max-w-[840px] mx-auto my-5 sm:my-6'
      : 'w-full max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 my-5 sm:my-6'
    : 'w-full max-w-[900px] mx-auto my-4';

  const bannerFrameClass = isBanner && !contained ? 'w-full max-w-[720px] sm:max-w-[840px] mx-auto' : 'w-full';

  if (adType === 'html' && htmlCode) {
    return (
      <aside aria-label="বিজ্ঞাপন স্থান" className={outerClass}>
        <div
          className={`glass-subtle rounded-xl overflow-hidden flex flex-col ${bannerFrameClass} ${
            isBanner ? 'aspect-[4/2]' : 'aspect-[9/4]'
          }`}
        >
          <div className="px-3 py-1 border-b border-white/[0.06] flex items-center justify-between text-[10px] text-slate-400 shrink-0">
            <span>বিজ্ঞাপন</span>
            {title && <span className="truncate ml-2">{title}</span>}
          </div>
          <iframe
            title={title || 'বিজ্ঞাপন'}
            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
            referrerPolicy="no-referrer"
            srcDoc={wrapHtmlAdDocument(htmlCode, true)}
            className="w-full flex-1 min-h-0 border-0 bg-transparent"
          />
        </div>
      </aside>
    );
  }

  const hasCustomCreative = Boolean(title) || Boolean(effectiveImage);

  const slotCard = (
    <div
      className={`glass-subtle relative rounded-xl overflow-hidden transition-colors hover:border-amber-500/35 w-full flex flex-col items-center justify-center ${
        isBanner ? 'aspect-[4/2]' : 'aspect-[9/4]'
      }`}
    >
      {hasCustomCreative && effectiveImage ? (
        <div className="relative w-full h-full overflow-hidden bg-black/50 flex items-center justify-center">
          <img
            src={effectiveImage}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-45"
          />
          <img
            src={effectiveImage}
            alt={title || (isBanner ? 'স্পন্সরড ব্যানার' : 'প্লেয়ার বিজ্ঞাপন')}
            referrerPolicy="no-referrer"
            className="relative z-10 w-full h-full object-contain"
          />
          <span className="absolute top-2 left-2.5 z-20 px-2 py-0.5 rounded bg-black/65 text-[10px] text-slate-200 backdrop-blur-sm">
            বিজ্ঞাপন
          </span>
          {validLink && (
            <span className="absolute bottom-2 right-2.5 z-20 w-7 h-7 rounded-lg bg-black/65 text-amber-400 backdrop-blur-sm inline-flex items-center justify-center">
              <ExternalLink className="w-3.5 h-3.5" />
            </span>
          )}
        </div>
      ) : (
        <div className="w-full flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 px-5 py-3">
          <div className="min-w-0 max-w-xl">
            <p className="text-[10px] sm:text-[11px] text-slate-400 mb-0.5">
              বিজ্ঞাপন · স্পন্সরড স্লট ({isBanner ? 'ব্যানার ৪×২' : 'প্লেয়ার অ্যাড ৯×৪'})
            </p>
            <p className="text-xs sm:text-sm md:text-base text-slate-200 font-medium line-clamp-2">
              {title ||
                'আপনার ব্র্যান্ড বা বিজ্ঞাপন প্রদর্শনের জন্য নির্ধারিত স্থান — অ্যাডমিন প্যানেল থেকে আপডেট করুন'}
            </p>
          </div>
          <span className="text-[11px] sm:text-xs text-amber-400 font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1">
            {validLink ? 'বিস্তারিত দেখুন' : 'অ্যাড স্লট প্রস্তুত'}
            {validLink && <ExternalLink className="w-3.5 h-3.5" />}
          </span>
        </div>
      )}
    </div>
  );

  return (
    <aside aria-label="বিজ্ঞাপন স্থান" className={outerClass}>
      {validLink ? (
        <a
          href={validLink}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className={`block group focus-visible:outline-amber-500 ${bannerFrameClass}`}
        >
          {slotCard}
        </a>
      ) : (
        <div className={bannerFrameClass}>{slotCard}</div>
      )}
    </aside>
  );
}
