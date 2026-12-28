import { useEffect, useMemo, useState } from 'react';
import { buildImageCandidates } from '../utils/youtube';

interface SmartImageProps {
  src?: string;
  fallbackSrc?: string;
  videoUrl?: string;
  alt: string;
  preferWide?: boolean;
  className?: string;
  loading?: 'lazy' | 'eager';
  fallbackTitle?: string;
  fallbackSubtitle?: string;
  compactFallback?: boolean;
}

export function SmartImage({
  src,
  fallbackSrc,
  videoUrl,
  alt,
  preferWide = false,
  className = '',
  loading = 'lazy',
  fallbackTitle,
  fallbackSubtitle,
  compactFallback = false,
}: SmartImageProps) {
  const candidates = useMemo(
    () => buildImageCandidates(src, fallbackSrc, videoUrl, preferWide),
    [src, fallbackSrc, videoUrl, preferWide]
  );

  const [attemptIndex, setAttemptIndex] = useState(0);

  // Reset attempt when candidate list changes
  const candidatesKey = candidates.join('|');
  useEffect(() => {
    setAttemptIndex(0);
  }, [candidatesKey]);

  const currentUrl = candidates[attemptIndex];

  const advanceFallback = () => {
    setAttemptIndex((prev) => prev + 1);
  };

  if (!currentUrl) {
    if (compactFallback) {
      return (
        <div
          aria-label={alt}
          className={`bg-gradient-to-br from-[#0F2229] via-[#0E1322] to-[#0B1726] flex items-center justify-center ${className}`}
        >
          <img
            src="/gangchil-mark.png"
            alt=""
            aria-hidden="true"
            className="w-5 h-auto object-contain opacity-85"
          />
        </div>
      );
    }

    return (
      <div
        aria-label={alt}
        className={`bg-gradient-to-br from-[#0F2229] via-[#0E1322] to-[#0B1726] flex flex-col items-center justify-center p-4 text-center ${className}`}
      >
        <img
          src="/gangchil-mark.png"
          alt=""
          aria-hidden="true"
          className="w-12 h-auto object-contain mb-3 opacity-85"
        />
        {fallbackTitle && (
          <p className="text-sm font-semibold text-white line-clamp-2">
            {fallbackTitle}
          </p>
        )}
        {fallbackSubtitle && (
          <p className="text-xs text-slate-400 mt-1">{fallbackSubtitle}</p>
        )}
      </div>
    );
  }

  return (
    <img
      src={currentUrl}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onLoad={(e) => {
        // YouTube returns a 120x90 grey placeholder when maxresdefault doesn't exist
        if (
          currentUrl.includes('maxresdefault.jpg') &&
          e.currentTarget.naturalWidth <= 120 &&
          attemptIndex < candidates.length - 1
        ) {
          advanceFallback();
        }
      }}
      onError={advanceFallback}
      className={className}
    />
  );
}
