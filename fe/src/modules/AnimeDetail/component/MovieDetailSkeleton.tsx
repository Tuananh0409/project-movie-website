const MovieDetailSkeleton = () => (
  <div className="animate-pulse space-y-6" aria-hidden>
    <div className="grid grid-cols-1 gap-8 p-5 sm:grid-cols-[280px_minmax(0,1fr)] lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-10 lg:p-8">
      <div className="aspect-[2/3] w-full max-w-[320px] rounded-xl bg-white/10" />
      <div className="space-y-5">
        <div className="h-10 w-3/4 rounded-lg bg-white/10" />
        <div className="h-5 w-1/2 rounded bg-white/10" />
        <div className="flex gap-3">
          <div className="h-12 w-32 rounded-xl bg-white/10" />
          <div className="h-12 w-32 rounded-xl bg-white/10" />
        </div>
        <div className="h-28 rounded-xl bg-white/10" />
        <div className="h-32 rounded-xl bg-white/10" />
      </div>
    </div>
  </div>
);

export default MovieDetailSkeleton;
