export function HeroSkeleton() {
  return (
    <div className="relative w-full min-h-[380px] sm:min-h-[64vh] lg:min-h-[78vh] bg-transparent overflow-hidden flex items-end">
      <div className="skeleton-shimmer absolute inset-0" />
      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-3.5 sm:px-6 lg:px-8 pb-7 sm:pb-16 pt-[112px] sm:pt-28">
        <div className="h-3.5 sm:h-4 w-44 sm:w-48 rounded skeleton-shimmer mb-3 sm:mb-4" />
        <div className="h-8 sm:h-12 w-56 sm:w-96 rounded-lg skeleton-shimmer mb-3 sm:mb-4" />
        <div className="h-3.5 sm:h-4 w-full max-w-xl rounded skeleton-shimmer mb-2" />
        <div className="h-3.5 sm:h-4 w-2/3 max-w-md rounded skeleton-shimmer mb-5 sm:mb-7" />
        <div className="flex gap-2 sm:gap-3">
          <div className="h-10 sm:h-11 w-28 sm:w-36 rounded-lg skeleton-shimmer" />
          <div className="h-10 sm:h-11 w-24 sm:w-32 rounded-lg skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}

export function MovieGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-6 sm:gap-x-5 sm:gap-y-7">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="space-y-3">
          <div className="aspect-video w-full rounded-xl skeleton-shimmer" />
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-full skeleton-shimmer shrink-0" />
            <div className="flex-1 space-y-2 pt-0.5">
              <div className="h-3.5 w-11/12 rounded skeleton-shimmer" />
              <div className="h-3 w-2/3 rounded skeleton-shimmer" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
