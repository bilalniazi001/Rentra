// Admin section loading — shown during admin page transitions
export default function AdminLoading() {
  return (
    <div className="flex-1 flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-6">
        {/* Skeleton pulse rows */}
        <div className="space-y-3 w-64">
          <div className="h-3 bg-slate-100 rounded-full animate-pulse" />
          <div className="h-3 bg-slate-100 rounded-full animate-pulse w-4/5" />
          <div className="h-3 bg-slate-100 rounded-full animate-pulse w-3/5" />
        </div>
        <p className="text-[9px] font-black uppercase tracking-[0.5em] text-slate-300 animate-pulse">
          Loading module...
        </p>
      </div>
    </div>
  );
}
