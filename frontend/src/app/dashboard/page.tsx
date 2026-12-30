'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CalendarDays, Car, CreditCard, FileText, LogOut, User,
  ChevronRight, Clock, CheckCircle2, Ban, Printer,
  ArrowRight, Bell, Menu, X, TrendingUp, Shield, Navigation, MapPin,
  Info, AlertTriangle, Zap, Pencil, Calendar
} from 'lucide-react';
import api from '@/lib/axios';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

// ── Types ──────────────────────────────────────────────────────────────────
interface Booking {
  id: number;
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  startDate: string;
  endDate: string | null;
  totalRent: string;
  securityDeposit: string;
  rentalBasis: string;
  clientCnic: string;
  tripStartedAt: string | null;
  pickedUpAt: string | null;
  assignedDriver?: { name: string };
  assignedDriverId: number | null;
  vehicle: { plateNo: string; model: string; category: string };
}

interface Payment {
  id: number;
  amount: string;
  paymentMethod: string;
  referenceNo: string;
  createdAt: string;
  description: string;
}

// ── Helpers ────────────────────────────────────────────────────────────────
const STATUS_STYLES: Record<string, string> = {
  DRAFT:     'text-slate-500  bg-slate-50   border-slate-200',
  ACTIVE:    'text-orange-600 bg-orange-50  border-orange-200',
  COMPLETED: 'text-emerald-600 bg-emerald-50 border-emerald-200',
  CANCELLED: 'text-rose-500   bg-rose-50    border-rose-200',
};
const STATUS_ICONS: Record<string, React.ReactNode> = {
  DRAFT:     <Clock size={12} />,
  ACTIVE:    <CalendarDays size={12} />,
  COMPLETED: <CheckCircle2 size={12} />,
  CANCELLED: <Ban size={12} />,
};

// ── Invoice Print ──────────────────────────────────────────────────────────
const InvoicePrint = React.forwardRef<HTMLDivElement, {
  booking: Booking;
  payments: Payment[];
  summary: { totalDue: number; totalPaid: number; balance: number };
  userName: string;
}>(({ booking, payments, summary, userName }, ref) => (
  <div ref={ref} className="p-10 bg-white text-slate-900 min-h-[700px]">
    <div className="flex justify-between items-start mb-10 pb-8 border-b-2 border-slate-900">
      <div>
        <h1 className="text-5xl font-black tracking-tighter">REN<span className="text-orange-500">TRA.</span></h1>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Vehicle Rental Invoice</p>
      </div>
      <div className="text-right">
        <div className={`inline-block px-4 py-1.5 text-white text-xs font-black uppercase tracking-widest rounded-full mb-2 ${booking.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-orange-500'}`}>
          {booking.status === 'COMPLETED' ? 'PAID' : 'PENDING'}
        </div>
        <p className="text-xl font-black">INV-{booking.id.toString().padStart(5, '0')}</p>
        <p className="text-xs text-slate-400 mt-1">{new Date(booking.startDate).toLocaleDateString('en-PK')}</p>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-10 mb-10">
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Bill To</p>
        <p className="text-lg font-black">{userName}</p>
        <p className="text-sm text-slate-500">CNIC: {booking.clientCnic}</p>
      </div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Vehicle</p>
        <p className="text-lg font-black">{booking.vehicle?.model}</p>
        <p className="text-sm font-bold text-orange-500 uppercase">{booking.vehicle?.plateNo}</p>
        <p className="text-sm text-slate-500">
          {new Date(booking.startDate).toLocaleDateString('en-PK')} → {booking.endDate ? new Date(booking.endDate).toLocaleDateString('en-PK') : 'Ongoing'}
        </p>
      </div>
    </div>
    <table className="w-full mb-8 border border-slate-200 rounded-lg overflow-hidden">
      <thead className="bg-slate-50">
        <tr>
          <th className="px-5 py-3 text-[10px] font-black uppercase text-slate-400 text-left">Description</th>
          <th className="px-5 py-3 text-[10px] font-black uppercase text-slate-400 text-right">PKR</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        <tr>
          <td className="px-5 py-4 text-sm font-bold">Base Rental ({booking.rentalBasis})</td>
          <td className="px-5 py-4 text-sm font-black text-right">PKR {parseFloat(booking.totalRent || '0').toLocaleString()}</td>
        </tr>
        {parseFloat(booking.securityDeposit || '0') > 0 && (
          <tr>
            <td className="px-5 py-4 text-sm font-bold">Security Deposit</td>
            <td className="px-5 py-4 text-sm font-black text-right">PKR {parseFloat(booking.securityDeposit || '0').toLocaleString()}</td>
          </tr>
        )}
        <tr className="bg-slate-900 text-white">
          <td className="px-5 py-4 font-black uppercase text-sm">Total Due</td>
          <td className="px-5 py-4 font-black text-right">PKR {summary.totalDue.toLocaleString()}</td>
        </tr>
      </tbody>
    </table>
    {payments.length > 0 && (
      <div className="mb-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Payments Received</p>
        {payments.map(p => (
          <div key={p.id} className="flex justify-between py-2 border-b border-slate-100 text-sm">
            <span className="font-bold text-slate-600">{new Date(p.createdAt).toLocaleDateString('en-PK')} · {p.paymentMethod}</span>
            <span className="font-black text-emerald-600">PKR {parseFloat(p.amount).toLocaleString()}</span>
          </div>
        ))}
        <div className="flex justify-end gap-8 mt-3 pr-1">
          <span className="text-xs font-bold text-slate-500">Paid: <span className="text-emerald-600 font-black">PKR {summary.totalPaid.toLocaleString()}</span></span>
          <span className="text-xs font-bold text-slate-500">Balance: <span className={`font-black ${summary.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>PKR {summary.balance.toLocaleString()}</span></span>
        </div>
      </div>
    )}
    <div className="border-t border-slate-200 pt-6 flex justify-between text-[9px] text-slate-400 font-bold uppercase tracking-widest">
      <span>rentra.io · accounts@rentra.com</span>
      <span>© 2026 Rentra Global Ops.</span>
    </div>
  </div>
));
InvoicePrint.displayName = 'InvoicePrint';

// ── Main Dashboard ─────────────────────────────────────────────────────────
export default function CustomerDashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'ALL' | 'ACTIVE' | 'COMPLETED' | 'DRAFT' | 'CANCELLED'>('ALL');
  const [invoiceData, setInvoiceData] = useState<{ booking: Booking; payments: Payment[]; summary: any } | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<{ id: number; title: string; message: string; type: string; isRead: boolean; createdAt: string }[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const invoiceRef = useRef<HTMLDivElement>(null);

  // Cancel / Reschedule state
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [rescheduleTarget, setRescheduleTarget] = useState<Booking | null>(null);
  const [rescheduleData, setRescheduleData] = useState({ startDate: '', endDate: '' });

  const TYPE_ICONS: Record<string, React.ReactNode> = {
    SUCCESS: <CheckCircle2 size={13} />,
    INFO:    <Info size={13} />,
    WARNING: <AlertTriangle size={13} />,
    ALERT:   <Zap size={13} />,
  };

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch { /* silent */ }
  };

  const handleMarkRead = async (id: number) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch { /* silent */ }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch { /* silent */ }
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

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    api.get('/bookings')
      .then(res => setBookings(res.data))
      .catch(() => toast.error('Failed to load bookings.'))
      .finally(() => setLoading(false));
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user, router]);

  const openInvoice = async (bk: Booking) => {
    try {
      const res = await api.get(`/bookings/${bk.id}/payments`);
      setInvoiceData({ booking: bk, payments: res.data.payments, summary: res.data.summary });
    } catch {
      toast.error('Failed to load invoice.');
    }
  };

  const handleCustomerCancel = async () => {
    if (!cancelTarget) return;
    try {
      await api.patch(`/bookings/${cancelTarget.id}/customer-cancel`, { reason: cancelReason });
      toast.success('Cancellation processed successfully.');
      setCancelTarget(null);
      setCancelReason('');
      const res = await api.get('/bookings');
      setBookings(res.data);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to cancel booking.');
    }
  };

  const calcRescheduledTotal = () => {
    if (!rescheduleTarget || !rescheduleData.startDate || !rescheduleData.endDate) return null;
    if (rescheduleTarget.rentalBasis !== 'DAILY') return null;
    const diff = (new Date(rescheduleData.endDate).getTime() - new Date(rescheduleData.startDate).getTime()) / (1000 * 60 * 60 * 24);
    const days = Math.max(1, Math.ceil(diff));
    const rate = parseFloat(rescheduleTarget.totalRent || '0') /
      Math.max(1, Math.ceil((new Date(rescheduleTarget.endDate || rescheduleTarget.startDate).getTime() - new Date(rescheduleTarget.startDate).getTime()) / (1000 * 60 * 60 * 24)));
    return Math.round(rate * days);
  };

  const handleReschedule = async () => {
    if (!rescheduleTarget || !rescheduleData.startDate) return;
    try {
      await api.patch(`/bookings/${rescheduleTarget.id}/reschedule`, {
        startDate: rescheduleData.startDate,
        endDate: rescheduleData.endDate || undefined,
      });
      toast.success('Booking rescheduled successfully!');
      setRescheduleTarget(null);
      setRescheduleData({ startDate: '', endDate: '' });
      const res = await api.get('/bookings');
      setBookings(res.data);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to reschedule booking.');
    }
  };

  const filteredBookings = activeTab === 'ALL' ? bookings : bookings.filter(b => b.status === activeTab);

  const stats = {
    total: bookings.length,
    active: bookings.filter(b => b.status === 'ACTIVE').length,
    completed: bookings.filter(b => b.status === 'COMPLETED').length,
    spent: bookings.filter(b => b.status === 'COMPLETED').reduce((acc, b) => acc + parseFloat(b.totalRent || '0'), 0),
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-rentra-orange selection:text-white">

      {/* ── Navbar ── */}
      <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 py-4">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 text-2xl font-black tracking-tighter text-slate-900">
            <img src="/images/logo.png" alt="Rentra" className="w-8 h-8 object-contain" />
            REN<span className="text-rentra-orange">TRA.</span>
          </Link>
          <div className="hidden md:flex items-center gap-6">
            <Link href="/fleet" className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors flex items-center gap-1.5">
              <Car size={14} /> Browse Fleet
            </Link>
            <Link href="/profile" className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors flex items-center gap-1.5">
              <User size={14} /> My Profile
            </Link>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-all"
              >
                <Bell size={16} className={unreadCount > 0 ? 'text-rentra-orange' : 'text-slate-400'} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-rentra-orange text-white text-[8px] font-black rounded-full flex items-center justify-center border-2 border-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden z-50">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 bg-slate-50">
                    <p className="text-xs font-black text-slate-900 uppercase tracking-tight">
                      Notifications {unreadCount > 0 && <span className="text-rentra-orange">({unreadCount})</span>}
                    </p>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button onClick={handleMarkAllRead} className="text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">
                          Mark all read
                        </button>
                      )}
                      <button onClick={() => setNotifOpen(false)} className="text-slate-300 hover:text-slate-600">
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="py-12 text-center">
                        <Bell size={24} className="text-slate-200 mx-auto mb-2" />
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">No notifications yet</p>
                      </div>
                    ) : notifications.slice(0, 8).map(n => (
                      <div
                        key={n.id}
                        onClick={() => { handleMarkRead(n.id); setNotifOpen(false); }}
                        className={`px-5 py-3 border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors ${!n.isRead ? 'bg-rentra-orange/[0.02]' : ''}`}
                      >
                        <div className="flex items-start gap-2">
                          {!n.isRead && <div className="w-1.5 h-1.5 rounded-full bg-rentra-orange flex-shrink-0 mt-1.5" />}
                          <div className="flex-1 min-w-0">
                            <p className={`text-xs font-black text-slate-900 leading-tight ${n.isRead ? 'opacity-60' : ''}`}>{n.title}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                            <p className="text-[9px] text-slate-300 font-bold uppercase mt-1">{timeAgo(n.createdAt)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 px-4 py-2 bg-slate-100 rounded-2xl">
              <div className="w-7 h-7 rounded-full bg-rentra-orange flex items-center justify-center text-white text-[10px] font-black uppercase">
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
            <Link href="/fleet" className="block text-sm font-black uppercase tracking-widest text-slate-600 py-2">Browse Fleet</Link>
            <button onClick={logout} className="block text-sm font-black uppercase tracking-widest text-rose-400 py-2">Sign Out</button>
          </div>
        )}
      </nav>

      <div className="max-w-6xl mx-auto px-6 pt-28 pb-20 space-y-8">

        {/* ── Welcome ── */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
              Hello, <span className="text-rentra-orange">{user.name.split(' ')[0]}.</span>
            </h1>
            <p className="text-slate-400 font-bold uppercase tracking-widest text-sm mt-1">Your Rental Dashboard</p>
          </div>
          <Link href="/fleet">
            <button className="px-6 py-3 bg-rentra-orange text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-rentra-orange/20 flex items-center gap-2">
              <Car size={15} /> Book a Vehicle
            </button>
          </Link>
        </div>

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Bookings', value: stats.total, color: 'text-slate-900', icon: <CalendarDays size={18} className="text-slate-400" /> },
            { label: 'Active Now', value: stats.active, color: 'text-orange-500', icon: <Car size={18} className="text-orange-300" /> },
            { label: 'Completed', value: stats.completed, color: 'text-emerald-600', icon: <CheckCircle2 size={18} className="text-emerald-300" /> },
            { label: 'Total Spent', value: `PKR ${stats.spent.toLocaleString()}`, color: 'text-rentra-orange', icon: <CreditCard size={18} className="text-rentra-orange/40" /> },
          ].map(s => (
            <div key={s.label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">{s.label}</p>
                {s.icon}
              </div>
              <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* ── Live Trip Banner (shows when driver has started) ── */}
        {bookings.filter(b => b.status === 'ACTIVE' && b.tripStartedAt).map(bk => (
          <div key={bk.id} className={`rounded-3xl p-5 border-2 ${
            bk.pickedUpAt
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-blue-50 border-blue-200'
          }`}>
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                  bk.pickedUpAt ? 'bg-emerald-100' : 'bg-blue-100'
                }`}>
                  {bk.pickedUpAt
                    ? <Navigation size={22} className="text-emerald-600 animate-pulse" />
                    : <Car size={22} className="text-blue-600 animate-pulse" />
                  }
                </div>
                <div>
                  <p className={`text-xs font-black uppercase tracking-widest ${bk.pickedUpAt ? 'text-emerald-700' : 'text-blue-700'}`}>
                    {bk.pickedUpAt ? '🟢 You Are In The Vehicle — En Route to Destination' : '🔵 Your Driver Is On The Way to Pick You Up'}
                  </p>
                  <p className="text-[10px] font-bold text-slate-500 mt-0.5">
                    Booking #BK-{bk.id.toString().padStart(4, '0')} · {bk.vehicle?.plateNo} — {bk.vehicle?.model}
                    {bk.assignedDriver && ` · Driver: ${bk.assignedDriver.name}`}
                  </p>
                </div>
              </div>
              {/* Progress dots */}
              <div className="flex items-center gap-2">
                {[
                  { label: 'Confirmed', done: true },
                  { label: 'Driver On Way', done: !!bk.tripStartedAt },
                  { label: 'Picked Up', done: !!bk.pickedUpAt },
                  { label: 'Completed', done: false },
                ].map((s, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <div className={`w-2.5 h-2.5 rounded-full ${s.done ? (bk.pickedUpAt && i === 2 ? 'bg-emerald-500' : 'bg-blue-500') : 'bg-slate-200'}`} />
                    {i < 3 && <div className={`w-6 h-0.5 ${s.done ? (bk.pickedUpAt && i >= 1 ? 'bg-emerald-400' : 'bg-blue-400') : 'bg-slate-200'}`} />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}

        {/* ── Bookings ── */}
        <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">

          {/* Tab bar */}
          <div className="flex items-center gap-1 p-4 border-b border-slate-100 overflow-x-auto no-scrollbar">
            {(['ALL', 'DRAFT', 'ACTIVE', 'COMPLETED', 'CANCELLED'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${
                  activeTab === tab
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {tab === 'ALL' ? 'All' : tab}
                <span className="ml-1.5 opacity-50">
                  ({tab === 'ALL' ? bookings.length : bookings.filter(b => b.status === tab).length})
                </span>
              </button>
            ))}
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  {['Booking', 'Vehicle', 'Duration', 'Amount', 'Status', 'Invoice'].map(h => (
                    <th key={h} className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-20 text-center text-slate-300 font-bold text-sm animate-pulse">Loading your bookings...</td>
                  </tr>
                ) : filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-20 text-center">
                      <CalendarDays size={36} className="text-slate-200 mx-auto mb-3" />
                      <p className="text-slate-300 font-black uppercase tracking-widest text-sm">No bookings yet</p>
                      <Link href="/fleet">
                        <button className="mt-4 px-6 py-2.5 bg-rentra-orange text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all">
                          Browse Fleet
                        </button>
                      </Link>
                    </td>
                  </tr>
                ) : filteredBookings.map(bk => (
                  <tr key={bk.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-rentra-orange/10 flex items-center justify-center text-rentra-orange flex-shrink-0">
                          <CalendarDays size={16} />
                        </div>
                        <p className="text-sm font-black text-slate-900">#BK-{bk.id.toString().padStart(4, '0')}</p>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-sm font-black text-slate-900">{bk.vehicle?.plateNo}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">{bk.vehicle?.model}</p>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-xs font-bold text-slate-700">{new Date(bk.startDate).toLocaleDateString('en-PK')}</p>
                      <p className="text-[10px] text-slate-400">→ {bk.endDate ? new Date(bk.endDate).toLocaleDateString('en-PK') : 'Ongoing'}</p>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-sm font-black text-slate-900">PKR {parseFloat(bk.totalRent || '0').toLocaleString()}</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase">{bk.rentalBasis}</p>
                    </td>
                    <td className="px-6 py-5">
                      {/* Live trip stage for ACTIVE bookings */}
                      {bk.status === 'ACTIVE' ? (
                        <div className="space-y-1.5">
                          {/* Stage badge */}
                          {!bk.tripStartedAt && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black border uppercase tracking-[0.1em] text-amber-600 bg-amber-50 border-amber-200">
                              <Clock size={11} /> Confirmed
                            </span>
                          )}
                          {bk.tripStartedAt && !bk.pickedUpAt && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black border uppercase tracking-[0.1em] text-blue-600 bg-blue-50 border-blue-200 animate-pulse">
                              <Car size={11} /> Driver On Way
                            </span>
                          )}
                          {bk.tripStartedAt && bk.pickedUpAt && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black border uppercase tracking-[0.1em] text-emerald-600 bg-emerald-50 border-emerald-200 animate-pulse">
                              <Navigation size={11} /> En Route
                            </span>
                          )}
                          {/* Driver name */}
                          {bk.assignedDriverId && (
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                              Driver: {bk.assignedDriver?.name || 'Assigned'}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black border uppercase tracking-[0.1em] ${STATUS_STYLES[bk.status]}`}>
                          {STATUS_ICONS[bk.status]} {bk.status}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openInvoice(bk)}
                          className="flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 transition-all"
                        >
                          <FileText size={13} /> View
                        </button>
                        {bk.status === 'DRAFT' && (
                          <>
                            <button
                              onClick={() => { setRescheduleTarget(bk); setRescheduleData({ startDate: bk.startDate.slice(0, 10), endDate: bk.endDate ? bk.endDate.slice(0, 10) : '' }); }}
                              title="Reschedule"
                              className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-400 hover:text-slate-700 transition-all"
                            >
                              <Calendar size={13} />
                            </button>
                            <button
                              onClick={() => setCancelTarget(bk)}
                              title="Cancel Booking"
                              className="p-2 bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-xl text-rose-400 hover:text-rose-600 transition-all"
                            >
                              <X size={13} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Account Info ── */}
        <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm">
          <h2 className="text-lg font-black uppercase tracking-tighter text-slate-900 mb-6">Account Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { label: 'Name', value: user.name },
              { label: 'Email', value: user.email },
              { label: 'Role', value: user.role },
            ].map(f => (
              <div key={f.label}>
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">{f.label}</p>
                <p className="text-sm font-black text-slate-900 uppercase">{f.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Invoice Modal ── */}
      {invoiceData && (
        <div className="fixed inset-0 z-[200] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md" onClick={() => setInvoiceData(null)} />
          <div className="flex min-h-full items-center justify-center p-4 py-8">
            <div className="relative z-10 bg-white w-full max-w-2xl rounded-[2rem] shadow-2xl border border-slate-200 overflow-hidden">
              <div className="flex items-center justify-between px-8 py-4 border-b border-slate-100 bg-slate-50">
                <p className="text-xs font-black uppercase tracking-widest text-slate-900">
                  Invoice #INV-{invoiceData.booking.id.toString().padStart(5, '0')}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rentra-orange transition-all"
                  >
                    <Printer size={13} /> Print
                  </button>
                  <button onClick={() => setInvoiceData(null)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-all">
                    <X size={18} />
                  </button>
                </div>
              </div>
              <div className="overflow-y-auto max-h-[80vh] print:max-h-none">
                <InvoicePrint
                  ref={invoiceRef}
                  booking={invoiceData.booking}
                  payments={invoiceData.payments}
                  summary={invoiceData.summary}
                  userName={user.name}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Cancel Modal ── */}
      {cancelTarget && (
        <div className="fixed inset-0 z-[200] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md" onClick={() => { setCancelTarget(null); setCancelReason(''); }} />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative z-10 bg-white w-full max-w-md rounded-[2rem] p-8 shadow-2xl border border-slate-200">
              <div className="mb-6">
                <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900 mb-1">
                  Cancel <span className="text-rose-500">Booking</span>
                </h3>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  #BK-{cancelTarget.id.toString().padStart(4, '0')}
                </p>
              </div>

              <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl mb-6 flex items-start gap-3">
                <AlertTriangle size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
                <p className="text-[10px] text-amber-700 font-bold leading-relaxed">
                  {cancelTarget.status === 'DRAFT'
                    ? 'DRAFT bookings can be cancelled for free. This action is immediate.'
                    : 'ACTIVE bookings require admin approval. A cancellation request will be sent to our team.'}
                </p>
              </div>

              <div className="space-y-1.5 mb-6">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Reason (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="Why are you cancelling this booking?"
                  value={cancelReason}
                  onChange={e => setCancelReason(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-rose-500/50 focus:ring-4 focus:ring-rose-500/5 transition-all resize-none"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => { setCancelTarget(null); setCancelReason(''); }}
                  className="flex-1 py-3 bg-slate-50 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:text-slate-900 transition-all"
                >
                  Go Back
                </button>
                <button
                  onClick={handleCustomerCancel}
                  className="flex-1 py-3 bg-rose-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-rose-500/20"
                >
                  Confirm Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Reschedule Modal ── */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-[200] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md" onClick={() => { setRescheduleTarget(null); setRescheduleData({ startDate: '', endDate: '' }); }} />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative z-10 bg-white w-full max-w-lg rounded-[2rem] p-8 shadow-2xl border border-slate-200">
              <div className="mb-6">
                <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900 mb-1">
                  Reschedule <span className="text-rentra-orange">Booking</span>
                </h3>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  #BK-{rescheduleTarget.id.toString().padStart(4, '0')}
                </p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl mb-6">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2">Current Schedule</p>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-black text-slate-900">
                    {new Date(rescheduleTarget.startDate).toLocaleDateString('en-PK')}
                  </span>
                  <ArrowRight size={12} className="text-slate-300" />
                  <span className="font-black text-slate-900">
                    {rescheduleTarget.endDate ? new Date(rescheduleTarget.endDate).toLocaleDateString('en-PK') : 'Open'}
                  </span>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">New Start Date</label>
                  <input
                    required
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={rescheduleData.startDate}
                    onChange={e => setRescheduleData({ ...rescheduleData, startDate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 focus:ring-4 focus:ring-rentra-orange/5 transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">New End Date</label>
                  <input
                    type="date"
                    min={rescheduleData.startDate || new Date().toISOString().split('T')[0]}
                    value={rescheduleData.endDate}
                    onChange={e => setRescheduleData({ ...rescheduleData, endDate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 focus:ring-4 focus:ring-rentra-orange/5 transition-all"
                  />
                </div>
              </div>

              {calcRescheduledTotal() && (
                <div className="p-5 bg-rentra-orange/5 border border-rentra-orange/20 rounded-2xl mb-6">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">New Estimated Total</p>
                  <p className="text-2xl font-black text-rentra-orange">PKR {calcRescheduledTotal()?.toLocaleString()}</p>
                  <p className="text-[10px] text-slate-400 font-bold mt-1">
                    Final amount will be recalculated based on rental basis and duration.
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => { setRescheduleTarget(null); setRescheduleData({ startDate: '', endDate: '' }); }}
                  className="flex-1 py-3 bg-slate-50 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:text-slate-900 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReschedule}
                  disabled={!rescheduleData.startDate}
                  className="flex-1 py-3 bg-rentra-orange text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-rentra-orange/20 disabled:opacity-50"
                >
                  Confirm Reschedule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
