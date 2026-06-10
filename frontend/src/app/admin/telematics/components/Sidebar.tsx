'use client';

import React from 'react';
import { 
  Activity, 
  Map as MapIcon, 
  Navigation, 
  Clock, 
  ShieldCheck,
  AlertCircle 
} from 'lucide-react';

interface SidebarProps {
  activeVehicles: number;
  avgSpeed: number;
  fuelLevel: number;
}

const TelematicsSidebar = ({ activeVehicles, avgSpeed, fuelLevel }: SidebarProps) => {
  return (
    <div className="w-80 h-full flex flex-col gap-6">
      {/* Real-time Health Monitor */}
      <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 space-y-8 flex-1 shadow-sm">
         <div className="flex items-center gap-3">
            <Activity className="text-rentra-orange animate-pulse" size={20} />
            <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">Health Index</h2>
         </div>

         <div className="space-y-6">
            <div className="p-6 bg-slate-50 border border-slate-100 rounded-3xl group hover:border-rentra-orange/30 transition-all">
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Network Nodes</p>
               <div className="flex items-end gap-2">
                  <span className="text-4xl font-black text-slate-900">{activeVehicles}</span>
                  <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                     <ShieldCheck size={10} /> Sync
                  </span>
               </div>
            </div>

            <div className="p-6 bg-slate-50 border border-slate-100 rounded-3xl group hover:border-rentra-orange/30 transition-all">
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Kinetic Average</p>
               <div className="flex items-end gap-2">
                  <span className="text-4xl font-black text-slate-900">{avgSpeed}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-black">KM/H</span>
               </div>
            </div>

            <div className="p-6 bg-slate-50 border border-slate-100 rounded-3xl group hover:border-rentra-orange/30 transition-all">
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Fuel Energy Pool</p>
               <div className="space-y-3">
                  <div className="flex justify-between items-end">
                     <span className="text-4xl font-black text-slate-900">{fuelLevel}%</span>
                     <Navigation className="text-rentra-orange" size={16} />
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                     <div className="h-full bg-rentra-orange" style={{ width: `${fuelLevel}%` }}></div>
                  </div>
               </div>
            </div>
         </div>

         <div className="pt-6 border-t border-slate-100">
            <div className="flex items-center gap-3 text-rose-500/50">
               <AlertCircle size={14} />
               <span className="text-[9px] font-black uppercase tracking-[0.2em]">0 Anomalies Detected</span>
            </div>
         </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-rentra-orange rounded-[2.5rem] p-8 shadow-xl shadow-rentra-orange/20 relative overflow-hidden group hover:scale-[1.02] transition-all cursor-pointer">
         <div className="absolute top-0 right-0 p-8 text-white/[0.1] group-hover:scale-125 transition-transform duration-700">
            <Clock size={80} />
         </div>
         <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2 relative z-10">History Logs</h3>
         <p className="text-[10px] font-black text-white/60 uppercase tracking-widest relative z-10">Historical Node Analytics</p>
      </div>
    </div>
  );
};

export default TelematicsSidebar;
