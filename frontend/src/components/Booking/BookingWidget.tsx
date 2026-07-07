'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Car,
  Truck,
  RefreshCw,
  Users,
  MapPin,
  Calendar,
  Percent,
  ArrowRight,
} from 'lucide-react';

interface BookingWidgetProps {
  compact?: boolean;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

// Pakistani city options for pickup/return
const CITIES = [
  'Lahore Airport (LHE)',
  'Karachi (KHI)',
  'Islamabad (ISB)',
  'Faisalabad (FSD)',
  'Sialkot (SKT)',
  'Multan (MUX)',
  'Peshawar (PEW)',
  'Gujranwala',
  'Rawalpindi',
  'Quetta (UET)',
];

const BookingWidget = ({ compact = false, activeTab, setActiveTab }: BookingWidgetProps) => {
  const router = useRouter();

  // Today and tomorrow as default dates
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const formatDate = (d: Date) => d.toISOString().split('T')[0];
  const displayDate = (d: Date) =>
    d.toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric', month: 'short' });

  const [pickup, setPickup] = useState('');
  const [returnLoc, setReturnLoc] = useState('');
  const [startDate, setStartDate] = useState(formatDate(today));
  const [endDate, setEndDate] = useState(formatDate(tomorrow));
  const [showPickupDropdown, setShowPickupDropdown] = useState(false);
  const [showReturnDropdown, setShowReturnDropdown] = useState(false);

  const tabs = [
    { id: 'Cars', icon: <Car size={16} /> },
    { id: 'Trucks', icon: <Truck size={16} /> },
    { id: 'Subscription', icon: <RefreshCw size={16} /> },
    { id: 'Airport transfer', icon: <Users size={16} /> },
  ];

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (pickup) params.set('location', pickup);
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    if (activeTab !== 'Cars') params.set('type', activeTab.toLowerCase().replace(' ', '-'));
    router.push(`/fleet?${params.toString()}`);
  };

  const inputCls =
    'bg-transparent border-none outline-none w-full text-sm font-bold text-black placeholder:text-black/20 cursor-pointer';

  return (
    <div className={`w-full transition-all duration-300 ${compact ? '' : 'animate-slide-up'}`}>

      {/* ── Tabs ── */}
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
            <button
              onClick={() => router.push('/dashboard')}
              className="text-[10px] font-black uppercase tracking-widest text-black/40 hover:text-black border-b border-black/10 transition-colors"
            >
              View / edit my booking
            </button>
          </div>
        </div>
      )}

      {/* ── Main Input Area ── */}
      <div className={`bg-white border border-black/10 rounded-2xl md:rounded-[2rem] shadow-2xl relative z-10 ${compact ? 'p-4' : 'p-6 md:p-8'}`}>
        <div className="flex flex-col lg:flex-row items-stretch gap-4 lg:gap-0">

          {/* Pickup Location */}
          <div className="flex-1 lg:border-r border-black/5 lg:pr-6 relative">
            <label className="text-[9px] font-black uppercase tracking-widest text-black/30 mb-2 block px-2">
              Pickup Location
            </label>
            <div
              className="flex items-center gap-4 p-4 bg-black/[0.02] border border-black/5 rounded-xl group hover:border-rentra-orange transition-all cursor-pointer"
              onClick={() => { setShowPickupDropdown(!showPickupDropdown); setShowReturnDropdown(false); }}
            >
              <MapPin className="text-black/20 group-hover:text-rentra-orange flex-shrink-0" size={20} />
              <input
                type="text"
                placeholder="City or airport..."
                className={inputCls}
                value={pickup}
                onChange={e => setPickup(e.target.value)}
                onFocus={() => { setShowPickupDropdown(true); setShowReturnDropdown(false); }}
              />
            </div>
            {showPickupDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-black/10 rounded-2xl shadow-2xl z-50 overflow-hidden max-h-48 overflow-y-auto">
                {CITIES.filter(c => c.toLowerCase().includes(pickup.toLowerCase())).map(city => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => { setPickup(city); setShowPickupDropdown(false); }}
                    className="w-full text-left px-5 py-3 text-sm font-bold text-black/70 hover:bg-rentra-orange/5 hover:text-rentra-orange transition-colors flex items-center gap-3"
                  >
                    <MapPin size={13} className="text-black/20" /> {city}
                  </button>
                ))}
                {CITIES.filter(c => c.toLowerCase().includes(pickup.toLowerCase())).length === 0 && (
                  <p className="px-5 py-3 text-xs text-black/30 font-bold">No cities found</p>
                )}
              </div>
            )}
          </div>

          {/* Return Location */}
          <div className="flex-1 lg:border-r border-black/5 lg:px-6 relative">
            <label className="text-[9px] font-black uppercase tracking-widest text-black/30 mb-2 block px-2">
              Return Location
            </label>
            <div
              className="flex items-center gap-4 p-4 bg-black/[0.02] border border-black/5 rounded-xl group hover:border-rentra-orange transition-all cursor-pointer"
              onClick={() => { setShowReturnDropdown(!showReturnDropdown); setShowPickupDropdown(false); }}
            >
              <MapPin className="text-black/20 group-hover:text-rentra-orange flex-shrink-0" size={20} />
              <input
                type="text"
                placeholder="Same as pickup"
                className={inputCls}
                value={returnLoc}
                onChange={e => setReturnLoc(e.target.value)}
                onFocus={() => { setShowReturnDropdown(true); setShowPickupDropdown(false); }}
              />
            </div>
            {showReturnDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-black/10 rounded-2xl shadow-2xl z-50 overflow-hidden max-h-48 overflow-y-auto">
                <button
                  type="button"
                  onClick={() => { setReturnLoc(''); setShowReturnDropdown(false); }}
                  className="w-full text-left px-5 py-3 text-sm font-bold text-rentra-orange hover:bg-rentra-orange/5 transition-colors"
                >
                  Same as pickup
                </button>
                {CITIES.filter(c => c.toLowerCase().includes(returnLoc.toLowerCase())).map(city => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => { setReturnLoc(city); setShowReturnDropdown(false); }}
                    className="w-full text-left px-5 py-3 text-sm font-bold text-black/70 hover:bg-rentra-orange/5 hover:text-rentra-orange transition-colors flex items-center gap-3"
                  >
                    <MapPin size={13} className="text-black/20" /> {city}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Dates */}
          <div className="flex-[1.5] lg:px-6 flex gap-4">
            <div className="flex-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-black/30 mb-2 block px-2">
                Pickup Date
              </label>
              <div className="relative flex items-center gap-3 p-4 bg-black/[0.02] border border-black/5 rounded-xl hover:border-rentra-orange transition-all">
                <Calendar size={18} className="text-black/20 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-black truncate">
                    {startDate ? displayDate(new Date(startDate + 'T00:00:00')) : 'Select date'}
                  </p>
                </div>
                <input
                  type="date"
                  min={formatDate(today)}
                  value={startDate}
                  onChange={e => {
                    setStartDate(e.target.value);
                    // if end date is before start, push it forward
                    if (endDate && e.target.value >= endDate) {
                      const nd = new Date(e.target.value + 'T00:00:00');
                      nd.setDate(nd.getDate() + 1);
                      setEndDate(formatDate(nd));
                    }
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
              </div>
            </div>
            <div className="flex-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-black/30 mb-2 block px-2">
                Return Date
              </label>
              <div className="relative flex items-center gap-3 p-4 bg-black/[0.02] border border-black/5 rounded-xl hover:border-rentra-orange transition-all">
                <Calendar size={18} className="text-black/20 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-black truncate">
                    {endDate ? displayDate(new Date(endDate + 'T00:00:00')) : 'Select date'}
                  </p>
                </div>
                <input
                  type="date"
                  min={startDate || formatDate(today)}
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
              </div>
            </div>
          </div>

          {/* CTA Button */}
          <div className="flex-1 lg:max-w-[200px] flex items-end">
            <button
              onClick={handleSearch}
              className="w-full h-[58px] bg-rentra-orange text-white rounded-xl lg:rounded-2xl font-black uppercase tracking-[0.1em] text-[11px] hover:scale-105 transition-all shadow-lg shadow-rentra-orange/30 shimmer-btn flex items-center justify-center gap-2"
            >
              Show Cars <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {!compact && (
          <div className="mt-6 flex items-center justify-between">
            <button
              onClick={() => router.push('/business')}
              className="text-[10px] font-black uppercase tracking-widest text-black/40 hover:text-black border-b border-black/10 transition-colors"
            >
              Apply corporate rate
            </button>
            {startDate && endDate && (
              <p className="text-[10px] font-black uppercase tracking-widest text-black/30">
                {Math.max(1, Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)))} day(s) selected
              </p>
            )}
          </div>
        )}
      </div>

      {/* Promo Banner */}
      {!compact && (
        <div
          onClick={() => router.push('/rewards')}
          className="mt-4 bg-black/5 border border-black/5 rounded-2xl p-4 flex items-center justify-between group cursor-pointer hover:bg-black/10 transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-rentra-orange text-white rounded-lg flex items-center justify-center">
              <Percent size={16} />
            </div>
            <p className="text-[10px] font-black uppercase tracking-widest text-black">
              RENTRA ONE: Drive more, save more! Up to 20% off for members.
            </p>
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-black border-b border-black transition-colors">
            Join and save now
          </span>
        </div>
      )}

      {/* Close dropdowns on outside click */}
      {(showPickupDropdown || showReturnDropdown) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => { setShowPickupDropdown(false); setShowReturnDropdown(false); }}
        />
      )}
    </div>
  );
};

export default BookingWidget;
