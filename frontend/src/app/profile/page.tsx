'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User, Shield, FileText, LogOut, Car, Eye, EyeOff,
  CheckCircle2, X, Camera, CalendarDays, CreditCard,
  Save, Lock, AlertTriangle, Bell
} from 'lucide-react';
import api from '@/lib/axios';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';
import FileUpload from '@/components/FileUpload';

// ── Types ──────────────────────────────────────────────────────────────────
interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  cnic: string | null;
  role: string;
  createdAt: string;
  isOnline?: boolean;
}

interface BookingStats {
  total: number;
  spent: number;
}

// ── Password strength ──────────────────────────────────────────────────────
function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: '', color: 'bg-slate-200' };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const map = [
    { score: 1, label: 'Weak', color: 'bg-rose-500' },
    { score: 2, label: 'Fair', color: 'bg-amber-500' },
    { score: 3, label: 'Good', color: 'bg-blue-500' },
    { score: 4, label: 'Strong', color: 'bg-emerald-500' },
  ];
  const entry = map.find(m => m.score === score) || map[0];
  return entry;
}

// ── Main Page ──────────────────────────────────────────────────────────────
export default function ProfilePage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'documents'>('profile');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<BookingStats>({ total: 0, spent: 0 });
  const [loading, setLoading] = useState(true);

  // Profile form
  const [profileForm, setProfileForm] = useState({ name: '', email: '', phone: '', cnic: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  // Security form
  const [secForm, setSecForm] = useState({ currentPassword: '', password: '', confirm: '' });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingSec, setSavingSec] = useState(false);

  // Documents
  const [cnicFront, setCnicFront] = useState<string[]>([]);
  const [cnicBack, setCnicBack] = useState<string[]>([]);
  const [license, setLicense] = useState<string[]>([]);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    loadData();
  }, [user, router]);

  const loadData = async () => {
    try {
      const [profileRes, bookingsRes] = await Promise.all([
        api.get(`/users/${user!.id}`),
        api.get('/bookings'),
      ]);
      const p = profileRes.data;
      setProfile(p);
      setProfileForm({
        name: p.name || '',
        email: p.email || '',
        phone: p.phone || '',
        cnic: p.cnic || '',
      });
      const bks = bookingsRes.data || [];
      const completed = bks.filter((b: any) => b.status === 'COMPLETED');
      setStats({
        total: bks.length,
        spent: completed.reduce((acc: number, b: any) => acc + parseFloat(b.totalRent || '0'), 0),
      });
    } catch {
      toast.error('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put('/auth/profile', profileForm);
      setProfile(prev => prev ? { ...prev, ...res.data.user } : null);
      toast.success('Profile updated successfully!');
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveSecurity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (secForm.password !== secForm.confirm) {
      toast.error('New passwords do not match.');
      return;
    }
    if (secForm.password.length < 8) {
      toast.error('Password must be at least 8 characters.');
      return;
    }
    setSavingSec(true);
    try {
      await api.put('/auth/profile', {
        password: secForm.password,
        currentPassword: secForm.currentPassword,
      });
      toast.success('Password updated successfully!');
      setSecForm({ currentPassword: '', password: '', confirm: '' });
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to update password.');
    } finally {
      setSavingSec(false);
    }
  };

  const strength = getPasswordStrength(secForm.password);

  const getInitials = (name: string) =>
    name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-rentra-orange selection:text-white">

      {/* ── Navbar ── */}
      <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 py-4">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 text-2xl font-black tracking-tighter text-slate-900">
            <img src="/images/logo.png" alt="Rentra" className="w-8 h-8 object-contain" />
            REN<span className="text-rentra-orange">TRA.</span>
          </Link>
          <div className="hidden md:flex items-center gap-6">
            <Link href="/fleet" className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors flex items-center gap-1.5">
              <Car size={14} /> Browse Fleet
            </Link>
            <Link href="/dashboard" className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors flex items-center gap-1.5">
              <CalendarDays size={14} /> Dashboard
            </Link>
            <button
              onClick={logout}
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-rose-500 transition-colors"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 pt-28 pb-20">

        {/* ── Header ── */}
        <div className="mb-8">
          <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
            My <span className="text-rentra-orange">Profile</span>
          </h1>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-sm mt-1">
            Manage your account settings
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

          {/* ── Sidebar ── */}
          <div className="lg:col-span-1 space-y-6">

            {/* Avatar Card */}
            <div className="bg-white border border-slate-200 rounded-[2rem] p-6 shadow-sm text-center">
              <div className="w-20 h-20 rounded-full bg-rentra-orange flex items-center justify-center text-white text-2xl font-black mx-auto mb-4">
                {loading ? '?' : getInitials(profile?.name || user.name)}
              </div>
              <p className="text-lg font-black text-slate-900 uppercase tracking-tight">
                {loading ? '...' : profile?.name}
              </p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5 truncate">
                {loading ? '...' : profile?.email}
              </p>
              <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-rentra-orange/10 text-rentra-orange rounded-full text-[9px] font-black uppercase tracking-widest border border-rentra-orange/20">
                {profile?.role || user.role}
              </div>
            </div>

            {/* Stats Card */}
            <div className="bg-white border border-slate-200 rounded-[2rem] p-6 shadow-sm space-y-4">
              <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Booking Stats</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CalendarDays size={14} className="text-slate-300" />
                    <span className="text-xs font-bold text-slate-500 uppercase">Total Bookings</span>
                  </div>
                  <span className="text-sm font-black text-slate-900">{loading ? '—' : stats.total}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard size={14} className="text-slate-300" />
                    <span className="text-xs font-bold text-slate-500 uppercase">Total Spent</span>
                  </div>
                  <span className="text-sm font-black text-rentra-orange">
                    PKR {loading ? '—' : stats.spent.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CalendarDays size={14} className="text-slate-300" />
                    <span className="text-xs font-bold text-slate-500 uppercase">Member Since</span>
                  </div>
                  <span className="text-xs font-black text-slate-700">
                    {loading || !profile ? '—' : new Date(profile.createdAt).toLocaleDateString('en-PK', { month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </div>
              {/* Account Active Badge */}
              <div className="flex items-center gap-2 px-3 py-2 bg-emerald-50 border border-emerald-100 rounded-2xl">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[9px] font-black uppercase tracking-widest text-emerald-600">Account Active</span>
              </div>
            </div>

          </div>

          {/* ── Main Content ── */}
          <div className="lg:col-span-3 space-y-6">

            {/* Tabs */}
            <div className="flex gap-1 p-1.5 bg-white border border-slate-200 rounded-2xl shadow-sm w-fit">
              {([
                { key: 'profile', label: 'Profile', icon: <User size={14} /> },
                { key: 'security', label: 'Security', icon: <Shield size={14} /> },
                { key: 'documents', label: 'Documents', icon: <FileText size={14} /> },
              ] as const).map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    activeTab === tab.key
                      ? 'bg-slate-900 text-white shadow'
                      : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>

            {/* ── Profile Tab ── */}
            {activeTab === 'profile' && (
              <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
                <div className="mb-6">
                  <h2 className="text-xl font-black uppercase tracking-tighter text-slate-900">Personal Information</h2>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Update your profile details</p>
                </div>
                <form onSubmit={handleSaveProfile} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {[
                      { label: 'Full Name', field: 'name', type: 'text', placeholder: 'Ahmed Ali', required: true },
                      { label: 'Email Address', field: 'email', type: 'email', placeholder: 'you@example.com', required: true },
                      { label: 'Phone Number', field: 'phone', type: 'text', placeholder: '03XXXXXXXXX', required: false },
                      { label: 'CNIC Number', field: 'cnic', type: 'text', placeholder: 'XXXXX-XXXXXXX-X', required: false },
                    ].map(f => (
                      <div key={f.field} className="space-y-1.5">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">{f.label}</label>
                        <input
                          required={f.required}
                          type={f.type}
                          placeholder={f.placeholder}
                          value={(profileForm as any)[f.field]}
                          onChange={e => setProfileForm({ ...profileForm, [f.field]: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 focus:ring-4 focus:ring-rentra-orange/5 transition-all"
                        />
                      </div>
                    ))}
                  </div>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="flex items-center gap-3 px-8 py-3.5 bg-rentra-orange text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-[0.99] transition-all shadow-lg shadow-rentra-orange/20 disabled:opacity-50"
                  >
                    {savingProfile
                      ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      : <Save size={14} />
                    }
                    Save Changes
                  </button>
                </form>
              </div>
            )}

            {/* ── Security Tab ── */}
            {activeTab === 'security' && (
              <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
                <div className="mb-6">
                  <h2 className="text-xl font-black uppercase tracking-tighter text-slate-900">Change Password</h2>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Keep your account secure</p>
                </div>
                <form onSubmit={handleSaveSecurity} className="space-y-5 max-w-md">
                  {/* Current Password */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Current Password</label>
                    <div className="relative">
                      <input
                        required
                        type={showCurrent ? 'text' : 'password'}
                        placeholder="Enter current password"
                        value={secForm.currentPassword}
                        onChange={e => setSecForm({ ...secForm, currentPassword: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 focus:ring-4 focus:ring-rentra-orange/5 transition-all pr-12"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrent(!showCurrent)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
                      >
                        {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* New Password */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">New Password</label>
                    <div className="relative">
                      <input
                        required
                        type={showNew ? 'text' : 'password'}
                        placeholder="Min. 8 characters"
                        value={secForm.password}
                        onChange={e => setSecForm({ ...secForm, password: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 focus:ring-4 focus:ring-rentra-orange/5 transition-all pr-12"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNew(!showNew)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
                      >
                        {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {/* Strength bar */}
                    {secForm.password && (
                      <div className="space-y-1.5 mt-2">
                        <div className="flex gap-1">
                          {[1, 2, 3, 4].map(i => (
                            <div
                              key={i}
                              className={`flex-1 h-1.5 rounded-full transition-all ${
                                i <= strength.score ? strength.color : 'bg-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                        <p className={`text-[9px] font-black uppercase tracking-widest ml-0.5 ${
                          strength.score >= 3 ? 'text-emerald-600' : strength.score >= 2 ? 'text-amber-500' : 'text-rose-500'
                        }`}>
                          {strength.label}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Confirm New Password</label>
                    <div className="relative">
                      <input
                        required
                        type={showConfirm ? 'text' : 'password'}
                        placeholder="Repeat new password"
                        value={secForm.confirm}
                        onChange={e => setSecForm({ ...secForm, confirm: e.target.value })}
                        className={`w-full bg-slate-50 border rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:ring-4 transition-all pr-12 ${
                          secForm.confirm && secForm.confirm !== secForm.password
                            ? 'border-rose-300 focus:ring-rose-50'
                            : 'border-slate-200 focus:border-rentra-orange/50 focus:ring-rentra-orange/5'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm(!showConfirm)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
                      >
                        {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {secForm.confirm && secForm.confirm !== secForm.password && (
                      <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest ml-1 flex items-center gap-1">
                        <X size={10} /> Passwords do not match
                      </p>
                    )}
                    {secForm.confirm && secForm.confirm === secForm.password && secForm.password.length >= 8 && (
                      <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest ml-1 flex items-center gap-1">
                        <CheckCircle2 size={10} /> Passwords match
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={savingSec}
                    className="flex items-center gap-3 px-8 py-3.5 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all disabled:opacity-50"
                  >
                    {savingSec
                      ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      : <Lock size={14} />
                    }
                    Update Password
                  </button>
                </form>
              </div>
            )}

            {/* ── Documents Tab ── */}
            {activeTab === 'documents' && (
              <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm space-y-8">
                <div className="mb-2">
                  <h2 className="text-xl font-black uppercase tracking-tighter text-slate-900">Identity Documents</h2>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Used for identity verification</p>
                </div>

                {/* Info banner */}
                <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-100 rounded-2xl">
                  <AlertTriangle size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-amber-700 leading-relaxed">
                    Documents are used for identity verification and are kept secure. Upload clear, readable images only.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FileUpload
                    label="CNIC Front"
                    hint="Clear photo of front side — JPG / PNG max 5MB"
                    accept="image/*"
                    endpoint="image"
                    onUpload={urls => setCnicFront(urls)}
                    existingUrls={cnicFront}
                  />
                  <FileUpload
                    label="CNIC Back"
                    hint="Clear photo of back side — JPG / PNG max 5MB"
                    accept="image/*"
                    endpoint="image"
                    onUpload={urls => setCnicBack(urls)}
                    existingUrls={cnicBack}
                  />
                </div>

                <FileUpload
                  label="Driving License (Optional)"
                  hint="Required if you plan to self-drive — JPG / PNG max 5MB"
                  accept="image/*"
                  endpoint="image"
                  onUpload={urls => setLicense(urls)}
                  existingUrls={license}
                />

                <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl">
                  <CheckCircle2 size={14} className="text-emerald-500 flex-shrink-0" />
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">
                    Documents are encrypted and stored securely. They will not be shared with third parties.
                  </p>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
