'use client';

import React from 'react';
import Link from 'next/link';
import {
   Building2,
   Briefcase,
   CreditCard,
   ShieldCheck,
   Headphones,
   ArrowRight,
   ChevronLeft,
   ArrowLeft,
   Car,
   FileText,
   Users
} from 'lucide-react';

const BusinessPage = () => {
   const corporateFleet = [
      { title: 'Corolla Grande', type: 'Executive Sedan', img: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800' },
      { title: 'Honda Civic', type: 'Premium Performance', img: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800' },
      { title: 'Haval H6', type: 'Executive SUV', img: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800' },
   ];

   const features = [
      { title: 'Priority node access', desc: 'Guaranteed vehicle availability for your company at all major hubs.', icon: <Car /> },
      { title: 'Centralized Ledger', desc: 'One monthly consolidated invoice for all employees. Zero paperwork.', icon: <FileText /> },
      { title: 'Executive Support', desc: 'Dedicated 24/7 account manager for your corporate fleet needs.', icon: <Headphones /> },
      { title: 'Team Management', desc: 'Easily add and manage employee nodes from a single dashboard.', icon: <Users /> },
   ];

   return (
      <div className="bg-white text-black min-h-screen font-sans selection:bg-rentra-orange selection:text-white">

         {/* HEADER (Updated to White) */}
         <header className="bg-white py-6 px-6 border-b border-black/5 flex justify-between items-center text-black">
            <Link href="/" className="flex items-center gap-4 text-black/40 hover:text-black transition-colors">
               <ArrowLeft size={18} />
               <span className="text-[10px] font-black uppercase tracking-widest">Personal</span>
            </Link>
            <Link href="/" className="flex items-center gap-3 text-2xl font-black tracking-tighter uppercase hover:scale-105 transition-transform">
               <img src="/images/logo.png" alt="Rentra Logo" className="w-8 h-8 object-contain" />
               <span>RENT<span className="text-rentra-orange">RA.</span></span>
            </Link>
            <div className="w-[100px]"></div>
         </header>

         {/* HERO SECTION (Updated to White) */}
         <section className="relative h-[80vh] flex flex-col justify-center bg-white overflow-hidden pt-20">
            <div className="absolute inset-0 z-0">
               <img
                  src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2000"
                  className="w-full h-full object-cover opacity-10 grayscale"
                  alt="Business building"
               />
               <div className="absolute inset-0 bg-gradient-to-r from-white via-white/40 to-transparent"></div>
            </div>
            <div className="max-w-7xl mx-auto px-6 relative z-10 w-full">
               <div className="max-w-3xl space-y-8 animate-fade-in">
                  <span className="px-5 py-2 bg-black text-white rounded-full text-[10px] font-black uppercase tracking-[0.4em] inline-block">Enterprise Solutions</span>
                  <h1 className="text-6xl md:text-[7rem] font-black tracking-tighter leading-[0.8] text-black uppercase">
                     ELEVATE YOUR<br />
                     CORPORATE <span className="text-rentra-orange">MOBILITY.</span>
                  </h1>
                  <p className="max-w-xl text-lg text-black/40 font-bold uppercase tracking-widest leading-tight">
                     Premium fleet management node for all business sizes. Efficient, reliable, and exceptionally executive.
                  </p>
                  <Link href="/business/register">
                     <button className="px-12 py-5 bg-black text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-rentra-orange transition-all transform hover:-translate-y-1 shadow-2xl shimmer-btn mt-4">
                        Register my Business
                     </button>
                  </Link>
               </div>
            </div>
         </section>

         {/* CORPORATE FLEET SHOWCASE */}
         <section className="py-32 px-6 bg-white overflow-hidden">
            <div className="max-w-7xl mx-auto">
               <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
                  <h2 className="text-5xl font-black tracking-tighter uppercase leading-none">The Executive <br /><span className="text-rentra-orange">Signature Fleet.</span></h2>
                  <p className="text-xs font-black uppercase tracking-widest text-black/20 pb-2 border-b border-black/5">Optimized for Corporate Nodes</p>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                  {corporateFleet.map((car, idx) => (
                     <div key={idx} className="group cursor-pointer">
                        <div className="relative aspect-[16/10] bg-black/5 rounded-[3rem] overflow-hidden mb-8 border border-black/5 group-hover:shadow-2xl transition-all duration-500">
                           <img src={car.img} alt={car.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 grayscale hover:grayscale-0" />
                           <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent"></div>
                        </div>
                        <h3 className="text-3xl font-black uppercase tracking-tighter group-hover:text-rentra-orange transition-colors">{car.title}</h3>
                        <p className="text-[10px] font-black text-black/30 uppercase tracking-[0.4em]">{car.type}</p>
                     </div>
                  ))}
               </div>
            </div>
         </section>

         {/* SOLUTIONS GRID (Updated to White) */}
         <section className="py-32 px-6 bg-black/5 text-black border-y border-black/5">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
               {features.map((f, idx) => (
                  <div key={idx} className="space-y-6 group p-8 rounded-[2.5rem] bg-white border border-black/5 hover:border-rentra-orange transition-all cursor-default shadow-sm">
                     <div className="w-14 h-14 bg-black/5 border border-black/5 rounded-2xl flex items-center justify-center text-rentra-orange group-hover:scale-110 transition-transform">
                        {f.icon}
                     </div>
                     <h4 className="text-xl font-black uppercase tracking-tight">{f.title}</h4>
                     <p className="text-sm font-bold text-black/30 uppercase tracking-widest leading-relaxed">{f.desc}</p>
                  </div>
               ))}
            </div>
         </section>

         {/* STATS SECTION */}
         <section className="py-40 bg-white px-6 text-center">
            <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-20">
               {[
                  { val: '222,000+', label: 'Global Fleet Assets' },
                  { val: '10,000+', label: 'Corporate Nodes Managed' },
                  { val: '100%', label: 'Invoicing Transparency' },
               ].map((stat, i) => (
                  <div key={i} className="space-y-2">
                     <h2 className="text-6xl font-black tracking-tighter text-rentra-orange">{stat.val}</h2>
                     <p className="text-[10px] font-black uppercase tracking-[0.4em] text-black/30">{stat.label}</p>
                  </div>
               ))}
            </div>
         </section>

         {/* FINAL BUSINESS CTA */}
         <section className="py-32 px-6 bg-rentra-orange text-white text-center">
            <div className="max-w-3xl mx-auto space-y-10">
               <h2 className="text-5xl font-black uppercase tracking-tighter leading-tight">Ready to streamline your<br />Business Mobility Node?</h2>
               <p className="text-lg font-bold text-white uppercase tracking-[0.3em]">Setup your corporate account in less than 5 minutes.</p>
               <Link href="/business/register">
                  <button className="px-12 py-5 bg-black text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all transform hover:-translate-y-1 shadow-2xl shimmer-btn">
                     Get Started Now
                  </button>
               </Link>
            </div>
         </section>

      </div>
   );
};

export default BusinessPage;
