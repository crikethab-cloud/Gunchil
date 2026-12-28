import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Search,
  Tv,
  X,
} from 'lucide-react';
import { Logo } from './Logo';
import { PWAInstallButton } from './PWAInstallButton';
import { NAV_CATEGORIES, type AppView } from '../types/movie';

interface HeaderProps {
  currentView: AppView;
  activeCategory: string;
  searchQuery: string;
  watchlistCount: number;
  isAdmin: boolean;
  onNavigate: (view: AppView) => void;
  onSelectCategory: (category: string) => void;
  onSearchChange: (q: string) => void;
}

export function Header({
  currentView,
  activeCategory,
  searchQuery,
  watchlistCount,
  isAdmin,
  onNavigate,
  onSelectCategory,
  onSearchChange,
}: HeaderProps) {
  const [catOpen, setCatOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setCatOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  const handleNavClick = (view: AppView) => {
    onNavigate(view);
    setCatOpen(false);
  };

  const handleCategoryPick = (cat: string) => {
    onSelectCategory(cat);
    setCatOpen(false);
  };

  const isElevated = scrolled || searchOpen || catOpen || currentView === 'admin';

  const navItems = (
    <>
      <button
        type="button"
        onClick={() => handleNavClick('home')}
        className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors ${
          currentView === 'home' && activeCategory === 'সবগুলো'
            ? 'text-white font-semibold'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        হোম
        {currentView === 'home' && activeCategory === 'সবগুলো' && (
          <span className="absolute inset-x-0 bottom-0 h-[2px] bg-amber-500 rounded-full shadow-[0_0_8px_rgba(245,158,11,0.65)]" />
        )}
      </button>

      <button
        type="button"
        onClick={() => setCatOpen((v) => !v)}
        aria-expanded={catOpen}
        className={`relative py-1.5 inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
          (activeCategory !== 'সবগুলো' && currentView === 'home') || catOpen
            ? 'text-white font-semibold'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        <span>ক্যাটাগরি</span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform ${catOpen ? 'rotate-180' : ''}`}
        />
        {activeCategory !== 'সবগুলো' && currentView === 'home' && (
          <span className="absolute inset-x-0 bottom-0 h-[2px] bg-amber-500 rounded-full shadow-[0_0_8px_rgba(245,158,11,0.65)]" />
        )}
      </button>

      <button
        type="button"
        onClick={() => handleNavClick('trending')}
        className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors ${
          currentView === 'trending'
            ? 'text-white font-semibold'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        ট্রেন্ডিং
        {currentView === 'trending' && (
          <span className="absolute inset-x-0 bottom-0 h-[2px] bg-amber-500 rounded-full shadow-[0_0_8px_rgba(245,158,11,0.65)]" />
        )}
      </button>

      <button
        type="button"
        onClick={() => handleNavClick('admin')}
        className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors ${
          currentView === 'admin'
            ? 'text-white font-semibold'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        {isAdmin ? 'ড্যাশবোর্ড' : 'অ্যাডমিন'}
        {currentView === 'admin' && (
          <span className="absolute inset-x-0 bottom-0 h-[2px] bg-amber-500 rounded-full shadow-[0_0_8px_rgba(245,158,11,0.65)]" />
        )}
      </button>

      <button
        type="button"
        onClick={() => handleNavClick('watchlist')}
        className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors ${
          currentView === 'watchlist'
            ? 'text-white font-semibold'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        ওয়াচলিস্ট
        {watchlistCount > 0 ? ` (${watchlistCount})` : ''}
        {currentView === 'watchlist' && (
          <span className="absolute inset-x-0 bottom-0 h-[2px] bg-amber-500 rounded-full shadow-[0_0_8px_rgba(245,158,11,0.65)]" />
        )}
      </button>
    </>
  );

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        isElevated
          ? 'bg-[#050618]/85 backdrop-blur-md border-b border-indigo-300/18 shadow-[0_8px_28px_rgba(3,4,18,0.55)]'
          : 'bg-gradient-to-b from-[#040514]/88 via-[#050618]/48 to-transparent border-b border-transparent'
      }`}
    >
      {isElevated && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-teal-400/35 to-transparent"
        />
      )}

      {/* Primary desktop-aligned top row */}
      <div className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-3 md:gap-4 lg:gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="text-left focus-visible:outline-amber-500 rounded-lg shrink-0"
          aria-label="গাংচিল হোম"
        >
          <Logo />
        </button>

        {/* Zone 2: Desktop inline navigation */}
        <nav
          aria-label="প্রধান নেভিগেশন"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {navItems}
        </nav>

        {/* Zone 3: Search trigger + Primary Live TV action */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setSearchOpen((v) => !v);
              setCatOpen(false);
            }}
            aria-label={searchOpen ? 'সার্চ বন্ধ করুন' : 'মুভি খুঁজুন'}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg inline-flex items-center justify-center text-slate-200 hover:text-white hover:bg-white/[0.07] transition-colors"
          >
            {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>

          <PWAInstallButton />

          <button
            type="button"
            onClick={() => handleNavClick('live')}
            className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 ${
              currentView === 'live'
                ? 'bg-gradient-to-r from-amber-300 to-amber-500 text-slate-950 shadow-[0_6px_22px_rgba(245,158,11,0.42)]'
                : 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 hover:from-amber-300 hover:to-amber-400 shadow-[0_6px_20px_rgba(245,158,11,0.3)] hover:shadow-[0_8px_26px_rgba(245,158,11,0.45)]'
            }`}
          >
            <Tv className="w-3.5 h-3.5" />
            <span>লাইভ টিভি</span>
          </button>
        </div>
      </div>

      {/* Desktop-style always-visible inline nav strip on mobile */}
      <nav
        aria-label="মোবাইল প্রধান নেভিগেশন"
        className="md:hidden border-t border-indigo-300/14 bg-[#060820]/84 backdrop-blur-sm"
      >
        <div className="px-3 h-9 flex items-center justify-between gap-4 overflow-x-auto no-scrollbar text-[12px] font-medium">
          {navItems}
        </div>
      </nav>

      {/* Shared desktop & mobile glassmorphic category menu */}
      {catOpen && (
        <div className="border-t border-indigo-300/16 bg-[#060822]/92 backdrop-blur-md">
          <div className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 py-3">
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-10 gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => handleCategoryPick('সবগুলো')}
                className={`text-center px-2.5 py-2 rounded-lg text-xs sm:text-sm transition-colors whitespace-nowrap ${
                  activeCategory === 'সবগুলো'
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'bg-white/[0.05] text-slate-200 hover:bg-white/[0.1]'
                }`}
              >
                সবগুলো
              </button>
              {NAV_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryPick(cat)}
                  className={`text-center px-2.5 py-2 rounded-lg text-xs sm:text-sm transition-colors whitespace-nowrap ${
                    activeCategory === cat
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'bg-white/[0.05] text-slate-300 hover:text-white hover:bg-white/[0.1]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Expandable glassmorphic live search bar */}
      {searchOpen && (
        <div className="border-t border-indigo-300/16 bg-[#060822]/82 backdrop-blur-2xl">
          <div className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (currentView === 'admin') {
                    onNavigate('home');
                  }
                }}
                placeholder="মুভির নাম, অভিনেতা, সাল বা ট্যাগ দিয়ে খুঁজুন..."
                className="w-full h-10 sm:h-11 pl-10 pr-10 rounded-lg bg-white/[0.06] border border-white/[0.1] text-xs sm:text-sm text-white placeholder:text-slate-400 focus:border-amber-500/70 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="সার্চ মুছুন"
                  className="absolute right-2.5 w-7 h-7 rounded-md inline-flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

