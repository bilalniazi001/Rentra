'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Shield, 
  Award, 
  Crown, 
  Star, 
  Clock, 
  RefreshCcw, 
  Zap, 
  ArrowRight,
  CheckCircle2,
  Gift
} from 'lucide-react';

export default function RewardsPage() {
  const tiers = [
    {
      name: 'Express',
      color: 'border-black/10',
      bg: 'bg-black/5',
      icon: <Clock size={24} />,
      perks: ['Mobile check-in', 'Self-service pickup', 'Priority phone support']
    },
    {
      name: 'Gold',
      color: 'border-yellow-500/50',
      bg: 'bg-yellow-500/5',
      icon: <Award size={24} />,
      perks: ['Up to 10% discount', 'One free extra driver', 'Express pick-up services']
    },
    {
      name: 'Platinum',
      color: 'border-rentra-orange/50',
      bg: 'bg-rentra-orange/5',
      icon: <Shield size={24} />,
      perks: ['Up to 15% discount', 'Automatic category upgrade', 'Priority vehicle availability']
    },
    {
      name: 'Diamond',
      color: 'border-blue-500/50',
      bg: 'bg-blue-500/5',
      icon: <Crown size={24} />,
      perks: ['Free second driver always', 'Guaranteed upgrade', 'Diamond Lounge access']
    }
  ];

  const categories = [
    { title: 'Drive more, save more', desc: 'Every rental gets you closer to the next elite status tier.', icon: <RefreshCcw /> },
    { title: 'Priority treatment', desc: 'Skip the line with automated digital key handovers.', icon: <Zap /> },
    { title: 'Birthday nodes', desc: 'Special discounts and surprise upgrades on your big day.', icon: <Gift /> },
  ];

  return (
    <div className="bg-white text-black min-h-screen font-sans">
      
      {/* NAVBAR (Updated to White) */}
      <header className="bg-white py-8 px-6 border-b border-black/5">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-black">
          <Link href="/" className="flex items-center gap-3 text-3xl font-black tracking-tighter text-black uppercase hover:scale-105 transition-transform">
            <img src="/images/logo.png" alt="Rentra Logo" className="w-10 h-10 object-contain" />
            <span>RENT<span className="text-rentra-orange">RA.</span></span>
          </Link>
          <Link href="/login" className="text-[11px] font-black uppercase tracking-widest text-black/40 hover:text-black transition-colors">
            Account Node
          </Link>
        </div>
      </header>

      {/* HERO (Updated to White) */}
      <section className="bg-white py-32 px-6 text-center relative overflow-hidden border-b border-black/5">
        <div className="absolute inset-0 opacity-10">
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-rentra-orange/20 blur-[150px] rounded-full"></div>
        </div>
        <div className="max-w-4xl mx-auto relative z-10 space-y-8">
           <span className="px-5 py-2 bg-black text-white rounded-full text-[10px] font-black uppercase tracking-[0.4em]">Loyalty Node</span>
           <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-black uppercase">
             RENTRA ONE.<br />YOUR STATUS, <span className="text-rentra-orange">UPGRADED.</span>
           </h1>
           <p className="text-lg text-black/40 font-bold uppercase tracking-widest">
             Join the elite circle of global travelers. Turn every mile into prestige.
           </p>
           <button className="px-12 py-5 bg-black text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-rentra-orange transition-all transform hover:-translate-y-1 shadow-2xl shimmer-btn">
              Join For Free
           </button>
        </div>
      </section>

      {/* TIER SECTION */}
      <section className="py-32 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
           <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
              <div className="space-y-4">
                 <h2 className="text-5xl font-black tracking-tighter uppercase leading-none">The Hierarchy <br />of <span className="text-rentra-orange">Success.</span></h2>
                 <p className="text-sm font-bold text-black/40 uppercase tracking-widest">More rentals mean better benefits. Discover your potential.</p>
              </div>
              <p className="text-xs font-black uppercase tracking-widest text-black/20">Scroll to explore tiers &rarr;</p>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {tiers.map((tier, idx) => (
                <div key={idx} className={`p-8 rounded-[2.5rem] border ${tier.color} ${tier.bg} flex flex-col group hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2`}>
                   <div className="mb-10 p-5 bg-white rounded-2xl w-fit shadow-md group-hover:bg-rentra-orange group-hover:text-white transition-colors">
                      {tier.icon}
                   </div>
                   <h3 className="text-3xl font-black uppercase tracking-tighter mb-6">{tier.name}</h3>
                   <div className="flex-1 space-y-4 mb-10">
                      {tier.perks.map((perk, pIdx) => (
                        <div key={pIdx} className="flex items-center gap-3 text-sm font-bold text-black/60 capitalize">
                           <CheckCircle2 size={16} className="text-rentra-orange" />
                           {perk}
                        </div>
                      ))}
                   </div>
                   <button className="w-full py-4 border-2 border-black/5 rounded-2xl text-[10px] font-black uppercase tracking-widest group-hover:bg-black group-hover:text-white transition-all">Select Tier</button>
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* BENEFITS GRID (Updated to Light) */}
      <section className="py-32 px-6 bg-black/5 text-black border-y border-black/5">
         <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-16">
            {categories.map((cat, i) => (
              <div key={i} className="space-y-6 group">
                 <div className="w-16 h-16 bg-white border border-black/5 rounded-2xl flex items-center justify-center text-rentra-orange group-hover:bg-rentra-orange group-hover:text-white transition-all shadow-sm">
                    {cat.icon}
                 </div>
                 <h4 className="text-2xl font-black uppercase tracking-tight">{cat.title}</h4>
                 <p className="text-black/40 text-sm font-medium leading-relaxed">{cat.desc}</p>
              </div>
            ))}
         </div>
      </section>

      {/* CTA FOOTER */}
      <section className="py-40 bg-white px-6 text-center">
         <div className="max-w-2xl mx-auto space-y-12">
            <h2 className="text-5xl md:text-6xl font-black tracking-tighter uppercase">Ready to drive <br />in the <span className="text-rentra-orange">Express Lane?</span></h2>
            <p className="text-sm font-bold text-black/40 uppercase tracking-widest leading-loose">
               No credit card required to sign up. Just a passion for premium mobility.
            </p>
            <div className="flex flex-col md:flex-row gap-6 justify-center">
               <button className="px-12 py-5 bg-black text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-rentra-orange transition-all shimmer-btn">Register Now</button>
               <button className="px-12 py-5 border-2 border-black/5 rounded-full text-xs font-black uppercase tracking-widest hover:border-black transition-all">I'm already a member</button>
            </div>
         </div>
      </section>

    </div>
  );
}
