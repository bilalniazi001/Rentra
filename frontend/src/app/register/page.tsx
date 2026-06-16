'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User, Phone, CreditCard, Eye, EyeOff, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import api from '@/lib/axios';

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    cnic: '',
    password: '',
    confirmPassword: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/register', {
        name: form.name,
        email: form.email,
        phone: form.phone,
        cnic: form.cnic,
        password: form.password,
        role: 'CUSTOMER',
      });
      setSuccess(true);
      setTimeout(() => router.push('/login'), 2500);
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <div className="text-center space-y-6">
          <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto animate-bounce">
            <CheckCircle2 size={48} className="text-emerald-500" />
          </div>
          <h1 className="text-4xl font-black uppercase tracking-tighter text-slate-900">Account Created!</h1>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row selection:bg-rentra-orange selection:text-white">

      {/* Left Brand Panel */}
      <div className="hidden md:flex md:w-1/2 bg-slate-900 relative items-center justify-center p-20 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-rentra-orange rounded-full blur-[120px] translate-x-1/2 -translate-y-1/2 animate-pulse" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-300 rounded-full blur-[100px] -translate-x-1/2 translate-y-1/2 animate-pulse" style={{ animationDelay: '1.5s' }} />
        </div>
        <div className="absolute inset-0 z-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

        <div className="relative z-10 space-y-10 max-w-lg">
          <Link href="/" className="flex items-center gap-4">
            <img src="/images/logo.png" alt="Rentra" className="w-16 h-16 object-contain brightness-0 invert" />
            <span className="text-5xl font-black tracking-tighter text-white">REN<span className="text-rentra-orange">TRA.</span></span>
          </Link>

          <div className="space-y-4">
            <h2 className="text-4xl font-black text-white uppercase tracking-tighter leading-tight">
              Join the<br /><span className="text-rentra-orange">Premium</span><br />Fleet.
            </h2>
            <p className="text-white/40 font-bold uppercase tracking-widest text-sm leading-relaxed">
              Create your account to book vehicles, track your rentals, and manage invoices — all in one place.
            </p>
          </div>

          <div className="space-y-4">
            {[
              'Browse & book premium vehicles',
              'Track booking status in real-time',
              'Download invoices & receipts',
              'Manage your payment history',
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-rentra-orange/20 flex items-center justify-center flex-shrink-0">
                  <div className="w-2 h-2 rounded-full bg-rentra-orange" />
                </div>
                <span className="text-white/60 font-bold uppercase tracking-widest text-[10px]">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Register Panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white overflow-y-auto">
        <div className="w-full max-w-md space-y-8 py-8">

          {/* Mobile header */}
          <div className="md:hidden">
            <Link href="/" className="flex items-center gap-3 mb-8">
              <img src="/images/logo.png" alt="Rentra" className="w-10 h-10 object-contain" />
              <span className="text-3xl font-black tracking-tighter text-slate-900">REN<span className="text-rentra-orange">TRA.</span></span>
            </Link>
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Create Account</h2>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
              Already have one?{' '}
              <Link href="/login" className="text-rentra-orange hover:underline">Sign In</Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</label>
              <div className="relative group">
                <User className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rentra-orange transition-colors" />
                <input
                  required type="text" placeholder="Ahmed Ali"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-11 pr-4 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/60 focus:ring-4 focus:ring-rentra-orange/10 transition-all"
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rentra-orange transition-colors" />
                <input
                  required type="email" placeholder="ahmed@example.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-11 pr-4 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/60 focus:ring-4 focus:ring-rentra-orange/10 transition-all"
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>

            {/* Phone + CNIC row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Phone</label>
                <div className="relative group">
                  <Phone className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rentra-orange transition-colors" />
                  <input
                    required type="text" placeholder="03XXXXXXXXX"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-11 pr-4 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/60 transition-all"
                    value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">CNIC</label>
                <div className="relative group">
                  <CreditCard className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rentra-orange transition-colors" />
                  <input
                    required type="text" placeholder="XXXXX-XXXXXXX-X"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-11 pr-4 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/60 transition-all"
                    value={form.cnic} onChange={e => setForm({ ...form, cnic: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Password</label>
              <div className="relative group">
                <Lock className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rentra-orange transition-colors" />
                <input
                  required type={showPassword ? 'text' : 'password'} placeholder="Min. 8 characters"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-11 pr-12 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/60 focus:ring-4 focus:ring-rentra-orange/10 transition-all"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600 transition-colors">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Confirm Password</label>
              <div className="relative group">
                <Lock className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rentra-orange transition-colors" />
                <input
                  required type="password" placeholder="Repeat password"
                  className={`w-full bg-slate-50 border rounded-2xl py-4 pl-11 pr-4 text-sm font-bold text-slate-900 outline-none focus:ring-4 transition-all ${
                    form.confirmPassword && form.password !== form.confirmPassword
                      ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                      : 'border-slate-200 focus:border-rentra-orange/60 focus:ring-rentra-orange/10'
                  }`}
                  value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                />
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 text-[10px] font-black uppercase tracking-widest">
                <AlertCircle size={16} className="flex-shrink-0" />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rentra-orange hover:shadow-lg hover:shadow-rentra-orange/20 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 flex items-center justify-center gap-3 mt-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <ArrowRight size={16} />
              )}
              {loading ? 'Creating Account...' : 'Create My Account'}
            </button>
          </form>

          <p className="text-center text-[10px] font-bold text-slate-300 uppercase tracking-widest">
            By registering, you agree to our{' '}
            <a href="#" className="text-rentra-orange hover:underline">Terms</a> and{' '}
            <a href="#" className="text-rentra-orange hover:underline">Privacy Policy</a>
          </p>
        </div>
      </div>
    </div>
  );
}
