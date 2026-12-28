import { useEffect, useRef, useState } from 'react';

interface SplashIntroProps {
  onComplete: () => void;
}

const SPRITE_SRCS = [
  '/gangchil-wing-right.png',
  '/gangchil-body.png',
  '/gangchil-wing-left.png',
];

export function SplashIntro({ onComplete }: SplashIntroProps) {
  const [exiting, setExiting] = useState(false);
  const [imagesReady, setImagesReady] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const dismissedRef = useRef(false);

  // Pre-decode all 3 flapping wing/body sprites (max 1.2s wait so it never stalls offline)
  useEffect(() => {
    let active = true;
    let loaded = 0;

    const finishReady = () => {
      if (active) setImagesReady(true);
    };

    const safetyTimer = window.setTimeout(finishReady, 1200);

    SPRITE_SRCS.forEach((src) => {
      const img = new Image();
      img.onload = () => {
        loaded += 1;
        if (loaded >= SPRITE_SRCS.length) {
          window.clearTimeout(safetyTimer);
          finishReady();
        }
      };
      img.onerror = () => {
        loaded += 1;
        if (loaded >= SPRITE_SRCS.length) {
          window.clearTimeout(safetyTimer);
          finishReady();
        }
      };
      img.src = src;
    });

    return () => {
      active = false;
      window.clearTimeout(safetyTimer);
    };
  }, []);

  // Only start the exit countdown once sprites are ready, ensuring users always see ~3 full flaps
  useEffect(() => {
    if (!imagesReady) return;
    const exitTimer = window.setTimeout(() => {
      if (!dismissedRef.current) setExiting(true);
    }, 2800);
    const doneTimer = window.setTimeout(() => {
      if (!dismissedRef.current) {
        dismissedRef.current = true;
        onCompleteRef.current();
      }
    }, 3350);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [imagesReady]);

  const handleSkip = () => {
    if (dismissedRef.current || exiting) return;
    dismissedRef.current = true;
    setExiting(true);
    window.setTimeout(() => onCompleteRef.current(), 380);
  };

  return (
    <div
      role="status"
      aria-label="গাংচিল লোড হচ্ছে"
      onClick={handleSkip}
      className={`fixed inset-0 z-[100] bg-[#04051A]/85 flex items-center justify-center overflow-hidden cursor-pointer transition-opacity duration-500 ease-out ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >

      {/* Cosmic galaxy nebula ambient glow behind the soaring bird */}
      <div
        aria-hidden="true"
        className="intro-glow absolute w-[580px] h-[580px] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(45,212,191,0.28) 0%, rgba(99,102,241,0.18) 38%, rgba(168,85,247,0.1) 60%, rgba(4,5,26,0) 76%)',
        }}
      />

      {/* Centered flapping Gangchil bird & animated wordmark */}
      <div
        className={`relative z-10 flex flex-col items-center text-center px-6 transition-transform duration-500 ease-out ${
          exiting ? 'scale-105' : 'scale-100'
        }`}
      >
        <div className="relative mb-5 flex items-center justify-center">
          <span
            aria-hidden="true"
            className="splash-ripple absolute w-44 h-44 sm:w-52 sm:h-52 rounded-full border border-teal-300/40"
          />
          <div
            aria-hidden="true"
            className="splash-bird-rig relative z-10 w-44 sm:w-56 aspect-[580/382] overflow-visible"
          >
            <img
              src="/gangchil-wing-right.png"
              alt=""
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              className="splash-wing-right absolute inset-0 w-full h-full object-contain pointer-events-none"
            />
            <img
              src="/gangchil-body.png"
              alt=""
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              className="splash-bird-body absolute inset-0 w-full h-full object-contain pointer-events-none"
            />
            <img
              src="/gangchil-wing-left.png"
              alt=""
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              className="splash-wing-left absolute inset-0 w-full h-full object-contain pointer-events-none"
            />
          </div>
        </div>

        <h1 className="intro-title text-5xl sm:text-6xl font-bold tracking-tight bg-gradient-to-b from-white via-teal-50 to-teal-200 bg-clip-text text-transparent leading-none drop-shadow-[0_4px_24px_rgba(45,212,191,0.35)]">
          গাংচিল
        </h1>

        <p className="intro-subtitle mt-2.5 text-sm sm:text-base font-medium tracking-[0.28em] text-teal-300/90 uppercase">
          Gangchil
        </p>

        <div
          aria-hidden="true"
          className="intro-line mt-4 h-[2px] w-32 sm:w-40 rounded-full bg-gradient-to-r from-transparent via-teal-400 to-indigo-400/80"
        />
      </div>
    </div>
  );
}
