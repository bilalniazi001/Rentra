'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
   Car, ArrowRight, Zap, ShieldCheck, Headphones,
   Menu, X, Percent, Mail, HelpCircle, Phone,
   LayoutDashboard, LogOut
} from 'lucide-react';
import BookingWidget from '@/components/Booking/BookingWidget';

export default function HomePage() {
   const { user, logout } = useAuth();
   const [isScrolled, setIsScrolled] = useState(false);
   const [widgetSticky, setWidgetSticky] = useState(false);
   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
   const [activeTab, setActiveTab] = useState('Cars');

   useEffect(() => {
      const handleScroll = () => {
         const scrollPos = window.scrollY;
         setIsScrolled(scrollPos > 40);
         setWidgetSticky(scrollPos > 550);
      };
      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
   }, []);

   // Role-based portal link
   const portalLink = () => {
      if (!user) return null;
      if (['ADMIN', 'HR'].includes(user.role)) return { href: '/admin/dashboard', label: 'Admin Panel' };
      if (user.role === 'DRIVER') return { href: '/driver', label: 'My Trips' };
      if (user.role === 'OWNER') return { href: '/owner', label: 'Owner Portal' };
      return { href: '/dashboard', label: 'My Dashboard' };
   };
   const portal = portalLink();

   useEffect(() => {
      const handleScroll = () => {
         const scrollPos = window.scrollY;
         setIsScrolled(scrollPos > 40);
         setWidgetSticky(scrollPos > 550);
      };
      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
   }, []);

   return (
      <div className="bg-white text-black font-sans selection:bg-rentra-orange selection:text-white overflow-x-hidden">

         {/* SECTION 1: STICKY NAVBAR (Updated to White Theme) */}
         <nav className={`fixed top-0 w-full z-[1000] transition-all duration-500 ${isScrolled ? 'bg-white/90 backdrop-blur-md py-4 border-b border-black/5 shadow-sm' : 'bg-transparent py-8'}`}>
            <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
               <div className="flex items-center gap-12">
                  <Link href="/" className="flex items-center gap-3 text-3xl font-black tracking-tighter text-black uppercase hover:scale-105 transition-transform">
                     <img src="/images/logo.png" alt="Rentra Logo" className="w-10 h-10 object-contain" />
                     <span>RENT<span className="text-rentra-orange">RA.</span></span>
                  </Link>

                  <ul className="hidden lg:flex items-center gap-8 text-[11px] font-black uppercase tracking-widest text-black/50">
                     {[
                        { label: 'Fleet', href: '/fleet' },
                        { label: 'Rewards', href: '/rewards' },
                        { label: 'Business', href: '/business' },
                        { label: 'App', href: '/app' }
                     ].map((item) => (
                        <li key={item.label} className="hover:text-black transition-colors cursor-pointer relative group">
                           <Link href={item.href}>{item.label}</Link>
                           <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-rentra-orange group-hover:w-full transition-all"></div>
                        </li>
                     ))}
                  </ul>
               </div>

               <div className="flex items-center gap-6">
                  {user ? (
                     // Logged-in user — show portal link + user pill + logout
                     <>
                        {portal && (
                           <Link href={portal.href} className="hidden md:flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-black/60 hover:text-black transition-colors">
                              <LayoutDashboard size={14} /> {portal.label}
                           </Link>
                        )}
                        <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-black/5 rounded-full border border-black/10">
                           <div className="w-6 h-6 rounded-full bg-rentra-orange flex items-center justify-center text-white text-[10px] font-black">
                              {user.name.charAt(0).toUpperCase()}
                           </div>
                           <span className="text-[11px] font-black text-black/70 uppercase tracking-widest max-w-[100px] truncate">
                              {user.name.split(' ')[0]}
                           </span>
                        </div>
                        <button
                           onClick={logout}
                           className="hidden md:flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-black/30 hover:text-rose-500 transition-colors"
                        >
                           <LogOut size={13} /> Out
                        </button>
                     </>
                  ) : (
                     // Guest — show Login + Register
                     <>
                        <Link href="/login" className="hidden md:block text-[11px] font-black uppercase tracking-widest text-black/40 hover:text-black transition-colors">
                           Login
                        </Link>
                        <Link href="/register" className="hidden md:block text-[11px] font-black uppercase tracking-widest text-black/40 hover:text-black transition-colors">
                           Register
                        </Link>
                     </>
                  )}
                  <Link href="/fleet">
                     <button className="px-8 py-3.5 bg-rentra-orange rounded-full text-[11px] font-black uppercase tracking-widest text-white hover:scale-105 transition-all shadow-lg shadow-rentra-orange/20 shimmer-btn">
                        Book Now
                     </button>
                  </Link>
                  <button className="lg:hidden text-black" onClick={() => setMobileMenuOpen(true)}>
                     <Menu size={24} />
                  </button>
               </div>
            </div>
         </nav>

         {/* MOBILE MENU */}
         <div className={`fixed inset-0 bg-white z-[2000] transition-transform duration-500 transform ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
            <div className="p-8 flex justify-between items-center text-black">
               <Link href="/" className="flex items-center gap-2 text-2xl font-black tracking-tighter uppercase">
                  <img src="/images/logo.png" alt="Rentra Logo" className="w-8 h-8 object-contain" />
                  <span>RENT<span className="text-rentra-orange">RA.</span></span>
               </Link>
               <button onClick={() => setMobileMenuOpen(false)}><X size={32} /></button>
            </div>
            <ul className="p-8 space-y-8 text-4xl font-black uppercase tracking-tighter text-black">
               <Link href="/fleet" onClick={() => setMobileMenuOpen(false)}><li className="hover:text-rentra-orange">Fleet</li></Link>
               <Link href="/rewards" onClick={() => setMobileMenuOpen(false)}><li className="hover:text-rentra-orange">Rewards</li></Link>
               <Link href="/business" onClick={() => setMobileMenuOpen(false)}><li className="hover:text-rentra-orange">Business</li></Link>
               <Link href="/app" onClick={() => setMobileMenuOpen(false)}><li className="hover:text-rentra-orange">App</li></Link>
            </ul>
         </div>

         {/* SECTION 2: HERO (Updated to White Theme) */}
         <section className="pt-32 pb-12 bg-white px-6">
            <div className="max-w-7xl mx-auto relative group">
               {/* Main Hero Container (Card Style) */}
               <div className="relative min-h-[750px] py-20 w-full bg-black/5 rounded-[4rem] overflow-hidden border border-black/5 shadow-2xl flex items-center">
                  <img
                     src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1600&q=80"
                     className="absolute inset-0 w-full h-full object-cover grayscale opacity-80 group-hover:scale-105 transition-transform duration-1000"
                     alt="Hero background car"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-white via-white/40 to-transparent p-12 md:p-24 flex flex-col justify-center items-start relative z-10 w-full">
                     <div className={`transition-all duration-300 w-full mb-12 transform ${widgetSticky ? 'opacity-0 -translate-y-4' : 'opacity-100 translate-y-0'}`}>
                        <BookingWidget activeTab={activeTab} setActiveTab={setActiveTab} />
                     </div>

                     <div className="space-y-6 animate-fade-in max-w-2xl text-left">
                        <span className="px-5 py-2 bg-black/5 border border-black/5 rounded-full text-[10px] font-black uppercase tracking-[0.4em] text-rentra-orange inline-block">Premium Global Mobility</span>
                        <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-[0.9] text-black uppercase">
                           DRIVE FIRST<br />
                           CLASS. PAY<br />
                           <span className="text-rentra-orange">ECONOMY.</span>
                        </h1>
                        <p className="max-w-lg text-sm md:text-md text-black/60 font-bold uppercase tracking-[0.2em] leading-tight mt-6">
                           Experience excellence. Over 222,000 premium vehicles, expertly maintained for your journey.
                        </p>
                        <div className="pt-8 w-fit">
                           <Link href="/fleet">
                              <button className="px-12 py-5 bg-black text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-rentra-orange transition-all transform hover:-translate-y-1 shadow-2xl flex items-center gap-4 group shimmer-btn">
                                 Explore Fleet & Book
                                 <ArrowRight className="group-hover:translate-x-2 transition-transform" size={20} />
                              </button>
                           </Link>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         </section>

         {/* FLOATING STICKY WIDGET */}
         <div className={`fixed top-16 left-0 w-full z-[900] transition-all duration-500 transform ${widgetSticky ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'}`}>
            <div className="bg-white border-b border-black/5 shadow-2xl py-3 mt-1">
               <div className="max-w-7xl mx-auto px-6">
                  <BookingWidget compact activeTab={activeTab} setActiveTab={setActiveTab} />
               </div>
            </div>
         </div>

         {/* SECTION 3: FEATURES STRIP */}
         <section className="bg-white text-black py-16 border-b border-black/5">
            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-16">
               {[
                  { title: 'Best price guaranteed', desc: 'Rent premium with the best price', icon: <Zap size={22} className="text-rentra-orange" /> },
                  { title: 'Distinctive fleet', desc: 'From elegant sedans to premium SUVs', icon: <Car size={22} className="text-rentra-orange" /> },
                  { title: 'Exceptional service', desc: 'Stress-free, trustworthy, no hidden costs', icon: <ShieldCheck size={22} className="text-rentra-orange" /> },
               ].map((f, i) => (
                  <div key={i} className="flex gap-6 items-start group cursor-default">
                     <div className="w-14 h-14 bg-black/[0.03] rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform flex-shrink-0">
                        {f.icon}
                     </div>
                     <div>
                        <h3 className="text-[12px] font-black uppercase tracking-widest mb-2">{f.title}</h3>
                        <p className="text-xs text-black/40 font-bold tracking-tight uppercase leading-relaxed">{f.desc}</p>
                     </div>
                  </div>
               ))}
            </div>
         </section>

         {/* SECTION 4: REWARDS PROMO (Light Version) */}
         <section className="py-24 bg-white px-6">
            <div className="max-w-7xl mx-auto">
               <div className="relative h-[550px] w-full bg-black/5 rounded-[4rem] overflow-hidden group border border-black/5">
                  <img
                     src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1600&q=80"
                     className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-1000 grayscale hover:grayscale-0"
                     alt="Rewards background"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/50 to-transparent p-12 md:p-24 flex flex-col justify-center items-start">
                     <span className="px-5 py-2 bg-rentra-orange text-white rounded-full text-[10px] font-black uppercase tracking-[0.4em] mb-6">Loyalty Program</span>
                     <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-4 leading-none text-black">
                        RENTRA ONE:<br />UPGRADE YOUR<br /><span className="text-rentra-orange">DRIVE.</span>
                     </h2>
                     <p className="max-w-md text-sm font-bold uppercase tracking-widest text-black/60 mb-10 leading-relaxed">
                        Join RENTRA ONE now for free and unlock priority service, exclusive node benefits, and premium status upgrades.
                     </p>
                     <Link href="/rewards">
                        <button className="px-12 py-5 bg-black text-white rounded-full text-[11px] font-black uppercase tracking-widest hover:bg-rentra-orange transition-all transform hover:-translate-y-1 shadow-2xl shimmer-btn uppercase">
                           Learn More & Join
                        </button>
                     </Link>
                  </div>
               </div>
            </div>
         </section>

         {/* SECTION 5: OFFERS GRID (Lightened Backgrounds) */}
         <section className="py-24 bg-white px-6">
            <div className="max-w-7xl mx-auto space-y-12">
               <h2 className="text-4xl font-black uppercase tracking-tighter">Exclusive <span className="text-rentra-orange">Offers.</span></h2>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  {/* Offer 1 */}
                  <div className="relative h-[480px] bg-black/5 rounded-[4rem] overflow-hidden group border border-black/5">
                     <img
                        src="https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&w=1000"
                        className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-1000 grayscale hover:grayscale-0"
                        alt="Haval GWM Offer"
                     />
                     <div className="absolute inset-0 p-12 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/20 to-transparent">
                        <span className="text-[10px] font-black text-white/50 border border-white/10 px-4 py-2 rounded-full w-fit mb-4 bg-white/10 backdrop-blur-sm">UP TO 15% DISCOUNT</span>
                        <h3 className="text-4xl font-black uppercase tracking-tight mb-2 text-white leading-none">START YOUR WEEK <br />IN STYLE</h3>
                        <p className="text-[10px] font-black text-white/60 uppercase tracking-widest mb-8 leading-relaxed">Experience the Haval GWM Node.<br />Save on mid-week rentals with our node rewards.</p>
                        <Link href="/fleet"><button className="px-10 py-4 bg-white text-black rounded-full text-[10px] font-black uppercase tracking-widest w-fit hover:bg-rentra-orange hover:text-white transition-all transform hover:-translate-y-1 shimmer-btn">Book Now</button></Link>
                     </div>
                  </div>
                  {/* Offer 2 */}
                  <div className="relative h-[480px] bg-black/5 rounded-[4rem] overflow-hidden group border border-black/5">
                     <img
                        src="https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000"
                        className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-1000 grayscale hover:grayscale-0"
                        alt="Honda Civic Offer"
                     />
                     <div className="absolute inset-0 p-12 flex flex-col justify-end bg-gradient-to-t from-white/95 via-white/20 to-transparent">
                        <span className="text-[10px] font-black text-black/50 border border-black/10 px-4 py-2 rounded-full w-fit mb-4 bg-white/80">LOCAL LUXURY</span>
                        <h3 className="text-4xl font-black uppercase tracking-tight mb-2 text-black leading-none">SAVOUR THE <br />HIGHER CLASS</h3>
                        <p className="text-[10px] font-black text-black/40 uppercase tracking-widest mb-8 leading-relaxed">Book the all-new Honda Civic.<br />Premium experience at economy price points.</p>
                        <Link href="/fleet"><button className="px-10 py-4 bg-black text-white rounded-full text-[10px] font-black uppercase tracking-widest w-fit hover:bg-rentra-orange transition-all transform hover:-translate-y-1 shimmer-btn">Book Now</button></Link>
                     </div>
                  </div>
               </div>
            </div>
         </section>

         {/* SECTION 6: APP & BUSINESS MODULES (Pure White Theme) */}
         <section className="py-24 bg-white px-6">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10">
               <div className="relative h-[550px] bg-white rounded-[4rem] overflow-hidden group border border-black/5 shadow-sm">
                  <img
                     src="https://images.unsplash.com/photo-1556155092-490a1ba16284?auto=format&fit=crop&w=1000"
                     className="absolute inset-0 w-full h-full object-cover opacity-10 transition-transform duration-1000 group-hover:scale-110 grayscale"
                     alt="App promo"
                  />
                  <div className="absolute inset-0 p-16 flex flex-col justify-center items-start text-black">
                     <span className="w-16 h-1 bg-rentra-orange rounded-full mb-8"></span>
                     <h3 className="text-4xl font-black uppercase tracking-tight mb-6 leading-none">BOOK AND MANAGE<br />RENTALS ON THE GO.</h3>
                     <p className="text-[11px] font-black text-black/40 uppercase tracking-widest mb-10 leading-relaxed max-w-sm">
                        Download the RENTRA app for seamless mobility control, digital keys, and automated invoicing nodes.
                     </p>
                     <Link href="/app" className="flex items-center gap-4 text-xs font-black uppercase tracking-widest group/btn border-b-2 border-rentra-orange pb-2 hover:gap-6 transition-all">
                        Download APP <ArrowRight size={18} />
                     </Link>
                  </div>
               </div>
               <div className="relative h-[550px] bg-black text-white rounded-[4rem] overflow-hidden group border border-black/5 shadow-2xl">
                  <img
                     src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000"
                     className="absolute inset-0 w-full h-full object-cover opacity-50 transition-transform duration-1000 group-hover:scale-110 grayscale"
                     alt="Business promo"
                  />
                  <div className="absolute inset-0 p-16 flex flex-col justify-center items-start">
                     <span className="px-4 py-1.5 border border-white/20 rounded-full text-[9px] font-black uppercase mb-8">Executive Node</span>
                     <h3 className="text-4xl font-black uppercase tracking-tight mb-6 leading-none">BUSINESS TRAVEL<br />IN FULL CONTROL.</h3>
                     <p className="text-[11px] font-black text-white/40 uppercase tracking-widest mb-10 leading-relaxed max-w-sm">
                        Corporate fleet solutions, priority support, and centralized ledger invoicing for your entire company.
                     </p>
                     <Link href="/business" className="flex items-center gap-4 text-xs font-black uppercase tracking-widest group/btn border-b-2 border-rentra-orange pb-2 hover:gap-6 transition-all">
                        Register Business <ArrowRight size={18} />
                     </Link>
                  </div>
               </div>
            </div>
         </section>

         {/* SECTION 7: TESTIMONIAL (Light Version) */}
         <section className="relative h-[650px] w-full flex items-center justify-center overflow-hidden bg-white">
            <div className="absolute inset-0 opacity-5">
               <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,black_1px,transparent_1px)] bg-[size:30px_30px]"></div>
            </div>
            <div className="relative z-10 max-w-5xl mx-auto px-6 text-center text-black space-y-12 animate-fade-in">
               <span className="text-6xl text-rentra-orange/20 font-serif">"</span>
               <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-tight text-black max-w-4xl mx-auto">
                  RENTRA is the only companion Node I trust. Seriously... they've turned me into a <span className="text-rentra-orange">lifelong client.</span>
               </h2>
               <div className="w-16 h-1 bg-rentra-orange mx-auto rounded-full"></div>
               <p className="text-[11px] font-black uppercase tracking-[0.6em] text-black/30">— P., Lahore Executive Traveler</p>
            </div>
         </section>

         {/* SECTION 8: MORE RENTRA (Added New Component) */}
         <section className="py-32 bg-black/5 px-6 border-y border-black/5">
            <div className="max-w-7xl mx-auto space-y-20">
               <h2 className="text-5xl font-black uppercase tracking-tighter">More <span className="text-rentra-orange">Rentra.</span></h2>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
                  <div className="space-y-6">
                     <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-lg"><Phone className="text-rentra-orange" size={24} /></div>
                     <h4 className="text-xl font-black uppercase">24/7 Support</h4>
                     <p className="text-sm font-bold text-black/40 uppercase leading-relaxed tracking-widest">Our executive support nodes are always operational to assist your journey.</p>
                     <button className="text-[10px] font-black uppercase tracking-widest border-b border-black pb-1">Contact Support</button>
                  </div>
                  <div className="space-y-6">
                     <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-lg"><Mail className="text-rentra-orange" size={24} /></div>
                     <h4 className="text-xl font-black uppercase">Newsletter</h4>
                     <p className="text-sm font-bold text-black/40 uppercase leading-relaxed tracking-widest">Stay updated with the latest fleet additions and exclusive midweek rewards.</p>
                     <button className="text-[10px] font-black uppercase tracking-widest border-b border-black pb-1">Subscribe Now</button>
                  </div>
                  <div className="space-y-6">
                     <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-lg"><HelpCircle className="text-rentra-orange" size={24} /></div>
                     <h4 className="text-xl font-black uppercase">Travel Guide</h4>
                     <p className="text-sm font-bold text-black/40 uppercase leading-relaxed tracking-widest">Discover regional travel tips, hub locations, and fleet performance guides.</p>
                     <button className="text-[10px] font-black uppercase tracking-widest border-b border-black pb-1">Read the Magazine</button>
                  </div>
               </div>
            </div>
         </section>

         {/* SECTION 9: LOCATION REGISTRY */}
         <section className="py-32 bg-white px-6">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-20">
               <div className="lg:w-1/3 space-y-8">
                  <h2 className="text-5xl font-[1000] uppercase tracking-tighter leading-[0.85]">
                     DRIVE FIRST<br /><span className="text-rentra-orange">CLASS.</span><br />PAY ECONOMY.
                  </h2>
                  <p className="text-sm font-bold text-black/40 uppercase tracking-widest leading-loose">
                     Premium vehicles without premium prices. We have hundreds of well-maintained assets in our fleet including Corolla Grande, Honda Civic & Haval.
                  </p>
                  <button className="text-[11px] font-black uppercase tracking-widest text-black border-b-2 border-rentra-orange pb-2 hover:translate-x-2 transition-transform">Airport Car Rental Worldwide</button>
               </div>
               <div className="lg:w-2/3">
                  <div className="flex flex-wrap gap-4 mb-12 border-b border-black/5 pb-6 overflow-x-auto no-scrollbar">
                     {['Local Hubs', 'Nearby Cities', 'Regional', 'Business Nodes'].map((tab, i) => (
                        <button key={i} className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${i === 0 ? 'bg-black text-white' : 'hover:bg-black/5'}`}>
                           {tab}
                        </button>
                     ))}
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-12">
                     {[
                        'Lahore Airport (LHE)', 'Karachi (KHI)', 'Islamabad (ISB)', 'Faisalabad (FSD)',
                        'Sialkot (SKT)', 'Multan (MUX)', 'Peshawar (PEW)', 'Quetta (UET)',
                        'Gwadar (GWD)', 'Murree (MUR)', 'Abbottabad', 'Swat (SAW)'
                     ].map((loc, i) => (
                        <a key={i} href="#" className="text-xs font-bold text-black/40 hover:text-rentra-orange transition-colors">
                           {loc}
                        </a>
                     ))}
                  </div>
               </div>
            </div>
         </section>

         {/* FOOTER IS HANDLED BY LAYOUT WRAPPER */}
      </div>
   );
}
