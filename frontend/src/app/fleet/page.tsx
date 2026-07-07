'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Search, ChevronLeft, ChevronRight, Car, Shield, Users,
  Settings, ArrowRight, Filter, Fuel, Calendar, X, SlidersHorizontal, Lock, MapPin
} from 'lucide-react';
import api from '@/lib/axios';
import { useAuth } from '@/context/AuthContext';

interface Vehicle {
  id: number;
  model: string;
  plateNo: string;
  color: string;
  status: string;
  category: string;
  imageUrl?: string;
  seatingCapacity: number;
  rentalBasis?: string;
}

const getCategoryImage = (name: string) => {
  if (!name) return '/images/fleet/compact.png';
  const n = name.toLowerCase();
  if (n.includes('luxury')) return '/images/fleet/luxury.png';
  if (n.includes('suv')) return '/images/fleet/suv.png';
  if (n.includes('minivan') || n.includes('mpv') || n.includes('van')) return '/images/fleet/minivan.png';
  if (n.includes('compact') || n.includes('economy') || n.includes('small')) return '/images/fleet/compact.png';
  if (n.includes('truck') || n.includes('pickup') || n.includes('hilux')) return '/images/fleet/truck.png';
  return '/images/fleet/compact.png';
};

function FleetPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [seatingFilter, setSeatingFilter] = useState<number | null>(null);
  const [authPrompt, setAuthPrompt] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Read query params from BookingWidget
  const locationParam = searchParams.get('location') || '';
  const startDateParam = searchParams.get('startDate') || '';
  const endDateParam = searchParams.get('endDate') || '';

  const calcDays = () => {
    if (!startDateParam || !endDateParam) return null;
    const diff = Math.ceil(
      (new Date(endDateParam).getTime() - new Date(startDateParam).getTime()) / (1000 * 60 * 60 * 24)
    );
    return diff > 0 ? diff : null;
  };
  const days = calcDays();

  const handleBookClick = (vehicleId: number) => {
    if (!user) {
      setAuthPrompt(vehicleId);
      return;
    }
    // Pass dates from widget to booking form
    const params = new URLSearchParams({ vehicleId: vehicleId.toString() });
    if (startDateParam) params.set('startDate', startDateParam);
    if (endDateParam) params.set('endDate', endDateParam);
    router.push(`/bookings/new?${params.toString()}`);
  };

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        // ?public=true returns only AVAILABLE vehicles
        const res = await api.get('/vehicles?public=true');
        setVehicles(res.data);
      } catch (err) {
        console.error('Failed to load fleet:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchVehicles();
  }, []);

  const categories = ['ALL', ...Array.from(new Set(vehicles.map(v => v.category).filter(Boolean)))];

  const filtered = vehicles.filter(v => {
    const matchSearch = v.model.toLowerCase().includes(search.toLowerCase()) ||
      v.plateNo.toLowerCase().includes(search.toLowerCase()) ||
      v.category?.toLowerCase().includes(search.toLowerCase());
    const matchCat = selectedCategory === 'ALL' || v.category === selectedCategory;
    const matchSeat = !seatingFilter || v.seatingCapacity >= seatingFilter;
    return matchSearch && matchCat && matchSeat;
  });

  const scroll = (dir: 'left' | 'right') => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir === 'left' ? -400 : 400, behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-white min-h-screen text-black font-sans selection:bg-rentra-orange selection:text-white">

      {/* ── Navbar ── */}
      <nav className="fixed top-0 w-full z-[1000] bg-white/90 backdrop-blur-md py-4 border-b border-black/5 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 text-2xl font-black tracking-tighter text-black uppercase">
            <img src="/images/logo.png" alt="Rentra" className="w-9 h-9 object-contain" />
            RENT<span className="text-rentra-orange">RA.</span>
          </Link>
          <ul className="hidden lg:flex items-center gap-8 text-[11px] font-black uppercase tracking-widest text-black/50">
            {[{ label: 'Fleet', href: '/fleet' }, { label: 'Rewards', href: '/rewards' }, { label: 'Business', href: '/business' }].map(i => (
              <li key={i.label}><Link href={i.href} className="hover:text-black transition-colors">{i.label}</Link></li>
            ))}
          </ul>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-[11px] font-black uppercase tracking-widest text-black/40 hover:text-black transition-colors hidden md:block">Login</Link>
            <Link href="/register" className="px-6 py-2.5 bg-slate-900 text-white rounded-full text-[11px] font-black uppercase tracking-widest hover:bg-rentra-orange transition-all">Register</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero Header ── */}
      <div className="pt-32 pb-16 px-6 max-w-7xl mx-auto">
        <div className="space-y-4 mb-10">
          <span className="px-5 py-2 bg-black/5 border border-black/5 rounded-full text-[10px] font-black uppercase tracking-[0.4em] text-rentra-orange inline-block">
            {loading ? '...' : `${vehicles.length} Vehicles Available`}
          </span>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.85] uppercase text-black">
            MEET THE <br /><span className="text-rentra-orange">FLEET.</span>
          </h1>
        </div>

        {/* ── Query params banner from BookingWidget ── */}
        {(locationParam || startDateParam || endDateParam) && (
          <div className="mb-8 flex flex-wrap items-center gap-3 p-4 bg-rentra-orange/5 border border-rentra-orange/20 rounded-2xl">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-rentra-orange">
              <Calendar size={14} /> Search Context:
            </div>
            {locationParam && (
              <span className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-black/10 rounded-full text-[10px] font-black text-black/70">
                <MapPin size={11} className="text-rentra-orange" /> {locationParam}
              </span>
            )}
            {startDateParam && (
              <span className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-black/10 rounded-full text-[10px] font-black text-black/70">
                <Calendar size={11} className="text-rentra-orange" />
                {new Date(startDateParam + 'T00:00:00').toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric', month: 'short' })}
                {endDateParam && ` → ${new Date(endDateParam + 'T00:00:00').toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric', month: 'short' })}`}
              </span>
            )}
            {days && (
              <span className="px-3 py-1.5 bg-rentra-orange text-white rounded-full text-[10px] font-black">
                {days} day{days !== 1 ? 's' : ''}
              </span>
            )}
            <button
              onClick={() => router.push('/fleet')}
              className="ml-auto flex items-center gap-1 text-[10px] font-black uppercase text-black/30 hover:text-black transition-colors"
            >
              <X size={12} /> Clear
            </button>
          </div>
        )}

        {/* Search + Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-black/20" size={18} />
            <input
              type="text"
              placeholder="Search by model, category..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-14 pr-5 py-4 bg-black/[0.03] border border-black/5 rounded-2xl text-sm font-bold focus:border-rentra-orange/40 outline-none transition-all text-black placeholder:text-black/20"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-black/20 hover:text-black">
                <X size={16} />
              </button>
            )}
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-black/30 bg-black/[0.03] px-4 py-2.5 rounded-xl border border-black/5">
              <Users size={14} /> Min Seats:
            </div>
            {[null, 2, 5, 7].map(s => (
              <button
                key={s ?? 'all'}
                onClick={() => setSeatingFilter(s)}
                className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  seatingFilter === s
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-black/10 text-black/40 hover:text-black'
                }`}
              >
                {s === null ? 'All' : `${s}+`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Category Carousel ── */}
      <section className="bg-[#f8f8f8] py-16 overflow-hidden border-y border-black/5">
        <div className="max-w-7xl mx-auto px-6 relative">
          <button onClick={() => scroll('left')} className="absolute -left-2 top-1/2 -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center bg-white border border-black/10 rounded-full shadow-xl hover:bg-rentra-orange hover:text-white transition-all translate-x-2">
            <ChevronLeft size={22} />
          </button>
          <button onClick={() => scroll('right')} className="absolute -right-2 top-1/2 -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center bg-white border border-black/10 rounded-full shadow-xl hover:bg-rentra-orange hover:text-white transition-all -translate-x-2">
            <ChevronRight size={22} />
          </button>

          <div ref={scrollRef} className="flex gap-6 overflow-x-auto no-scrollbar pb-4 snap-x snap-mandatory">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className="flex-shrink-0 snap-center"
              >
                <div className={`w-[220px] rounded-[2rem] p-6 transition-all duration-300 flex flex-col items-center gap-4 ${
                  selectedCategory === cat
                    ? 'bg-white shadow-xl scale-105'
                    : 'bg-transparent opacity-40 hover:opacity-80'
                }`}>
                  {cat !== 'ALL' ? (
                    <img src={getCategoryImage(cat)} alt={cat} className="w-full h-24 object-contain drop-shadow-lg" />
                  ) : (
                    <div className="w-full h-24 flex items-center justify-center">
                      <Car size={48} className="text-black/20" />
                    </div>
                  )}
                  <p className={`text-sm font-black uppercase tracking-tight transition-colors ${
                    selectedCategory === cat ? 'text-rentra-orange' : 'text-black/40'
                  }`}>{cat}</p>
                  {selectedCategory === cat && (
                    <div className="w-8 h-0.5 bg-rentra-orange rounded-full" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Vehicle Grid ── */}
      <section className="px-6 py-20 bg-white">
        <div className="max-w-7xl mx-auto">

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-black/5 pb-8 mb-12 gap-4">
            <h2 className="text-3xl font-black uppercase tracking-tighter">
              Available <span className="text-rentra-orange">Units</span>
              <span className="text-black/20 ml-3 text-2xl">({filtered.length})</span>
            </h2>
            {selectedCategory !== 'ALL' && (
              <button onClick={() => setSelectedCategory('ALL')} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-black/40 hover:text-rentra-orange transition-colors">
                <X size={14} /> Clear Filter
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-[560px] bg-black/[0.02] rounded-[3rem] animate-pulse border border-black/5" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-40 text-center space-y-6">
              <div className="w-20 h-20 bg-black/[0.02] rounded-full flex items-center justify-center mx-auto text-black/10">
                <Car size={36} />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tighter text-black/30">No vehicles found.</h3>
              <button
                onClick={() => { setSearch(''); setSelectedCategory('ALL'); setSeatingFilter(null); }}
                className="text-[10px] font-black uppercase tracking-widest text-rentra-orange border-b border-rentra-orange pb-1"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {filtered.map(v => (
                <div
                  key={v.id}
                  className="relative bg-white border border-black/[0.06] rounded-[3rem] overflow-hidden group hover:border-rentra-orange/30 hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.08)] transition-all duration-500"
                >
                  {/* Image area */}
                  <div className="relative h-52 bg-[#f8f8f8] overflow-hidden flex items-center justify-center p-8">
                    <div className="absolute top-4 right-4">
                      <span className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-full text-[9px] font-black text-emerald-700 uppercase">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Available
                      </span>
                    </div>
                    <img
                      src={v.imageUrl || getCategoryImage(v.category)}
                      alt={v.model}
                      className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700 drop-shadow-lg"
                    />
                  </div>

                  {/* Info */}
                  <div className="p-8 space-y-6">
                    <div>
                      <span className="text-[9px] font-black uppercase tracking-widest text-rentra-orange">{v.category}</span>
                      <h3 className="text-2xl font-black uppercase tracking-tight text-black mt-1 group-hover:text-rentra-orange transition-colors">
                        {v.model}
                      </h3>
                      <p className="text-[10px] text-black/30 font-bold mt-0.5">{v.plateNo}</p>
                    </div>

                    {/* Specs */}
                    <div className="grid grid-cols-3 gap-4 py-4 border-y border-black/5">
                      <div className="text-center">
                        <Users size={14} className="text-rentra-orange mx-auto mb-1" />
                        <p className="text-[9px] font-black uppercase text-black/30">Seats</p>
                        <p className="text-sm font-black text-black">{v.seatingCapacity}</p>
                      </div>
                      <div className="text-center">
                        <Settings size={14} className="text-rentra-orange mx-auto mb-1" />
                        <p className="text-[9px] font-black uppercase text-black/30">Trans.</p>
                        <p className="text-sm font-black text-black">Auto</p>
                      </div>
                      <div className="text-center">
                        <Shield size={14} className="text-rentra-orange mx-auto mb-1" />
                        <p className="text-[9px] font-black uppercase text-black/30">Status</p>
                        <p className="text-sm font-black text-emerald-600">Insured</p>
                      </div>
                    </div>

                    {/* CTA */}
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleBookClick(v.id)}
                        className="flex-1 py-4 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-widest text-center hover:bg-rentra-orange transition-all transform hover:-translate-y-0.5 shadow-lg flex items-center justify-center gap-2"
                      >
                        {!user && <Lock size={12} />}
                        {days ? `Book · PKR ${(parseFloat((v as any).dailyRate || '0') * days).toLocaleString()}` : 'Book This Vehicle'}
                      </button>
                      <Link
                        href={`/fleet/${v.id}${startDateParam ? `?startDate=${startDateParam}&endDate=${endDateParam}` : ''}`}
                        className="w-14 h-14 flex items-center justify-center bg-black/[0.03] border border-black/5 rounded-2xl text-black/20 hover:text-black hover:bg-black/5 transition-all flex-shrink-0"
                      >
                        <ArrowRight size={20} />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Login Required Modal ── */}
      {authPrompt !== null && (
        <div className="fixed inset-0 z-[200] overflow-y-auto">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md" onClick={() => setAuthPrompt(null)} />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative z-10 bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl text-center">
              {/* Icon */}
              <div className="w-16 h-16 bg-rentra-orange/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Lock size={28} className="text-rentra-orange" />
              </div>

              <h2 className="text-2xl font-black uppercase tracking-tighter text-slate-900 mb-2">
                Login Required
              </h2>
              <p className="text-sm font-bold text-slate-400 mb-8 leading-relaxed">
                You need to be logged in to book a vehicle. Create a free account or sign in to continue.
              </p>

              <div className="space-y-3">
                <Link href={`/login?redirect=/bookings/new?vehicleId=${authPrompt}`}>
                  <button className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rentra-orange transition-all">
                    Sign In to Continue
                  </button>
                </Link>
                <Link href={`/register`}>
                  <button className="w-full py-4 bg-slate-100 text-slate-700 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all">
                    Create Free Account
                  </button>
                </Link>
                <button
                  onClick={() => setAuthPrompt(null)}
                  className="w-full py-3 text-slate-400 text-[10px] font-black uppercase tracking-widest hover:text-slate-600 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── CTA ── */}
      <section className="bg-rentra-orange py-24 px-6">        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10">
          <div>
            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-white leading-none">
              Ready to Drive?
            </h2>
            <p className="text-white/60 font-bold uppercase tracking-widest text-sm mt-3">
              Create a free account to track your bookings and access exclusive offers.
            </p>
          </div>
          <div className="flex gap-4">
            <Link href="/register">
              <button className="px-10 py-5 bg-white text-black rounded-full text-[11px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-2xl">
                Create Account
              </button>
            </Link>
            <Link href="/login">
              <button className="px-10 py-5 bg-black text-white rounded-full text-[11px] font-black uppercase tracking-widest hover:scale-105 transition-all">
                Sign In
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default function FleetPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-black/20 font-black uppercase tracking-[0.5em] text-sm animate-pulse">Loading Fleet...</div>
      </div>
    }>
      <FleetPageContent />
    </Suspense>
  );
}
