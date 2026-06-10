'use client';

import React, { useState } from 'react';
import { 
  Car, 
  Truck, 
  RefreshCw, 
  Users, 
  MapPin, 
  Calendar, 
  Clock, 
  ArrowRight,
  ChevronDown,
  Percent
} from 'lucide-react';

interface BookingWidgetProps {
  compact?: boolean;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const BookingWidget = ({ compact = false, activeTab, setActiveTab }: BookingWidgetProps) => {
  const tabs = [
    { id: 'Cars', icon: <Car size={16} /> },
    { id: 'Trucks', icon: <Truck size={16} /> },
    { id: 'Subscription', icon: <RefreshCw size={16} /> },
    { id: 'Airport transfer', icon: <Users size={16} /> },
  ];

  return (
    <div className={`w-full transition-all duration-300 ${compact ? '' : 'animate-slide-up'}`}>
      {/* TABS (Hidden in compact sticky mode usually, but Sixt keeps them or simplifies) */}
      {!compact && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-6 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest transition-all ${
                activeTab === tab.id 
                  ? 'bg-black text-white shadow-xl' 
                  : 'bg-black/5 text-black/40 hover:bg-black/10'
              }`}
            >
              {tab.icon} {tab.id}
            </button>
          ))}
          <div className="ml-auto hidden md:block">
             <button className="text-[10px] font-black uppercase tracking-widest text-black/40 hover:text-black border-b border-black/10 transition-colors">
                View / edit my booking
             </button>
          </div>
        </div>
      )}

      {/* MAIN INPUT AREA */}
      <div className={`bg-white border border-black/10 rounded-2xl md:rounded-[2rem] shadow-2xl relative z-10 ${compact ? 'p-4' : 'p-6 md:p-8'}`}>
        <div className="flex flex-col lg:flex-row items-stretch gap-4 lg:gap-0">
          
          {/* Pickup */}
          <div className="flex-1 lg:border-r border-black/5 lg:pr-6">
             <label className="text-[9px] font-black uppercase tracking-widest text-black/30 mb-2 block px-2">Pickup</label>
             <div className="flex items-center gap-4 p-4 bg-black/[0.02] border border-black/5 rounded-xl group hover:border-rentra-orange transition-all">
                <MapPin className="text-black/20 group-hover:text-rentra-orange" size={20} />
                <input type="text" placeholder="Lahore International Airport" className="bg-transparent border-none outline-none w-full text-sm font-bold text-black placeholder:text-black/10" />
             </div>
          </div>

          {/* Return */}
          <div className="flex-1 lg:border-r border-black/5 lg:px-6">
             <label className="text-[9px] font-black uppercase tracking-widest text-black/30 mb-2 block px-2">Return</label>
             <div className="flex items-center gap-4 p-4 bg-black/[0.02] border border-black/5 rounded-xl group hover:border-rentra-orange transition-all">
                <MapPin className="text-black/20 group-hover:text-rentra-orange" size={20} />
                <input type="text" placeholder="Same as pickup" className="bg-transparent border-none outline-none w-full text-sm font-bold text-black placeholder:text-black/10" />
             </div>
          </div>

          {/* Dates */}
          <div className="flex-[1.5] lg:px-6 flex gap-4">
             <div className="flex-1">
                <label className="text-[9px] font-black uppercase tracking-widest text-black/30 mb-2 block px-2">Pickup Date</label>
                <div className="flex items-center justify-between p-4 bg-black/[0.02] border border-black/5 rounded-xl hover:border-rentra-orange transition-all cursor-pointer">
                   <div className="flex items-center gap-3">
                      <Calendar size={18} className="text-black/20" />
                      <span className="text-sm font-bold">Wed, 24 Apr</span>
                   </div>
                   <div className="w-px h-4 bg-black/10"></div>
                   <span className="text-[11px] font-black">12:00 PM</span>
                </div>
             </div>
             <div className="flex-1">
                <label className="text-[9px] font-black uppercase tracking-widest text-black/30 mb-2 block px-2">Return Date</label>
                <div className="flex items-center justify-between p-4 bg-black/[0.02] border border-black/5 rounded-xl hover:border-rentra-orange transition-all cursor-pointer">
                   <div className="flex items-center gap-3">
                      <Calendar size={18} className="text-black/20" />
                      <span className="text-sm font-bold">Fri, 26 Apr</span>
                   </div>
                   <div className="w-px h-4 bg-black/10"></div>
                   <span className="text-[11px] font-black">12:00 PM</span>
                </div>
             </div>
          </div>

          {/* CTA */}
          <div className="flex-1 lg:max-w-[200px] flex items-end">
             <button className="w-full h-[58px] bg-rentra-orange text-white rounded-xl lg:rounded-2xl font-black uppercase tracking-[0.1em] text-[11px] hover:scale-105 transition-all shadow-lg shadow-rentra-orange/30 shimmer-btn">
                Show cars
             </button>
          </div>
        </div>

        {!compact && (
           <div className="mt-6 flex items-center justify-between">
              <button className="text-[10px] font-black uppercase tracking-widest text-black/40 hover:text-black border-b border-black/10 transition-colors">
                Apply corporate rate
              </button>
           </div>
        )}
      </div>

      {/* PROMO BANNER */}
      {!compact && (
        <div className="mt-4 bg-black/5 border border-black/5 rounded-2xl p-4 flex items-center justify-between group cursor-pointer hover:bg-black/10 transition-all">
           <div className="flex items-center gap-4">
              <div className="w-8 h-8 bg-rentra-orange text-white rounded-lg flex items-center justify-center">
                 <Percent size={16} />
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest text-black">
                 RENTRA ONE: Drive more, save more! Up to 20% off for members.
              </p>
           </div>
           <button className="text-[10px] font-black uppercase tracking-widest text-black border-b border-black transition-colors">
              Join and save now
           </button>
        </div>
      )}
    </div>
  );
};

export default BookingWidget;
