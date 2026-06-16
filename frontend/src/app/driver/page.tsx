'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Car, MapPin, User, Phone, Calendar, Clock,
  CheckCircle2, Play, LogOut, Bell, ChevronRight,
  Navigation, Fuel, Shield, X, AlertCircle,
  Menu, CalendarDays, TrendingUp, Ban
} from 'lucide-react';import api from '@/lib/axios';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

interface Trip {
  id: number;
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  startDate: string;
  endDate: string | null;
  totalRent: string;
  clientPhone: string;
  clientAddress: string;
  fuelOption: string;
  rentalBasis: string;
  tripStartedAt: string | null;
  pickedUpAt: string | null;
  vehicle: {
    plateNo: string;
    model: string;
    color: string;
    category: string;
    seatingCapacity: number;
  };
  customer: {
    name: string;
    phone: string;
    email: string;
  };
}

interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

const STATUS_STYLES: Record<string, string> = {
  DRAFT:     'text-slate-400  bg-slate-800  border-slate-700',
  ACTIVE:    'text-orange-400 bg-orange-900/30 border-orange-800',
  COMPLETED: 'text-emerald-400 bg-emerald-900/30 border-emerald-800',
  CANCELLED: 'text-rose-400  bg-rose-900/30  border-rose-800',
};

export default function DriverPortal() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [trips, setTrips] = useState<Trip[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'ALL' | 'COMPLETED'>('ACTIVE');
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [completing, setCompleting] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    if (user.role !== 'DRIVER') { router.push('/login'); return; }
    fetchData();
  }, [user, router]);

  const fetchData = async () => {
    try {
      const [tripsRes, notifRes] = await Promise.all([
        api.get('/bookings/my-trips'),
        api.get('/notifications'),
      ]);
      setTrips(tripsRes.data);
      setNotifications(notifRes.data.notifications);
      setUnreadCount(notifRes.data.unreadCount);
    } catch (err) {
      toast.error('Failed to load trips.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartTrip = async (trip: Trip) => {
    if (!confirm(`Start trip for #BK-${trip.id.toString().padStart(4, '0')}?`)) return;
    try {
      await api.patch(`/bookings/${trip.id}/trip-status`, { action: 'start' });
      toast.success('Trip started! Customer notified.');
      setSelectedTrip(null);
      fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to start trip.');
    }
  };

  const handlePickup = async (trip: Trip) => {
    if (!confirm(`Confirm customer pickup for #BK-${trip.id.toString().padStart(4, '0')}?`)) return;
    try {
      await api.patch(`/bookings/${trip.id}/trip-status`, { action: 'pickup' });
      toast.success('Customer pickup confirmed! En route to destination.');
      setSelectedTrip(null);
      fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to confirm pickup.');
    }
  };

  const handleCompleteTrip = async (trip: Trip) => {
    if (!confirm(`Complete trip for #BK-${trip.id.toString().padStart(4, '0')}?`)) return;
    setCompleting(true);
    try {
      await api.patch(`/bookings/${trip.id}/trip-status`, { action: 'end' });
      toast.success('Trip completed successfully!');
      setSelectedTrip(null);
      fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to complete trip.');
    } finally {
      setCompleting(false);
    }
  };

  const handleMarkNotifRead = async (id: number) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch { /* silent */ }
  };

  const filteredTrips = trips.filter(t => {
    if (activeTab === 'ACTIVE') return t.status === 'ACTIVE';
    if (activeTab === 'COMPLETED') return t.status === 'COMPLETED';
    return true;
  });

  const stats = {
    active: trips.filter(t => t.status === 'ACTIVE').length,
    completed: trips.filter(t => t.status === 'COMPLETED').length,
    total: trips.length,
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-900 text-white selection:bg-rentra-orange selection:text-white">

      {/* ── Top Navbar ── */}
      <nav className="fixed top-0 w-full z-50 bg-slate-900/95 backdrop-blur-md border-b border-white/5 py-4">
        <div className="max-w-5xl mx-auto px-6 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <img src="/images/logo.png" alt="Rentra" className="w-8 h-8 object-contain brightness-0 invert" />
            <span className="text-xl font-black tracking-tighter text-white">
              REN<span className="text-rentra-orange">TRA.</span>
            </span>
            <span className="px-2 py-0.5 bg-rentra-orange/20 text-rentra-orange text-[9px] font-black uppercase tracking-widest rounded-full border border-rentra-orange/30">
              Driver
            </span>
          </Link>

          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-all border border-white/10"
              >
                <Bell size={18} className={unreadCount > 0 ? 'text-rentra-orange' : 'text-white/50'} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-rentra-orange text-white text-[8px] font-black rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notif Dropdown */}
              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-slate-800 border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-white/10">
                    <p className="text-xs font-black text-white uppercase tracking-widest">Notifications</p>
                    <button onClick={() => setNotifOpen(false)} className="text-white/30 hover:text-white"><X size={14} /></button>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-center py-8 text-white/20 text-[10px] font-black uppercase tracking-widest">No notifications</p>
                    ) : notifications.slice(0, 10).map(n => (
                      <div
                        key={n.id}
                        onClick={() => handleMarkNotifRead(n.id)}
                        className={`px-5 py-3 border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors ${!n.isRead ? 'bg-rentra-orange/5' : ''}`}
                      >
                        <div className="flex items-start gap-2">
                          {!n.isRead && <div className="w-1.5 h-1.5 rounded-full bg-rentra-orange flex-shrink-0 mt-1.5" />}
                          <div>
                            <p className="text-xs font-black text-white">{n.title}</p>
                            <p className="text-[10px] text-white/40 mt-0.5 line-clamp-1">{n.message}</p>
                            <p className="text-[9px] text-white/20 mt-1 uppercase">{timeAgo(n.createdAt)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User pill */}
            <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-2xl">
              <div className="w-7 h-7 rounded-full bg-rentra-orange flex items-center justify-center text-white text-[10px] font-black">
                {user.name.charAt(0)}
              </div>
              <span className="text-sm font-black text-white/80">{user.name}</span>
            </div>

            <button
              onClick={logout}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/30 text-white/40 hover:text-rose-400 transition-all"
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 pt-28 pb-20 space-y-8">

        {/* ── Welcome Header ── */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black tracking-tighter uppercase">
              Welcome, <span className="text-rentra-orange">{user.name.split(' ')[0]}.</span>
            </h1>
            <p className="text-white/40 font-bold uppercase tracking-widest text-sm mt-1">
              Driver Operations Portal
            </p>
          </div>
          <div className={`flex items-center gap-2 px-5 py-3 rounded-2xl border ${
            stats.active > 0
              ? 'bg-orange-500/10 border-orange-500/30 text-orange-400'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
          }`}>
            <div className={`w-2 h-2 rounded-full animate-pulse ${stats.active > 0 ? 'bg-orange-400' : 'bg-emerald-400'}`} />
            <span className="text-[10px] font-black uppercase tracking-widest">
              {stats.active > 0 ? `${stats.active} Active Trip${stats.active > 1 ? 's' : ''}` : 'Available'}
            </span>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Active Trips', value: stats.active, color: 'text-orange-400', icon: <Navigation size={18} className="text-orange-400/40" /> },
            { label: 'Completed', value: stats.completed, color: 'text-emerald-400', icon: <CheckCircle2 size={18} className="text-emerald-400/40" /> },
            { label: 'Total Trips', value: stats.total, color: 'text-white', icon: <CalendarDays size={18} className="text-white/20" /> },
          ].map(s => (
            <div key={s.label} className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[9px] font-black uppercase tracking-widest text-white/30">{s.label}</p>
                {s.icon}
              </div>
              <p className={`text-3xl font-black ${s.color}`}>{loading ? '—' : s.value}</p>
            </div>
          ))}
        </div>

        {/* ── Tabs ── */}
        <div className="flex gap-2">
          {(['ACTIVE', 'ALL', 'COMPLETED'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                activeTab === tab
                  ? 'bg-rentra-orange text-white shadow-lg shadow-rentra-orange/20'
                  : 'bg-white/5 text-white/40 hover:text-white border border-white/10'
              }`}
            >
              {tab === 'ALL' ? 'All Trips' : tab}
              <span className="ml-1.5 opacity-60">
                ({tab === 'ACTIVE' ? stats.active : tab === 'COMPLETED' ? stats.completed : stats.total})
              </span>
            </button>
          ))}
        </div>

        {/* ── Trips List ── */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-white/5 rounded-3xl animate-pulse border border-white/10" />
            ))}
          </div>
        ) : filteredTrips.length === 0 ? (
          <div className="py-24 text-center">
            <Car size={48} className="text-white/10 mx-auto mb-4" />
            <p className="text-white/20 font-black uppercase tracking-widest text-sm">
              {activeTab === 'ACTIVE' ? 'No active trips assigned' : 'No trips found'}
            </p>
            {activeTab === 'ACTIVE' && (
              <p className="text-white/10 font-bold uppercase tracking-widest text-[10px] mt-2">
                You will be notified when a trip is assigned to you
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTrips.map(trip => (
              <div
                key={trip.id}
                onClick={() => setSelectedTrip(trip)}
                className={`bg-white/5 border rounded-3xl p-6 cursor-pointer hover:bg-white/8 transition-all group ${
                  trip.status === 'ACTIVE'
                    ? 'border-orange-500/30 hover:border-orange-500/50'
                    : trip.status === 'COMPLETED'
                    ? 'border-emerald-500/20 hover:border-emerald-500/30'
                    : 'border-white/10'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {/* Vehicle Icon */}
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                      trip.status === 'ACTIVE' ? 'bg-orange-500/20' : 'bg-white/10'
                    }`}>
                      <Car size={22} className={trip.status === 'ACTIVE' ? 'text-orange-400' : 'text-white/40'} />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <p className="text-sm font-black text-white">
                          #BK-{trip.id.toString().padStart(4, '0')}
                        </p>
                        <span className={`px-2.5 py-1 rounded-full text-[9px] font-black border uppercase tracking-widest ${STATUS_STYLES[trip.status]}`}>
                          {trip.status}
                        </span>
                        {trip.status === 'ACTIVE' && (
                          <span className="flex items-center gap-1 text-[9px] font-black text-orange-400 uppercase tracking-widest animate-pulse">
                            <div className="w-1.5 h-1.5 rounded-full bg-orange-400" /> Live
                          </span>
                        )}
                      </div>
                      <p className="text-white/60 font-black text-sm uppercase">
                        {trip.vehicle?.plateNo} — {trip.vehicle?.model}
                      </p>
                      <p className="text-white/30 font-bold text-[10px] uppercase tracking-widest">
                        {trip.vehicle?.color} · {trip.vehicle?.category} · {trip.vehicle?.seatingCapacity} seats
                      </p>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-black text-white">PKR {parseFloat(trip.totalRent || '0').toLocaleString()}</p>
                    <p className="text-[10px] text-white/30 font-bold mt-1">
                      {new Date(trip.startDate).toLocaleDateString('en-PK')}
                    </p>
                    <ChevronRight size={16} className="text-white/20 ml-auto mt-2 group-hover:text-rentra-orange transition-colors" />
                  </div>
                </div>

                {/* Customer & Date Preview */}
                <div className="mt-5 pt-4 border-t border-white/5 grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-2">
                    <User size={12} className="text-white/20 flex-shrink-0" />
                    <div>
                      <p className="text-[9px] text-white/20 font-black uppercase">Customer</p>
                      <p className="text-[10px] text-white/60 font-black">{trip.customer?.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone size={12} className="text-white/20 flex-shrink-0" />
                    <div>
                      <p className="text-[9px] text-white/20 font-black uppercase">Phone</p>
                      <p className="text-[10px] text-white/60 font-black">{trip.clientPhone || trip.customer?.phone || '—'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Fuel size={12} className="text-white/20 flex-shrink-0" />
                    <div>
                      <p className="text-[9px] text-white/20 font-black uppercase">Fuel Policy</p>
                      <p className="text-[10px] text-white/60 font-black">{trip.fuelOption?.replace('_', ' ') || 'SELF'}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          MODAL: Trip Detail
      ═══════════════════════════════════════════════════════════════ */}
      {selectedTrip && (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md" onClick={() => setSelectedTrip(null)} />
          <div className="flex min-h-full items-end md:items-center justify-center p-4">
            <div className="relative z-10 bg-slate-800 border border-white/10 w-full max-w-lg rounded-[2.5rem] p-8 shadow-2xl">

              {/* Header */}
              <div className="flex items-start justify-between mb-8">
                <div>
                  <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest mb-1">Trip Details</p>
                  <h3 className="text-2xl font-black text-white uppercase tracking-tighter">
                    #BK-{selectedTrip.id.toString().padStart(4, '0')}
                  </h3>
                  <span className={`inline-block mt-2 px-3 py-1 rounded-full text-[9px] font-black border uppercase tracking-widest ${STATUS_STYLES[selectedTrip.status]}`}>
                    {selectedTrip.status}
                  </span>
                </div>
                <button onClick={() => setSelectedTrip(null)} className="p-2 hover:bg-white/10 rounded-xl text-white/40 hover:text-white transition-all">
                  <X size={20} />
                </button>
              </div>

              {/* Vehicle Info */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-5">
                <p className="text-[9px] font-black uppercase tracking-widest text-white/30 mb-3">Vehicle</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-rentra-orange/20 rounded-xl flex items-center justify-center">
                    <Car size={22} className="text-rentra-orange" />
                  </div>
                  <div>
                    <p className="text-lg font-black text-white uppercase">{selectedTrip.vehicle?.plateNo}</p>
                    <p className="text-sm text-white/40 font-bold">{selectedTrip.vehicle?.model} · {selectedTrip.vehicle?.color}</p>
                  </div>
                </div>
              </div>

              {/* Customer Info */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-5">
                <p className="text-[9px] font-black uppercase tracking-widest text-white/30 mb-4">Customer</p>
                <div className="space-y-3">
                  {[
                    { icon: <User size={14} />, label: 'Name', value: selectedTrip.customer?.name },
                    { icon: <Phone size={14} />, label: 'Phone', value: selectedTrip.clientPhone || selectedTrip.customer?.phone || '—' },
                    { icon: <MapPin size={14} />, label: 'Address', value: selectedTrip.clientAddress || '—' },
                  ].map(f => (
                    <div key={f.label} className="flex items-center gap-3">
                      <div className="text-white/20 flex-shrink-0">{f.icon}</div>
                      <div>
                        <p className="text-[9px] text-white/20 font-black uppercase">{f.label}</p>
                        <p className="text-sm text-white/70 font-bold">{f.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Schedule */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-6">
                <p className="text-[9px] font-black uppercase tracking-widest text-white/30 mb-4">Schedule</p>
                <div className="flex items-center gap-6">
                  <div>
                    <p className="text-[9px] text-white/20 font-black uppercase">Start</p>
                    <p className="text-sm font-black text-white">{new Date(selectedTrip.startDate).toLocaleDateString('en-PK')}</p>
                  </div>
                  <ChevronRight size={16} className="text-white/20" />
                  <div>
                    <p className="text-[9px] text-white/20 font-black uppercase">End</p>
                    <p className="text-sm font-black text-white">
                      {selectedTrip.endDate ? new Date(selectedTrip.endDate).toLocaleDateString('en-PK') : 'Open'}
                    </p>
                  </div>
                  <div className="ml-auto">
                    <p className="text-[9px] text-white/20 font-black uppercase">Amount</p>
                    <p className="text-sm font-black text-rentra-orange">PKR {parseFloat(selectedTrip.totalRent || '0').toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* ── 3-Step Progress ── */}
              {selectedTrip.status === 'ACTIVE' && (
                <div className="mb-5">
                  {/* Progress Bar */}
                  <div className="flex items-center mb-5">
                    {[
                      { step: 1, label: 'Start', done: !!selectedTrip.tripStartedAt },
                      { step: 2, label: 'Pickup', done: !!selectedTrip.pickedUpAt },
                      { step: 3, label: 'Drop Off', done: false },
                    ].map((s, i) => (
                      <React.Fragment key={s.step}>
                        <div className="flex flex-col items-center gap-1">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-black border-2 transition-all ${
                            s.done
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : i === 0 && !selectedTrip.tripStartedAt
                              ? 'bg-rentra-orange border-rentra-orange text-white animate-pulse'
                              : i === 1 && selectedTrip.tripStartedAt && !selectedTrip.pickedUpAt
                              ? 'bg-rentra-orange border-rentra-orange text-white animate-pulse'
                              : i === 2 && selectedTrip.pickedUpAt
                              ? 'bg-rentra-orange border-rentra-orange text-white animate-pulse'
                              : 'bg-white/5 border-white/20 text-white/30'
                          }`}>
                            {s.done ? <CheckCircle2 size={16} /> : s.step}
                          </div>
                          <p className={`text-[9px] font-black uppercase tracking-widest ${s.done ? 'text-emerald-400' : 'text-white/30'}`}>
                            {s.label}
                          </p>
                        </div>
                        {i < 2 && (
                          <div className={`flex-1 h-0.5 mx-2 rounded-full transition-all ${
                            (i === 0 && selectedTrip.tripStartedAt) || (i === 1 && selectedTrip.pickedUpAt)
                              ? 'bg-emerald-500'
                              : 'bg-white/10'
                          }`} />
                        )}
                      </React.Fragment>
                    ))}
                  </div>

                  {/* Current Step Info */}
                  {!selectedTrip.tripStartedAt && (
                    <div className="bg-rentra-orange/10 border border-rentra-orange/30 rounded-2xl px-4 py-3 mb-4">
                      <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest">Step 1 — Start Your Trip</p>
                      <p className="text-[10px] text-white/40 font-bold mt-0.5">Press Start Trip when you leave to pick up the customer.</p>
                    </div>
                  )}
                  {selectedTrip.tripStartedAt && !selectedTrip.pickedUpAt && (
                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl px-4 py-3 mb-4">
                      <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest">Step 2 — Confirm Customer Pickup</p>
                      <p className="text-[10px] text-white/40 font-bold mt-0.5">
                        Started at {new Date(selectedTrip.tripStartedAt).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })}. Press when customer is in vehicle.
                      </p>
                    </div>
                  )}
                  {selectedTrip.tripStartedAt && selectedTrip.pickedUpAt && (
                    <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl px-4 py-3 mb-4">
                      <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Step 3 — Drop Off at Destination</p>
                      <p className="text-[10px] text-white/40 font-bold mt-0.5">
                        Picked up at {new Date(selectedTrip.pickedUpAt).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })}. Press when you reach destination.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              {selectedTrip.status === 'ACTIVE' && !selectedTrip.tripStartedAt && (
                <button
                  onClick={() => handleStartTrip(selectedTrip)}
                  className="w-full py-4 bg-rentra-orange hover:bg-orange-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-rentra-orange/20 flex items-center justify-center gap-3"
                >
                  <Play size={16} /> Start Trip — Head to Customer
                </button>
              )}

              {selectedTrip.status === 'ACTIVE' && selectedTrip.tripStartedAt && !selectedTrip.pickedUpAt && (
                <button
                  onClick={() => handlePickup(selectedTrip)}
                  className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-3"
                >
                  <User size={16} /> Customer Picked Up — En Route
                </button>
              )}

              {selectedTrip.status === 'ACTIVE' && selectedTrip.tripStartedAt && selectedTrip.pickedUpAt && (
                <button
                  onClick={() => handleCompleteTrip(selectedTrip)}
                  disabled={completing}
                  className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {completing ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <CheckCircle2 size={16} />
                  )}
                  {completing ? 'Completing...' : 'Drop Off Complete — End Trip'}
                </button>
              )}

              {selectedTrip.status === 'COMPLETED' && (
                <div className="w-full py-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-[10px] font-black uppercase tracking-widest text-emerald-400 flex items-center justify-center gap-3">
                  <CheckCircle2 size={16} /> Trip Completed
                </div>
              )}

              {selectedTrip.status === 'CANCELLED' && (
                <div className="w-full py-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-[10px] font-black uppercase tracking-widest text-rose-400 flex items-center justify-center gap-3">
                  <Ban size={16} /> Trip Cancelled
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
