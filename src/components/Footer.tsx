import { Mail } from 'lucide-react';
import type { AppView } from '../types/movie';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onSelectCategory?: (cat: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="fixed bottom-0 inset-x-0 z-30 border-t border-indigo-300/16 bg-[#050618]/88 backdrop-blur-md shadow-[0_-8px_28px_rgba(3,4,18,0.6)] pb-[env(safe-area-inset-bottom)]">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/45 to-transparent"
      />
      <div className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-2.5 flex flex-col sm:flex-row items-center justify-between gap-1 sm:gap-4 text-[11px] sm:text-xs">
        <div className="flex items-center gap-3 sm:gap-4 text-slate-300 flex-wrap justify-center">
          <span className="inline-flex items-center gap-1.5 font-semibold text-white whitespace-nowrap">
            <img
              src="/gangchil-mark.png"
              alt=""
              aria-hidden="true"
              className="h-4 w-auto object-contain shrink-0"
            />
            <span>© ২০২৬ গাংচিল</span>
          </span>
          <nav aria-label="ফুটার লিংক" className="hidden lg:flex items-center gap-3 text-slate-400">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-amber-400 transition-colors"
            >
              হোম
            </button>
            <button
              type="button"
              onClick={() => onNavigate('live')}
              className="hover:text-amber-400 transition-colors"
            >
              লাইভ টিভি
            </button>
            <button
              type="button"
              onClick={() => onNavigate('trending')}
              className="hover:text-amber-400 transition-colors"
            >
              ট্রেন্ডিং
            </button>
            <button
              type="button"
              onClick={() => onNavigate('watchlist')}
              className="hover:text-amber-400 transition-colors"
            >
              ওয়াচলিস্ট
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="hover:text-amber-400 transition-colors"
            >
              অ্যাডমিন
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-center text-slate-300">
          <span className="whitespace-nowrap">
            ডেভেলপার: <span className="font-semibold text-amber-400">মো. সম্রাট ইমাম</span>
          </span>
          <span aria-hidden="true" className="text-slate-600 hidden sm:inline">
            |
          </span>
          <a
            href="mailto:shomratimam@gmail.com"
            className="inline-flex items-center gap-1 text-slate-200 hover:text-amber-400 transition-colors whitespace-nowrap"
          >
            <Mail className="w-3 h-3 text-amber-400 shrink-0" />
            <span>shomratimam@gmail.com</span>
          </a>
        </div>
      </div>
    </footer>
  );
}

