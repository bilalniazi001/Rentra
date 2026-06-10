'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
   Smartphone,
   Car,
   MapPin,
   Key,
   Shield,
   Zap,
   Apple,
   Play,
   QrCode,
   ArrowRight,
   Menu,
   X
} from 'lucide-react';

export default function AppPage() {
   const [activeTab, setActiveTab] = useState('Rent');

   const appFeatures = [
      { title: 'Digital Key', desc: 'Unlock your node directly from the RENTRA app. No physical keys required.', icon: <Key /> },
      { title: 'Fleet Tracking', desc: 'Real-time GPS mapping of your reserved vehicle and local hubs.', icon: <MapPin /> },
      { title: 'Secure nodes', desc: 'End-to-end encrypted invoices and digital identity verification.', icon: <Shield /> },
   ];

   return (
      <div className="bg-white text-black min-h-screen font-sans selection:bg-rentra-orange selection:text-white">

         {/* HEADER (Updated to White) */}
         <header className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md py-6 px-6 border-b border-black/5 shadow-sm">
            <div className="max-w-7xl mx-auto flex justify-between items-center">
               <Link href="/" className="text-2xl font-black tracking-tighter text-black uppercase">
                  RENT<span className="text-rentra-orange">RA.</span>
               </Link>
               <div className="flex items-center gap-8">
                  <Link href="/" className="text-[10px] font-black uppercase tracking-widest text-black/50 hover:text-black transition-colors">Home</Link>
                  <button className="px-6 py-2.5 bg-rentra-orange rounded-full text-[10px] font-black uppercase tracking-widest text-white hover:scale-105 transition-all shadow-lg shadow-rentra-orange/20 shimmer-btn">
                     Download Now
                  </button>
               </div>
            </div>
         </header>

         {/* HERO SECTION (Updated to White) */}
         <section className="pt-48 pb-24 bg-white overflow-hidden relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-rentra-orange/5 blur-[150px] rounded-full"></div>
            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center relative z-10">
               <div className="space-y-10">
                  <span className="px-5 py-2 bg-black/5 border border-black/5 rounded-full text-[10px] font-black uppercase tracking-[0.4em] text-rentra-orange inline-block">Future of Mobility</span>
                  <h1 className="text-6xl md:text-[6.5rem] font-black tracking-tighter leading-[0.85] text-black uppercase">
                     ONE APP.<br />
                     TOTAL <span className="text-rentra-orange">CONTROL.</span>
                  </h1>
                  <p className="max-w-xl text-lg text-black/40 font-bold uppercase tracking-widest leading-tight">
                     Your entire journey in your pocket. Reserve, unlock, and manage your premium fleet nodes with zero friction.
                  </p>
                  <div className="flex flex-wrap gap-4 pt-4">
                     <div className="flex items-center gap-3 px-6 py-3 bg-black/5 border border-black/5 rounded-2xl hover:bg-black hover:text-white transition-all group cursor-pointer">
                        <Apple className="text-black group-hover:text-white transition-colors" size={24} />
                        <div className="text-left"><p className="text-[8px] font-black text-black/30 group-hover:text-white/40 uppercase uppercase">App Store</p><p className="text-sm font-black text-black group-hover:text-white">Download</p></div>
                     </div>
                     <div className="flex items-center gap-3 px-6 py-3 bg-black/5 border border-black/5 rounded-2xl hover:bg-black hover:text-white transition-all group cursor-pointer">
                        <Play className="text-black group-hover:text-white transition-colors" size={24} />
                        <div className="text-left"><p className="text-[8px] font-black text-black/30 group-hover:text-white/40 uppercase uppercase">Play Store</p><p className="text-sm font-black text-black group-hover:text-white">Download</p></div>
                     </div>
                  </div>
               </div>
               <div className="relative flex justify-center">
                  <div className="absolute -inset-20 bg-rentra-orange/10 blur-[120px] rounded-full animate-pulse"></div>
                  <img
                     src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80"
                     className="w-[300px] md:w-[400px] h-auto relative z-10 drop-shadow-2xl rounded-[3rem] border-8 border-black/5"
                     alt="Phone Mockup"
                  />
                  <div className="absolute -bottom-10 -right-10 bg-white p-8 rounded-[2rem] shadow-2xl z-20 flex flex-col items-center gap-4 border border-black/5 animate-slide-up">
                     <QrCode size={120} className="text-black" />
                     <p className="text-[10px] font-black uppercase tracking-widest text-black/40">Scan to node</p>
                  </div>
               </div>
            </div>
         </section>

         {/* CORE PILLARS */}
         <section className="py-24 px-6 bg-white border-y border-black/5">
            <div className="max-w-7xl mx-auto">
               <div className="flex flex-wrap justify-center gap-4 mb-20">
                  {['Rent', 'Share', 'Ride'].map((tab) => (
                     <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-12 py-4 rounded-full text-xs font-black uppercase tracking-[0.2em] transition-all ${activeTab === tab ? 'bg-black text-white shadow-2xl' : 'bg-black/5 text-black/30 hover:bg-black/10'}`}
                     >
                        {tab}
                     </button>
                  ))}
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
                  <div className="space-y-8">
                     <h2 className="text-5xl font-black uppercase tracking-tighter leading-none">MOBILITY FOR <br />EVERY <span className="text-rentra-orange">NODE.</span></h2>
                     <p className="text-lg font-bold text-black/40 uppercase tracking-widest leading-relaxed">
                        Whether you need a car for a week, a minute, or a chauffeur for a transfer, the RENTRA app delivers the ultimate premium experience.
                     </p>
                     <ul className="space-y-6">
                        {appFeatures.map((f, i) => (
                           <li key={i} className="flex gap-6 items-start group">
                              <div className="w-12 h-12 bg-black/5 rounded-2xl flex items-center justify-center text-rentra-orange group-hover:bg-black group-hover:text-white transition-all transform group-hover:rotate-12">
                                 {f.icon}
                              </div>
                              <div>
                                 <h4 className="text-[11px] font-black uppercase tracking-widest mb-1">{f.title}</h4>
                                 <p className="text-sm text-black/40 font-medium max-w-sm">{f.desc}</p>
                              </div>
                           </li>
                        ))}
                     </ul>
                  </div>
                  <div className="rounded-[3rem] overflow-hidden shadow-2xl relative group border border-black/5">
                     <img
                        src={activeTab === 'Rent' ? 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format' : 'https://images.unsplash.com/photo-1554672408-730436b60dde?auto=format'}
                        className="w-full h-[600px] object-cover group-hover:scale-105 transition-transform duration-1000 grayscale hover:grayscale-0"
                        alt="Active Mode"
                     />
                     <div className="absolute inset-0 bg-white/10 group-hover:bg-transparent transition-all"></div>
                     <div className="absolute bottom-10 left-10 p-8 bg-white/90 backdrop-blur-md rounded-[2rem] border border-black/5">
                        <p className="text-[10px] font-black uppercase tracking-widest text-rentra-orange mb-2">NOW ACTIVE</p>
                        <h4 className="text-2xl font-black uppercase text-black">{activeTab} node</h4>
                     </div>
                  </div>
               </div>
            </div>
         </section>

         {/* FINAL CTA (Updated to White) */}
         <section className="py-40 px-6 bg-white text-black text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-5">
               <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,black_1px,transparent_1px)] bg-[size:30px_30px]"></div>
            </div>
            <div className="max-w-4xl mx-auto space-y-12 relative z-10">
               <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-tight">THE ONLY COMPANION<br />YOUR JOURNEY <span className="text-rentra-orange">NEEDS.</span></h2>
               <p className="text-lg font-bold text-black/30 uppercase tracking-[0.3em] max-w-2xl mx-auto">
                  Trusted by thousands of executive travelers across the region.
               </p>
               <div className="flex flex-col md:flex-row gap-8 justify-center items-center">
                  <button className="px-12 py-5 bg-black text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-rentra-orange transition-all transform hover:-translate-y-1 shadow-2xl shimmer-btn">Download APP Node</button>
                  <Link href="/rewards" className="text-[10px] font-black uppercase tracking-widest text-black/40 border-b border-black/20 pb-1 hover:text-black">Learn about rewards first</Link>
               </div>
            </div>
         </section>

      </div>
   );
}
