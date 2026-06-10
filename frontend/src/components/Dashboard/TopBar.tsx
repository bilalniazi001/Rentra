'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { Bell, Search, User as UserIcon, Shield, Zap, Power } from 'lucide-react';

const TopBar = () => {
  const { user, logout } = useAuth();
  
  return (
    <header className="h-24 bg-white border-b border-slate-200 px-10 flex items-center justify-between sticky top-0 z-30 transition-all">
      <div className="flex items-center gap-12">
        <div className="flex items-center gap-4">
          <div className="w-1.5 h-6 bg-rentra-orange rounded-full"></div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase">System <span className="text-rentra-orange">Node</span></h2>
            <div className="flex items-center gap-2 mt-0.5">
               <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
               <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">{user?.role || 'Guest'} Protocol Active</span>
            </div>
          </div>
        </div>
        
        <div className="hidden lg:flex items-center relative group">
            <Search className="w-4 h-4 absolute left-5 text-slate-300 group-focus-within:text-rentra-orange transition-colors" />
            <input 
                type="text" 
                placeholder="Global Search Index..." 
                className="bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-14 pr-6 text-[11px] font-bold text-slate-700 outline-none ring-rentra-orange/20 focus:ring-4 focus:border-rentra-orange/40 w-80 transition-all"
            />
        </div>
      </div>
      
      <div className="flex items-center gap-8">
        <div className="relative group cursor-pointer p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-all border border-slate-200">
          <Bell className="w-5 h-5 text-slate-400 group-hover:text-rentra-orange" />
          <span className="absolute top-3.5 right-3.5 w-2 h-2 bg-rentra-orange rounded-full border-2 border-white"></span>
        </div>
        
        <div className="flex items-center gap-5 pl-8 border-l border-slate-200">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-black text-slate-900 tracking-tight">{user?.name || 'Anonymous'}</p>
            <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em] mt-0.5">{user?.email}</p>
          </div>
          <div className="relative group">
            <div className="w-14 h-14 rounded-[1.2rem] bg-rentra-orange text-white flex items-center justify-center font-black text-lg shadow-2xl shadow-rentra-orange/20 transition-all hover:scale-105 cursor-pointer border-2 border-white/10">
              {user?.name?.split(' ').map(n => n[0]).join('') || <UserIcon className="w-6 h-6" />}
            </div>
            
            {/* Hover Menu Mini */}
            <div className="absolute top-full right-0 mt-4 w-48 bg-white border border-slate-200 p-2 rounded-2xl shadow-2xl opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all">
                <button onClick={logout} className="w-full flex items-center gap-3 p-3 hover:bg-rose-50 text-rose-600 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
                   <Power size={14} /> Kill Process
                </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
