'use client';

import React, { useState, useEffect } from 'react';
import { X, Wrench, DollarSign, Calendar, FileText, CheckCircle, AlertTriangle } from 'lucide-react';
import api from '@/lib/axios';

interface Vehicle {
  id: number;
  plateNo: string;
}

interface LogMaintenanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function LogMaintenanceModal({ isOpen, onClose, onSuccess }: LogMaintenanceModalProps) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    vehicleId: '',
    type: 'Oil Change',
    date: new Date().toISOString().split('T')[0],
    cost: '',
    notes: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      api.get('/vehicles')
        .then(res => {
          setVehicles(res.data);
          setLoadingVehicles(false);
        })
        .catch(err => {
          console.error('Error fetching vehicles', err);
          setError('Failed to load vehicles');
          setLoadingVehicles(false);
        });
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.vehicleId) return setError('Please select a vehicle');
    
    setSubmitting(true);
    setError('');
    
    try {
      await api.post('/maintenance', formData);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to log maintenance');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose}></div>
      <div className="flex min-h-full items-center justify-center p-4 py-8">
        <div className="relative z-10 bg-white border border-slate-200 w-full max-w-xl rounded-[3rem] p-8 shadow-2xl">
          
          {/* Header */}
          <div className="flex justify-between items-start mb-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-rentra-orange/10 rounded-2xl flex items-center justify-center border border-rentra-orange/20">
                <Wrench className="w-6 h-6 text-rentra-orange" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Log Asset Service</h2>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Preventative Maintenance Record</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="w-10 h-10 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Target Vehicle</label>
                <select 
                  value={formData.vehicleId}
                  onChange={e => setFormData({...formData, vehicleId: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 transition-all appearance-none"
                  disabled={loadingVehicles}
                >
                  <option value="">Select a Vehicle...</option>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>{v.plateNo}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Service Category</label>
                <select 
                  value={formData.type}
                  onChange={e => setFormData({...formData, type: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-5 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 transition-all appearance-none"
                >
                  <option>Oil Change</option>
                  <option>Brake Fluid Replacement</option>
                  <option>Tire Rotation/Change</option>
                  <option>Battery Service</option>
                  <option>General Inspection</option>
                  <option>Other / Repair</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Service Date</label>
                <div className="relative">
                  <Calendar className="w-4 h-4 absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input 
                    type="date"
                    value={formData.date}
                    onChange={e => setFormData({...formData, date: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-5 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Total Cost (PKR)</label>
                <div className="relative">
                  <DollarSign className="w-4 h-4 absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input 
                    type="number"
                    placeholder="0.00"
                    value={formData.cost}
                    onChange={e => setFormData({...formData, cost: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-5 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Technical Notes</label>
              <div className="relative">
                <FileText className="w-4 h-4 absolute left-5 top-4 text-slate-400 pointer-events-none" />
                <textarea 
                  rows={3}
                  placeholder="Details of parts replaced or issues found..."
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-5 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 transition-all resize-none"
                ></textarea>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 text-[10px] font-black uppercase tracking-widest">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex gap-4">
              <button 
                type="button"
                onClick={onClose}
                className="flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-all"
              >
                Cancel
              </button>
              <button 
                type="submit"
                disabled={submitting}
                className="flex-[2] bg-rentra-orange text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-rentra-orange/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-center justify-center gap-2">
                  {submitting ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <CheckCircle className="w-4 h-4" />
                  )}
                  {submitting ? 'Saving...' : 'Commit Service Log'}
                </div>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
