interface GangchilLoaderProps {
  label?: string;
}

export function GangchilLoader({ label }: GangchilLoaderProps) {
  return (
    <div
      role="status"
      aria-label={label || 'ভিডিও লোড হচ্ছে'}
      className="pointer-events-none flex flex-col items-center justify-center gap-3 select-none"
    >
      <div className="relative flex items-center justify-center w-28 h-28 sm:w-32 sm:h-32">
        {/* Soft expanding teal ripple */}
        <span
          aria-hidden="true"
          className="gangchil-loader-ripple absolute inset-2 rounded-full border border-teal-300/45"
        />
        {/* Faint static track ring */}
        <span
          aria-hidden="true"
          className="absolute inset-1 rounded-full border-2 border-teal-400/18"
        />
        {/* Smooth rotating teal-white arc */}
        <span
          aria-hidden="true"
          className="gangchil-loader-ring absolute inset-1 rounded-full border-2 border-transparent border-t-teal-300 border-r-white/80 drop-shadow-[0_0_10px_rgba(20,184,166,0.65)]"
        />

        {/* 3-layer rigged Gangchil seagull with independent flapping wings */}
        <div
          aria-hidden="true"
          className="gangchil-bird-rig relative z-10 w-[86px] sm:w-[98px] aspect-[580/382] overflow-visible"
        >
          {/* Back layer: right (far) wing */}
          <img
            src="/gangchil-wing-right.png"
            alt=""
            className="gangchil-wing-right absolute inset-0 w-full h-full object-contain pointer-events-none"
          />
          {/* Middle layer: body, head, beak & tail */}
          <img
            src="/gangchil-body.png"
            alt=""
            className="gangchil-bird-body absolute inset-0 w-full h-full object-contain pointer-events-none"
          />
          {/* Front layer: left (near) wing */}
          <img
            src="/gangchil-wing-left.png"
            alt=""
            className="gangchil-wing-left absolute inset-0 w-full h-full object-contain pointer-events-none"
          />
        </div>
      </div>

      {label && (
        <p className="gangchil-loader-text text-xs sm:text-sm font-medium text-white tracking-wide drop-shadow-[0_1px_8px_rgba(0,0,0,0.95)]">
          {label}
        </p>
      )}
    </div>
  );
}
