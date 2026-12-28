export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`group inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${className}`}>
      <img
        src="/gangchil-mark.png"
        alt=""
        aria-hidden="true"
        className="h-7 sm:h-8 w-auto object-contain shrink-0 transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_0_10px_rgba(20,184,166,0.3)]"
      />
      <span className="text-xl font-bold tracking-tight bg-gradient-to-b from-white to-teal-100 bg-clip-text text-transparent">
        গাংচিল
      </span>
    </span>
  );
}
