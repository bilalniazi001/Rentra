'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Car, Users, Shield, Settings, ArrowLeft, ArrowRight,
  CheckCircle2, Lock, Calendar, Fuel, ChevronRight,
  MapPin, Star, Phone, Info, Zap, Clock, Tag
} from 'lucide-react';
import api from '@/lib/axios';
import { useAuth } from '@/context/AuthContext';

const getCategoryImage = (name: string) => {
  if (!name) return '/images/fleet/compact.png';
  const n = name.toLowerCase();
  if (n.includes('luxury')) return '/images/fleet/luxury.png';
  if (n.includes('suv')) return '/images/fleet/suv.png';
  if (n.includes('minivan') || n.includes('mpv') || n.includes('van')) return '/images/fleet/minivan.png';
  if (n.includes('truck') || n.includes('pickup')) return '/images/fleet/truck.png';
  return '/images/fleet/compact.png';
};

export default function VehicleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [vehicle, setVehicle] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [authPrompt, setAuthPrompt] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.get(`/vehicles/${id}`)
      .then(res => setVehicle(res.data))
      .catch(() => router.push('/fleet'))
      .finally(() => setLoading(false));
  }, [id, router]);

  const handleBookClick = () => {
    if (!user) { setAuthPrompt(true); return; }
    router.push(`/bookings/new?vehicleId=${id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-slate-300 font-black uppercase tracking-[0.5em] text-sm animate-pulse">Loading Vehicle...</div>
      </div>
    );
  }

  if (!vehicle) return null;

  const rates = [
    { label: 'Hourly', value: vehicle.hourlyRate, suffix: '/hr' },
    { label: 'Daily', value: vehicle.dailyRate, suffix: '/day' },
    { label: 'Weekly', value: vehicle.weeklyRate, suffix: '/week' },
    { label: 'Monthly', value: vehicle.monthlyRate, suffix: '/month' },
  ].filter(r => parseFloat(r.value || '0') > 0);

  const specs = [
    { icon: <Users size={18} />, label: 'Seating', value: `${vehicle.seatingCapacity || 4} Passengers` },
    { icon: <Settings size={18} />, label: 'Transmission', value: 'Automatic' },
    { icon: <Shield size={18} />, label: 'Insurance', value: vehicle.insuranceExpiry ? `Valid till ${new Date(vehicle.insuranceExpiry).toLocaleDateString('en-PK')}` : 'Insured' },
    { icon: <Tag size={18} />, label: 'Category', value: vehicle.category || 'Standard' },
    { icon: <Zap size={18} />, label: 'Color', value: vehicle.color || '—' },
    { icon: <Car size={18} />, label: 'Plate No', value: vehicle.plateNo },
  ];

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
            {user ? (
              <Link href="/dashboard" className="text-[11px] font-black uppercase tracking-widest text-black/40 hover:text-black transition-colors hidden md:block">
                My Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-[11px] font-black uppercase tracking-widest text-black/40 hover:text-black transition-colors hidden md:block">Login</Link>
                <Link href="/register" className="px-6 py-2.5 bg-slate-900 text-white rounded-full text-[11px] font-black uppercase tracking-widest hover:bg-rentra-orange transition-all">Register</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── Breadcrumb ── */}
      <div className="max-w-7xl mx-auto px-6 pt-28 pb-4">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-black/30">
          <Link href="/" className="hover:text-rentra-orange transition-colors">Home</Link>
          <ChevronRight size={12} />
          <Link href="/fleet" className="hover:text-rentra-orange transition-colors">Fleet</Link>
          <ChevronRight size={12} />
          <span className="text-rentra-orange">{vehicle.model}</span>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="max-w-7xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">

          {/* ── Left: Image + Gallery ── */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative bg-[#f8f8f8] rounded-[3rem] overflow-hidden h-[420px] flex items-center justify-center p-12 border border-black/5">
              {vehicle.status === 'AVAILABLE' && (
                <div className="absolute top-6 right-6">
                  <span className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 border border-emerald-100 rounded-full text-[9px] font-black text-emerald-700 uppercase tracking-widest">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Available Now
                  </span>
                </div>
              )}
              <img
                src={vehicle.imageUrl || getCategoryImage(vehicle.category)}
                alt={vehicle.model}
                className="w-full h-full object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-500"
              />
            </div>

            {/* Specs Grid */}
            <div className="grid grid-cols-2 gap-3">
              {specs.map((s, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-[#f8f8f8] rounded-2xl border border-black/[0.04] hover:border-rentra-orange/20 transition-all group">
                  <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center text-rentra-orange shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform">
                    {s.icon}
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-black/30">{s.label}</p>
                    <p className="text-sm font-black text-black mt-0.5">{s.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Right: Info + Booking ── */}
          <div className="space-y-8 lg:sticky lg:top-28">
            {/* Title */}
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-rentra-orange">{vehicle.category}</span>
              <h1 className="text-5xl font-black uppercase tracking-tighter leading-[0.9] text-black mt-2">
                {vehicle.model}
              </h1>
              <p className="text-black/30 font-bold uppercase tracking-widest text-sm mt-2">
                {vehicle.plateNo} · {vehicle.color}
              </p>
            </div>

            {/* Rates */}
            {rates.length > 0 && (
              <div className="space-y-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-black/30">Rental Rates</p>
                <div className="grid grid-cols-2 gap-3">
                  {rates.map((r, i) => (
                    <div key={i} className={`p-5 rounded-2xl border transition-all ${i === 1 ? 'bg-rentra-orange text-white border-rentra-orange shadow-lg shadow-rentra-orange/20' : 'bg-[#f8f8f8] border-black/[0.06] hover:border-rentra-orange/30'}`}>
                      <p className={`text-[9px] font-black uppercase tracking-widest mb-1 ${i === 1 ? 'text-white/60' : 'text-black/30'}`}>{r.label}</p>
                      <p className={`text-xl font-black ${i === 1 ? 'text-white' : 'text-black'}`}>
                        PKR {parseFloat(r.value || '0').toLocaleString()}
                        <span className={`text-[10px] font-bold ml-1 ${i === 1 ? 'text-white/60' : 'text-black/30'}`}>{r.suffix}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Includes */}
            <div className="space-y-3">
              <p className="text-[10px] font-black uppercase tracking-widest text-black/30">What's Included</p>
              <div className="space-y-2">
                {[
                  'Third-party insurance coverage',
                  'Free cancellation (24h notice)',
                  'Unlimited mileage (standard)',
                  '24/7 roadside assistance',
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle2 size={15} className="text-emerald-500 flex-shrink-0" />
                    <span className="text-sm font-bold text-black/60 uppercase tracking-wide">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="space-y-3 pt-2">
              <button
                onClick={handleBookClick}
                className="w-full py-5 bg-black text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-rentra-orange transition-all shadow-xl flex items-center justify-center gap-3 group"
              >
                {!user && <Lock size={16} className="group-hover:hidden" />}
                <Calendar size={16} className={user ? 'block' : 'hidden group-hover:block'} />
                Book This Vehicle
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>

              <Link href="/fleet">
                <button className="w-full py-4 bg-black/[0.03] border border-black/5 text-black/40 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:text-black hover:bg-black/5 transition-all flex items-center justify-center gap-2">
                  <ArrowLeft size={14} /> Back to Fleet
                </button>
              </Link>

              {!user && (
                <p className="text-center text-[9px] font-bold text-black/30 uppercase tracking-widest">
                  <Link href="/register" className="text-rentra-orange hover:underline">Create a free account</Link> to track booking status & download invoices.
                </p>
              )}
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-black/5">
              {[
                { icon: <Shield size={16} />, label: 'Fully Insured' },
                { icon: <Star size={16} />, label: 'Top Rated' },
                { icon: <Phone size={16} />, label: '24/7 Support' },
              ].map((b, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5 py-3">
                  <div className="text-rentra-orange">{b.icon}</div>
                  <p className="text-[9px] font-black uppercase tracking-widest text-black/30 text-center">{b.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Login Required Modal ── */}
      {authPrompt && (
        <div className="fixed inset-0 z-[200] overflow-y-auto">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md" onClick={() => setAuthPrompt(false)} />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative z-10 bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl text-center">
              <div className="w-16 h-16 bg-rentra-orange/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Lock size={28} className="text-rentra-orange" />
              </div>
              <h2 className="text-2xl font-black uppercase tracking-tighter text-slate-900 mb-2">Login Required</h2>
              <p className="text-sm font-bold text-slate-400 mb-8 leading-relaxed">
                You need to be logged in to book a vehicle. Create a free account or sign in to continue.
              </p>
              <div className="space-y-3">
                <Link href={`/login?redirect=/bookings/new?vehicleId=${id}`}>
                  <button className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rentra-orange transition-all">
                    Sign In to Book
                  </button>
                </Link>
                <Link href="/register">
                  <button className="w-full py-4 bg-slate-100 text-slate-700 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all mt-2">
                    Create Free Account
                  </button>
                </Link>
                <button onClick={() => setAuthPrompt(false)} className="w-full py-3 text-slate-400 text-[10px] font-black uppercase tracking-widest hover:text-slate-600 transition-all">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
