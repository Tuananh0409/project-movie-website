const WatchingSkeleton = () => (
  <div className="animate-pulse space-y-6" aria-hidden>
    <div className="aspect-video w-full rounded-2xl bg-white/10" />
    <div className="h-12 w-48 rounded-xl bg-white/10" />
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="h-10 rounded-lg bg-white/10" />
      ))}
    </div>
  </div>
);

export default WatchingSkeleton;

