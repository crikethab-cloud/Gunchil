import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        aria-label="অ্যাপ ইনস্টল করুন"
        title="অ্যাপ ইনস্টল করুন"
        className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg border border-amber-400/35 bg-amber-500/12 text-amber-300 hover:bg-amber-500/20 hover:text-amber-200 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">ইনস্টল</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="আইফোনে অ্যাপ ইনস্টল করুন"
          title="আইফোনে অ্যাপ ইনস্টল করুন"
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg border border-white/15 bg-white/[0.06] text-slate-200 hover:bg-white/[0.12] hover:text-white text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="hidden sm:inline">ইনস্টল</span>
        </button>

        {showIOSGuide &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ios-install-title"
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
              onClick={() => setShowIOSGuide(false)}
            >
              <div
                className="w-full max-w-sm rounded-2xl bg-[#0B101D] border border-white/15 p-5 sm:p-6 shadow-2xl text-slate-200"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 id="ios-install-title" className="text-base font-bold text-white">
                    আইফোন / আইপ্যাডে ইনস্টল করুন
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowIOSGuide(false)}
                    aria-label="বন্ধ করুন"
                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <ol className="mt-4 space-y-3 text-sm text-slate-300 leading-relaxed">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                      ১
                    </span>
                    <span>
                      Safari ব্রাউজারের নিচের <Share className="w-3.5 h-3.5 inline mx-0.5 text-amber-400" />
                      <strong className="text-white">Share</strong> বাটনে ট্যাপ করুন।
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                      ২
                    </span>
                    <span>
                      স্ক্রল করে <strong className="text-white">Add to Home Screen</strong> নির্বাচন করুন এবং <strong className="text-white">Add</strong> ট্যাপ করুন।
                    </span>
                  </li>
                </ol>

                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="mt-5 w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold transition-colors"
                >
                  বুঝেছি
                </button>
              </div>
            </div>,
            document.body
          )}
      </>
    );
  }

  return null;
}
