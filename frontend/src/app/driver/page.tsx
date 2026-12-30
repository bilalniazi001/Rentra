'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Car, MapPin, User, Phone, ChevronRight,
  CheckCircle2, Play, LogOut, Bell, X,
  Navigation, Fuel, CalendarDays, Ban,
  TrendingUp, Banknote, ToggleLeft, ToggleRight,
  ThumbsUp, ThumbsDown, Clock, ArrowDownCircle
} from 'lucide-react';
import api from '@/lib/axios';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

// ── Types ──────────────────────────────────────────────────────────────────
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
  assignedDriverId: number | null;
  vehicle: { plateNo: string; model: string; color: string; category: string; seatingCapacity: number };
  customer: { name: string; phone: string; email: string };
}

interface EarningsSummary {
  totalEarned: number;
  thisMonthEarned: number;
  lastMonthEarned: number;
  totalTrips: number;
  payrollCount: number;
}

interface Payroll {
  id: number;
  month: number;
  year: number;
  totalPaid: string;
  status: string;
  createdAt: string;
}

interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const STATUS_STYLES: Record<string, string> = {
  DRAFT:     'text-slate-400  bg-slate-800  border-slate-700',
  ACTIVE:    'text-orange-400 bg-orange-900/30 border-orange-800',
  COMPLETED: 'text-emerald-400 bg-emerald-900/30 border-emerald-800',
  CANCELLED: 'text-rose-400  bg-rose-900/30  border-rose-800',
};

export default function DriverPortal() {
  const { user, logout } = useAuth();
  const router = useRouter();

  // Core state
  const [trips, setTrips] = useState<Trip[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'ALL' | 'COMPLETED' | 'EARNINGS'>('ACTIVE');
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [completing, setCompleting] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  // Phase 13 — Online status
  const [isOnline, setIsOnline] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(false);

  // Phase 13 — Earnings
  const [earningsSummary, setEarningsSummary] = useState<EarningsSummary | null>(null);
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);
  const [earningsLoading, setEarningsLoading] = useState(false);
  const [payoutModal, setPayoutModal] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('');
  const [payoutAccount, setPayoutAccount] = useState('');
  const [payoutSubmitting, setPayoutSubmitting] = useState(false);

  // Phase 13 — Accept/Reject
  const [rejectModal, setRejectModal] = useState<Trip | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [responding, setResponding] = useState(false);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    if (user.role !== 'DRIVER') { router.push('/login'); return; }
    fetchData();
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user, router]);

  const fetchData = async () => {
    try {
      const tripsRes = await api.get('/bookings/my-trips');
      setTrips(tripsRes.data);
      // Get online status from user profile
      const meRes = await api.get('/auth/me');
      setIsOnline(!!(meRes.data as any).isOnline);
    } catch { toast.error('Failed to load trips.'); }
    finally { setLoading(false); }
  };

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch { /* silent */ }
  };

  const fetchEarnings = async () => {
    if (earningsSummary) return; // already loaded
    setEarningsLoading(true);
    try {
      const [summaryRes, payrollsRes] = await Promise.all([
        api.get('/drivers/earnings/summary'),
        api.get('/drivers/earnings'),
      ]);
      setEarningsSummary(summaryRes.data);
      setPayrolls(payrollsRes.data);
    } catch { toast.error('Failed to load earnings.'); }
    finally { setEarningsLoading(false); }
  };

  useEffect(() => {
    if (activeTab === 'EARNINGS') fetchEarnings();
  }, [activeTab]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleToggleOnline = async () => {
    setTogglingStatus(true);
    try {
      const res = await api.patch('/drivers/status', { isOnline: !isOnline });
      setIsOnline((res.data as any).isOnline);
      toast.success((res.data as any).message);
    } catch { toast.error('Failed to update status.'); }
    finally { setTogglingStatus(false); }
  };

  const handleStartTrip = async (trip: Trip) => {
    if (!confirm(`Start trip for #BK-${trip.id.toString().padStart(4,'0')}?`)) return;
    try {
      await api.patch(`/bookings/${trip.id}/trip-status`, { action: 'start' });
      toast.success('Trip started! Customer notified.');
      setSelectedTrip(null); fetchData();
    } catch (err: any) { toast.error(err?.response?.data?.error || 'Failed to start trip.'); }
  };

  const handlePickup = async (trip: Trip) => {
    if (!confirm(`Confirm pickup for #BK-${trip.id.toString().padStart(4,'0')}?`)) return;
    try {
      await api.patch(`/bookings/${trip.id}/trip-status`, { action: 'pickup' });
      toast.success('Pickup confirmed!');
      setSelectedTrip(null); fetchData();
    } catch (err: any) { toast.error(err?.response?.data?.error || 'Failed.'); }
  };

  const handleCompleteTrip = async (trip: Trip) => {
    if (!confirm(`End trip for #BK-${trip.id.toString().padStart(4,'0')}?`)) return;
    setCompleting(true);
    try {
      await api.patch(`/bookings/${trip.id}/trip-status`, { action: 'end' });
      toast.success('Trip completed!');
      setSelectedTrip(null); fetchData();
    } catch (err: any) { toast.error(err?.response?.data?.error || 'Failed.'); }
    finally { setCompleting(false); }
  };

  const handleAcceptTrip = async (trip: Trip) => {
    setResponding(true);
    try {
      await api.patch(`/drivers/trips/${trip.id}/respond`, { action: 'accept' });
      toast.success('Trip accepted!');
      setSelectedTrip(null); fetchData();
    } catch (err: any) { toast.error(err?.response?.data?.error || 'Failed.'); }
    finally { setResponding(false); }
  };

  const handleRejectTrip = async () => {
    if (!rejectModal) return;
    setResponding(true);
    try {
      await api.patch(`/drivers/trips/${rejectModal.id}/respond`, { action: 'reject', reason: rejectReason });
      toast.success('Trip rejected. Admin notified.');
      setRejectModal(null); setRejectReason(''); setSelectedTrip(null); fetchData();
    } catch (err: any) { toast.error(err?.response?.data?.error || 'Failed.'); }
    finally { setResponding(false); }
  };

  const handleRequestPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payoutAmount || parseFloat(payoutAmount) <= 0) { toast.error('Enter a valid amount.'); return; }
    setPayoutSubmitting(true);
    try {
      await api.post('/drivers/payout-request', { amount: parseFloat(payoutAmount), accountDetails: payoutAccount });
      toast.success('Payout request submitted!');
      setPayoutModal(false); setPayoutAmount(''); setPayoutAccount('');
      setEarningsSummary(null); // reset to refetch
    } catch (err: any) { toast.error(err?.response?.data?.error || 'Failed.'); }
    finally { setPayoutSubmitting(false); }
  };

  const handleMarkNotifRead = async (id: number) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch { /* silent */ }
  };

  const timeAgo = (d: string) => {
    const diff = Date.now() - new Date(d).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'Just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  const stats = {
    active: trips.filter(t => t.status === 'ACTIVE').length,
    completed: trips.filter(t => t.status === 'COMPLETED').length,
    total: trips.length,
    pendingAccept: trips.filter(t => (t.status === 'DRAFT' || t.status === 'ACTIVE') && t.assignedDriverId === user?.id && !t.tripStartedAt).length,
  };

  const filteredTrips = trips.filter(t => {
    if (activeTab === 'ACTIVE') return t.status === 'ACTIVE';
    if (activeTab === 'COMPLETED') return t.status === 'COMPLETED';
    return true;
  });

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-900 text-white selection:bg-rentra-orange selection:text-white">

      {/* ── Navbar ── */}
      <nav className="fixed top-0 w-full z-50 bg-slate-900/95 backdrop-blur-md border-b border-white/5 py-4">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <img src="/images/logo.png" alt="Rentra" className="w-7 h-7 object-contain brightness-0 invert" />
            <span className="text-lg font-black tracking-tighter text-white">REN<span className="text-rentra-orange">TRA.</span></span>
            <span className="px-2 py-0.5 bg-rentra-orange/20 text-rentra-orange text-[9px] font-black uppercase tracking-widest rounded-full border border-rentra-orange/30">Driver</span>
          </Link>
          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <div className="relative">
              <button onClick={() => setNotifOpen(!notifOpen)} className="relative p-2 rounded-xl bg-white/5 border border-white/10">
                <Bell size={16} className={unreadCount > 0 ? 'text-rentra-orange' : 'text-white/50'} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-rentra-orange text-white text-[8px] font-black rounded-full flex items-center justify-center">{unreadCount > 9 ? '9+' : unreadCount}</span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-slate-800 border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                    <p className="text-xs font-black text-white uppercase">Notifications</p>
                    <button onClick={() => setNotifOpen(false)} className="text-white/30 hover:text-white"><X size={14} /></button>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-center py-8 text-white/20 text-[10px] font-black uppercase">No notifications</p>
                    ) : notifications.slice(0, 8).map(n => (
                      <div key={n.id} onClick={() => handleMarkNotifRead(n.id)} className={`px-4 py-3 border-b border-white/5 hover:bg-white/5 cursor-pointer ${!n.isRead ? 'bg-rentra-orange/5' : ''}`}>
                        <div className="flex gap-2">
                          {!n.isRead && <div className="w-1.5 h-1.5 rounded-full bg-rentra-orange flex-shrink-0 mt-1.5" />}
                          <div>
                            <p className="text-xs font-black text-white">{n.title}</p>
                            <p className="text-[10px] text-white/40 mt-0.5 line-clamp-1">{n.message}</p>
                            <p className="text-[9px] text-white/20 mt-0.5">{timeAgo(n.createdAt)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-2xl">
              <div className="w-6 h-6 rounded-full bg-rentra-orange flex items-center justify-center text-white text-[10px] font-black">{user.name.charAt(0)}</div>
              <span className="text-sm font-black text-white/80 max-w-[100px] truncate">{user.name}</span>
            </div>
            <button onClick={logout} className="p-2 rounded-xl bg-white/5 border border-white/10 text-white/40 hover:text-rose-400 transition-all" title="Sign Out"><LogOut size={15} /></button>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 pt-24 pb-20 space-y-6">

        {/* ── Online/Offline Toggle — Phase 13.1 ── */}
        <div className={`rounded-2xl p-4 border flex items-center justify-between transition-all ${isOnline ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-white/5 border-white/10'}`}>
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full flex-shrink-0 ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
            <div>
              <p className={`text-sm font-black uppercase tracking-widest ${isOnline ? 'text-emerald-400' : 'text-white/40'}`}>
                {isOnline ? 'You are Online' : 'You are Offline'}
              </p>
              <p className="text-[10px] text-white/30 font-bold">{isOnline ? 'Accepting new trip assignments' : 'Not accepting trips'}</p>
            </div>
          </div>
          <button
            onClick={handleToggleOnline}
            disabled={togglingStatus}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${
              isOnline ? 'bg-slate-700 text-white hover:bg-slate-600' : 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-500/20'
            } disabled:opacity-50`}
          >
            {togglingStatus ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (isOnline ? <ToggleRight size={16} /> : <ToggleLeft size={16} />)}
            {isOnline ? 'Go Offline' : 'Go Online'}
          </button>
        </div>

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Active', value: stats.active, color: 'text-orange-400' },
            { label: 'Completed', value: stats.completed, color: 'text-emerald-400' },
            { label: 'Total', value: stats.total, color: 'text-white' },
            { label: 'Pending', value: stats.pendingAccept, color: stats.pendingAccept > 0 ? 'text-yellow-400' : 'text-white/30' },
          ].map(s => (
            <div key={s.label} className="bg-white/5 border border-white/10 rounded-2xl p-4">
              <p className="text-[9px] font-black uppercase tracking-widest text-white/30">{s.label}</p>
              <p className={`text-2xl font-black mt-1 ${s.color}`}>{loading ? '—' : s.value}</p>
            </div>
          ))}
        </div>

        {/* ── New Trip Alert Banner ── */}
        {stats.pendingAccept > 0 && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-4 flex items-center gap-3">
            <Bell size={18} className="text-yellow-400 animate-pulse flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-black text-yellow-400 uppercase tracking-widest">New Trip Assignment!</p>
              <p className="text-[10px] text-white/40 font-bold mt-0.5">You have {stats.pendingAccept} pending trip{stats.pendingAccept > 1 ? 's' : ''} to accept or reject</p>
            </div>
          </div>
        )}

        {/* ── Tabs ── */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {(['ACTIVE', 'ALL', 'COMPLETED', 'EARNINGS'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                activeTab === tab ? 'bg-rentra-orange text-white shadow-lg shadow-rentra-orange/20' : 'bg-white/5 text-white/40 hover:text-white border border-white/10'
              }`}>
              {tab === 'EARNINGS' && <Banknote size={13} />}
              {tab === 'ALL' ? 'All Trips' : tab}
              {tab !== 'EARNINGS' && (
                <span className="opacity-60">({tab === 'ACTIVE' ? stats.active : tab === 'COMPLETED' ? stats.completed : stats.total})</span>
              )}
            </button>
          ))}
        </div>

        {/* ── Earnings Tab — Phase 13.2 ── */}
        {activeTab === 'EARNINGS' && (
          <div className="space-y-6">
            {earningsLoading ? (
              <div className="py-16 text-center text-white/20 font-black uppercase tracking-widest animate-pulse">Loading earnings...</div>
            ) : (
              <>
                {/* Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Total Earned', value: `PKR ${(earningsSummary?.totalEarned || 0).toLocaleString()}`, color: 'text-emerald-400' },
                    { label: 'This Month', value: `PKR ${(earningsSummary?.thisMonthEarned || 0).toLocaleString()}`, color: 'text-rentra-orange' },
                    { label: 'Last Month', value: `PKR ${(earningsSummary?.lastMonthEarned || 0).toLocaleString()}`, color: 'text-blue-400' },
                    { label: 'Trips Done', value: earningsSummary?.totalTrips || 0, color: 'text-white' },
                  ].map(s => (
                    <div key={s.label} className="bg-white/5 border border-white/10 rounded-2xl p-4">
                      <p className="text-[9px] font-black uppercase tracking-widest text-white/30 mb-1">{s.label}</p>
                      <p className={`text-lg font-black ${s.color}`}>{s.value}</p>
                    </div>
                  ))}
                </div>

                {/* Request Payout Button */}
                <div className="flex justify-end">
                  <button onClick={() => setPayoutModal(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/20">
                    <ArrowDownCircle size={15} /> Request Payout
                  </button>
                </div>

                {/* Payroll History */}
                <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                  <div className="px-5 py-3 border-b border-white/10">
                    <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Payment History</p>
                  </div>
                  {payrolls.length === 0 ? (
                    <div className="py-12 text-center">
                      <Banknote size={32} className="text-white/10 mx-auto mb-3" />
                      <p className="text-white/20 font-black uppercase text-sm">No payroll records yet</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-white/5">
                      {payrolls.map(p => (
                        <div key={p.id} className="flex items-center justify-between px-5 py-4">
                          <div>
                            <p className="text-sm font-black text-white">{MONTHS[(p.month || 1) - 1]} {p.year}</p>
                            <p className="text-[10px] text-white/30 font-bold uppercase mt-0.5">{new Date(p.createdAt).toLocaleDateString('en-PK')}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-black text-emerald-400">PKR {parseFloat(p.totalPaid || '0').toLocaleString()}</p>
                            <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                              p.status === 'PAID' ? 'bg-emerald-500/20 text-emerald-400' :
                              p.status === 'REQUESTED' ? 'bg-yellow-500/20 text-yellow-400' :
                              'bg-white/10 text-white/30'
                            }`}>{p.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* ── Trips List (Active / All / Completed tabs) ── */}
        {activeTab !== 'EARNINGS' && (
          <>
            {loading ? (
              <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-28 bg-white/5 rounded-2xl animate-pulse border border-white/10" />)}</div>
            ) : filteredTrips.length === 0 ? (
              <div className="py-16 text-center">
                <Car size={40} className="text-white/10 mx-auto mb-4" />
                <p className="text-white/20 font-black uppercase tracking-widest text-sm">
                  {activeTab === 'ACTIVE' ? 'No active trips' : 'No trips found'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTrips.map(trip => {
                  const isPendingAccept = trip.assignedDriverId === user.id && !trip.tripStartedAt && (trip.status === 'ACTIVE' || trip.status === 'DRAFT');
                  return (
                    <div key={trip.id} onClick={() => setSelectedTrip(trip)}
                      className={`border rounded-2xl p-4 cursor-pointer active:scale-[0.98] transition-all ${
                        isPendingAccept ? 'bg-yellow-500/5 border-yellow-500/30' :
                        trip.status === 'ACTIVE' ? 'bg-orange-500/5 border-orange-500/30' :
                        trip.status === 'COMPLETED' ? 'bg-emerald-500/5 border-emerald-500/20' :
                        'bg-white/5 border-white/10'
                      }`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                            isPendingAccept ? 'bg-yellow-500/20' : trip.status === 'ACTIVE' ? 'bg-orange-500/20' : 'bg-white/10'
                          }`}>
                            <Car size={18} className={isPendingAccept ? 'text-yellow-400' : trip.status === 'ACTIVE' ? 'text-orange-400' : 'text-white/40'} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-0.5">
                              <p className="text-sm font-black text-white">#BK-{trip.id.toString().padStart(4,'0')}</p>
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-black border uppercase ${STATUS_STYLES[trip.status]}`}>{trip.status}</span>
                              {isPendingAccept && <span className="text-[9px] font-black text-yellow-400 uppercase animate-pulse">● New</span>}
                            </div>
                            <p className="text-xs font-black text-white/60 uppercase truncate">{trip.vehicle?.plateNo} — {trip.vehicle?.model}</p>
                            <p className="text-[10px] text-white/30 truncate">{trip.customer?.name} · {new Date(trip.startDate).toLocaleDateString('en-PK')}</p>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-sm font-black text-white">PKR {parseFloat(trip.totalRent || '0').toLocaleString()}</p>
                          <ChevronRight size={14} className="text-white/20 ml-auto mt-1" />
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t border-white/5 flex items-center gap-4 flex-wrap">
                        <div className="flex items-center gap-1.5">
                          <Phone size={10} className="text-white/20" />
                          <a href={`tel:${trip.clientPhone || trip.customer?.phone}`} onClick={e => e.stopPropagation()} className="text-[10px] text-rentra-orange font-bold">{trip.clientPhone || trip.customer?.phone || '—'}</a>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Fuel size={10} className="text-white/20" />
                          <span className="text-[10px] text-white/40 font-bold">{trip.fuelOption?.replace('_',' ') || 'SELF'}</span>
                        </div>
                        {trip.status === 'ACTIVE' && trip.tripStartedAt && (
                          <span className="text-[9px] font-black text-emerald-400 uppercase ml-auto">{trip.pickedUpAt ? '🟢 En Route' : '🔵 On Way'}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Trip Detail Modal ── */}
      {selectedTrip && (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md" onClick={() => setSelectedTrip(null)} />
          <div className="flex min-h-full items-end md:items-center justify-center">
            <div className="relative z-10 bg-slate-800 border border-white/10 w-full md:max-w-lg rounded-t-[2rem] md:rounded-[2rem] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-5 md:hidden" />

              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest">Trip Details</p>
                  <h3 className="text-xl font-black text-white uppercase">#BK-{selectedTrip.id.toString().padStart(4,'0')}</h3>
                  <span className={`inline-block mt-1 px-3 py-1 rounded-full text-[9px] font-black border uppercase ${STATUS_STYLES[selectedTrip.status]}`}>{selectedTrip.status}</span>
                </div>
                <button onClick={() => setSelectedTrip(null)} className="p-2 hover:bg-white/10 rounded-xl text-white/40 hover:text-white"><X size={20} /></button>
              </div>

              {/* Vehicle + Customer */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <p className="text-[9px] font-black uppercase text-white/30 mb-2">Vehicle</p>
                  <p className="text-sm font-black text-white uppercase">{selectedTrip.vehicle?.plateNo}</p>
                  <p className="text-[10px] text-white/40 truncate">{selectedTrip.vehicle?.model}</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <p className="text-[9px] font-black uppercase text-white/30 mb-2">Customer</p>
                  <p className="text-sm font-black text-white">{selectedTrip.customer?.name}</p>
                  <a href={`tel:${selectedTrip.clientPhone || selectedTrip.customer?.phone}`}
                    className="text-[10px] font-black text-rentra-orange flex items-center gap-1 mt-0.5">
                    <Phone size={10} /> {selectedTrip.clientPhone || selectedTrip.customer?.phone || '—'}
                  </a>
                </div>
              </div>

              {/* Schedule + amount */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-4 flex items-center justify-between flex-wrap gap-3">
                <div><p className="text-[9px] text-white/20 font-black uppercase">Start</p><p className="text-sm font-black text-white">{new Date(selectedTrip.startDate).toLocaleDateString('en-PK')}</p></div>
                <ChevronRight size={14} className="text-white/20" />
                <div><p className="text-[9px] text-white/20 font-black uppercase">End</p><p className="text-sm font-black text-white">{selectedTrip.endDate ? new Date(selectedTrip.endDate).toLocaleDateString('en-PK') : 'Open'}</p></div>
                <div><p className="text-[9px] text-white/20 font-black uppercase">Amount</p><p className="text-sm font-black text-rentra-orange">PKR {parseFloat(selectedTrip.totalRent || '0').toLocaleString()}</p></div>
              </div>

              {/* Address */}
              {selectedTrip.clientAddress && (
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-4 flex items-start gap-3">
                  <MapPin size={14} className="text-rentra-orange flex-shrink-0 mt-0.5" />
                  <div><p className="text-[9px] text-white/20 font-black uppercase mb-0.5">Pickup</p><p className="text-sm text-white/70 font-bold">{selectedTrip.clientAddress}</p></div>
                </div>
              )}

              {/* Phase 13.4 — Accept/Reject for pending trips */}
              {selectedTrip.assignedDriverId === user.id && !selectedTrip.tripStartedAt && (selectedTrip.status === 'ACTIVE' || selectedTrip.status === 'DRAFT') && (
                <div className="mb-4 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-2xl">
                  <p className="text-[10px] font-black text-yellow-400 uppercase tracking-widest mb-3">New Trip Assignment — Please Respond</p>
                  <div className="flex gap-3">
                    <button onClick={() => handleAcceptTrip(selectedTrip)} disabled={responding}
                      className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase flex items-center justify-center gap-2 disabled:opacity-50">
                      {responding ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <ThumbsUp size={14} />}
                      Accept Trip
                    </button>
                    <button onClick={() => { setRejectModal(selectedTrip); }}
                      className="flex-1 py-3 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-400 rounded-xl text-[10px] font-black uppercase flex items-center justify-center gap-2">
                      <ThumbsDown size={14} /> Reject Trip
                    </button>
                  </div>
                </div>
              )}

              {/* 3-Step Progress */}
              {selectedTrip.status === 'ACTIVE' && (
                <div className="mb-4">
                  <div className="flex items-center mb-3">
                    {[
                      { step: 1, label: 'Start', done: !!selectedTrip.tripStartedAt },
                      { step: 2, label: 'Pickup', done: !!selectedTrip.pickedUpAt },
                      { step: 3, label: 'Drop Off', done: false },
                    ].map((s, i) => (
                      <React.Fragment key={s.step}>
                        <div className="flex flex-col items-center gap-1">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black border-2 ${
                            s.done ? 'bg-emerald-500 border-emerald-500 text-white' :
                            (i === 0 && !selectedTrip.tripStartedAt) || (i === 1 && selectedTrip.tripStartedAt && !selectedTrip.pickedUpAt) || (i === 2 && selectedTrip.pickedUpAt)
                              ? 'bg-rentra-orange border-rentra-orange text-white animate-pulse' : 'bg-white/5 border-white/20 text-white/30'
                          }`}>
                            {s.done ? <CheckCircle2 size={14} /> : s.step}
                          </div>
                          <p className={`text-[8px] font-black uppercase ${s.done ? 'text-emerald-400' : 'text-white/30'}`}>{s.label}</p>
                        </div>
                        {i < 2 && <div className={`flex-1 h-0.5 mx-1 rounded-full ${(i === 0 && selectedTrip.tripStartedAt) || (i === 1 && selectedTrip.pickedUpAt) ? 'bg-emerald-500' : 'bg-white/10'}`} />}
                      </React.Fragment>
                    ))}
                  </div>
                  <div className={`rounded-xl px-4 py-3 text-[10px] font-black uppercase tracking-widest mb-3 ${
                    !selectedTrip.tripStartedAt ? 'bg-rentra-orange/10 border border-rentra-orange/30 text-rentra-orange' :
                    !selectedTrip.pickedUpAt ? 'bg-amber-500/10 border border-amber-500/30 text-amber-400' :
                    'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                  }`}>
                    {!selectedTrip.tripStartedAt ? 'Step 1 — Press Start Trip when heading to customer' :
                     !selectedTrip.pickedUpAt ? `Step 2 — Confirm pickup. Started at ${new Date(selectedTrip.tripStartedAt).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })}` :
                     `Step 3 — Drop off customer. Picked up at ${new Date(selectedTrip.pickedUpAt).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })}`}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-3">
                {selectedTrip.status === 'ACTIVE' && !selectedTrip.tripStartedAt && (
                  <button onClick={() => handleStartTrip(selectedTrip)} className="w-full py-4 bg-rentra-orange hover:bg-orange-600 text-white rounded-2xl text-sm font-black uppercase flex items-center justify-center gap-3">
                    <Play size={18} /> Start Trip
                  </button>
                )}
                {selectedTrip.status === 'ACTIVE' && selectedTrip.tripStartedAt && !selectedTrip.pickedUpAt && (
                  <button onClick={() => handlePickup(selectedTrip)} className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl text-sm font-black uppercase flex items-center justify-center gap-3">
                    <User size={18} /> Confirm Pickup
                  </button>
                )}
                {selectedTrip.status === 'ACTIVE' && selectedTrip.tripStartedAt && selectedTrip.pickedUpAt && (
                  <button onClick={() => handleCompleteTrip(selectedTrip)} disabled={completing} className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl text-sm font-black uppercase flex items-center justify-center gap-3 disabled:opacity-50">
                    {completing ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <CheckCircle2 size={18} />}
                    {completing ? 'Completing...' : 'End Trip — Drop Off Complete'}
                  </button>
                )}
                {selectedTrip.status === 'COMPLETED' && (
                  <div className="w-full py-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-[11px] font-black uppercase text-emerald-400 flex items-center justify-center gap-2"><CheckCircle2 size={15} /> Trip Completed</div>
                )}
                <button onClick={() => setSelectedTrip(null)} className="w-full py-3 bg-white/5 border border-white/10 text-white/40 rounded-2xl text-[10px] font-black uppercase hover:text-white transition-all">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Reject Trip Modal — Phase 13.4 ── */}
      {rejectModal && (
        <div className="fixed inset-0 z-[110] overflow-y-auto">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md" onClick={() => setRejectModal(null)} />
          <div className="flex min-h-full items-end md:items-center justify-center">
            <div className="relative z-10 bg-slate-800 border border-white/10 w-full md:max-w-md rounded-t-[2rem] md:rounded-[2rem] p-6 shadow-2xl">
              <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-5 md:hidden" />
              <h3 className="text-lg font-black text-white uppercase mb-1">Reject Trip</h3>
              <p className="text-[10px] text-white/40 font-bold mb-4">#BK-{rejectModal.id.toString().padStart(4,'0')} — {rejectModal.vehicle?.plateNo}</p>
              <div className="space-y-4">
                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-white/30 mb-2 block">Reason (optional)</label>
                  <textarea rows={3} placeholder="Why are you rejecting this trip?" value={rejectReason} onChange={e => setRejectReason(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-white outline-none resize-none placeholder:text-white/20" />
                </div>
                <div className="flex gap-3">
                  <button onClick={() => { setRejectModal(null); setRejectReason(''); }} className="flex-1 py-3 bg-white/5 border border-white/10 text-white/40 rounded-xl text-[10px] font-black uppercase hover:text-white">Cancel</button>
                  <button onClick={handleRejectTrip} disabled={responding} className="flex-1 py-3 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-[10px] font-black uppercase disabled:opacity-50 flex items-center justify-center gap-2">
                    {responding ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <ThumbsDown size={14} />}
                    Reject Trip
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Payout Request Modal — Phase 13.3 ── */}
      {payoutModal && (
        <div className="fixed inset-0 z-[110] overflow-y-auto">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md" onClick={() => setPayoutModal(false)} />
          <div className="flex min-h-full items-end md:items-center justify-center">
            <div className="relative z-10 bg-slate-800 border border-white/10 w-full md:max-w-md rounded-t-[2rem] md:rounded-[2rem] p-6 shadow-2xl">
              <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-5 md:hidden" />
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-black text-white uppercase">Request Payout</h3>
                  <p className="text-[10px] text-white/40 font-bold mt-0.5">Withdraw your earnings</p>
                </div>
                <button onClick={() => setPayoutModal(false)} className="p-2 hover:bg-white/10 rounded-xl text-white/40"><X size={18} /></button>
              </div>
              <form onSubmit={handleRequestPayout} className="space-y-4">
                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-white/30 mb-2 block">Amount (PKR)</label>
                  <input type="number" min="100" required value={payoutAmount} onChange={e => setPayoutAmount(e.target.value)} placeholder="e.g. 5000"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-white outline-none focus:border-rentra-orange/50 placeholder:text-white/20" />
                </div>
                <div>
                  <label className="text-[9px] font-black uppercase tracking-widest text-white/30 mb-2 block">Account / Bank Details</label>
                  <textarea rows={2} value={payoutAccount} onChange={e => setPayoutAccount(e.target.value)} placeholder="JazzCash 0300-XXXXXXX / Bank account details..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-white outline-none resize-none placeholder:text-white/20" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setPayoutModal(false)} className="flex-1 py-3 bg-white/5 border border-white/10 text-white/40 rounded-xl text-[10px] font-black uppercase hover:text-white">Cancel</button>
                  <button type="submit" disabled={payoutSubmitting} className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase disabled:opacity-50 flex items-center justify-center gap-2">
                    {payoutSubmitting ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <ArrowDownCircle size={14} />}
                    Submit Request
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
