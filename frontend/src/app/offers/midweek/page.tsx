'use client';

import React from 'react';
import Link from 'next/link';
import {
   Percent,
   Calendar,
   Clock,
   ChevronRight,
   ArrowLeft,
   Info,
   Car
} from 'lucide-react';
import BookingWidget from '@/components/Booking/BookingWidget';

export default function MidweekOfferPage() {
   return (
      <div className="bg-white text-black min-h-screen font-sans selection:bg-rentra-orange selection:text-white">

         {/* NAVBAR (Updated to White) */}
         <header className="bg-white py-6 px-6 border-b border-black/5">
            <div className="max-w-7xl mx-auto flex justify-between items-center text-black">
               <Link href="/" className="flex items-center gap-4 text-black/40 hover:text-black transition-colors">
                  <ArrowLeft size={20} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Back to Home</span>
               </Link>
               <Link href="/" className="text-2xl font-black tracking-tighter text-black uppercase">
                  RENT<span className="text-rentra-orange">RA.</span>
               </Link>
               <div className="w-[100px]"></div> {/* Spacer */}
            </div>
         </header>

         {/* HERO SECTION (Light/Overlay) */}
         <section className="relative h-[650px] bg-white overflow-hidden flex items-center">
            <div className="absolute inset-0 z-0">
               <img
                  src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1600&q=80"
                  className="w-full h-full object-cover grayscale opacity-20"
                  alt="Haval / Premium car midweek offer"
               />
               <div className="absolute inset-0 bg-gradient-to-r from-white via-white/20 to-transparent"></div>
            </div>

            <div className="max-w-7xl mx-auto px-6 relative z-10 w-full">
               <div className="max-w-3xl space-y-8 animate-fade-in">
                  <div className="flex items-center gap-4 text-rentra-orange">
                     <div className="w-14 h-14 bg-rentra-orange text-white rounded-2xl flex items-center justify-center shadow-lg shadow-rentra-orange/20">
                        <Percent size={28} />
                     </div>
                     <span className="text-[12px] font-[1000] uppercase tracking-[0.4em] bg-black/5 px-4 py-1.5 rounded-full">Midweek Special Offer</span>
                  </div>
                  <h1 className="text-6xl md:text-8xl font-black text-black uppercase tracking-tighter leading-[0.85]">
                     SAVE 15% ON <br />MIDWEEK <span className="text-rentra-orange">RENTALS.</span>
                  </h1>
                  <p className="text-black/40 text-xl font-bold uppercase tracking-widest leading-tight max-w-xl">
                     Drive premium every Tuesday to Thursday. Excellence has never been more accessible.
                  </p>
               </div>
            </div>
         </section>

         {/* BOOKING WIDGET (Updated Layout) */}
         <section className="relative z-20 -mt-24 px-6 mb-32">
            <div className="max-w-7xl mx-auto">
               <div className="bg-white p-10 rounded-[3.5rem] shadow-2xl border border-black/5">
                  <div className="flex flex-col items-center gap-2 mb-10">
                     <span className="w-12 h-1 bg-rentra-orange rounded-full"></span>
                     <h3 className="text-black text-xl font-black uppercase tracking-widest text-center mt-2">Select midweek nodes</h3>
                  </div>
                  <BookingWidget activeTab="Cars" setActiveTab={() => { }} />
               </div>
            </div>
         </section>

         {/* DETAILS SECTION */}
         <section className="py-24 px-6 bg-white overflow-hidden border-b border-black/5">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
               <div className="space-y-12">
                  <div className="space-y-4">
                     <h2 className="text-5xl font-black uppercase tracking-tighter">Conditions <span className="text-rentra-orange text-transparent bg-clip-text bg-gradient-to-r from-rentra-orange to-orange-400">Node Rules.</span></h2>
                     <p className="text-sm font-bold text-black/40 uppercase tracking-widest leading-loose">
                        The midweek special is designed for business and leisure nodes traveling between Tuesday 00:00 and Thursday 23:59.
                     </p>
                  </div>

                  <div className="space-y-10">
                     {[
                        { label: 'Booking Period', desc: 'Valid for all bookings made 7 days in advance.', icon: <Calendar /> },
                        { label: 'Fleet Access', desc: 'Available for Honda Civic, Corolla Grande and Haval models.', icon: <Car /> },
                        { label: 'Return Policy', desc: 'Must be returned by Thursday midnight for full discount.', icon: <Clock /> },
                     ].map((item, i) => (
                        <div key={i} className="flex gap-8 items-start group">
                           <div className="w-12 h-12 bg-black/5 rounded-2xl flex items-center justify-center text-rentra-orange group-hover:bg-black group-hover:text-white transition-all shadow-sm">
                              {item.icon}
                           </div>
                           <div>
                              <h4 className="text-[12px] font-black uppercase tracking-widest mb-1">{item.label}</h4>
                              <p className="text-[11px] font-bold text-black/30 uppercase leading-snug tracking-wider">{item.desc}</p>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>

               <div className="relative">
                  <div className="absolute -inset-20 bg-rentra-orange/5 blur-[120px] rounded-full"></div>
                  <div className="relative z-10 p-2 bg-black/5 rounded-[4rem] group border border-black/5">
                     <img
                        src="https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000"
                        alt="Honda Civic Premium"
                        className="w-full h-auto rounded-[3.8rem] shadow-2xl grayscale hover:grayscale-0 transition-all duration-1000"
                     />
                  </div>
               </div>
            </div>
         </section>

         {/* MORE OFFERS (Updated to White) */}
         <section className="py-32 bg-black/5 px-6">
            <div className="max-w-7xl mx-auto text-center space-y-20">
               <h2 className="text-black text-5xl font-black uppercase tracking-tighter">Explore <span className="text-rentra-orange">More Deals.</span></h2>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                  {[
                     { title: 'Weekend Rush', desc: '20% Off Weekend' },
                     { title: 'Subscription', desc: 'Flat monthly nodes' },
                     { title: 'Airport Special', desc: 'Free LHE pick-up' },
                  ].map((offer, i) => (
                     <div key={i} className="p-12 bg-white border border-black/5 rounded-[3.5rem] hover:shadow-2xl hover:border-rentra-orange/20 transition-all cursor-pointer group flex flex-col items-center justify-center space-y-4">
                        <h4 className="text-black text-2xl font-black uppercase tracking-tight">{offer.title}</h4>
                        <span className="w-12 h-1 bg-black/5 rounded-full group-hover:bg-rentra-orange transition-colors"></span>
                        <p className="text-rentra-orange text-[11px] font-black uppercase tracking-[0.4em]">{offer.desc}</p>
                     </div>
                  ))}
               </div>
            </div>
         </section>

      </div>
   );
}
