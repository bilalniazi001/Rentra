'use client';

import React, { useState, useEffect } from 'react';
import { 
  Car, 
  CalendarDays, 
  CircleDollarSign, 
  TrendingUp,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Users
} from 'lucide-react';

const DashboardPage = () => {
  const [stats, setStats] = useState({
    activeRentals: 0,
    totalVehicles: 0,
    monthlyRevenue: 0,
    activeUsers: 0
  });

  const cards = [
    { title: 'Active Fleet', value: stats.totalVehicles, icon: <Car />, trend: '+3%', color: 'from-orange-600 to-orange-400' },
    { title: 'Current Rentals', value: stats.activeRentals, icon: <CalendarDays />, trend: '+12%', color: 'from-blue-600 to-blue-400' },
    { title: 'Total Revenue', value: `Rs. ${(stats.monthlyRevenue / 1000).toFixed(0)}k`, icon: <CircleDollarSign />, trend: '+8.5%', color: 'from-emerald-600 to-emerald-400' },
    { title: 'User Base', value: stats.activeUsers, icon: <Users />, trend: '+15.2%', color: 'from-purple-600 to-purple-400' },
  ];

  return (
    <div className="space-y-10 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">
            Command <span className="text-rentra-orange">Center</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">Operational Analytics Overview</p>
        </div>
        <div className="flex gap-4">
          <button className="px-6 py-3 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">
            Generate Report
          </button>
          <button className="px-6 py-3 bg-rentra-orange hover:scale-105 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white transition-all shadow-lg shadow-rentra-orange/30">
            New Booking
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {cards.map((card, idx) => (
          <div key={idx} className="bg-white border border-slate-200 p-8 rounded-[2.5rem] relative overflow-hidden group hover:border-rentra-orange/30 transition-all duration-500 shadow-sm">
            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${card.color} opacity-[0.03] blur-3xl group-hover:opacity-10 transition-opacity`}></div>
            <div className="flex justify-between items-start mb-6">
              <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-rentra-orange group-hover:bg-rentra-orange group-hover:text-white transition-all duration-500">
                {React.cloneElement(card.icon as React.ReactElement<any>, { size: 28 })}
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20 text-emerald-500 text-[10px] font-black">
                <ArrowUpRight size={12} /> {card.trend}
              </div>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">{card.title}</p>
              <h3 className="text-4xl font-black text-slate-900 tracking-tighter">{card.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Fleet Distribution */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[3rem] p-10 overflow-hidden relative shadow-sm">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Fleet Utilization</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Real-time assets in movement</p>
            </div>
            <Activity className="text-rentra-orange animate-pulse" />
          </div>
          
          <div className="h-[300px] w-full bg-slate-50 rounded-[2rem] border border-slate-100 flex items-center justify-center relative overflow-hidden">
             <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--rentra-orange)_0%,_transparent_70%)]"></div>
             <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.5em]">Telemetry Stream Active</p>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
          <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-8">Node logs</h2>
          <div className="space-y-8">
            <div className="p-10 text-center border-2 border-dashed border-slate-100 rounded-[2rem]">
               <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">No Recent Activity Recorded</p>
            </div>
          </div>
          <button className="w-full mt-12 py-4 bg-slate-50 hover:bg-slate-100 rounded-2xl text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-all border border-slate-100">
            View All Logs
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
