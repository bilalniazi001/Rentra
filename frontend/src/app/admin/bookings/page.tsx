'use client';

import React, { useState, useEffect } from 'react';
import { 
  CalendarDays, 
  Search, 
  ChevronRight, 
  Clock, 
  User as UserIcon,
  ArrowUpRight,
  MoreHorizontal,
  CreditCard,
  Plus,
  X,
  Phone,
  FileText,
  MapPin,
  Car,
  Shield,
  Zap,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import api from '@/lib/axios';

interface Booking {
  id: number;
  vehicle: { plateNo: string; model: string; owner?: { name: string } };
  customer: { name: string };
  startDate: string;
  endDate: string;
  status: string;
  totalRent: number;
  clientCNIC: string;
  ownerName: string;
  assignedDriverId: number | null;
  assignedDriver?: { name: string };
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

const BookingsPage = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    vehicleId: '',
    customerId: '',
    startDate: '',
    endDate: '',
    rentalBasis: 'DAILY',
    baseRate: 0,
    securityDeposit: 0,
    clientName: '',
    clientPhone: '',
    clientCNIC: '',
    clientAddress: '',
    fuelOption: 'SELF',
    driverOption: 'SELF',
    driverRate: 0,
    otherLiabilities: 0,
    totalRent: 0
  });

  const [selectedVehicleOwner, setSelectedVehicleOwner] = useState<string>('');

  const fetchData = async () => {
    try {
      const [bRes, vRes, dRes] = await Promise.all([
        api.get('/bookings'),
        api.get('/vehicles'),
        api.get('/users/employees?role=DRIVER')
      ]);
      setBookings(bRes.data);
      setVehicles(vRes.data.filter((v: any) => v.status === 'AVAILABLE'));
      setDrivers(dRes.data.filter((u: any) => (u as any).role === 'DRIVER'));
    } catch (err) {
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleVehicleChange = (vId: string) => {
    const v = vehicles.find(v => v.id === parseInt(vId));
    setFormData({ ...formData, vehicleId: vId });
    setSelectedVehicleOwner(v?.owner?.name || 'Company');
  };

  const calculateTotal = () => {
    const total = (parseFloat(formData.baseRate.toString()) || 0) + (parseFloat(formData.otherLiabilities.toString()) || 0) + (formData.driverOption === 'WITH_DRIVER' ? (parseFloat(formData.driverRate.toString()) || 0) : 0);
    setFormData({ ...formData, totalRent: total });
  };

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/bookings', { ...formData, customerName: formData.clientName });
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      console.error('Error creating booking:', err);
      alert('Failed to register booking node.');
    }
  };

  const handleOpenManage = (bk: Booking) => {
    setSelectedBooking(bk);
    setIsManageModalOpen(true);
  };

  const handleAssignDriver = async (driverId: string) => {
    if (!selectedBooking) return;
    try {
      await api.patch(`/bookings/${selectedBooking.id}/assign-driver`, { driverId });
      setIsManageModalOpen(false);
      fetchData();
    } catch (err) {
      console.error('Error assigning driver:', err);
      alert('Failed to assign driver node.');
    }
  };

  const handleDeleteBooking = async (id: number) => {
    if (!confirm('Abort this reservation node?')) return;
    try {
      await api.delete(`/bookings/${id}`);
      fetchData();
    } catch (err) {
      console.error('Error deleting booking:', err);
      alert('Deletion failed.');
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'text-orange-600 bg-orange-50 border-orange-100';
      case 'PENDING': return 'text-amber-600 bg-amber-50 border-amber-100';
      case 'COMPLETED': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
      default: return 'text-slate-500 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="space-y-10 pb-20 text-slate-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">
            Reservation <span className="text-rentra-orange">Log</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">Authorized Contract Ledger: {bookings.length}</p>
        </div>
        <div className="flex gap-4">
           <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:border-rentra-orange/50 outline-none transition-all w-full md:w-80 text-slate-900 shadow-sm"
              />
           </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-3 bg-rentra-orange hover:scale-105 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white transition-all shadow-lg shadow-rentra-orange/30 flex items-center gap-2 group"
          >
            <Plus size={16} className="group-hover:rotate-90 transition-transform" /> New Booking
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50">
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Contract node</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Asset / Holder</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Timeline</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Driver Node</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Status</th>
                <th className="px-8 py-6"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((bk) => (
                <tr key={bk.id} className="group hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-8 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-rentra-orange/10 flex items-center justify-center text-rentra-orange">
                        <CalendarDays size={18} />
                      </div>
                      <span className="text-sm font-black text-slate-900">#BK-{bk.id.toString().padStart(4, '0')}</span>
                    </div>
                  </td>
                  <td className="px-8 py-8">
                    <div className="flex flex-col">
                      <span className="text-sm font-black text-slate-900 flex items-center gap-2">
                        {bk.vehicle.plateNo} <ArrowUpRight size={12} className="text-rentra-orange opacity-0 group-hover:opacity-100 transition-opacity" />
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{bk.customer.name} | CNIC: {bk.clientCNIC || '---'}</span>
                    </div>
                  </td>
                  <td className="px-8 py-8">
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-700">{new Date(bk.startDate).toLocaleDateString()}</span>
                        <span className="text-[9px] text-slate-400 uppercase font-black">Departure</span>
                      </div>
                      <ChevronRight size={14} className="text-slate-200" />
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-700">{bk.endDate ? new Date(bk.endDate).toLocaleDateString() : '---'}</span>
                        <span className="text-[9px] text-slate-400 uppercase font-black">Return</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-8">
                    <div className="flex flex-col">
                      <span className={`text-[10px] font-black uppercase tracking-widest ${bk.assignedDriver ? 'text-emerald-600' : 'text-slate-300'}`}>
                         {bk.assignedDriver?.name || 'Unassigned'}
                      </span>
                      <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase">Operations Driver</p>
                    </div>
                  </td>
                  <td className="px-8 py-8">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black border uppercase tracking-[0.1em] ${getStatusStyle(bk.status)}`}>
                      {bk.status}
                    </span>
                  </td>
                  <td className="px-8 py-8 text-right">
                    <div className="flex items-center justify-end gap-3">
                       <button 
                         onClick={() => handleOpenManage(bk)}
                         className="px-6 py-2 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-rentra-orange transition-all"
                       >
                          Manage
                       </button>
                       <button 
                        onClick={() => handleDeleteBooking(bk.id)}
                        className="p-2.5 bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-xl text-rose-400 hover:text-rose-600 transition-all"
                       >
                          <X size={16} />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* THE BIG BOOKING FORM MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)}></div>
          <div className="flex min-h-full items-center justify-center p-4 py-8">
          <div className="relative z-10 bg-white border border-slate-200 w-full max-w-5xl rounded-[3rem] p-6 md:p-10 shadow-2xl">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">Initialize <span className="text-rentra-orange">Contract Node</span></h2>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-2">Professional Comprehensive Rental Agreement</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateBooking} className="space-y-12 pb-10">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                
                {/* 1. Client Identity */}
                <div className="space-y-6">
                  <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest border-b border-slate-100 pb-2">1. Client Identity Node</p>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Full Legal Name</label>
                    <input 
                       required type="text" placeholder="Ahmed Ali"
                       className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                       value={formData.clientName} onChange={(e) => setFormData({...formData, clientName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Contact Number</label>
                    <input 
                       required type="text" placeholder="03XXXXXXXXX"
                       className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                       value={formData.clientPhone} onChange={(e) => setFormData({...formData, clientPhone: e.target.value})}
                    />
                  </div>
                   <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">CNIC Identity Card</label>
                    <input 
                       required type="text" placeholder="XXXXX-XXXXXXX-X"
                       className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                       value={formData.clientCNIC} onChange={(e) => setFormData({...formData, clientCNIC: e.target.value})}
                    />
                  </div>
                  <button type="button" className="w-full py-4 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 hover:border-rentra-orange/50 transition-all flex items-center justify-center gap-2">
                    <Zap size={14} /> Upload CNIC Scans (Both Sides)
                  </button>
                </div>

                {/* 2. Asset Selection */}
                <div className="space-y-6">
                  <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest border-b border-slate-100 pb-2">2. Asset & Ownership</p>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Select Vehicle Asset</label>
                    <select 
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all appearance-none"
                      value={formData.vehicleId} onChange={(e) => handleVehicleChange(e.target.value)}
                    >
                      <option value="" disabled className="bg-white">Select Asset</option>
                      {vehicles.map(v => <option key={v.id} value={v.id} className="bg-white">{v.plateNo} - {v.model}</option>)}
                    </select>
                  </div>
                  <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                     <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Detected Owner Node</p>
                     <p className="text-sm font-black text-rentra-orange uppercase">{selectedVehicleOwner || 'UNASSIGNED'}</p>
                  </div>
                   <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Start Date</label>
                      <input 
                        required type="date"
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-xs font-bold text-slate-900 outline-none"
                        value={formData.startDate} onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">End Date</label>
                      <input 
                        type="date"
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-xs font-bold text-slate-900 outline-none"
                        value={formData.endDate} onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Financial node */}
                <div className="space-y-6">
                  <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest border-b border-slate-100 pb-2">3. Fiscal Configuration</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Rate (Daily/Mod)</label>
                      <input 
                         required type="number" placeholder="0"
                         className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 outline-none"
                         value={formData.baseRate} onChange={(e) => {
                            setFormData({...formData, baseRate: parseFloat(e.target.value)});
                            calculateTotal();
                         }}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Security Deposit</label>
                      <input 
                         required type="number" placeholder="0"
                         className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 outline-none"
                         value={formData.securityDeposit} onChange={(e) => setFormData({...formData, securityDeposit: parseFloat(e.target.value)})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Other Liabilities / Damages</label>
                    <input 
                       type="number" placeholder="0"
                       className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 outline-none"
                       value={formData.otherLiabilities} onChange={(e) => setFormData({...formData, otherLiabilities: parseFloat(e.target.value)})}
                    />
                  </div>
                  <div className="p-6 bg-rentra-orange text-white rounded-3xl shadow-xl shadow-rentra-orange/20">
                     <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Calculated Node Total</span>
                        <span className="text-2xl font-black">PKR {formData.totalRent.toLocaleString()}</span>
                     </div>
                  </div>
                </div>
              </div>

              {/* Advanced Options Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 p-10 bg-slate-50 border border-slate-200 rounded-[3rem]">
                 <div className="space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                        <Zap size={16} className="text-rentra-orange" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">Rental Add-ons</span>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Fuel Policy</label>
                            <select 
                              className="w-full bg-white border border-slate-200 rounded-2xl px-5 py-4 text-xs font-bold text-slate-900 appearance-none"
                              value={formData.fuelOption} onChange={(e) => setFormData({...formData, fuelOption: e.target.value})}
                            >
                                <option value="SELF" className="bg-white">Self-Refill (1-1)</option>
                                <option value="FULL_TO_FULL" className="bg-white">Full-to-Full</option>
                                <option value="COMPANY" className="bg-white">Company Provided</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Driver Spec</label>
                            <select 
                              className="w-full bg-white border border-slate-200 rounded-2xl px-5 py-4 text-xs font-bold text-slate-900 appearance-none"
                              value={formData.driverOption} onChange={(e) => setFormData({...formData, driverOption: e.target.value})}
                            >
                                <option value="SELF" className="bg-white">Self Drive</option>
                                <option value="WITH_DRIVER" className="bg-white">With Pro Driver</option>
                            </select>
                        </div>
                    </div>
                 </div>
                 
                 <div className="flex items-end gap-4">
                    <button 
                       type="button" onClick={() => setIsModalOpen(false)}
                       className="flex-1 px-8 py-5 bg-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all outline-none"
                    >
                      Abort Ledger
                    </button>
                    <button 
                       type="submit" 
                       className="flex-[2] px-8 py-5 bg-rentra-orange text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl shadow-rentra-orange/30"
                    >
                      Commit Contract Node
                    </button>
                 </div>
              </div>
             </form>
           </div>
           </div>
          </div>
       )}

      {/* MANAGE MODAL (Driver Assignment) */}
      {isManageModalOpen && selectedBooking && (
        <div className="fixed inset-0 z-[110] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsManageModalOpen(false)}></div>
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative z-10 bg-white border border-slate-200 w-full max-w-lg rounded-[3rem] p-10 shadow-2xl">
               <div className="flex justify-between items-center mb-8">
                  <h3 className="text-2xl font-black uppercase tracking-tighter">Operational <span className="text-rentra-orange">Matrix</span></h3>
                  <button onClick={() => setIsManageModalOpen(false)} className="text-slate-400 hover:text-slate-900 transition-all"><X size={24} /></button>
               </div>

               <div className="space-y-8">
                  <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                     <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Subject Node</p>
                     <p className="text-lg font-black text-slate-900">#BK-{selectedBooking.id.toString().padStart(4, '0')} | {selectedBooking.customer.name}</p>
                     <p className="text-xs font-bold text-slate-500 mt-1 uppercase">{selectedBooking.vehicle.plateNo} - {selectedBooking.vehicle.model}</p>
                  </div>

                  <div className="space-y-4">
                     <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-2">Assign Driver Node</label>
                     <div className="grid grid-cols-1 gap-3">
                        {drivers.map(driver => (
                           <button 
                             key={driver.id}
                             type="button"
                             onClick={() => handleAssignDriver(driver.id.toString())}
                             className={`p-6 rounded-2xl border-2 text-left transition-all flex items-center justify-between ${
                               selectedBooking.assignedDriverId === driver.id 
                                ? 'border-rentra-orange bg-rentra-orange/5 text-rentra-orange' 
                                : 'border-slate-100 bg-white hover:border-slate-200 shadow-sm'
                             }`}
                           >
                              <div>
                                <p className="text-sm font-black uppercase tracking-tight">{driver.name}</p>
                                <p className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">Active Operational Support</p>
                              </div>
                              <ChevronRight size={18} className={selectedBooking.assignedDriverId === driver.id ? 'text-rentra-orange' : 'text-slate-200'} />
                           </button>
                        ))}
                        {drivers.length === 0 && (
                          <div className="py-10 text-center text-[10px] font-black uppercase text-slate-300 tracking-widest border-2 border-dashed border-slate-100 rounded-3xl">
                             No Drivers Indexed
                          </div>
                        )}
                     </div>
                  </div>

                  <button 
                    type="button"
                    onClick={() => setIsManageModalOpen(false)}
                    className="w-full py-5 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-rentra-orange transition-all shadow-xl"
                  >
                    Close Matrix
                  </button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingsPage;
