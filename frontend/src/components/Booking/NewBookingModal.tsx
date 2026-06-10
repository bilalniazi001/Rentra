'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Car, User, Calendar, DollarSign } from 'lucide-react';
import api from '@/lib/axios';

interface NewBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const NewBookingModal = ({ isOpen, onClose, onSuccess }: NewBookingModalProps) => {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    vehicleId: '',
    clientName: '',
    clientPhone: '',
    clientCNIC: '',
    startDate: '',
    endDate: '',
    rentalBasis: 'DAILY',
    baseRate: 0,
    securityDeposit: 0,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      api.get('/vehicles')
        .then(res => setVehicles(res.data.filter((v: any) => v.status === 'AVAILABLE')))
        .catch(() => setError('Failed to load available vehicles'));
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.post('/bookings', { ...formData, customerName: formData.clientName });
      onSuccess?.();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create booking');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose}></div>
      <div className="flex min-h-full items-center justify-center p-4 py-8">
        <div className="relative z-10 bg-white border border-slate-200 w-full max-w-2xl rounded-[3rem] p-8 shadow-2xl">
          
          {/* Header */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">
                New <span className="text-rentra-orange">Booking</span>
              </h2>
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-1">Initialize Rental Contract</p>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-all"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Vehicle */}
            <div className="space-y-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2 flex items-center gap-1.5">
                <Car size={10} /> Select Vehicle
              </label>
              <select
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none appearance-none"
                value={formData.vehicleId}
                onChange={e => setFormData({ ...formData, vehicleId: e.target.value })}
              >
                <option value="" disabled>Select available vehicle...</option>
                {vehicles.map(v => (
                  <option key={v.id} value={v.id}>{v.plateNo} — {v.model}</option>
                ))}
              </select>
            </div>

            {/* Client */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Client Name</label>
                <input
                  required type="text" placeholder="Full Legal Name"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none"
                  value={formData.clientName}
                  onChange={e => setFormData({ ...formData, clientName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Phone Number</label>
                <input
                  required type="text" placeholder="03XXXXXXXXX"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none"
                  value={formData.clientPhone}
                  onChange={e => setFormData({ ...formData, clientPhone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">CNIC</label>
                <input
                  required type="text" placeholder="XXXXX-XXXXXXX-X"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none"
                  value={formData.clientCNIC}
                  onChange={e => setFormData({ ...formData, clientCNIC: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Rental Basis</label>
                <select
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none appearance-none"
                  value={formData.rentalBasis}
                  onChange={e => setFormData({ ...formData, rentalBasis: e.target.value })}
                >
                  <option value="DAILY">Daily Basis</option>
                  <option value="WEEKLY">Weekly Basis</option>
                  <option value="MONTHLY">Monthly Basis</option>
                  <option value="HOURLY">Hourly Basis</option>
                </select>
              </div>
            </div>

            {/* Dates & Rates */}
            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2 flex items-center gap-1.5"><Calendar size={10} /> Start Date</label>
                <input
                  required type="date"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 outline-none"
                  value={formData.startDate}
                  onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2 flex items-center gap-1.5"><Calendar size={10} /> End Date</label>
                <input
                  type="date"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 outline-none"
                  value={formData.endDate}
                  onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2 flex items-center gap-1.5"><DollarSign size={10} /> Base Rate (PKR)</label>
                <input
                  required type="number" placeholder="0"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 outline-none"
                  value={formData.baseRate}
                  onChange={e => setFormData({ ...formData, baseRate: parseFloat(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2 flex items-center gap-1.5"><DollarSign size={10} /> Security Deposit (PKR)</label>
                <input
                  required type="number" placeholder="0"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 outline-none"
                  value={formData.securityDeposit}
                  onChange={e => setFormData({ ...formData, securityDeposit: parseFloat(e.target.value) })}
                />
              </div>
            </div>

            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 text-[10px] font-black uppercase tracking-widest">
                {error}
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex gap-4">
              <button
                type="button" onClick={onClose}
                className="flex-1 px-6 py-4 bg-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit" disabled={submitting}
                className="flex-[2] px-6 py-4 bg-rentra-orange text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] transition-all shadow-xl shadow-rentra-orange/20 disabled:opacity-50"
              >
                {submitting ? 'Saving...' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default NewBookingModal;
