'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  Zap, 
  Car, 
  Shield, 
  Users, 
  Settings,
  ArrowRight,
  Filter
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';

interface Vehicle {
  id: number;
  model: string;
  plateNo: string;
  color: string;
  status: string;
  category: string;
  imageUrl?: string;
  seatingCapacity: number;
}

interface Category {
  id: number;
  name: string;
  description: string;
}

// Helper to map category names to our high-quality images with fallback logic
const getCategoryImage = (name: string) => {
  if (!name) return '/images/fleet/compact.png';
  const n = name.toLowerCase();
  if (n.includes('luxury')) return '/images/fleet/luxury.png';
  if (n.includes('suv')) return '/images/fleet/suv.png';
  if (n.includes('minivan') || n.includes('mpv') || n.includes('van')) return '/images/fleet/minivan.png';
  if (n.includes('compact') || n.includes('economy') || n.includes('small')) return '/images/fleet/compact.png';
  if (n.includes('truck') || n.includes('pickup') || n.includes('hilux')) return '/images/fleet/truck.png';
  return '/images/fleet/compact.png'; // Default fallback
};

const FleetPage = () => {
  const { user } = useAuth();
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleBookingClick = (vId: number) => {
    router.push(`/bookings/new?vehicleId=${vId}`);
  };

  const fetchData = async () => {
    try {
      const vRes = await api.get('/vehicles');
      const vData: Vehicle[] = vRes.data;
      setVehicles(vData);
      
      // Derive unique categories from vehicles
      const uniqueCategories = Array.from(new Set(vData.map(v => v.category).filter(Boolean)));
      setCategories(uniqueCategories);
      
      if (uniqueCategories.length > 0) {
        setSelectedCategory(uniqueCategories[0]);
      }
    } catch (err) {
      console.error('Error fetching fleet data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const { scrollLeft, clientWidth } = scrollContainerRef.current;
      const scrollTo = direction === 'left' 
        ? scrollLeft - clientWidth / 2 
        : scrollLeft + clientWidth / 2;
      
      scrollContainerRef.current.scrollTo({
        left: scrollTo,
        behavior: 'smooth'
      });
    }
  };

  const filteredVehicles = vehicles.filter(v => v.category === selectedCategory);

  return (
    <div className="bg-white min-h-screen text-black font-sans selection:bg-rentra-orange selection:text-white">
      
      {/* SECTION 1: HEADER */}
      <div className="pt-32 pb-16 px-6 max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
          <span className="px-5 py-2 bg-black/5 border border-black/5 rounded-full text-[10px] font-black uppercase tracking-[0.4em] text-rentra-orange inline-block">Premium Collection</span>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.85] uppercase text-black">
            MEET THE <br /><span className="text-rentra-orange">FLEET.</span>
          </h1>
        </div>
        <div className="flex gap-4">
           <div className="relative">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-black/20" size={20} />
              <input 
                type="text" 
                placeholder="Search vehicles..." 
                className="pl-16 pr-8 py-5 bg-black/[0.03] border border-black/5 rounded-[2rem] text-sm font-bold focus:border-rentra-orange/50 outline-none transition-all w-full md:w-80 text-black placeholder:text-black/20"
              />
           </div>
        </div>
      </div>

      {/* SECTION 2: THE CAROUSEL (Enterprise Style) */}
      <section className="bg-[#f8f8f8] py-20 overflow-hidden relative border-y border-black/5 shadow-inner">
        <div className="max-w-7xl mx-auto px-6 relative">
          
          {/* Navigation Arrows */}
          <button 
            onClick={() => scroll('left')}
            className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-14 h-14 flex items-center justify-center bg-white border border-black/10 rounded-full shadow-2xl hover:bg-rentra-orange hover:text-white transition-all transform hover:scale-110 active:scale-95 translate-x-4"
          >
            <ChevronLeft size={28} />
          </button>
          
          <button 
            onClick={() => scroll('right')}
            className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-14 h-14 flex items-center justify-center bg-white border border-black/10 rounded-full shadow-2xl hover:bg-rentra-orange hover:text-white transition-all transform hover:scale-110 active:scale-95 -translate-x-4"
          >
            <ChevronRight size={28} />
          </button>

          {/* Cards Container */}
          <div 
            ref={scrollContainerRef}
            className="flex gap-8 overflow-x-auto no-scrollbar pb-12 snap-x snap-mandatory"
          >
            {categories.map((catName) => (
              <button 
                key={catName}
                onClick={() => setSelectedCategory(catName)}
                className={`flex-shrink-0 w-[320px] md:w-[380px] group snap-center transition-all duration-500`}
              >
                <div className={`relative aspect-[16/10] w-full rounded-[2.5rem] overflow-hidden transition-all duration-500 flex flex-col items-center justify-center p-8 ${
                  selectedCategory === catName 
                    ? 'bg-white shadow-[0_20px_40px_rgba(0,0,0,0.08)] scale-105' 
                    : 'bg-transparent grayscale opacity-40 hover:grayscale-0 hover:opacity-100'
                }`}>
                  {/* Real Car Image */}
                  <div className="relative w-full h-full flex items-center justify-center transform group-hover:scale-110 transition-transform duration-700">
                     <img 
                        src={getCategoryImage(catName)} 
                        alt={catName}
                        className="w-full h-auto object-contain drop-shadow-[0_15px_15px_rgba(0,0,0,0.15)]"
                     />
                  </div>
                </div>

                <div className="mt-8 text-center space-y-2">
                   <h3 className={`text-xl font-black uppercase tracking-tight transition-colors ${selectedCategory === catName ? 'text-rentra-orange' : 'text-black/40'}`}>
                      {catName}
                   </h3>
                   <div className={`w-8 h-1 mx-auto rounded-full transition-all duration-500 ${selectedCategory === catName ? 'bg-rentra-orange w-16' : 'bg-transparent'}`}></div>
                </div>
              </button>
            ))}
          </div>

          {/* Action Button */}
          <div className="flex justify-center mt-8">
             <button className="px-12 py-5 bg-rentra-orange text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-black transition-all transform hover:-translate-y-1 shadow-xl flex items-center gap-4">
                View All Vehicles
                <ArrowRight size={18} />
             </button>
          </div>
        </div>
      </section>

      {/* SECTION 3: VEHICLE GRID (Light Theme) */}
      <section className="px-6 py-24 bg-white">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="flex flex-col md:flex-row items-center justify-between border-b border-black/5 pb-10 gap-6">
            <h2 className="text-3xl font-[1000] uppercase tracking-tighter">
               AVAILABLE <span className="text-rentra-orange">UNITS</span>
            </h2>
            <div className="flex items-center gap-8 text-black/30 text-[10px] font-black uppercase tracking-widest bg-black/[0.03] px-8 py-3 rounded-full">
               <div className="flex items-center gap-2 cursor-pointer hover:text-black transition-colors">
                  <Filter size={14} /> Sort: Price
               </div>
               <div className="w-px h-4 bg-black/10"></div>
               <div className="flex items-center gap-2 cursor-pointer hover:text-black transition-colors">
                  Capacity: {filteredVehicles.length}
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {loading ? (
               [1,2,3].map(i => (
                 <div key={i} className="h-[600px] bg-black/[0.02] rounded-[4rem] animate-pulse border border-black/5"></div>
               ))
            ) : filteredVehicles.map((v) => (
              <div key={v.id} className="relative h-[650px] bg-white border border-black/[0.06] rounded-[4rem] overflow-hidden group hover:border-rentra-orange/30 hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] transition-all duration-700">
                {/* Background Shadow Text */}
                <div className="absolute top-10 left-10 pointer-events-none transition-all duration-700 group-hover:translate-x-4">
                  <span className="text-9xl font-black text-black/[0.02] uppercase leading-none block select-none">
                    {v.model.split(' ')[0]}
                  </span>
                </div>

                {/* Main Image Interaction Area */}
                <div className="absolute inset-x-0 top-32 flex justify-center p-12 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                    <img 
                      src={v.imageUrl || getCategoryImage(v.category)} 
                      alt={v.model}
                      className={v.imageUrl ? "w-full h-full object-cover group-hover:opacity-60 transition-opacity duration-700" : "w-full h-auto object-contain opacity-20 group-hover:opacity-40 transition-opacity duration-700"} 
                    />
                </div>

                {/* Content Overlay */}
                <div className="absolute inset-0 p-12 flex flex-col justify-between">
                   <div className="flex justify-between items-start">
                      <div className="flex flex-col gap-1">
                         <span className="text-[11px] font-black uppercase tracking-[0.3em] text-rentra-orange">{v.category}</span>
                         <h3 className="text-4xl font-black uppercase tracking-tight text-black group-hover:text-rentra-orange transition-colors">{v.model}</h3>
                      </div>
                      <div className="px-4 py-2 bg-emerald-50 border border-emerald-100 rounded-full flex items-center gap-2">
                         <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                         <span className="text-[9px] font-black uppercase tracking-widest text-emerald-700">AVAILABLE</span>
                      </div>
                   </div>

                   <div className="space-y-10">
                      <div className="grid grid-cols-3 gap-6">
                         <div className="space-y-1">
                            <p className="text-[9px] font-black uppercase tracking-widest text-black/20">Seating</p>
                            <p className="text-sm font-bold flex items-center gap-2"><Users size={14} className="text-rentra-orange" /> {v.seatingCapacity}</p>
                         </div>
                         <div className="space-y-1">
                            <p className="text-[9px] font-black uppercase tracking-widest text-black/20">Transmission</p>
                            <p className="text-sm font-bold flex items-center gap-2"><Settings size={14} className="text-rentra-orange" /> Auto</p>
                         </div>
                         <div className="space-y-1">
                            <p className="text-[9px] font-black uppercase tracking-widest text-black/20">Protocol</p>
                            <p className="text-sm font-bold flex items-center gap-2"><Shield size={14} className="text-rentra-orange" /> Insured</p>
                         </div>
                      </div>

                      <div className="flex items-center gap-4">
                         <button 
                           onClick={() => handleBookingClick(v.id)}
                           className="flex-1 py-5 bg-black text-white rounded-[2rem] text-[11px] font-black uppercase tracking-widest hover:bg-rentra-orange transition-all transform hover:-translate-y-1 shadow-2xl shimmer-btn"
                         >
                            Book This Unit
                         </button>
                         <button className="w-16 h-16 flex items-center justify-center bg-black/[0.03] border border-black/5 rounded-[2rem] text-black/20 hover:text-black hover:bg-black/5 transition-all">
                            <ArrowRight size={24} />
                         </button>
                      </div>
                   </div>
                </div>
              </div>
            ))}
            {!loading && filteredVehicles.length === 0 && (
               <div className="col-span-full py-40 text-center space-y-6">
                  <div className="w-24 h-24 bg-black/[0.02] rounded-full flex items-center justify-center mx-auto text-black/10">
                     <Car size={40} />
                  </div>
                  <h3 className="text-2xl font-black uppercase tracking-tighter text-black/40">No units found in this category.</h3>
                  <button className="text-[10px] font-black uppercase tracking-widest text-rentra-orange border-b border-rentra-orange pb-1" onClick={() => setSelectedCategory(categories[0]?.id)}>VIEW ENTIRE FLEET</button>
               </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 4: CALL TO ACTION */}
      <section className="bg-rentra-orange py-32 px-6">
         <div className="max-w-7xl mx-auto flex flex-col items-center text-center space-y-12">
            <h2 className="text-5xl md:text-8xl font-black uppercase tracking-tighter leading-none text-white">
               SOPHISTICATED <br />TRAVEL SOLUTIONS.
            </h2>
            <p className="text-sm md:text-base font-bold uppercase tracking-[0.3em] text-white/60 max-w-2xl">
               From professional chauffeurs to elite long-term corporate leasing. Experience the premium standard of global mobility.
            </p>
            <div className="flex flex-col sm:flex-row gap-6">
               <button className="px-12 py-6 bg-white text-black rounded-full text-xs font-black uppercase tracking-widest hover:scale-105 transition-all shadow-2xl">CORPORATE LEASING</button>
               <button className="px-12 py-6 bg-black text-white rounded-full text-xs font-black uppercase tracking-widest hover:scale-105 transition-all shadow-2xl">CONTACT CONCIERGE</button>
            </div>
         </div>
      </section>
    </div>
  );
};

export default FleetPage;
