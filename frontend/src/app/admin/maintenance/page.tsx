'use client';

import React, { useState, useEffect } from 'react';
import { 
  Wrench, 
  Search, 
  AlertCircle, 
  CheckCircle2, 
  Calendar, 
  Plus,
  History,
  Activity,
  X,
  CreditCard,
  User as UserIcon

} from 'lucide-react';
import api from '@/lib/axios';

interface MaintenanceLog {
  id: number;
  type: string;
  date: string;
  cost: number;
  notes: string;
  workshopName: string;
  servicedBy: string;
  partsReplaced: string;
  vehicle: {
    plateNo: string;
  };
}

interface MaintenanceStatus {
  id: number;
  plateNo: string;
  status: string;
  lastServiceDate: string;
  isOverdue: boolean;
  nextServiceKm: number;
}

interface Vehicle {
  id: number;
  plateNo: string;
  model: string;
}

const MaintenancePage = () => {
  const [logs, setLogs] = useState<MaintenanceLog[]>([]);
  const [statuses, setStatuses] = useState<MaintenanceStatus[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    vehicleId: '',
    type: 'Oil Change',
    date: new Date().toISOString().split('T')[0],
    cost: 0,
    notes: '',
    workshopName: '',
    servicedBy: '',
    nextServiceDate: '',
    partsReplaced: ''
  });

  const fetchData = async () => {
    try {
      const [lRes, sRes, vRes] = await Promise.all([
        api.get('/maintenance'),
        api.get('/maintenance/status'),
        api.get('/vehicles')
      ]);
      setLogs(lRes.data);
      setStatuses(sRes.data);
      setVehicles(vRes.data);
    } catch (err) {
      console.error('Error fetching maintenance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateLog = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/maintenance', formData);
      setIsModalOpen(false);
      setFormData({
        vehicleId: '', type: 'Oil Change', date: new Date().toISOString().split('T')[0],
        cost: 0, notes: '', workshopName: '', servicedBy: '',
        nextServiceDate: '', partsReplaced: ''
      });
      fetchData();
    } catch (err) {
      console.error('Error creating log:', err);
      alert('Failed to register service node.');
    }
  };

  return (
    <div className="space-y-10 pb-20 text-slate-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
            Health <span className="text-rentra-orange">Monitoring</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">Fleet Maintenance Engine Node</p>
        </div>
        <div className="flex gap-4">
           <button 
             onClick={() => setIsModalOpen(true)}
             className="px-6 py-3 bg-rentra-orange hover:scale-105 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white transition-all shadow-lg shadow-rentra-orange/30 flex items-center gap-2 group"
           >
            <Plus size={16} className="group-hover:rotate-90 transition-transform" /> New Service Log
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Health Overview */}
        <div className="xl:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             {statuses.map(v => (
               <div key={v.id} className="bg-white border border-slate-200 p-8 rounded-[2.5rem] group hover:border-rentra-orange/30 transition-all shadow-sm">
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-rentra-orange border border-slate-100">
                      <Wrench size={20} />
                    </div>
                    <div className={`text-[10px] font-black px-3 py-1 rounded-full uppercase border ${
                      !v.isOverdue ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' : 
                      'text-rose-500 bg-rose-500/10 border-rose-500/20 animate-pulse'
                    }`}>
                      {v.isOverdue ? 'SERVICE OVERDUE' : 'HEALTHY NODE'}
                    </div>
                  </div>
                  <h3 className="text-2xl font-black tracking-tight mb-2 uppercase text-slate-900">{v.plateNo}</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                       <span>Service Status</span>
                       <span className="text-slate-900">{v.status}</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                       <div 
                          className={`h-full transition-all duration-1000 ${!v.isOverdue ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.3)]'}`} 
                          style={{ width: v.isOverdue ? '30%' : '100%' }}
                       ></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                       <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Last Node Service</p>
                          <p className="text-xs font-bold text-slate-700">{new Date(v.lastServiceDate).toLocaleDateString()}</p>
                       </div>
                       <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Maintenance Route</p>
                          <p className="text-xs font-bold text-rentra-orange uppercase tracking-wider">Professional Log</p>
                       </div>
                    </div>
                  </div>
               </div>
             ))}
          </div>
          {statuses.length === 0 && !loading && (
             <div className="text-center p-20 bg-slate-50 rounded-[2.5rem] border border-slate-200">
                <p className="text-xs font-black uppercase tracking-[0.4em] text-slate-300">No Fleet Assets Indexed for Monitoring</p>
             </div>
          )}
        </div>

        {/* Sidebar Logs */}
        <div className="bg-white border border-slate-200 rounded-[3rem] p-10 flex flex-col shadow-sm">
          <div className="flex items-center gap-3 mb-8">
            <History className="text-rentra-orange" size={20} />
            <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">Service Stream</h2>
          </div>
          <div className="flex-1 space-y-8 overflow-y-auto no-scrollbar max-h-[600px]">
            {logs.map(log => (
               <div key={log.id} className="relative pl-6 border-l-2 border-slate-100 group cursor-pointer hover:border-rentra-orange transition-colors pb-2">
                 <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white border-2 border-slate-200 group-hover:bg-rentra-orange group-hover:border-rentra-orange transition-all"></div>
                 <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">{new Date(log.date).toLocaleDateString()}</p>
                 <p className="text-sm font-bold text-slate-900 group-hover:text-rentra-orange transition-colors">{log.type}</p>
                 <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Asset: {log.vehicle.plateNo}</p>
                 <p className="text-[9px] font-bold text-emerald-600 mt-1">Cost: PKR {log.cost.toLocaleString()}</p>
               </div>
            ))}
            {logs.length === 0 && (
               <p className="text-center text-[10px] font-black uppercase tracking-widest text-slate-300 py-10">Historical Ledger Empty</p>
            )}
          </div>
          <button className="w-full mt-10 py-4 bg-slate-50 hover:bg-slate-100 rounded-2xl text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-all border border-slate-100">
            Audit Full Ledger
          </button>
        </div>
      </div>

      {/* NEW SERVICE LOG MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)}></div>
          <div className="flex min-h-full items-center justify-center p-4 py-8">
          <div className="relative z-10 bg-white border border-slate-200 w-full max-w-4xl rounded-[3rem] p-6 md:p-10 shadow-2xl">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">Log <span className="text-rentra-orange">Professional Service</span></h2>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-2">Initialize maintenance node record</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateLog} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* 1. Asset & Basic Info */}
                <div className="space-y-6">
                  <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest border-b border-slate-100 pb-2">1. Node Context</p>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Select Vehicle Asset</label>
                    <select 
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all appearance-none"
                      value={formData.vehicleId} onChange={(e) => setFormData({...formData, vehicleId: e.target.value})}
                    >
                      <option value="" disabled className="bg-white">Select Asset</option>
                      {vehicles.map(v => <option key={v.id} value={v.id} className="bg-white">{v.plateNo} - {v.model}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Service Category</label>
                    <select 
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none appearance-none"
                      value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})}
                    >
                      <option value="Oil Change" className="bg-white">Full Oil & Lubrication</option>
                      <option value="Tyre Change" className="bg-white">Tyre Rotation / Replacement</option>
                      <option value="Engine Tuning" className="bg-white">Major Engine Tuning</option>
                      <option value="Brake Pad Service" className="bg-white">Brake System Node</option>
                      <option value="Body Work" className="bg-white">Paint / Body Restoration</option>
                      <option value="General Checkup" className="bg-white">Periodic Inspection</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Service Date</label>
                    <input 
                       required type="date"
                       className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                       value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})}
                    />
                  </div>
                </div>

                {/* 2. Professional Details */}
                <div className="space-y-6">
                  <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest border-b border-slate-100 pb-2">2. Provider Details</p>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Workshop / Service Center</label>
                    <input 
                      required type="text" placeholder="Toyota Western Motors"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                      value={formData.workshopName} onChange={(e) => setFormData({...formData, workshopName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Mechanic / Serviced By</label>
                    <input 
                      type="text" placeholder="Senior Mechanic Zafar"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                      value={formData.servicedBy} onChange={(e) => setFormData({...formData, servicedBy: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Next Scheduled Service</label>
                    <input 
                       type="date"
                       className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                       value={formData.nextServiceDate} onChange={(e) => setFormData({...formData, nextServiceDate: e.target.value})}
                    />
                  </div>
                </div>

                {/* 3. Financials & Parts */}
                <div className="space-y-6">
                  <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest border-b border-slate-100 pb-2">3. Financial Record</p>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Total Service Cost (PKR)</label>
                    <input 
                      required type="number" placeholder="0.00"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                      value={formData.cost} onChange={(e) => setFormData({...formData, cost: parseFloat(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Items / Parts Replaced</label>
                    <textarea 
                       placeholder="Oil Filter, Brake Pads, Engine Oil 4L..."
                       rows={4}
                       className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all resize-none"
                       value={formData.partsReplaced} onChange={(e) => setFormData({...formData, partsReplaced: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-8 border-t border-slate-100 flex gap-4">
                 <button 
                   type="button" onClick={() => setIsModalOpen(false)}
                   className="flex-1 px-8 py-5 bg-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all"
                 >
                   Cancel Entry
                 </button>
                 <button 
                   type="submit" 
                   className="flex-[2] px-8 py-5 bg-rentra-orange text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] transition-all shadow-xl shadow-rentra-orange/20"
                 >
                   Inject Maintenance Log
                 </button>
              </div>
            </form>
          </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MaintenancePage;
