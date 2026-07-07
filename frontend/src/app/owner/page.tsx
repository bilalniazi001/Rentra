'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Car, CalendarDays, CircleDollarSign, LogOut,
  CheckCircle2, Clock, X, ChevronRight, TrendingUp,
  Menu, ArrowUpRight, Banknote, Shield
} from 'lucide-react';
import api from '@/lib/axios';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

interface Vehicle {
  id: number;
  plateNo: string;
  model: string;
  status: string;
  category: string;
  color: string;
  ownershipType: string;
  monthlyPayout: string;
  imageUrl?: string;
}

interface Booking {
  id: number;
  status: string;
  startDate: string;
  endDate: string | null;
  totalRent: string;
  vehicle: { plateNo: string; model: string };
  customer: { name: string };
}

interface Settlement {
  id: number;
  amount: string;
  date: string;
  vehicle: { plateNo: string; model: string };
}

const STATUS_STYLES: Record<string, string> = {
  AVAILABLE:      'text-emerald-600 bg-emerald-50 border-emerald-200',
  RENTED:         'text-orange-600  bg-orange-50  border-orange-200',
  MAINTENANCE:    'text-amber-600   bg-amber-50   border-amber-200',
  OUT_OF_SERVICE: 'text-rose-500    bg-rose-50    border-rose-200',
};

export default function OwnerPortal() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'vehicles' | 'bookings' | 'settlements'>('vehicles');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    if (user.role !== 'OWNER') { router.push('/login'); return; }
    fetchData();
  }, [user, router]);

  const fetchData = async () => {
    try {
      const [vRes, bRes, sRes] = await Promise.all([
        api.get('/vehicles'),
        api.get('/bookings'),
        api.get('/finance/settlements'),
      ]);
      setVehicles(vRes.data.filter((v: Vehicle) => v.ownershipType === 'BORROWED'));
      setBookings(bRes.data);
      setSettlements(sRes.data);
    } catch {
      toast.error('Failed to load owner data.');
    } finally {
      setLoading(false);
    }
  };

  const totalSettled = settlements.reduce((acc, s) => acc + parseFloat(s.amount || '0'), 0);
  const totalRevenue = bookings
    .filter(b => b.status === 'COMPLETED')
    .reduce((acc, b) => acc + parseFloat(b.totalRent || '0'), 0);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-rentra-orange selection:text-white">

      {/* ── Navbar ── */}
      <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 py-4">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 text-2xl font-black tracking-tighter text-slate-900">
            <img src="/images/logo.png" alt="Rentra" className="w-8 h-8 object-contain" />
            REN<span className="text-rentra-orange">TRA.</span>
            <span className="px-2 py-0.5 bg-blue-100 text-blue-600 text-[9px] font-black uppercase tracking-widest rounded-full border border-blue-200">
              Owner
            </span>
          </Link>
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-3 px-4 py-2 bg-slate-100 rounded-2xl">
              <div className="w-7 h-7 rounded-full bg-rentra-orange flex items-center justify-center text-white text-[10px] font-black">
                {user.name.charAt(0)}
              </div>
              <span className="text-sm font-black text-slate-900">{user.name}</span>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-rose-500 transition-colors"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
          <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 px-6 py-4 space-y-3">
            <button onClick={logout} className="block text-sm font-black uppercase tracking-widest text-rose-400 py-2">Sign Out</button>
          </div>
        )}
      </nav>

      <div className="max-w-6xl mx-auto px-6 pt-28 pb-20 space-y-8">

        {/* ── Welcome ── */}
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
            Owner <span className="text-rentra-orange">Dashboard</span>
          </h1>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-sm mt-1">
            Welcome, {user.name} — Fleet Owner Portal
          </p>
        </div>

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'My Vehicles', value: vehicles.length, color: 'text-slate-900', icon: <Car size={18} className="text-slate-400" /> },
            { label: 'Available', value: vehicles.filter(v => v.status === 'AVAILABLE').length, color: 'text-emerald-600', icon: <CheckCircle2 size={18} className="text-emerald-300" /> },
            { label: 'Total Revenue', value: `PKR ${totalRevenue.toLocaleString()}`, color: 'text-rentra-orange', icon: <TrendingUp size={18} className="text-rentra-orange/40" /> },
            { label: 'Settled Amount', value: `PKR ${totalSettled.toLocaleString()}`, color: 'text-blue-600', icon: <Banknote size={18} className="text-blue-300" /> },
          ].map(s => (
            <div key={s.label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">{s.label}</p>
                {s.icon}
              </div>
              <p className={`text-2xl font-black ${s.color}`}>{loading ? '—' : s.value}</p>
            </div>
          ))}
        </div>

        {/* ── Tabs ── */}
        <div className="flex gap-2">
          {([
            { key: 'vehicles', label: 'My Vehicles', count: vehicles.length },
            { key: 'bookings', label: 'Bookings', count: bookings.length },
            { key: 'settlements', label: 'Settlements', count: settlements.length },
          ] as const).map(t => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                activeTab === t.key
                  ? 'bg-slate-900 text-white shadow'
                  : 'bg-white border border-slate-200 text-slate-400 hover:text-slate-900'
              }`}
            >
              {t.label} <span className="ml-1 opacity-60">({t.count})</span>
            </button>
          ))}
        </div>

        {/* ── Content ── */}
        <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">

          {/* MY VEHICLES */}
          {activeTab === 'vehicles' && (
            loading ? (
              <div className="py-20 text-center text-slate-400 font-bold animate-pulse">Loading vehicles...</div>
            ) : vehicles.length === 0 ? (
              <div className="py-20 text-center">
                <Car size={40} className="text-slate-200 mx-auto mb-3" />
                <p className="text-slate-300 font-black uppercase tracking-widest text-sm">No vehicles registered</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {vehicles.map(v => (
                  <div key={v.id} className="px-8 py-6 flex items-center gap-5 hover:bg-slate-50 transition-colors">
                    <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {v.imageUrl
                        ? <img src={v.imageUrl} alt={v.model} className="w-full h-full object-cover" />
                        : <Car size={24} className="text-slate-300" />
                      }
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-black text-slate-900">{v.plateNo}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">{v.model} · {v.color}</p>
                      <p className="text-[9px] text-slate-300 font-bold mt-0.5">{v.category}</p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-block px-3 py-1.5 rounded-full text-[9px] font-black border uppercase ${STATUS_STYLES[v.status] || 'text-slate-400 bg-slate-50 border-slate-200'}`}>
                        {v.status.replace('_', ' ')}
                      </span>
                      {parseFloat(v.monthlyPayout || '0') > 0 && (
                        <p className="text-[9px] text-slate-400 font-bold mt-1">
                          Monthly: PKR {parseFloat(v.monthlyPayout).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {/* BOOKINGS */}
          {activeTab === 'bookings' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    {['Booking', 'Vehicle', 'Customer', 'Duration', 'Amount', 'Status'].map(h => (
                      <th key={h} className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {loading ? (
                    <tr><td colSpan={6} className="px-6 py-16 text-center text-slate-400 font-bold animate-pulse">Loading...</td></tr>
                  ) : bookings.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-16 text-center">
                        <CalendarDays size={32} className="text-slate-200 mx-auto mb-2" />
                        <p className="text-slate-300 font-black uppercase tracking-widest text-sm">No bookings yet</p>
                      </td>
                    </tr>
                  ) : bookings.map(b => (
                    <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-5">
                        <p className="text-sm font-black text-slate-900">#BK-{b.id.toString().padStart(4, '0')}</p>
                      </td>
                      <td className="px-6 py-5">
                        <p className="text-sm font-bold text-slate-700">{b.vehicle?.plateNo}</p>
                        <p className="text-[10px] text-slate-400">{b.vehicle?.model}</p>
                      </td>
                      <td className="px-6 py-5">
                        <p className="text-sm font-bold text-slate-700">{b.customer?.name}</p>
                      </td>
                      <td className="px-6 py-5">
                        <p className="text-xs font-bold text-slate-700">{new Date(b.startDate).toLocaleDateString('en-PK')}</p>
                        <p className="text-[10px] text-slate-400">→ {b.endDate ? new Date(b.endDate).toLocaleDateString('en-PK') : 'Ongoing'}</p>
                      </td>
                      <td className="px-6 py-5">
                        <p className="text-sm font-black text-slate-900">PKR {parseFloat(b.totalRent || '0').toLocaleString()}</p>
                      </td>
                      <td className="px-6 py-5">
                        <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[9px] font-black border uppercase ${
                          b.status === 'COMPLETED' ? 'text-emerald-600 bg-emerald-50 border-emerald-200' :
                          b.status === 'ACTIVE' ? 'text-orange-600 bg-orange-50 border-orange-200' :
                          'text-slate-500 bg-slate-50 border-slate-200'
                        }`}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* SETTLEMENTS */}
          {activeTab === 'settlements' && (
            loading ? (
              <div className="py-20 text-center text-slate-400 font-bold animate-pulse">Loading settlements...</div>
            ) : settlements.length === 0 ? (
              <div className="py-20 text-center">
                <Banknote size={40} className="text-slate-200 mx-auto mb-3" />
                <p className="text-slate-300 font-black uppercase tracking-widest text-sm">No settlements yet</p>
              </div>
            ) : (
              <div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50/50 border-b border-slate-100">
                        {['Date', 'Vehicle', 'Amount', 'Status'].map(h => (
                          <th key={h} className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {settlements.map(s => (
                        <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-5">
                            <p className="text-sm font-bold text-slate-700">{new Date(s.date).toLocaleDateString('en-PK')}</p>
                          </td>
                          <td className="px-6 py-5">
                            <p className="text-sm font-bold text-slate-700">{s.vehicle?.plateNo}</p>
                            <p className="text-[10px] text-slate-400">{s.vehicle?.model}</p>
                          </td>
                          <td className="px-6 py-5">
                            <p className="text-sm font-black text-emerald-600">PKR {parseFloat(s.amount || '0').toLocaleString()}</p>
                          </td>
                          <td className="px-6 py-5">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black border uppercase text-emerald-600 bg-emerald-50 border-emerald-200">
                              <CheckCircle2 size={10} /> Settled
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Total */}
                <div className="px-8 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Settled:</span>
                    <span className="text-lg font-black text-emerald-600">PKR {totalSettled.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
