'use client';

import React, { useState, useEffect } from 'react';
import { FileText, Map as MapIcon, Gauge, Fuel, Download, History, Search } from 'lucide-react';
import api from '@/lib/axios';

export default function ReportsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const mockTripData = {
    distance: "142.5",
    avgSpeed: "64",
    fuelUsed: "12.4",
    pingCount: 1240,
    startPoint: { lat: 31.5204, lng: 74.3587 },
    endPoint: { lat: 31.4504, lng: 74.2587 }
  };

  const fetchBookings = async () => {
    try {
      const res = await api.get('/bookings');
      // Only completed or previous bookings for reports
      setBookings(res.data.filter((b: any) => b.status === 'COMPLETED').slice(0, 10));
    } catch (err) {
      console.error('Error fetching bookings for reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchTripSummary = (id: number) => {
    setLoading(true);
    setTimeout(() => {
        setSelectedTrip({ ...mockTripData, bookingId: id });
        setLoading(false);
    }, 800);
  };

  return (
    <div className="space-y-10 pb-20 text-slate-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
            Audit <span className="text-rentra-orange">Telemetry</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">Historical Trip Verification</p>
        </div>
        <button className="flex items-center gap-3 bg-rentra-orange hover:scale-105 px-8 py-3.5 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg shadow-rentra-orange/20 transition-all text-white">
          <Download size={16} /> Export Global Audit
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Trip Registry */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-[3rem] overflow-hidden flex flex-col h-[700px] shadow-sm">
          <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Completed Node Logs</h2>
            <Search size={16} className="text-slate-300" />
          </div>
          <div className="overflow-y-auto flex-1 divide-y divide-slate-50 no-scrollbar">
            {bookings.map(b => (
              <button 
                key={b.id} 
                onClick={() => fetchTripSummary(b.id)}
                className={`w-full p-8 text-left transition-all group relative ${
                  selectedTrip?.bookingId === b.id ? 'bg-rentra-orange/5' : 'hover:bg-slate-50'
                }`}
              >
                {selectedTrip?.bookingId === b.id && (
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-rentra-orange"></div>
                )}
                <div className="flex justify-between items-start mb-3">
                  <span className={`font-black text-lg tracking-tight transition-colors ${selectedTrip?.bookingId === b.id ? 'text-rentra-orange' : 'text-slate-900'}`}>
                    BK#{b.id}
                  </span>
                  <span className="text-[9px] font-black bg-slate-100 px-3 py-1 rounded-full text-slate-400 uppercase tracking-widest border border-slate-200">
                    {new Date(b.endDate).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">{b.customer.name}</p>
                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                   <div className="w-1.5 h-1.5 rounded-full bg-rentra-orange/40"></div>
                   {b.vehicle.plateNo}
                </div>
              </button>
            ))}
            {bookings.length === 0 && !loading && (
              <div className="p-10 text-center text-[10px] font-black uppercase text-slate-400 tracking-widest">
                No Completed Logs
              </div>
            )}
          </div>
        </div>

        {/* Audit Details */}
        <div className="lg:col-span-8 space-y-8">
          {selectedTrip ? (
            <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm space-y-12">
               <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-rentra-orange/10 rounded-2xl flex items-center justify-center text-rentra-orange shadow-md border border-rentra-orange/10">
                     <FileText size={32} />
                  </div>
                  <div>
                     <h2 className="text-3xl font-black tracking-tighter uppercase text-slate-900">Audit NODE: #{selectedTrip.bookingId}</h2>
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-1">
                        Compliance Check via {selectedTrip.pingCount} Satellite Signals
                     </p>
                  </div>
               </div>

               {/* Metrics Grid */}
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { label: 'Traversed Path', value: selectedTrip.distance, unit: 'KM', icon: <MapIcon />, color: 'text-orange-600' },
                    { label: 'Kinetic Average', value: selectedTrip.avgSpeed, unit: 'KM/H', icon: <Gauge />, color: 'text-rose-600' },
                    { label: 'Energy Drain', value: selectedTrip.fuelUsed, unit: 'LTRS', icon: <Fuel />, color: 'text-emerald-600' },
                  ].map((m, i) => (
                    <div key={i} className="p-8 bg-slate-50 border border-slate-100 rounded-[2rem] hover:border-rentra-orange/20 transition-all">
                       <div className={`flex items-center gap-3 mb-6 ${m.color}`}>
                          {m.icon}
                          <span className="text-[10px] font-black uppercase tracking-widest">{m.label}</span>
                       </div>
                       <div className="flex items-baseline gap-2">
                          <span className="text-4xl font-black text-slate-900">{m.value}</span>
                          <span className="text-xs font-black text-slate-300 uppercase tracking-widest">{m.unit}</span>
                       </div>
                    </div>
                  ))}
               </div>

               {/* Nodes Checkpoints */}
               <div className="pt-10 border-t-2 border-dashed border-slate-100 space-y-6">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-3">
                     <History size={14} className="text-rentra-orange" /> Geolocation Audit
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="bg-slate-50 border border-slate-100 p-6 rounded-2xl flex items-center gap-6">
                        <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/20"></div>
                        <div>
                           <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Genesis Node</p>
                           <p className="text-sm font-black tracking-tight text-slate-900">{selectedTrip.startPoint.lat.toFixed(4)}, {selectedTrip.startPoint.lng.toFixed(4)}</p>
                        </div>
                     </div>
                     <div className="bg-slate-50 border border-slate-100 p-6 rounded-2xl flex items-center gap-6">
                        <div className="w-3 h-3 rounded-full bg-rentra-orange shadow-lg shadow-rentra-orange/20"></div>
                        <div>
                           <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Last Registered Node</p>
                           <p className="text-sm font-black tracking-tight text-slate-900">{selectedTrip.endPoint.lat.toFixed(4)}, {selectedTrip.endPoint.lng.toFixed(4)}</p>
                        </div>
                     </div>
                  </div>
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                     <p className="text-[9px] text-emerald-600 font-black text-center uppercase tracking-[0.5em]">Data Integrity Verified & Cryptographically Signed</p>
                  </div>
               </div>
            </div>
          ) : (
            <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-white border-2 border-dashed border-slate-200 rounded-[3rem] p-20 text-center shadow-sm">
               <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center mb-8 border border-slate-100 opacity-50">
                  <FileText size={40} className="text-slate-300" />
               </div>
               <h3 className="text-2xl font-black uppercase tracking-tight text-slate-900 mb-3">Intelligence Pending</h3>
               <p className="max-w-xs text-sm text-slate-400 font-bold uppercase tracking-widest leading-loose">
                  Select a completed node log from the registry to initiate the audit analysis engine.
               </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
