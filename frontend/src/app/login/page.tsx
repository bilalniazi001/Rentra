'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useSearchParams } from 'next/navigation';
import { Mail, Lock, ShieldCheck, AlertCircle } from 'lucide-react';

function LoginContent() {
  const { login } = useAuth();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await login(email, password, redirectTo || undefined);
    } catch (err: any) {
      setError(err.message || 'Invalid credentials. Access Denied.');
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col md:flex-row bg-white overflow-hidden">
      {/* Brand Side - Visual Context */}
      <div className="hidden md:flex md:w-1/2 relative bg-slate-50 overflow-hidden items-center justify-center p-20">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-rentra-orange rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2 animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-200 rounded-full blur-[120px] translate-x-1/2 translate-y-1/2 animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>
        
        <div className="relative z-10 space-y-8 max-w-lg">
          <div className="space-y-2">
            <h1 className="flex items-center gap-5 text-7xl font-black text-slate-900 tracking-tighter leading-none">
              <img src="/images/logo.png" alt="Rentra Logo" className="w-24 h-24 object-contain" />
              <span>REN<span className="text-rentra-orange">TRA.</span></span>
            </h1>
            <p className="text-slate-400 text-sm font-bold uppercase tracking-[0.4em] opacity-80">Enterprise Fleet OS v6.0</p>
          </div>
          
          <div className="space-y-6">
            <p className="text-2xl font-bold text-slate-800 leading-tight">
              Premium vehicle management and real-time financial intelligence.
            </p>
            <div className="flex gap-4">
              <div className="px-5 py-3 bg-white rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Active Assets</p>
                <p className="text-2xl font-black text-slate-900">4,281</p>
              </div>
              <div className="px-5 py-3 bg-white rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Live Uptime</p>
                <p className="text-2xl font-black text-rentra-orange">99.9%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative Grid */}
        <div className="absolute inset-0 z-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      </div>

      {/* Login Side - Interface */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md space-y-10">
          <div className="md:hidden mb-12">
             <h1 className="flex items-center gap-3 text-4xl font-black text-slate-900 tracking-tighter">
              <img src="/images/logo.png" alt="Rentra Logo" className="w-10 h-10 object-contain" />
              <span>REN<span className="text-rentra-orange">TRA.</span></span>
            </h1>
          </div>

          <div className="space-y-2">
            <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tight">Security Gateway</h2>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Authorized Access Only • Encrypted Session</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Fleet Identity (Email)</label>
                <div className="relative group">
                  <Mail className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-rentra-orange transition-colors" />
                  <input 
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="admin@rentra.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4.5 pl-12 pr-4 text-xs font-bold text-slate-900 outline-none ring-rentra-orange/10 focus:ring-4 focus:border-rentra-orange transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Access Token (Password)</label>
                <div className="relative group">
                  <Lock className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-rentra-orange transition-colors" />
                  <input 
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4.5 pl-12 pr-4 text-xs font-bold text-slate-900 outline-none ring-rentra-orange/10 focus:ring-4 focus:border-rentra-orange transition-all"
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 text-[10px] font-black uppercase tracking-widest animate-in slide-in-from-top-2 duration-300">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 text-white py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] shadow-xl shadow-slate-200 hover:bg-rentra-orange hover:shadow-rentra-orange/20 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
              {loading ? 'Verifying Credentials...' : 'Authenticate Access'}
            </button>
          </form>

          <div className="pt-10 border-t border-slate-100 flex justify-between items-center">
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">© 2026 Rentra Global</p>
            <div className="flex gap-4">
              <Link href="/register" className="text-[9px] font-bold text-rentra-orange uppercase hover:underline transition-colors">Create Account</Link>
              <a href="#" className="text-[9px] font-bold text-slate-400 uppercase hover:text-rentra-orange transition-colors">Technical Support</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="h-screen w-screen flex items-center justify-center bg-white">
        <div className="text-slate-400 text-xs font-black uppercase tracking-[0.5em] animate-pulse">Loading...</div>
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}
