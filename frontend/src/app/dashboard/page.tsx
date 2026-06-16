'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CalendarDays, Car, CreditCard, FileText, LogOut, User,
  ChevronRight, Clock, CheckCircle2, Ban, Printer,
  ArrowRight, Bell, Menu, X, TrendingUp, Shield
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
  const invoiceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    api.get('/bookings')
      .then(res => setBookings(res.data))
      .catch(() => toast.error('Failed to load bookings.'))
      .finally(() => setLoading(false));
  }, [user, router]);

  const openInvoice = async (bk: Booking) => {
    try {
      const res = await api.get(`/bookings/${bk.id}/payments`);
      setInvoiceData({ booking: bk, payments: res.data.payments, summary: res.data.summary });
    } catch {
      toast.error('Failed to load invoice.');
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
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black border uppercase tracking-[0.1em] ${STATUS_STYLES[bk.status]}`}>
                        {STATUS_ICONS[bk.status]} {bk.status}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <button
                        onClick={() => openInvoice(bk)}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 transition-all"
                      >
                        <FileText size={13} /> View
                      </button>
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
    </div>
  );
}
