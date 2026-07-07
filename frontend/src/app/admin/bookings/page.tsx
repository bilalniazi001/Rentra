'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  CalendarDays, Search, ChevronRight, ArrowUpRight, Plus, X,
  Zap, CheckCircle2, AlertCircle, Play, Ban, CreditCard,
  FileText, Printer, Download, MoreHorizontal, User, Phone,
  Car, Clock, DollarSign, TrendingUp, Filter
} from 'lucide-react';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';
import FileUpload from '@/components/FileUpload';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Booking {
  id: number;
  vehicle: { plateNo: string; model: string; owner?: { name: string } };
  customer: { name: string; phone?: string; email?: string };
  startDate: string;
  endDate: string | null;
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  totalRent: number;
  securityDeposit: number;
  clientCnic: string;
  clientPhone: string;
  ownerName: string;
  assignedDriverId: number | null;
  assignedDriver?: { name: string };
  rentalBasis: string;
  baseRate: number;
  fuelOption: string;
  driverOption: string;
  otherLiabilities: number;
  cnicFrontUrl?: string;
  cnicBackUrl?: string;
}

interface Vehicle {
  id: number;
  plateNo: string;
  model: string;
  owner?: { name: string };
  status: string;
}

interface Driver {
  id: number;
  name: string;
}

interface Payment {
  id: number;
  amount: string;
  paymentMethod: string;
  referenceNo: string;
  createdAt: string;
  description: string;
}

interface BookingPaymentSummary {
  booking: Booking;
  payments: Payment[];
  summary: { totalDue: number; totalPaid: number; balance: number };
}

// ─── Status helpers ───────────────────────────────────────────────────────────
const STATUS_STYLES: Record<string, string> = {
  DRAFT: 'text-slate-500 bg-slate-50 border-slate-200',
  ACTIVE: 'text-orange-600 bg-orange-50 border-orange-200',
  COMPLETED: 'text-emerald-600 bg-emerald-50 border-emerald-200',
  CANCELLED: 'text-rose-500 bg-rose-50 border-rose-200',
};

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Draft',
  ACTIVE: 'Active',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

// ─── Invoice Print Component ──────────────────────────────────────────────────
const InvoicePrint = React.forwardRef<HTMLDivElement, { booking: Booking; payments: Payment[]; summary: { totalDue: number; totalPaid: number; balance: number } }>(
  ({ booking, payments, summary }, ref) => (
    <div ref={ref} className="p-10 bg-white text-slate-900 font-sans min-h-[800px]">
      <div className="flex justify-between items-start mb-10 pb-8 border-b-2 border-slate-900">
        <div>
          <h1 className="text-5xl font-black tracking-tighter">REN<span className="text-orange-500">TRA.</span></h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Fleet Management & Rentals</p>
          <p className="text-xs text-slate-400 mt-0.5">Pakistan Operations</p>
        </div>
        <div className="text-right">
          <div className="inline-block px-4 py-1.5 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-full mb-2">
            {booking.status === 'COMPLETED' ? 'PAID' : 'PENDING'}
          </div>
          <p className="text-xl font-black">INV-{booking.id.toString().padStart(5, '0')}</p>
          <p className="text-xs text-slate-400 mt-1">Date: {new Date(booking.startDate).toLocaleDateString('en-PK')}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-10 mb-10">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Bill To</p>
          <p className="text-lg font-black">{booking.customer?.name}</p>
          <p className="text-sm text-slate-500">{booking.clientPhone}</p>
          <p className="text-sm text-slate-500">CNIC: {booking.clientCnic}</p>
        </div>
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Vehicle Details</p>
          <p className="text-lg font-black">{booking.vehicle?.model}</p>
          <p className="text-sm font-bold text-orange-500 uppercase">{booking.vehicle?.plateNo}</p>
          <p className="text-sm text-slate-500">
            {new Date(booking.startDate).toLocaleDateString('en-PK')} →{' '}
            {booking.endDate ? new Date(booking.endDate).toLocaleDateString('en-PK') : 'Ongoing'}
          </p>
        </div>
      </div>

      <table className="w-full mb-8 border border-slate-200 rounded-lg overflow-hidden">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-5 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 text-left">Description</th>
            <th className="px-5 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Amount (PKR)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          <tr>
            <td className="px-5 py-4 text-sm font-bold">Base Rental Fee ({booking.rentalBasis})</td>
            <td className="px-5 py-4 text-sm font-black text-right">PKR {parseFloat(booking.baseRate?.toString() || '0').toLocaleString()}</td>
          </tr>
          {parseFloat(booking.securityDeposit?.toString() || '0') > 0 && (
            <tr>
              <td className="px-5 py-4 text-sm font-bold">Security Deposit (Refundable)</td>
              <td className="px-5 py-4 text-sm font-black text-right">PKR {parseFloat(booking.securityDeposit?.toString() || '0').toLocaleString()}</td>
            </tr>
          )}
          {parseFloat(booking.otherLiabilities?.toString() || '0') > 0 && (
            <tr>
              <td className="px-5 py-4 text-sm font-bold">Additional Charges / Liabilities</td>
              <td className="px-5 py-4 text-sm font-black text-right">PKR {parseFloat(booking.otherLiabilities?.toString() || '0').toLocaleString()}</td>
            </tr>
          )}
          <tr className="bg-slate-900 text-white">
            <td className="px-5 py-4 font-black uppercase tracking-widest text-sm">Grand Total</td>
            <td className="px-5 py-4 font-black text-right text-lg">PKR {parseFloat(booking.totalRent?.toString() || '0').toLocaleString()}</td>
          </tr>
        </tbody>
      </table>

      {payments.length > 0 && (
        <div className="mb-8">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Payment History</p>
          <table className="w-full border border-slate-200 rounded-lg overflow-hidden">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-2 text-[10px] font-black uppercase text-slate-400 text-left">Date</th>
                <th className="px-4 py-2 text-[10px] font-black uppercase text-slate-400 text-left">Method</th>
                <th className="px-4 py-2 text-[10px] font-black uppercase text-slate-400 text-left">Ref No</th>
                <th className="px-4 py-2 text-[10px] font-black uppercase text-slate-400 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map(p => (
                <tr key={p.id}>
                  <td className="px-4 py-2 text-xs">{new Date(p.createdAt).toLocaleDateString('en-PK')}</td>
                  <td className="px-4 py-2 text-xs font-bold uppercase">{p.paymentMethod}</td>
                  <td className="px-4 py-2 text-xs">{p.referenceNo || '—'}</td>
                  <td className="px-4 py-2 text-xs font-black text-right text-emerald-600">PKR {parseFloat(p.amount).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-end gap-8 mt-3 pr-4">
            <span className="text-xs font-bold text-slate-500">Total Paid: <span className="text-emerald-600 font-black">PKR {summary.totalPaid.toLocaleString()}</span></span>
            <span className="text-xs font-bold text-slate-500">Balance Due: <span className={`font-black ${summary.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>PKR {summary.balance.toLocaleString()}</span></span>
          </div>
        </div>
      )}

      <div className="border-t border-slate-200 pt-6 flex justify-between text-[10px] text-slate-400 font-bold uppercase tracking-widest">
        <span>rentra.io · accounts@rentra.com</span>
        <span>© 2026 Rentra Global Ops.</span>
      </div>
    </div>
  )
);
InvoicePrint.displayName = 'InvoicePrint';

// ─── Main Page ────────────────────────────────────────────────────────────────
const BookingsPage = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [customers, setCustomers] = useState<{ id: number; name: string; phone?: string; cnic?: string; email?: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [manageBooking, setManageBooking] = useState<Booking | null>(null);
  const [paymentBooking, setPaymentBooking] = useState<BookingPaymentSummary | null>(null);
  const [invoiceData, setInvoiceData] = useState<{ booking: Booking; payments: Payment[]; summary: any } | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  // 'existing' = select from registered customers, 'new' = manual entry
  const [customerMode, setCustomerMode] = useState<'existing' | 'new'>('existing');

  // Payment form
  const [paymentForm, setPaymentForm] = useState({ amount: '', paymentMethod: 'CASH', referenceNo: '', notes: '' });

  // Create form
  const [formData, setFormData] = useState({
    vehicleId: '', customerId: '', clientName: '', clientPhone: '', clientCNIC: '', clientAddress: '',
    startDate: '', endDate: '', rentalBasis: 'DAILY', baseRate: '', securityDeposit: '',
    fuelOption: 'SELF', driverOption: 'SELF', driverRate: '', otherLiabilities: '',
    assignedDriverId: '',
  });
  const [selectedVehicleOwner, setSelectedVehicleOwner] = useState('');
  const [cnicFrontUrl, setCnicFrontUrl] = useState('');
  const [cnicBackUrl, setCnicBackUrl] = useState('');

  const invoicePrintRef = useRef<HTMLDivElement>(null);

  // ── Data fetching ──────────────────────────────────────────────────────────
  const fetchData = async () => {
    try {
      const [bRes, vRes, dRes, cRes] = await Promise.all([
        api.get('/bookings'),
        api.get('/vehicles'),
        api.get('/users/employees'),
        api.get('/users/customers'),
      ]);
      setBookings(bRes.data);
      setVehicles(vRes.data);
      setDrivers(dRes.data.filter((u: any) => u.role === 'DRIVER'));
      setCustomers(cRes.data);
    } catch (err) {
      toast.error('Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // ── Computed ───────────────────────────────────────────────────────────────
  const availableVehicles = vehicles.filter(v => v.status === 'AVAILABLE');

  const filteredBookings = bookings.filter(bk => {
    const matchSearch =
      bk.vehicle.plateNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bk.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      `BK-${bk.id.toString().padStart(4, '0')}`.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || bk.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalRevenue = bookings.filter(b => b.status === 'COMPLETED').reduce((acc, b) => acc + parseFloat(b.totalRent?.toString() || '0'), 0);
  const activeCount = bookings.filter(b => b.status === 'ACTIVE').length;
  const draftCount = bookings.filter(b => b.status === 'DRAFT').length;

  const handleVehicleSelect = (vId: string, rentalBasis?: string) => {
    const v = vehicles.find(v => v.id === parseInt(vId));
    const basis = rentalBasis || formData.rentalBasis;
    const rateMap: Record<string, string> = {
      DAILY:   (v as any)?.dailyRate?.toString() || '',
      WEEKLY:  (v as any)?.weeklyRate?.toString() || '',
      MONTHLY: (v as any)?.monthlyRate?.toString() || '',
      HOURLY:  (v as any)?.hourlyRate?.toString() || '',
    };
    setFormData({
      ...formData,
      vehicleId: vId,
      baseRate: rateMap[basis] || '',
    });
    setSelectedVehicleOwner(v?.owner?.name || 'Company');
  };

  // Auto-fill client fields when an existing customer is selected
  const handleCustomerSelect = (customerId: string) => {
    if (!customerId) {
      setFormData({ ...formData, customerId: '', clientName: '', clientPhone: '', clientCNIC: '' });
      return;
    }
    const c = customers.find(c => c.id === parseInt(customerId));
    if (!c) return;
    setFormData({
      ...formData,
      customerId,
      clientName: c.name,
      clientPhone: c.phone || '',
      clientCNIC: c.cnic || '',
    });
  };
  const calcDays = (f: typeof formData) => {
    if (!f.startDate || !f.endDate) return 1;
    const diff = (new Date(f.endDate).getTime() - new Date(f.startDate).getTime()) / (1000 * 60 * 60 * 24);
    return Math.max(1, Math.ceil(diff));
  };

  const calcTotal = (f: typeof formData) => {
    const base = parseFloat(f.baseRate || '0') || 0;
    const days = f.rentalBasis === 'DAILY' ? calcDays(f) : 1;
    const other = parseFloat(f.otherLiabilities || '0') || 0;
    const driver = f.driverOption === 'WITH_DRIVER' ? (parseFloat(f.driverRate || '0') || 0) : 0;
    return (base * days) + other + driver;
  };

  // ── Actions ────────────────────────────────────────────────────────────────
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/bookings', {
        ...formData,
        customerId: formData.customerId || undefined,
        customerName: formData.clientName,
        totalRent: calcTotal(formData),
        cnicFrontUrl,
        cnicBackUrl,
      });
      
      // If driver was selected, assign immediately
      if (formData.assignedDriverId && res.data?.id) {
        try {
          await api.patch(`/bookings/${res.data.id}/assign-driver`, {
            driverId: formData.assignedDriverId
          });
        } catch {
          toast.error('Booking created but driver assignment failed.');
        }
      }

      toast.success('Booking created successfully.');
      setIsCreateOpen(false);
      setCustomerMode('existing');
      setFormData({
        vehicleId: '', customerId: '', clientName: '', clientPhone: '', clientCNIC: '',
        clientAddress: '', startDate: '', endDate: '', rentalBasis: 'DAILY', baseRate: '',
        securityDeposit: '', fuelOption: 'SELF', driverOption: 'SELF', driverRate: '',
        otherLiabilities: '', assignedDriverId: '',
      });
      setCnicFrontUrl('');
      setCnicBackUrl('');
      fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to create booking.');
    }
  };

  const handleActivate = async (bk: Booking) => {
    try {
      await api.patch(`/bookings/${bk.id}/activate`);
      toast.success(`Booking #BK-${bk.id.toString().padStart(4, '0')} activated.`);
      fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to activate booking.');
    }
  };

  const handleComplete = async (bk: Booking) => {
    try {
      await api.patch(`/bookings/${bk.id}/complete`, { totalRent: bk.totalRent });
      toast.success(`Booking #BK-${bk.id.toString().padStart(4, '0')} completed.`);
      setManageBooking(null);
      fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to complete booking.');
    }
  };

  const handleCancel = async () => {
    if (!cancelTarget) return;
    try {
      await api.patch(`/bookings/${cancelTarget.id}/cancel`, { reason: cancelReason });
      toast.success('Booking cancelled.');
      setCancelTarget(null);
      setCancelReason('');
      fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to cancel booking.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Permanently delete this booking?')) return;
    try {
      await api.delete(`/bookings/${id}`);
      toast.success('Booking deleted.');
      fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Deletion failed.');
    }
  };

  const handleAssignDriver = async (driverId: string) => {
    if (!manageBooking) return;
    try {
      await api.patch(`/bookings/${manageBooking.id}/assign-driver`, { driverId });
      toast.success('Driver assigned.');
      setManageBooking(null);
      fetchData();
    } catch (err: any) {
      toast.error('Failed to assign driver.');
    }
  };

  const openPaymentModal = async (bk: Booking) => {
    try {
      const res = await api.get(`/bookings/${bk.id}/payments`);
      setPaymentBooking(res.data);
      setPaymentForm({ amount: '', paymentMethod: 'CASH', referenceNo: '', notes: '' });
    } catch {
      toast.error('Failed to load payment details.');
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentBooking) return;
    try {
      await api.post(`/bookings/${paymentBooking.booking.id}/payments`, paymentForm);
      toast.success('Payment recorded.');
      const res = await api.get(`/bookings/${paymentBooking.booking.id}/payments`);
      setPaymentBooking(res.data);
      setPaymentForm({ amount: '', paymentMethod: 'CASH', referenceNo: '', notes: '' });
      fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to record payment.');
    }
  };

  const openInvoice = async (bk: Booking) => {
    try {
      const res = await api.get(`/bookings/${bk.id}/payments`);
      setInvoiceData({ booking: bk, payments: res.data.payments, summary: res.data.summary });
    } catch {
      toast.error('Failed to load invoice data.');
    }
  };

  const handlePrint = async () => {
    if (!invoiceData) return;
    try {
      const { jsPDF } = await import('jspdf');
      const { default: html2canvas } = await import('html2canvas');

      const element = invoicePrintRef.current;
      if (!element) { window.print(); return; }

      toast.loading('Generating PDF...', { id: 'pdf' });

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`INV-${invoiceData.booking.id.toString().padStart(5, '0')}.pdf`);

      toast.success('PDF downloaded!', { id: 'pdf' });
    } catch (err) {
      toast.error('PDF generation failed. Using print instead.', { id: 'pdf' });
      window.print();
    }
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-8 pb-20 text-slate-900">

      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase">
            Reservation <span className="text-rentra-orange">Log</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">
            Total Contracts: {bookings.length}
          </p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search by ID, plate, name..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-11 pr-5 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:border-rentra-orange/50 outline-none w-72 text-slate-900 shadow-sm"
            />
          </div>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="px-6 py-3 bg-rentra-orange hover:scale-105 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white transition-all shadow-lg shadow-rentra-orange/30 flex items-center gap-2 group"
          >
            <Plus size={16} className="group-hover:rotate-90 transition-transform" /> New Booking
          </button>
        </div>
      </div>

      {/* ── Stats Row ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Bookings', value: bookings.length, color: 'text-slate-900' },
          { label: 'Active', value: activeCount, color: 'text-orange-600' },
          { label: 'Drafts', value: draftCount, color: 'text-amber-600' },
          { label: 'Revenue (Completed)', value: `PKR ${totalRevenue.toLocaleString()}`, color: 'text-emerald-600' },
        ].map(stat => (
          <div key={stat.label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{stat.label}</p>
            <p className={`text-2xl font-black mt-1 ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* ── Status Filters ── */}
      <div className="flex gap-2 flex-wrap">
        {['ALL', 'DRAFT', 'ACTIVE', 'COMPLETED', 'CANCELLED'].map(s => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              statusFilter === s
                ? 'bg-slate-900 text-white shadow'
                : 'bg-white border border-slate-200 text-slate-400 hover:text-slate-900'
            }`}
          >
            {s === 'ALL' ? 'All' : STATUS_LABELS[s]}
            {s !== 'ALL' && (
              <span className="ml-1.5 opacity-60">
                ({bookings.filter(b => b.status === s).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Table ── */}
      <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50">
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Contract</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Asset / Client</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Timeline</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Amount</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Status</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center text-slate-400 text-sm font-bold">
                    Loading contracts...
                  </td>
                </tr>
              ) : filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center text-slate-300 text-sm font-bold uppercase tracking-widest">
                    No bookings found
                  </td>
                </tr>
              ) : filteredBookings.map(bk => (
                <tr key={bk.id} className="group hover:bg-slate-50/80 transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-rentra-orange/10 flex items-center justify-center text-rentra-orange flex-shrink-0">
                        <CalendarDays size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900">#BK-{bk.id.toString().padStart(4, '0')}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">{bk.rentalBasis}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-sm font-black text-slate-900">{bk.vehicle.plateNo}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">{bk.customer.name}</p>
                    {bk.clientCnic && <p className="text-[9px] text-slate-300 font-bold">CNIC: {bk.clientCnic}</p>}
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                      <div>
                        <p className="text-xs font-bold text-slate-700">{new Date(bk.startDate).toLocaleDateString('en-PK')}</p>
                        <p className="text-[9px] text-slate-400 uppercase font-black">Start</p>
                      </div>
                      <ChevronRight size={12} className="text-slate-200" />
                      <div>
                        <p className="text-xs font-bold text-slate-700">{bk.endDate ? new Date(bk.endDate).toLocaleDateString('en-PK') : '---'}</p>
                        <p className="text-[9px] text-slate-400 uppercase font-black">End</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-sm font-black text-slate-900">PKR {parseFloat(bk.totalRent?.toString() || '0').toLocaleString()}</p>
                    {parseFloat(bk.securityDeposit?.toString() || '0') > 0 && (
                      <p className="text-[9px] text-slate-400 font-bold">+PKR {parseFloat(bk.securityDeposit?.toString() || '0').toLocaleString()} dep.</p>
                    )}
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-3 py-1.5 rounded-full text-[10px] font-black border uppercase tracking-[0.1em] ${STATUS_STYLES[bk.status] || STATUS_STYLES.DRAFT}`}>
                      {STATUS_LABELS[bk.status] || bk.status}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                      {/* Activate — only for DRAFT */}
                      {bk.status === 'DRAFT' && (
                        <button
                          onClick={() => handleActivate(bk)}
                          title="Activate Booking"
                          className="p-2 bg-orange-50 hover:bg-orange-100 border border-orange-100 rounded-xl text-orange-500 hover:text-orange-700 transition-all"
                        >
                          <Play size={14} />
                        </button>
                      )}
                      {/* Manage / Complete — for ACTIVE */}
                      {bk.status === 'ACTIVE' && (
                        <button
                          onClick={() => setManageBooking(bk)}
                          className="px-4 py-2 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-rentra-orange transition-all"
                        >
                          Manage
                        </button>
                      )}
                      {/* Payment */}
                      {(bk.status === 'ACTIVE' || bk.status === 'DRAFT') && (
                        <button
                          onClick={() => openPaymentModal(bk)}
                          title="Record Payment"
                          className="p-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 rounded-xl text-emerald-500 hover:text-emerald-700 transition-all"
                        >
                          <CreditCard size={14} />
                        </button>
                      )}
                      {/* Invoice */}
                      <button
                        onClick={() => openInvoice(bk)}
                        title="View Invoice"
                        className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-400 hover:text-slate-700 transition-all"
                      >
                        <FileText size={14} />
                      </button>
                      {/* Cancel */}
                      {(bk.status === 'DRAFT' || bk.status === 'ACTIVE') && (
                        <button
                          onClick={() => setCancelTarget(bk)}
                          title="Cancel"
                          className="p-2 bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-xl text-rose-400 hover:text-rose-600 transition-all"
                        >
                          <Ban size={14} />
                        </button>
                      )}
                      {/* Delete — only DRAFT or CANCELLED */}
                      {(bk.status === 'DRAFT' || bk.status === 'CANCELLED') && (
                        <button
                          onClick={() => handleDelete(bk.id)}
                          title="Delete"
                          className="p-2 bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-xl text-rose-400 hover:text-rose-600 transition-all"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL: CREATE BOOKING
      ══════════════════════════════════════════════════════════════════════ */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsCreateOpen(false)} />
          <div className="flex min-h-full items-center justify-center p-4 py-8">
            <div className="relative z-10 bg-white border border-slate-200 w-full max-w-5xl rounded-[3rem] p-8 md:p-10 shadow-2xl">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-3xl font-black uppercase tracking-tighter">New <span className="text-rentra-orange">Booking</span></h2>
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mt-1">Initialize Rental Contract</p>
                </div>
                <button onClick={() => setIsCreateOpen(false)} className="w-10 h-10 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900 transition-all">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* ── Section 1: Client Details ── */}
                  <div className="space-y-4">
                    <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest border-b border-slate-100 pb-2">1. Client Details</p>

                    {/* Toggle: Existing Customer vs New */}
                    <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl">
                      <button
                        type="button"
                        onClick={() => { setCustomerMode('existing'); setFormData({ ...formData, customerId: '', clientName: '', clientPhone: '', clientCNIC: '' }); }}
                        className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${customerMode === 'existing' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                      >
                        Existing Customer
                      </button>
                      <button
                        type="button"
                        onClick={() => { setCustomerMode('new'); setFormData({ ...formData, customerId: '', clientName: '', clientPhone: '', clientCNIC: '' }); }}
                        className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${customerMode === 'new' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                      >
                        New / Walk-in
                      </button>
                    </div>

                    {/* Existing Customer Dropdown */}
                    {customerMode === 'existing' && (
                      <div className="space-y-1">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Select Customer</label>
                        <select
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none appearance-none focus:border-rentra-orange/50"
                          value={formData.customerId}
                          onChange={e => handleCustomerSelect(e.target.value)}
                        >
                          <option value="">— Select Registered Customer —</option>
                          {customers.map(c => (
                            <option key={c.id} value={c.id}>
                              {c.name}{c.phone ? ` · ${c.phone}` : ''}
                            </option>
                          ))}
                        </select>
                        {customers.length === 0 && (
                          <p className="text-[9px] text-amber-500 font-bold ml-1">No customers registered yet. Use New / Walk-in instead.</p>
                        )}
                        {/* Show filled-in preview */}
                        {formData.customerId && (
                          <div className="p-3 bg-rentra-orange/5 border border-rentra-orange/20 rounded-2xl space-y-1">
                            <p className="text-xs font-black text-slate-900">{formData.clientName}</p>
                            {formData.clientPhone && <p className="text-[10px] text-slate-500 font-bold">{formData.clientPhone}</p>}
                            {formData.clientCNIC && <p className="text-[10px] text-slate-500 font-bold">CNIC: {formData.clientCNIC}</p>}
                          </div>
                        )}
                      </div>
                    )}

                    {/* New / Walk-in Manual Entry */}
                    {customerMode === 'new' && (
                      <>
                        {[
                          { label: 'Full Name', field: 'clientName', placeholder: 'Ahmed Ali', required: true },
                          { label: 'Phone', field: 'clientPhone', placeholder: '03XXXXXXXXX', required: true },
                          { label: 'CNIC', field: 'clientCNIC', placeholder: 'XXXXX-XXXXXXX-X', required: true },
                          { label: 'Address', field: 'clientAddress', placeholder: 'Street, City', required: false },
                        ].map(f => (
                          <div key={f.field} className="space-y-1">
                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">{f.label}</label>
                            <input
                              required={f.required} type="text" placeholder={f.placeholder}
                              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none"
                              value={(formData as any)[f.field]}
                              onChange={e => setFormData({ ...formData, [f.field]: e.target.value })}
                            />
                          </div>
                        ))}
                      </>
                    )}

                    {/* CNIC Upload — always visible */}
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <FileUpload
                        label="CNIC Front"
                        hint="JPG / PNG max 5MB"
                        accept="image/*"
                        endpoint="image"
                        onUpload={urls => setCnicFrontUrl(urls[0] || '')}
                        existingUrls={cnicFrontUrl ? [cnicFrontUrl] : []}
                      />
                      <FileUpload
                        label="CNIC Back"
                        hint="JPG / PNG max 5MB"
                        accept="image/*"
                        endpoint="image"
                        onUpload={urls => setCnicBackUrl(urls[0] || '')}
                        existingUrls={cnicBackUrl ? [cnicBackUrl] : []}
                      />
                    </div>
                  </div>

                  {/* Vehicle & Dates */}
                  <div className="space-y-4">
                    <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest border-b border-slate-100 pb-2">2. Vehicle & Schedule</p>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Vehicle</label>
                      <select
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none appearance-none"
                        value={formData.vehicleId}
                        onChange={e => handleVehicleSelect(e.target.value)}
                      >
                        <option value="" disabled>Select Vehicle</option>
                        {availableVehicles.map(v => (
                          <option key={v.id} value={v.id}>
                            {v.plateNo} — {v.model}
                            {(v as any).dailyRate > 0 ? ` (PKR ${parseFloat((v as any).dailyRate).toLocaleString()}/day)` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    {selectedVehicleOwner && (
                      <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl">
                        <p className="text-[9px] font-black uppercase text-slate-400">Owner</p>
                        <p className="text-sm font-black text-rentra-orange uppercase">{selectedVehicleOwner}</p>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: 'Start Date', field: 'startDate', required: true },
                        { label: 'End Date', field: 'endDate', required: false },
                      ].map(f => (
                        <div key={f.field} className="space-y-1">
                          <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">{f.label}</label>
                          <input
                            type="date" required={f.required}
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold text-slate-900 outline-none"
                            value={(formData as any)[f.field]}
                            onChange={e => setFormData({ ...formData, [f.field]: e.target.value })}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Rental Basis</label>
                      <select
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none appearance-none"
                        value={formData.rentalBasis}
                        onChange={e => setFormData({ ...formData, rentalBasis: e.target.value })}
                      >
                        {['DAILY', 'WEEKLY', 'MONTHLY', 'HOURLY', 'MILEAGE'].map(b => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Financial */}
                  <div className="space-y-4">
                    <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest border-b border-slate-100 pb-2">3. Financial Config</p>
                    {[
                      { label: 'Base Rate (PKR)', field: 'baseRate', required: true },
                      { label: 'Security Deposit (PKR)', field: 'securityDeposit', required: true },
                      { label: 'Other Charges (PKR)', field: 'otherLiabilities', required: false },
                    ].map(f => (
                      <div key={f.field} className="space-y-1">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">{f.label}</label>
                        <input
                          type="number" required={f.required} placeholder="0" min="0"
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none"
                          value={(formData as any)[f.field]}
                          onChange={e => setFormData({ ...formData, [f.field]: e.target.value })}
                        />
                      </div>
                    ))}
                    <div className="p-4 bg-rentra-orange text-white rounded-2xl shadow-lg shadow-rentra-orange/20">
                      <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Total</p>
                      <p className="text-2xl font-black">PKR {calcTotal(formData).toLocaleString()}</p>
                      {formData.rentalBasis === 'DAILY' && formData.startDate && formData.endDate && (
                        <p className="text-[10px] opacity-70 mt-1 font-bold">
                          PKR {parseFloat(formData.baseRate || '0').toLocaleString()} × {calcDays(formData)} day{calcDays(formData) !== 1 ? 's' : ''}
                          {parseFloat(formData.otherLiabilities || '0') > 0 && ` + PKR ${parseFloat(formData.otherLiabilities).toLocaleString()} charges`}
                        </p>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Fuel Policy</label>
                        <select className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold text-slate-900 outline-none appearance-none" value={formData.fuelOption} onChange={e => setFormData({ ...formData, fuelOption: e.target.value })}>
                          <option value="SELF">Self-Refill</option>
                          <option value="FULL_TO_FULL">Full-to-Full</option>
                          <option value="COMPANY">Company</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Driver</label>
                        <select className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold text-slate-900 outline-none appearance-none" value={formData.driverOption} onChange={e => setFormData({ ...formData, driverOption: e.target.value })}>
                          <option value="SELF">Self Drive</option>
                          <option value="WITH_DRIVER">With Driver</option>
                        </select>
                      </div>
                    </div>

                    {/* Assign Driver — shown when WITH_DRIVER selected */}
                    {formData.driverOption === 'WITH_DRIVER' && (
                      <div className="space-y-1">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">
                          Assign Driver <span className="text-rentra-orange">*</span>
                        </label>
                        <select
                          className="w-full bg-rentra-orange/5 border border-rentra-orange/30 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/60 appearance-none"
                          value={formData.assignedDriverId}
                          onChange={e => setFormData({ ...formData, assignedDriverId: e.target.value })}
                        >
                          <option value="">— Select a Driver —</option>
                          {drivers.map(d => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                          ))}
                        </select>
                        {formData.assignedDriverId && (
                          <p className="text-[9px] font-black text-emerald-600 ml-1 mt-1 flex items-center gap-1">
                            <CheckCircle2 size={10} /> Driver will be notified immediately after booking is created.
                          </p>
                        )}
                        {drivers.length === 0 && (
                          <p className="text-[9px] font-bold text-rose-400 ml-1 mt-1">No drivers available. Add a driver from HR/Staff first.</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setIsCreateOpen(false)} className="flex-1 py-4 bg-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all">
                    Cancel
                  </button>
                  <button type="submit" className="flex-[2] py-4 bg-rentra-orange text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] transition-all shadow-xl shadow-rentra-orange/30">
                    Create Booking
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL: MANAGE (Active booking — Complete + Driver)
      ══════════════════════════════════════════════════════════════════════ */}
      {manageBooking && (
        <div className="fixed inset-0 z-[110] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setManageBooking(null)} />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative z-10 bg-white w-full max-w-lg rounded-[3rem] p-8 shadow-2xl border border-slate-200">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-black uppercase tracking-tighter">Manage <span className="text-rentra-orange">Booking</span></h3>
                <button onClick={() => setManageBooking(null)} className="text-slate-400 hover:text-slate-900"><X size={22} /></button>
              </div>

              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 mb-6">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Contract</p>
                <p className="text-lg font-black">#BK-{manageBooking.id.toString().padStart(4, '0')} — {manageBooking.customer.name}</p>
                <p className="text-xs font-bold text-slate-400 uppercase mt-0.5">{manageBooking.vehicle.plateNo} · {manageBooking.vehicle.model}</p>
                <p className="text-xs font-black text-orange-500 mt-2">PKR {parseFloat(manageBooking.totalRent?.toString() || '0').toLocaleString()}</p>
              </div>

              {/* CNIC Documents Preview */}
              {(manageBooking.cnicFrontUrl || manageBooking.cnicBackUrl) && (
                <div className="mb-6">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">CNIC Documents</p>
                  <div className="grid grid-cols-2 gap-3">
                    {manageBooking.cnicFrontUrl && (
                      <div className="space-y-1">
                        <p className="text-[9px] font-black uppercase text-slate-300 ml-1">Front</p>
                        <a href={manageBooking.cnicFrontUrl} target="_blank" rel="noopener noreferrer">
                          <img
                            src={manageBooking.cnicFrontUrl}
                            alt="CNIC Front"
                            className="w-full h-24 object-cover rounded-xl border border-slate-200 hover:opacity-80 transition-opacity cursor-pointer"
                          />
                        </a>
                      </div>
                    )}
                    {manageBooking.cnicBackUrl && (
                      <div className="space-y-1">
                        <p className="text-[9px] font-black uppercase text-slate-300 ml-1">Back</p>
                        <a href={manageBooking.cnicBackUrl} target="_blank" rel="noopener noreferrer">
                          <img
                            src={manageBooking.cnicBackUrl}
                            alt="CNIC Back"
                            className="w-full h-24 object-cover rounded-xl border border-slate-200 hover:opacity-80 transition-opacity cursor-pointer"
                          />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}
              {!manageBooking.cnicFrontUrl && !manageBooking.cnicBackUrl && (
                <div className="mb-6 p-3 bg-amber-50 border border-amber-100 rounded-xl text-amber-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  <AlertCircle size={13} /> No CNIC documents uploaded
                </div>
              )}

              <div className="space-y-3 mb-6">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Assign Driver</p>
                {drivers.length === 0 ? (
                  <p className="text-xs text-slate-300 font-bold text-center py-4">No drivers available</p>
                ) : drivers.map(d => (
                  <button
                    key={d.id}
                    onClick={() => handleAssignDriver(d.id.toString())}
                    className={`w-full p-4 rounded-2xl border-2 text-left flex justify-between items-center transition-all ${
                      manageBooking.assignedDriverId === d.id
                        ? 'border-rentra-orange bg-rentra-orange/5'
                        : 'border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <span className="text-sm font-black uppercase">{d.name}</span>
                    {manageBooking.assignedDriverId === d.id && <CheckCircle2 size={16} className="text-rentra-orange" />}
                  </button>
                ))}
              </div>

              <button
                onClick={() => handleComplete(manageBooking)}
                className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={16} /> Mark as Completed
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL: PAYMENT
      ══════════════════════════════════════════════════════════════════════ */}
      {paymentBooking && (
        <div className="fixed inset-0 z-[110] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setPaymentBooking(null)} />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative z-10 bg-white w-full max-w-lg rounded-[3rem] p-8 shadow-2xl border border-slate-200">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-black uppercase tracking-tighter">Record <span className="text-rentra-orange">Payment</span></h3>
                <button onClick={() => setPaymentBooking(null)} className="text-slate-400 hover:text-slate-900"><X size={22} /></button>
              </div>

              {/* Summary */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                {[
                  { label: 'Total Due', value: `PKR ${paymentBooking.summary.totalDue.toLocaleString()}`, color: 'text-slate-900' },
                  { label: 'Paid', value: `PKR ${paymentBooking.summary.totalPaid.toLocaleString()}`, color: 'text-emerald-600' },
                  { label: 'Balance', value: `PKR ${paymentBooking.summary.balance.toLocaleString()}`, color: paymentBooking.summary.balance > 0 ? 'text-rose-500' : 'text-emerald-600' },
                ].map(s => (
                  <div key={s.label} className="p-4 bg-slate-50 rounded-2xl text-center">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">{s.label}</p>
                    <p className={`text-sm font-black mt-1 ${s.color}`}>{s.value}</p>
                  </div>
                ))}
              </div>

              {/* Payment History */}
              {paymentBooking.payments.length > 0 && (
                <div className="mb-6 max-h-40 overflow-y-auto space-y-2">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2">Payment History</p>
                  {paymentBooking.payments.map(p => (
                    <div key={p.id} className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-100 rounded-xl">
                      <div>
                        <p className="text-[10px] font-black text-slate-700 uppercase">{p.paymentMethod}</p>
                        <p className="text-[9px] text-slate-400">{new Date(p.createdAt).toLocaleDateString('en-PK')} · {p.referenceNo || 'No Ref'}</p>
                      </div>
                      <p className="text-sm font-black text-emerald-600">PKR {parseFloat(p.amount).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Record Payment Form */}
              {paymentBooking.summary.balance > 0 && (
                <form onSubmit={handleRecordPayment} className="space-y-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">New Payment</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Amount (PKR)</label>
                      <input
                        required type="number" min="1" max={paymentBooking.summary.balance}
                        placeholder={`Max: ${paymentBooking.summary.balance.toLocaleString()}`}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-rentra-orange/50"
                        value={paymentForm.amount}
                        onChange={e => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Method</label>
                      <select
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold outline-none appearance-none"
                        value={paymentForm.paymentMethod}
                        onChange={e => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                      >
                        {['CASH', 'BANK_TRANSFER', 'CHEQUE', 'CARD', 'JAZZCASH', 'EASYPAISA'].map(m => (
                          <option key={m} value={m}>{m.replace('_', ' ')}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Reference No (optional)</label>
                    <input
                      type="text" placeholder="TXN-XXXXX"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold outline-none"
                      value={paymentForm.referenceNo}
                      onChange={e => setPaymentForm({ ...paymentForm, referenceNo: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Notes (optional)</label>
                    <input
                      type="text" placeholder="Payment notes..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold outline-none"
                      value={paymentForm.notes}
                      onChange={e => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                    />
                  </div>
                  <button type="submit" className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2">
                    <CreditCard size={15} /> Record Payment
                  </button>
                </form>
              )}

              {paymentBooking.summary.balance <= 0 && (
                <div className="py-6 text-center">
                  <CheckCircle2 size={40} className="text-emerald-500 mx-auto mb-2" />
                  <p className="text-sm font-black text-emerald-600 uppercase tracking-widest">Fully Paid</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL: CANCEL BOOKING
      ══════════════════════════════════════════════════════════════════════ */}
      {cancelTarget && (
        <div className="fixed inset-0 z-[120] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setCancelTarget(null)} />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative z-10 bg-white w-full max-w-md rounded-[3rem] p-8 shadow-2xl border border-slate-200">
              <div className="text-center mb-6">
                <div className="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Ban size={24} className="text-rose-500" />
                </div>
                <h3 className="text-xl font-black uppercase tracking-tighter">Cancel Booking</h3>
                <p className="text-xs text-slate-400 font-bold mt-1">
                  #BK-{cancelTarget.id.toString().padStart(4, '0')} — {cancelTarget.customer.name}
                </p>
              </div>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Reason (optional)</label>
                  <textarea
                    rows={3}
                    placeholder="Enter cancellation reason..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold outline-none resize-none"
                    value={cancelReason}
                    onChange={e => setCancelReason(e.target.value)}
                  />
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setCancelTarget(null)} className="flex-1 py-4 bg-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all">
                    Go Back
                  </button>
                  <button onClick={handleCancel} className="flex-1 py-4 bg-rose-500 hover:bg-rose-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">
                    Cancel Booking
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL: INVOICE VIEW + PRINT
      ══════════════════════════════════════════════════════════════════════ */}
      {invoiceData && (
        <div className="fixed inset-0 z-[130] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md" onClick={() => setInvoiceData(null)} />
          <div className="flex min-h-full items-center justify-center p-4 py-8">
            <div className="relative z-10 bg-white w-full max-w-3xl rounded-[2rem] shadow-2xl border border-slate-200 overflow-hidden">
              {/* Toolbar */}
              <div className="flex items-center justify-between px-8 py-4 border-b border-slate-100 bg-slate-50">
                <p className="text-xs font-black uppercase tracking-widest text-slate-900">
                  Invoice — #INV-{invoiceData.booking.id.toString().padStart(5, '0')}
                </p>
                <div className="flex items-center gap-2">
                  <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rentra-orange transition-all">
                    <Printer size={14} /> Print / PDF
                  </button>
                  <button onClick={() => setInvoiceData(null)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-900 transition-all">
                    <X size={18} />
                  </button>
                </div>
              </div>
              {/* Printable Content */}
              <div className="overflow-y-auto max-h-[80vh] print:max-h-none">
                <InvoicePrint
                  ref={invoicePrintRef}
                  booking={invoiceData.booking}
                  payments={invoiceData.payments}
                  summary={invoiceData.summary}
                />
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default BookingsPage;
