// Root-level loading — shown during initial page transitions on public routes
export default function Loading() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        {/* Animated logo */}
        <div className="relative">
          <div className="w-16 h-16 rounded-[1.2rem] bg-black flex items-center justify-center shadow-2xl shadow-black/20">
            <span className="text-2xl font-black tracking-tighter text-white leading-none">
              R
            </span>
          </div>
          <div className="absolute -inset-1 rounded-[1.4rem] border-2 border-rentra-orange/30 animate-ping" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-black/20 animate-pulse">
          Loading...
        </p>
      </div>
    </div>
  );
}
