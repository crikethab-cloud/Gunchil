import { useState } from 'react';
import { Play } from 'lucide-react';
import type { LiveChannel } from '../data/liveChannels';

export function LiveChannelCard({
  channel,
  categoryLabel,
  onPlay,
}: {
  channel: LiveChannel;
  categoryLabel: string;
  onPlay: (channel: LiveChannel) => void;
}) {
  const [logoFailed, setLogoFailed] = useState(false);

  const initials = channel.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();

  return (
    <button
      type="button"
      onClick={() => onPlay(channel)}
      className="cinema-card-surface group flex flex-col text-left rounded-xl bg-white/[0.035] border border-white/[0.08] hover:border-amber-500/50 hover:bg-white/[0.06] overflow-hidden transition-colors duration-200 cursor-pointer focus-visible:outline-amber-500"
    >
      {/* Clean light-padded logo stage so both dark and light PNG TV logos stay crisp */}
      <div className="relative aspect-[16/10] w-full bg-[#F4F6FA] flex items-center justify-center p-2.5 sm:p-4 overflow-hidden">
        {channel.logo && !logoFailed ? (
          <img
            src={channel.logo}
            alt={channel.name}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setLogoFailed(true)}
            className="max-w-full max-h-full object-contain transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <span className="text-base sm:text-xl font-bold text-slate-700 tracking-wide">
            {initials || 'TV'}
          </span>
        )}

        {/* Lightweight play hover scrim */}
        <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex items-center justify-center">
          <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 inline-flex items-center justify-center shadow-[0_6px_18px_rgba(245,158,11,0.4)] transition-transform duration-200 group-hover:scale-105">
            <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-slate-950 ml-0.5" />
          </span>
        </div>
      </div>

      {/* Unboxed metadata strip */}
      <div className="p-2 sm:p-3 w-full">
        <p className="text-[11px] sm:text-sm font-semibold text-white group-hover:text-amber-300 transition-colors line-clamp-1">
          {channel.name}
        </p>
        <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 truncate">
          {categoryLabel}
        </p>
      </div>
    </button>
  );
}
