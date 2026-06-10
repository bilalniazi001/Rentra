'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  Car, 
  User, 
  MapPin, 
  Calendar, 
  CreditCard, 
  ArrowRight, 
  ShieldCheck,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import api from '@/lib/axios';

const PublicBookingPage = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const vehicleId = searchParams.get('vehicleId');

  const [vehicle, setVehicle] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    customerName: '',
    customerCnic: '',
    customerPhone: '',
    pickupLocation: '',
    dropoffLocation: '',
    startDate: '',
    endDate: '',
    vehicleId: vehicleId || '',
    paymentMethod: 'CASH'
  });

  useEffect(() => {
    if (vehicleId) {
      const fetchVehicle = async () => {
        try {
          const res = await api.get(`/vehicles/${vehicleId}`);
          setVehicle(res.data);
          setFormData(prev => ({ ...prev, vehicleId }));
        } catch (err) {
          console.error('Error fetching vehicle:', err);
        } finally {
          setLoading(false);
        }
      };
      fetchVehicle();
    } else {
      setLoading(false);
    }
  }, [vehicleId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post('/bookings', formData);
      setSuccess(true);
      setTimeout(() => {
        router.push('/');
      }, 5000);
    } catch (err) {
      console.error('Booking error:', err);
      alert('Failed to process booking. Please check your connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mb-8 animate-bounce">
          <CheckCircle2 size={48} className="text-emerald-500" />
        </div>
        <h1 className="text-5xl font-black uppercase tracking-tighter text-slate-900 mb-4">Node Active.</h1>
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400 max-w-md">
          Your booking has been registered. Our HR Node has been alerted and will assign a driver shortly. Confirmation will be sent to your terminal.
        </p>
        <button 
          onClick={() => router.push('/')}
          className="mt-12 px-10 py-4 bg-black text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-rentra-orange transition-all"
        >
          Return to Hub
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-rentra-orange selection:text-white">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 pt-32 pb-12 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
           <div>
              <h1 className="text-5xl font-black uppercase tracking-tighter text-slate-900">
                Finalize <span className="text-rentra-orange">Mission.</span>
              </h1>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em] mt-2">Secure node booking registration</p>
           </div>
           <div className="hidden md:flex items-center gap-4 text-[10px] font-black text-slate-300 uppercase tracking-widest">
              <span>Select</span>
              <ChevronRight size={14} />
              <span className="text-rentra-orange">Register</span>
              <ChevronRight size={14} />
              <span>Confirm</span>
           </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left: Summary */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm sticky top-32">
             <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-rentra-orange mb-8">
                <Car size={32} />
             </div>
             <h2 className="text-2xl font-black uppercase tracking-tight text-slate-900 mb-2">
                {vehicle?.model || 'Elite Fleet Unit'}
             </h2>
             <p className="text-[10px] font-black uppercase tracking-[0.2em] text-rentra-orange mb-8">
                {vehicle?.category?.name || 'Authorized Asset'}
             </p>

             <div className="space-y-6 pt-8 border-t border-slate-100">
                <div className="flex justify-between items-center">
                   <span className="text-[10px] font-black uppercase text-slate-400">Security Note</span>
                   <ShieldCheck size={16} className="text-emerald-500" />
                </div>
                <p className="text-xs font-bold text-slate-600 leading-relaxed uppercase">
                   Unit is fully insured and maintained at peak operational capacity.
                </p>
             </div>
          </div>
        </div>

        {/* Right: Form */}
        <div className="lg:col-span-2">
           <form onSubmit={handleSubmit} className="space-y-10">
              {/* Customer Intel */}
              <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
                 <div className="flex items-center gap-4 mb-10 pb-6 border-b border-slate-50">
                    <div className="w-10 h-10 bg-black/5 rounded-xl flex items-center justify-center text-rentra-orange">
                       <User size={20} />
                    </div>
                    <h3 className="text-lg font-black uppercase tracking-tighter">1. Passenger Intel</h3>
                 </div>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                       <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Full Legal Name</label>
                       <input 
                         required type="text" placeholder="Authorized Personnel"
                         className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                         value={formData.customerName} onChange={(e) => setFormData({...formData, customerName: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">CNIC Number</label>
                       <input 
                         required type="text" placeholder="XXXXX-XXXXXXX-X"
                         className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                         value={formData.customerCnic} onChange={(e) => setFormData({...formData, customerCnic: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                       <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Mobile Terminal</label>
                       <input 
                         required type="text" placeholder="03XXXXXXXXX"
                         className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                         value={formData.customerPhone} onChange={(e) => setFormData({...formData, customerPhone: e.target.value})}
                       />
                    </div>
                 </div>
              </div>

              {/* Trip Logistics */}
              <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
                 <div className="flex items-center gap-4 mb-10 pb-6 border-b border-slate-50">
                    <div className="w-10 h-10 bg-black/5 rounded-xl flex items-center justify-center text-rentra-orange">
                       <MapPin size={20} />
                    </div>
                    <h3 className="text-lg font-black uppercase tracking-tighter">2. Mission Logistics</h3>
                 </div>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                       <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Extraction Point (Pickup)</label>
                       <input 
                         required type="text" placeholder="DHA Phase V, Lahore"
                         className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                         value={formData.pickupLocation} onChange={(e) => setFormData({...formData, pickupLocation: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Destination Alpha (Dropoff)</label>
                       <input 
                         required type="text" placeholder="Pearl Continental Hotel"
                         className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                         value={formData.dropoffLocation} onChange={(e) => setFormData({...formData, dropoffLocation: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Start Timestamp</label>
                       <input 
                         required type="date"
                         className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                         value={formData.startDate} onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">End Timestamp</label>
                       <input 
                         required type="date"
                         className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                         value={formData.endDate} onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                       />
                    </div>
                 </div>
              </div>

              {/* Remuneration */}
              <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
                 <div className="flex items-center gap-4 mb-10 pb-6 border-b border-slate-50">
                    <div className="w-10 h-10 bg-black/5 rounded-xl flex items-center justify-center text-rentra-orange">
                       <CreditCard size={20} />
                    </div>
                    <h3 className="text-lg font-black uppercase tracking-tighter">3. Remuneration Method</h3>
                 </div>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                      { id: 'CASH', label: 'Cash on Arrival', icon: <CheckCircle2 size={16} /> },
                      { id: 'BANK_TRANSFER', label: 'Bank Settlement', icon: <ChevronRight size={16} /> }
                    ].map((method) => (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setFormData({...formData, paymentMethod: method.id})}
                        className={`flex items-center justify-between p-6 rounded-2xl border-2 transition-all ${
                          formData.paymentMethod === method.id 
                            ? 'border-rentra-orange bg-rentra-orange/5 text-rentra-orange' 
                            : 'border-slate-100 bg-white hover:border-slate-200 text-slate-400'
                        }`}
                      >
                         <span className="text-xs font-black uppercase tracking-widest">{method.label}</span>
                         {method.icon}
                      </button>
                    ))}
                 </div>
              </div>

              <div className="pt-8">
                 <button 
                   type="submit"
                   disabled={isSubmitting}
                   className="w-full py-8 bg-rentra-orange text-white rounded-[2rem] text-sm font-black uppercase tracking-[0.4em] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl shadow-rentra-orange/30 flex items-center justify-center gap-6"
                 >
                    {isSubmitting ? 'Syncing Node...' : (
                      <>Initialize Mission Registration <ArrowRight size={24} /></>
                    )}
                 </button>
              </div>
           </form>
        </div>
      </div>
    </div>
  );
};

export default PublicBookingPage;
