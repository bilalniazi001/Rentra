'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Building2, 
  User, 
  Settings, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft,
  Loader2,
  Lock,
  Globe
} from 'lucide-react';

export default function BusinessRegister() {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    companyName: '',
    taxId: '',
    address: '',
    adminName: '',
    adminEmail: '',
    fleetSize: '1-5',
    region: 'Pakistan'
  });

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Mocked API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsSubmitting(false);
    setIsSuccess(true);
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6 text-center">
        <div className="max-w-xl space-y-8 animate-fade-in">
           <div className="w-24 h-24 bg-rentra-orange text-white rounded-[2rem] flex items-center justify-center mx-auto shadow-2xl shadow-rentra-orange/20 animate-bounce">
              <CheckCircle2 size={48} />
           </div>
           <h1 className="text-5xl font-black text-black tracking-tighter uppercase leading-none">WELCOME TO THE<br />BUSINESS NODE.</h1>
           <p className="text-black/40 text-[10px] font-black uppercase tracking-[0.4em]">Submission ID: RBT-{Math.floor(Math.random() * 90000) + 10000}</p>
           <p className="text-lg text-black font-bold leading-relaxed">
             Our Corporate Node managers are reviewing your application. You will receive a verification email at <strong>{formData.adminEmail}</strong> within 12 hours.
           </p>
           <Link href="/business">
             <button className="px-12 py-5 bg-black text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-rentra-orange transition-all">
                Return to Dashboard
             </button>
           </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-black font-sans selection:bg-rentra-orange selection:text-white">
      
      {/* HEADER (Updated to White) */}
      <div className="py-12 bg-white border-b border-black/5 flex justify-center text-black relative">
         <Link href="/business" className="absolute left-10 top-14 flex items-center gap-3 text-black/40 hover:text-black transition-colors">
            <ArrowLeft size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest">Quit Registration</span>
         </Link>
         <Link href="/" className="text-4xl font-black tracking-tighter uppercase">
            RENT<span className="text-rentra-orange">RA.</span>
         </Link>
      </div>

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-20 py-24 items-start">
         
         {/* LEFT: PROGRESS HUB (Updated to Light Gray) */}
         <div className="lg:col-span-5 space-y-12 bg-black/5 text-black p-12 rounded-[3.5rem] border border-black/5 sticky top-12">
            <div className="space-y-4">
               <span className="text-rentra-orange text-[10px] font-black uppercase tracking-[0.5em]">Phase {step} of 3</span>
               <h2 className="text-5xl font-black uppercase tracking-tighter leading-none">Register <br />Your Corporate <br />Identity.</h2>
            </div>
            
            <div className="space-y-10">
               {[
                 { s: 1, label: 'Company Architecture', sub: 'Entity name & tax registration', icon: <Building2 size={20} /> },
                 { s: 2, label: 'Admin Assignment', sub: 'Authorized contact person', icon: <User size={20} /> },
                 { s: 3, label: 'Node Configuration', sub: 'Fleet scaling & regional scope', icon: <Settings size={20} /> },
               ].map((item) => (
                 <div key={item.s} className={`flex gap-6 items-center transition-all ${step === item.s ? 'opacity-100 translate-x-4' : 'opacity-30'}`}>
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${step === item.s ? 'bg-black text-white' : 'bg-black/5'}`}>
                       {item.icon}
                    </div>
                    <div>
                       <h4 className="text-[11px] font-black uppercase tracking-widest">{item.label}</h4>
                       <p className="text-[10px] text-black/40 font-bold uppercase tracking-widest">{item.sub}</p>
                    </div>
                 </div>
               ))}
            </div>

            <div className="pt-10 border-t border-black/10 flex items-center gap-4 text-[11px] font-black uppercase tracking-widest text-black/30">
               <Lock size={12} className="text-rentra-orange" />
               SECURED BY RENTRA INFRASTRUCTURE
            </div>
         </div>

         {/* RIGHT: FORM MODULE */}
         <div className="lg:col-span-7 py-12">
            <form onSubmit={handleSubmit} className="space-y-12">
               
               {/* STEP 1: COMPANY */}
               {step === 1 && (
                 <div className="space-y-10 animate-fade-in">
                    <div className="grid grid-cols-1 gap-10">
                       <div className="space-y-3">
                          <label className="text-[10px] font-black uppercase tracking-widest text-black/40 px-2">Official Company Name</label>
                          <input 
                            required 
                            type="text" 
                            placeholder="e.g. Haval Pakistan Ltd" 
                            className="w-full bg-black/5 border border-black/5 rounded-2xl p-6 text-sm font-bold focus:border-rentra-orange focus:bg-white outline-none transition-all shadow-sm"
                            value={formData.companyName}
                            onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                          />
                       </div>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                          <div className="space-y-3">
                             <label className="text-[10px] font-black uppercase tracking-widest text-black/40 px-2">Tax / VAT ID</label>
                             <input 
                               required 
                               type="text" 
                               placeholder="TRN-90231-X" 
                               className="w-full bg-black/5 border border-black/5 rounded-2xl p-6 text-sm font-bold focus:border-rentra-orange outline-none transition-all shadow-sm"
                               value={formData.taxId}
                               onChange={(e) => setFormData({...formData, taxId: e.target.value})}
                             />
                          </div>
                          <div className="space-y-3">
                             <label className="text-[10px] font-black uppercase tracking-widest text-black/40 px-2">Headquarters Region</label>
                             <div className="relative">
                                <select className="w-full bg-black/5 border border-black/5 rounded-2xl p-6 text-sm font-black appearance-none outline-none focus:border-rentra-orange shadow-sm cursor-pointer">
                                   <option>Pakistan (Local Node)</option>
                                   <option>Middle East</option>
                                   <option>Europe</option>
                                </select>
                                <Globe className="absolute right-6 top-1/2 -translate-y-1/2 text-black/20" size={18} />
                             </div>
                          </div>
                       </div>
                       <div className="space-y-3">
                          <label className="text-[10px] font-black uppercase tracking-widest text-black/40 px-2">Entity Address</label>
                          <textarea 
                            required 
                            rows={3} 
                            placeholder="Full corporate registered address..." 
                            className="w-full bg-black/5 border border-black/5 rounded-2xl p-6 text-sm font-bold focus:border-rentra-orange outline-none transition-all shadow-sm"
                            value={formData.address}
                            onChange={(e) => setFormData({...formData, address: e.target.value})}
                          ></textarea>
                       </div>
                    </div>
                 </div>
               )}

               {/* STEP 2: ADMIN */}
               {step === 2 && (
                 <div className="space-y-10 animate-fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                       <div className="space-y-3">
                          <label className="text-[10px] font-black uppercase tracking-widest text-black/40 px-2">Authorized Admin Name</label>
                          <input required type="text" placeholder="John Doe" className="w-full bg-black/5 border border-black/5 rounded-2xl p-6 text-sm font-bold focus:border-rentra-orange outline-none transition-all shadow-sm" value={formData.adminName} onChange={(e) => setFormData({...formData, adminName: e.target.value})} />
                       </div>
                       <div className="space-y-3">
                          <label className="text-[10px] font-black uppercase tracking-widest text-black/40 px-2">Corporate Email Node</label>
                          <input required type="email" placeholder="admin@company.com" className="w-full bg-black/5 border border-black/5 rounded-2xl p-6 text-sm font-bold focus:border-rentra-orange outline-none transition-all shadow-sm" value={formData.adminEmail} onChange={(e) => setFormData({...formData, adminEmail: e.target.value})} />
                       </div>
                    </div>
                    <div className="p-8 bg-black/5 rounded-[2.5rem] border border-black/5 border-dashed space-y-4">
                       <h4 className="text-[11px] font-black uppercase tracking-widest text-rentra-orange">Authorisation Note</h4>
                       <p className="text-xs font-bold text-black/50 leading-relaxed uppercase">By proceeding, you verify that you are authorized to create a corporate node for this entity. All data is handled according to Rentra Business Privacy Protocols.</p>
                    </div>
                 </div>
               )}

               {/* STEP 3: CONFIG */}
               {step === 3 && (
                 <div className="space-y-10 animate-fade-in">
                    <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-black/40 px-2">Estimated Fleet Scaling</label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                           {['1-5', '6-20', '21-50', '50+'].map(size => (
                             <button
                               key={size}
                               type="button"
                               onClick={() => setFormData({...formData, fleetSize: size})}
                               className={`p-6 rounded-2xl border transition-all text-xs font-black ${formData.fleetSize === size ? 'bg-black text-white border-black' : 'bg-white border-black/10 text-black/40 hover:border-black'}`}
                             >
                               {size} Vehicles
                             </button>
                           ))}
                        </div>
                    </div>
                    <div className="space-y-6">
                       <label className="flex items-center gap-4 cursor-pointer group">
                          <input type="checkbox" required className="w-5 h-5 rounded border-black/10 text-rentra-orange" />
                          <span className="text-[10px] font-black uppercase tracking-widest text-black/50 group-hover:text-black">I agree to the Corporate Membership Terms & Conditions.</span>
                       </label>
                       <label className="flex items-center gap-4 cursor-pointer group">
                          <input type="checkbox" className="w-5 h-5 rounded border-black/10 text-rentra-orange" />
                          <span className="text-[10px] font-black uppercase tracking-widest text-black/50 group-hover:text-black">Subscribe to Business Market Trends & Rewards.</span>
                       </label>
                    </div>
                 </div>
               )}

               {/* NAVIGATION */}
               <div className="flex items-center justify-between pt-12 border-t border-black/5">
                  {step > 1 ? (
                    <button type="button" onClick={prevStep} className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-black/40 hover:text-black transition-colors">
                       <ArrowLeft size={16} /> Previous Node
                    </button>
                  ) : <div></div>}

                  {step < 3 ? (
                    <button type="button" onClick={nextStep} className="px-10 py-5 bg-black text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-rentra-orange hover:shadow-2xl transition-all shimmer-btn flex items-center gap-4">
                       Deploy Next 
                       <ArrowRight size={18} />
                    </button>
                  ) : (
                    <button type="submit" disabled={isSubmitting} className="px-10 py-5 bg-rentra-orange text-white rounded-full text-xs font-black uppercase tracking-widest hover:scale-105 transition-all shadow-2xl shadow-rentra-orange/20 shimmer-btn flex items-center gap-4 disabled:bg-rentra-orange/50">
                       {isSubmitting ? (
                         <><Loader2 className="animate-spin" size={18} /> Processing...</>
                       ) : (
                         <>Finalize Registry <CheckCircle2 size={18} /></>
                       )}
                    </button>
                  )}
               </div>

            </form>
         </div>
      </div>
    </div>
  );
}
