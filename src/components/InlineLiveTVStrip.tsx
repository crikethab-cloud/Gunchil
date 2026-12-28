import { useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight, Radio } from 'lucide-react';
import {
  LIVE_CATEGORIES,
  LIVE_CHANNELS,
  type LiveChannel,
} from '../data/liveChannels';
import { LiveChannelCard } from './LiveChannelCard';

interface InlineLiveTVStripProps {
  batchIndex: number;
  onSelectChannel: (channel: LiveChannel) => void;
  onViewAll: () => void;
}

const CHANNELS_PER_STRIP = 10;

export function InlineLiveTVStrip({
  batchIndex,
  onSelectChannel,
  onViewAll,
}: InlineLiveTVStripProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const categoryLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of LIVE_CATEGORIES) {
      map.set(c.key, c.label);
    }
    return map;
  }, []);

  // Prioritize Bangladesh channels first, then cycle through the full verified list
  const stripChannels = useMemo(() => {
    const bd = LIVE_CHANNELS.filter((c) => c.category === 'bangladesh');
    const others = LIVE_CHANNELS.filter((c) => c.category !== 'bangladesh');
    const ordered = [...bd, ...others];
    if (ordered.length === 0) return [];
    const start = (batchIndex * CHANNELS_PER_STRIP) % ordered.length;
    const picked: LiveChannel[] = [];
    const count = Math.min(CHANNELS_PER_STRIP, ordered.length);
    for (let i = 0; i < count; i++) {
      picked.push(ordered[(start + i) % ordered.length]);
    }
    return picked;
  }, [batchIndex]);

  const scrollByAmount = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * Math.max(280, Math.round(el.clientWidth * 0.78)),
      behavior: 'smooth',
    });
  };

  if (stripChannels.length === 0) return null;

  return (
    <div className="card-cv glass-subtle rounded-2xl p-3.5 sm:p-5 space-y-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-400 shrink-0">
            <Radio className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-white truncate">
              লাইভ টিভি চ্যানেল
            </h3>
            <p className="text-[11px] text-slate-400 truncate">
              সরাসরি সম্প্রচার — ক্লিক করেই দেখুন
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              aria-label="আগের চ্যানেল"
              className="w-7 h-7 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-slate-300 hover:text-white inline-flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              aria-label="পরের চ্যানেল"
              className="w-7 h-7 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-slate-300 hover:text-white inline-flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs sm:text-sm font-medium text-amber-400 hover:text-amber-300 whitespace-nowrap pl-1"
          >
            সবগুলো দেখুন
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-3 sm:gap-3.5 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-1"
      >
        {stripChannels.map((channel) => (
          <div
            key={`inline-tv-${batchIndex}-${channel.id}`}
            className="snap-start shrink-0 w-[142px] sm:w-[172px] lg:w-[186px] flex flex-col"
          >
            <LiveChannelCard
              channel={channel}
              categoryLabel={categoryLabelMap.get(channel.category) ?? ''}
              onPlay={onSelectChannel}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
