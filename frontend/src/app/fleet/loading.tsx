// Fleet page loading skeleton
export default function FleetLoading() {
  return (
    <div className="bg-white min-h-screen pt-32 pb-20 px-6">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header skeleton */}
        <div className="space-y-4">
          <div className="h-3 bg-black/5 rounded-full w-40 animate-pulse" />
          <div className="h-12 bg-black/5 rounded-2xl w-80 animate-pulse" />
        </div>
        {/* Grid skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-[520px] bg-black/[0.03] rounded-[3rem] animate-pulse border border-black/5" />
          ))}
        </div>
      </div>
    </div>
  );
}
