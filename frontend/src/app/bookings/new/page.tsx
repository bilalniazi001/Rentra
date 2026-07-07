'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Car, User, MapPin, Calendar, CreditCard, ArrowRight,
  ShieldCheck, CheckCircle2, ChevronRight, X, Users,
  Settings, Shield, Info, LogIn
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

function NewBookingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const vehicleId = searchParams.get('vehicleId');
  // Dates passed from BookingWidget via fleet page
  const startDateParam = searchParams.get('startDate') || '';
  const endDateParam   = searchParams.get('endDate')   || '';

  const [vehicle, setVehicle] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    clientName: user?.name || '',
    clientPhone: '',
    clientCNIC: '',
    clientAddress: '',
    startDate: startDateParam,
    endDate: endDateParam,
    rentalBasis: 'DAILY',
    baseRate: '',
    securityDeposit: '',
    fuelOption: 'SELF',
    driverOption: 'SELF',
    notes: '',
  });

  // Pre-fill name if user is logged in
  useEffect(() => {
    if (user?.name) setForm(f => ({ ...f, clientName: user.name }));
  }, [user]);

  useEffect(() => {
    if (!vehicleId) { setLoading(false); return; }
    api.get(`/vehicles/${vehicleId}`)
      .then(res => {
        setVehicle(res.data);
        // Auto-fill daily rate (and pre-fill dates from URL if provided)
        setForm(f => ({
          ...f,
          baseRate: res.data.dailyRate > 0 ? res.data.dailyRate.toString() : f.baseRate,
          startDate: f.startDate || startDateParam,
          endDate:   f.endDate   || endDateParam,
        }));
      })
      .catch(() => setError('Vehicle not found.'))
      .finally(() => setLoading(false));
  }, [vehicleId]);

  const calcDays = () => {
    if (!form.startDate || !form.endDate) return 1;
    const diff = (new Date(form.endDate).getTime() - new Date(form.startDate).getTime()) / (1000 * 60 * 60 * 24);
    return Math.max(1, Math.ceil(diff));
  };

  const calcTotal = () => {
    const rate = parseFloat(form.baseRate || '0') || 0;
    const deposit = parseFloat(form.securityDeposit || '0') || 0;
    const days = form.rentalBasis === 'DAILY' ? calcDays() : 1;
    return (rate * days) + deposit;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleId) { setError('No vehicle selected.'); return; }
    setSubmitting(true);
    setError('');
    try {
      await api.post('/bookings', {
        vehicleId,
        clientName: form.clientName,
        clientPhone: form.clientPhone,
        clientCNIC: form.clientCNIC,
        clientAddress: form.clientAddress,
        startDate: form.startDate,
        endDate: form.endDate,
        rentalBasis: form.rentalBasis,
        baseRate: parseFloat(form.baseRate || '0'),
        securityDeposit: parseFloat(form.securityDeposit || '0'),
        fuelOption: form.fuelOption,
        driverOption: form.driverOption,
        totalRent: calcTotal(),
        customerName: form.clientName,
      });
      setSuccess(true);
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to submit booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <div className="text-center space-y-6 max-w-md">
          <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto animate-bounce">
            <CheckCircle2 size={48} className="text-emerald-500" />
          </div>
          <h1 className="text-4xl font-black uppercase tracking-tighter text-slate-900">Booking Submitted!</h1>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-sm leading-relaxed">
            Your booking request has been received. Our team will review and confirm it shortly.
            {user && ' Check your dashboard for status updates.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
            {user ? (
              <Link href="/dashboard">
                <button className="px-8 py-4 bg-rentra-orange text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all">
                  My Dashboard
                </button>
              </Link>
            ) : (
              <Link href="/register">
                <button className="px-8 py-4 bg-rentra-orange text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all">
                  Create Account to Track
                </button>
              </Link>
            )}
            <Link href="/fleet">
              <button className="px-8 py-4 bg-slate-100 text-slate-700 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all">
                Back to Fleet
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-rentra-orange selection:text-white">

      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 py-4">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 text-2xl font-black tracking-tighter text-slate-900">
            <img src="/images/logo.png" alt="Rentra" className="w-8 h-8 object-contain" />
            REN<span className="text-rentra-orange">TRA.</span>
          </Link>
          <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
            <Link href="/fleet" className="flex items-center gap-1 hover:text-slate-900 transition-colors">
              <X size={12} /> Cancel
            </Link>
          </div>
        </div>
      </nav>

      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-6 pt-28 pb-6">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
          <Link href="/fleet" className="hover:text-rentra-orange transition-colors">Fleet</Link>
          <ChevronRight size={12} />
          <span className="text-rentra-orange">Book Vehicle</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-20 grid grid-cols-1 lg:grid-cols-3 gap-10">

        {/* ── Left: Vehicle Summary ── */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm sticky top-28 space-y-6">

            {loading ? (
              <div className="h-40 bg-slate-100 rounded-2xl animate-pulse" />
            ) : vehicle ? (
              <>
                <div className="bg-[#f8f8f8] rounded-2xl p-6 flex items-center justify-center">
                  <img
                    src={vehicle.imageUrl || getCategoryImage(vehicle.category)}
                    alt={vehicle.model}
                    className="w-full h-32 object-contain"
                  />
                </div>
                <div>
                  <p className="text-[9px] font-black uppercase tracking-widest text-rentra-orange">{vehicle.category}</p>
                  <h2 className="text-2xl font-black uppercase tracking-tight text-slate-900 mt-1">{vehicle.model}</h2>
                  <p className="text-[10px] text-slate-400 font-bold mt-0.5 uppercase">{vehicle.plateNo} · {vehicle.color}</p>
                </div>
                <div className="grid grid-cols-3 gap-3 py-4 border-y border-slate-100">
                  <div className="text-center">
                    <Users size={14} className="text-rentra-orange mx-auto mb-1" />
                    <p className="text-[9px] text-slate-400 font-black uppercase">Seats</p>
                    <p className="text-sm font-black text-slate-900">{vehicle.seatingCapacity}</p>
                  </div>
                  <div className="text-center">
                    <Settings size={14} className="text-rentra-orange mx-auto mb-1" />
                    <p className="text-[9px] text-slate-400 font-black uppercase">Trans.</p>
                    <p className="text-sm font-black text-slate-900">Auto</p>
                  </div>
                  <div className="text-center">
                    <Shield size={14} className="text-rentra-orange mx-auto mb-1" />
                    <p className="text-[9px] text-slate-400 font-black uppercase">Insured</p>
                    <p className="text-sm font-black text-emerald-600">Yes</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <Car size={40} className="text-slate-200 mx-auto mb-3" />
                <p className="text-sm font-bold text-slate-400">No vehicle selected</p>
                <Link href="/fleet" className="text-[10px] font-black uppercase tracking-widest text-rentra-orange mt-2 block">Browse Fleet</Link>
              </div>
            )}

            {/* Price Preview */}
            {form.baseRate && (
              <div className="p-5 bg-rentra-orange text-white rounded-2xl shadow-lg shadow-rentra-orange/20">
                <p className="text-[9px] font-black uppercase tracking-widest opacity-70">Estimated Total</p>
                <p className="text-2xl font-black mt-1">PKR {calcTotal().toLocaleString()}</p>
                {form.rentalBasis === 'DAILY' && form.startDate && form.endDate && (
                  <p className="text-[9px] opacity-60 mt-1 font-bold uppercase">
                    PKR {parseFloat(form.baseRate || '0').toLocaleString()} × {calcDays()} days + deposit
                  </p>
                )}
              </div>
            )}

            {/* Guest notice */}
            {!user && (
              <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex gap-3">
                <Info size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] font-black text-amber-700 uppercase tracking-wide">Not signed in</p>
                  <p className="text-[9px] text-amber-600 font-bold mt-0.5">
                    <Link href="/register" className="underline">Create an account</Link> to track your booking status and download invoices.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Right: Booking Form ── */}
        <div className="lg:col-span-2 space-y-6">

          {!user && (
            <div className="bg-slate-900 text-white rounded-2xl px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <LogIn size={16} className="text-rentra-orange" />
                <p className="text-[10px] font-black uppercase tracking-widest">Have an account? Sign in for faster booking.</p>
              </div>
              <Link href={`/login`} className="px-5 py-2 bg-rentra-orange text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:scale-105 transition-all">
                Sign In
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Section 1: Your Details */}
            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                <div className="w-9 h-9 bg-rentra-orange/10 rounded-xl flex items-center justify-center text-rentra-orange">
                  <User size={18} />
                </div>
                <h3 className="text-lg font-black uppercase tracking-tighter text-slate-900">1. Your Details</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {[
                  { label: 'Full Name', field: 'clientName', placeholder: 'Ahmed Ali', type: 'text', required: true, full: false },
                  { label: 'Phone Number', field: 'clientPhone', placeholder: '03XXXXXXXXX', type: 'text', required: true, full: false },
                  { label: 'CNIC Number', field: 'clientCNIC', placeholder: 'XXXXX-XXXXXXX-X', type: 'text', required: true, full: false },
                  { label: 'Address', field: 'clientAddress', placeholder: 'Street, City', type: 'text', required: false, full: true },
                ].map(f => (
                  <div key={f.field} className={`space-y-1.5 ${f.full ? 'md:col-span-2' : ''}`}>
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">{f.label}</label>
                    <input
                      required={f.required}
                      type={f.type}
                      placeholder={f.placeholder}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 focus:ring-4 focus:ring-rentra-orange/5 transition-all"
                      value={(form as any)[f.field]}
                      onChange={e => setForm({ ...form, [f.field]: e.target.value })}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Section 2: Schedule */}
            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                <div className="w-9 h-9 bg-rentra-orange/10 rounded-xl flex items-center justify-center text-rentra-orange">
                  <Calendar size={18} />
                </div>
                <h3 className="text-lg font-black uppercase tracking-tighter text-slate-900">2. Schedule</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Rental Basis</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 outline-none appearance-none"
                    value={form.rentalBasis}
                    onChange={e => {
                      const basis = e.target.value;
                      const rateMap: Record<string, string> = {
                        DAILY:   vehicle?.dailyRate?.toString() || '',
                        WEEKLY:  vehicle?.weeklyRate?.toString() || '',
                        MONTHLY: vehicle?.monthlyRate?.toString() || '',
                        HOURLY:  vehicle?.hourlyRate?.toString() || '',
                      };
                      setForm({ ...form, rentalBasis: basis, baseRate: rateMap[basis] || form.baseRate });
                    }}
                  >
                    {['DAILY', 'WEEKLY', 'MONTHLY', 'HOURLY'].map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Start Date</label>
                  <input
                    required type="date" min={new Date().toISOString().split('T')[0]}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 transition-all"
                    value={form.startDate}
                    onChange={e => setForm({ ...form, startDate: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">End Date</label>
                  <input
                    type="date" min={form.startDate || new Date().toISOString().split('T')[0]}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 transition-all"
                    value={form.endDate}
                    onChange={e => setForm({ ...form, endDate: e.target.value })}
                  />
                </div>
              </div>

              {form.startDate && form.endDate && form.rentalBasis === 'DAILY' && (
                <div className="p-4 bg-slate-50 rounded-2xl text-[10px] font-black text-slate-500 uppercase tracking-widest">
                  Duration: {calcDays()} day{calcDays() !== 1 ? 's' : ''}
                </div>
              )}
            </div>

            {/* Section 3: Pricing & Options */}
            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                <div className="w-9 h-9 bg-rentra-orange/10 rounded-xl flex items-center justify-center text-rentra-orange">
                  <CreditCard size={18} />
                </div>
                <h3 className="text-lg font-black uppercase tracking-tighter text-slate-900">3. Pricing & Options</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">
                    Rate per {form.rentalBasis.toLowerCase()} (PKR)
                  </label>
                  <input
                    required type="number" min="0" placeholder="e.g. 5000"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 transition-all"
                    value={form.baseRate}
                    onChange={e => setForm({ ...form, baseRate: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Security Deposit (PKR)</label>
                  <input
                    type="number" min="0" placeholder="e.g. 10000"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 transition-all"
                    value={form.securityDeposit}
                    onChange={e => setForm({ ...form, securityDeposit: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Fuel Policy</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 outline-none appearance-none"
                    value={form.fuelOption}
                    onChange={e => setForm({ ...form, fuelOption: e.target.value })}
                  >
                    <option value="SELF">Self Refill (1-1)</option>
                    <option value="FULL_TO_FULL">Full to Full</option>
                    <option value="COMPANY">Company Provided</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Driver</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 outline-none appearance-none"
                    value={form.driverOption}
                    onChange={e => setForm({ ...form, driverOption: e.target.value })}
                  >
                    <option value="SELF">Self Drive</option>
                    <option value="WITH_DRIVER">With Driver</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Additional Notes (optional)</label>
                <textarea
                  rows={3}
                  placeholder="Any special requests or instructions..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 transition-all resize-none"
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                />
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
                <X size={14} /> {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || !vehicleId}
              className="w-full py-5 bg-rentra-orange text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:scale-[1.01] active:scale-[0.99] transition-all shadow-xl shadow-rentra-orange/25 flex items-center justify-center gap-4 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  Submit Booking Request
                  <ArrowRight size={20} />
                </>
              )}
            </button>

            <p className="text-center text-[9px] font-bold text-slate-300 uppercase tracking-widest">
              Your booking will be reviewed by our team before confirmation.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function NewBookingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-slate-400 font-black uppercase tracking-widest text-sm animate-pulse">Loading...</div>
      </div>
    }>
      <NewBookingContent />
    </Suspense>
  );
}
