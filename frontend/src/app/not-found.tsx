import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6 text-center selection:bg-rentra-orange selection:text-white">
      {/* Decorative dot grid */}
      <div
        className="absolute inset-0 opacity-[0.025] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#000 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative z-10 space-y-8 max-w-lg">
        {/* Large 404 */}
        <div className="relative">
          <p className="text-[10rem] md:text-[14rem] font-black tracking-tighter leading-none text-black/[0.04] select-none">
            404
          </p>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="space-y-4 text-center">
              <div className="w-16 h-16 bg-rentra-orange/10 rounded-[1.5rem] flex items-center justify-center mx-auto">
                <svg
                  className="w-8 h-8 text-rentra-orange"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl font-black tracking-tighter uppercase text-black">
            Page Not <span className="text-rentra-orange">Found</span>
          </h1>
          <p className="text-black/40 font-bold uppercase tracking-widest text-sm leading-relaxed">
            The route you are looking for does not exist or has been moved.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Link href="/">
            <button className="px-10 py-4 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rentra-orange transition-all shadow-lg">
              Back to Home
            </button>
          </Link>
          <Link href="/fleet">
            <button className="px-10 py-4 bg-black/[0.04] border border-black/10 text-black/60 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-black/[0.08] transition-all">
              Browse Fleet
            </button>
          </Link>
        </div>

        <p className="text-[10px] font-bold text-black/20 uppercase tracking-[0.4em]">
          © 2026 Rentra Global Ops
        </p>
      </div>
    </div>
  );
}
