import { lazy, Suspense, useMemo, useState } from 'react';
import { Radio, Search, Tv } from 'lucide-react';
import {
  LIVE_CATEGORIES,
  LIVE_CHANNELS,
  type LiveCategoryKey,
  type LiveChannel,
} from '../data/liveChannels';
import type { AdItem, SiteSettings } from '../types/movie';
import { toBanglaDigits } from '../utils/sanitize';
import { AdSlot } from './AdSlot';
import { GangchilLoader } from './GangchilLoader';
import { LiveChannelCard } from './LiveChannelCard';

const LiveTVPlayer = lazy(() =>
  import('./LiveTVPlayer').then((m) => ({ default: m.LiveTVPlayer }))
);

export { LiveChannelCard };

interface LiveTVSectionProps {
  siteSettings: SiteSettings | null;
  adItems: AdItem[];
}

const PAGE_SIZE = 50;

function chunkChannels<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

export function LiveTVSection({ siteSettings, adItems }: LiveTVSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | LiveCategoryKey>('bangladesh');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [activeChannel, setActiveChannel] = useState<LiveChannel | null>(null);

  const categoryLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    map.set('all', 'সবগুলো');
    for (const c of LIVE_CATEGORIES) {
      map.set(c.key, c.label);
    }
    return map;
  }, []);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set('all', LIVE_CHANNELS.length);
    for (const ch of LIVE_CHANNELS) {
      counts.set(ch.category, (counts.get(ch.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const filteredChannels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LIVE_CHANNELS.filter((ch) => {
      if (selectedCategory !== 'all' && ch.category !== selectedCategory) {
        return false;
      }
      if (q) {
        const catLabel = categoryLabelMap.get(ch.category)?.toLowerCase() ?? '';
        return ch.name.toLowerCase().includes(q) || catLabel.includes(q);
      }
      return true;
    });
  }, [selectedCategory, searchQuery, categoryLabelMap]);

  const displayedChannels = filteredChannels.slice(0, visibleCount);
  const hasMore = displayedChannels.length < filteredChannels.length;

  const relatedForActive = useMemo(() => {
    if (!activeChannel) return [];
    return LIVE_CHANNELS.filter(
      (c) => c.category === activeChannel.category && c.id !== activeChannel.id
    );
  }, [activeChannel]);

  const handleCategoryChange = (cat: 'all' | LiveCategoryKey) => {
    setSelectedCategory(cat);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <section className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 pt-[112px] md:pt-24 pb-12 space-y-5 sm:space-y-6">
      {/* Header & search */}
      <div className="glass-subtle relative overflow-hidden rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-amber-500/12 blur-3xl"
        />
        <div className="relative space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
            <Radio className="w-3.5 h-3.5" />
            <span>সরাসরি সম্প্রচার</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            লাইভ টিভি চ্যানেল
          </h1>
          <p className="text-xs sm:text-sm text-slate-300/90 tabular-nums">
            {toBanglaDigits(filteredChannels.length)}টি যাচাইকৃত কার্যকরী চ্যানেল
            {selectedCategory !== 'all'
              ? ` · ${categoryLabelMap.get(selectedCategory)}`
              : ''}
          </p>
        </div>

        <div className="relative w-full md:w-80 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder="চ্যানেলের নাম দিয়ে খুঁজুন..."
            className="w-full h-10 pl-9 pr-3 rounded-lg bg-black/35 border border-white/[0.12] text-sm text-white placeholder:text-slate-400 focus:border-amber-500/75 focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Category tabs */}
      <div
        role="tablist"
        aria-label="লাইভ টিভি ক্যাটাগরি"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === 'all'}
          onClick={() => handleCategoryChange('all')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
            selectedCategory === 'all'
              ? 'bg-amber-500 text-slate-950 font-semibold'
              : 'bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.09]'
          }`}
        >
          সবগুলো ({toBanglaDigits(categoryCounts.get('all') ?? 0)})
        </button>

        {LIVE_CATEGORIES.map((cat) => {
          const count = categoryCounts.get(cat.key) ?? 0;
          if (count === 0) return null;
          const active = selectedCategory === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleCategoryChange(cat.key)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.09]'
              }`}
            >
              {cat.label} ({toBanglaDigits(count)})
            </button>
          );
        })}
      </div>

      {/* Channel logo grid */}
      {displayedChannels.length === 0 ? (
        <div className="space-y-5">
          <div className="glass-subtle rounded-2xl p-12 text-center space-y-3">
            <Tv className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-base font-medium text-white">
              এই খোঁজে কোনো লাইভ চ্যানেল পাওয়া যায়নি।
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400"
            >
              সব চ্যানেল দেখুন
            </button>
          </div>
          <AdSlot variant="banner" contained settings={siteSettings} />
        </div>
      ) : (
        <>
          <div className="space-y-5">
            {chunkChannels(displayedChannels, 10).map((batch, batchIdx) => (
              <div key={`live-batch-${batchIdx}`} className="space-y-5">
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 sm:gap-4">
                  {batch.map((ch) => (
                    <LiveChannelCard
                      key={ch.id}
                      channel={ch}
                      categoryLabel={categoryLabelMap.get(ch.category) ?? ''}
                      onPlay={setActiveChannel}
                    />
                  ))}
                </div>
                <AdSlot variant="banner" contained settings={siteSettings} />
              </div>
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="px-6 py-2.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.1] text-sm font-medium text-white transition-colors"
              >
                আরও চ্যানেল দেখুন ({toBanglaDigits(filteredChannels.length - displayedChannels.length)}টি বাকি)
              </button>
            </div>
          )}
        </>
      )}

      {/* Fullscreen/Modal Live TV Player with shared mid-roll YouTube video ad playlist */}
      {activeChannel && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 bg-[#04061A]/85 flex items-center justify-center">
              <GangchilLoader label="চ্যানেল লোড হচ্ছে..." />
            </div>
          }
        >
          <LiveTVPlayer
            channel={activeChannel}
            relatedChannels={relatedForActive}
            categoryLabel={categoryLabelMap.get(activeChannel.category) ?? ''}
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
            onClose={() => setActiveChannel(null)}
            onSelectChannel={setActiveChannel}
          />
        </Suspense>
      )}
    </section>
  );
}
