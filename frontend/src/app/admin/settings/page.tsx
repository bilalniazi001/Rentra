'use client';

import React, { useState, useEffect } from 'react';
import {
  User, Lock, Bell, Shield, Save, Eye, EyeOff,
  CheckCircle2, AlertCircle, Mail, Phone, CreditCard
} from 'lucide-react';
import api from '@/lib/axios';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

export default function SettingsPage() {
  const { user } = useAuth();

  // Profile form
  const [profile, setProfile] = useState({ name: '', email: '', phone: '', cnic: '' });
  const [profileLoading, setProfileLoading] = useState(false);

  // Password form
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Active tab
  const [tab, setTab] = useState<'profile' | 'security'>('profile');

  useEffect(() => {
    if (user) {
      // Pre-fill from auth context
      setProfile({
        name: user.name || '',
        email: user.email || '',
        phone: '',
        cnic: '',
      });
      // Fetch full profile
      api.get(`/users/${user.id}`)
        .then(res => {
          setProfile({
            name: res.data.name || '',
            email: res.data.email || '',
            phone: res.data.phone || '',
            cnic: res.data.cnic || '',
          });
        })
        .catch(() => {});
    }
  }, [user]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setProfileLoading(true);
    try {
      await api.put(`/users/${user.id}`, {
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        cnic: profile.cnic,
      });
      toast.success('Profile updated successfully.');
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to update profile.');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPass !== passwords.confirm) {
      toast.error('New passwords do not match.');
      return;
    }
    if (passwords.newPass.length < 8) {
      toast.error('Password must be at least 8 characters.');
      return;
    }
    setPasswordLoading(true);
    try {
      await api.put(`/users/${user?.id}`, {
        password: passwords.newPass,
        currentPassword: passwords.current,
      });
      toast.success('Password changed successfully.');
      setPasswords({ current: '', newPass: '', confirm: '' });
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to change password.');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-20 text-slate-900">

      {/* Header */}
      <div>
        <h1 className="text-4xl font-black tracking-tighter uppercase">
          Account <span className="text-rentra-orange">Settings</span>
        </h1>
        <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">
          Manage your profile and security preferences
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { key: 'profile', label: 'Profile', icon: <User size={14} /> },
          { key: 'security', label: 'Security', icon: <Lock size={14} /> },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as any)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              tab === t.key
                ? 'bg-slate-900 text-white shadow'
                : 'bg-white border border-slate-200 text-slate-400 hover:text-slate-900'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left — User Card */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm text-center space-y-4">
            <div className="w-20 h-20 rounded-[1.5rem] bg-rentra-orange flex items-center justify-center text-white text-3xl font-black mx-auto shadow-xl shadow-rentra-orange/20">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div>
              <p className="text-lg font-black text-slate-900">{user?.name}</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-0.5">{user?.role}</p>
            </div>
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Mail size={12} className="text-slate-300" />
                <span className="font-bold">{user?.email}</span>
              </div>
            </div>
            <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-2">
              <Shield size={14} className="text-emerald-500" />
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Account Active</span>
            </div>
          </div>
        </div>

        {/* Right — Forms */}
        <div className="lg:col-span-2">

          {/* ── Profile Tab ── */}
          {tab === 'profile' && (
            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
              <div className="flex items-center gap-4 mb-8 pb-6 border-b border-slate-100">
                <div className="w-10 h-10 bg-rentra-orange/10 rounded-xl flex items-center justify-center text-rentra-orange">
                  <User size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-black uppercase tracking-tighter text-slate-900">Profile Information</h2>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Update your personal details</p>
                </div>
              </div>

              <form onSubmit={handleProfileSave} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</label>
                    <div className="relative group">
                      <User size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rentra-orange transition-colors" />
                      <input
                        required type="text" placeholder="Your full name"
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-10 pr-4 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 focus:ring-4 focus:ring-rentra-orange/5 transition-all"
                        value={profile.name}
                        onChange={e => setProfile({ ...profile, name: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</label>
                    <div className="relative group">
                      <Mail size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rentra-orange transition-colors" />
                      <input
                        required type="email" placeholder="your@email.com"
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-10 pr-4 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 focus:ring-4 focus:ring-rentra-orange/5 transition-all"
                        value={profile.email}
                        onChange={e => setProfile({ ...profile, email: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Phone Number</label>
                    <div className="relative group">
                      <Phone size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rentra-orange transition-colors" />
                      <input
                        type="text" placeholder="03XXXXXXXXX"
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-10 pr-4 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 focus:ring-4 focus:ring-rentra-orange/5 transition-all"
                        value={profile.phone}
                        onChange={e => setProfile({ ...profile, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* CNIC */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">CNIC Number</label>
                    <div className="relative group">
                      <CreditCard size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rentra-orange transition-colors" />
                      <input
                        type="text" placeholder="XXXXX-XXXXXXX-X"
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-10 pr-4 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 focus:ring-4 focus:ring-rentra-orange/5 transition-all"
                        value={profile.cnic}
                        onChange={e => setProfile({ ...profile, cnic: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                {/* Role (read-only) */}
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Shield size={14} className="text-slate-400" />
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">System Role</p>
                      <p className="text-sm font-black text-slate-900 uppercase">{user?.role}</p>
                    </div>
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-300">Read-only</span>
                </div>

                <button
                  type="submit"
                  disabled={profileLoading}
                  className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rentra-orange transition-all shadow-lg flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {profileLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Save size={15} />
                  )}
                  {profileLoading ? 'Saving...' : 'Save Profile'}
                </button>
              </form>
            </div>
          )}

          {/* ── Security Tab ── */}
          {tab === 'security' && (
            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
              <div className="flex items-center gap-4 mb-8 pb-6 border-b border-slate-100">
                <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center text-rose-500">
                  <Lock size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-black uppercase tracking-tighter text-slate-900">Change Password</h2>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Keep your account secure</p>
                </div>
              </div>

              <form onSubmit={handlePasswordChange} className="space-y-5">

                {/* Current Password */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Current Password</label>
                  <div className="relative group">
                    <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rentra-orange transition-colors" />
                    <input
                      required type={showCurrent ? 'text' : 'password'} placeholder="Enter current password"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-10 pr-12 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 focus:ring-4 focus:ring-rentra-orange/5 transition-all"
                      value={passwords.current}
                      onChange={e => setPasswords({ ...passwords, current: e.target.value })}
                    />
                    <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600">
                      {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">New Password</label>
                  <div className="relative group">
                    <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rentra-orange transition-colors" />
                    <input
                      required type={showNew ? 'text' : 'password'} placeholder="Min. 8 characters"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-10 pr-12 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 focus:ring-4 focus:ring-rentra-orange/5 transition-all"
                      value={passwords.newPass}
                      onChange={e => setPasswords({ ...passwords, newPass: e.target.value })}
                    />
                    <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600">
                      {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {/* Password strength */}
                  {passwords.newPass && (
                    <div className="flex gap-1 mt-1">
                      {[1, 2, 3, 4].map(i => (
                        <div
                          key={i}
                          className={`h-1 flex-1 rounded-full transition-all ${
                            passwords.newPass.length >= i * 2
                              ? passwords.newPass.length >= 8 ? 'bg-emerald-500' : 'bg-amber-400'
                              : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Confirm New Password</label>
                  <div className="relative group">
                    <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rentra-orange transition-colors" />
                    <input
                      required type="password" placeholder="Repeat new password"
                      className={`w-full bg-slate-50 border rounded-2xl py-3.5 pl-10 pr-4 text-sm font-bold text-slate-900 outline-none focus:ring-4 transition-all ${
                        passwords.confirm && passwords.newPass !== passwords.confirm
                          ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                          : 'border-slate-200 focus:border-rentra-orange/50 focus:ring-rentra-orange/5'
                      }`}
                      value={passwords.confirm}
                      onChange={e => setPasswords({ ...passwords, confirm: e.target.value })}
                    />
                  </div>
                  {passwords.confirm && passwords.newPass !== passwords.confirm && (
                    <p className="text-[9px] font-black text-rose-500 ml-1 flex items-center gap-1">
                      <AlertCircle size={10} /> Passwords do not match
                    </p>
                  )}
                  {passwords.confirm && passwords.newPass === passwords.confirm && passwords.newPass.length >= 8 && (
                    <p className="text-[9px] font-black text-emerald-500 ml-1 flex items-center gap-1">
                      <CheckCircle2 size={10} /> Passwords match
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={passwordLoading || (!!passwords.confirm && passwords.newPass !== passwords.confirm)}
                  className="w-full py-4 bg-rose-500 hover:bg-rose-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {passwordLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Lock size={15} />
                  )}
                  {passwordLoading ? 'Updating...' : 'Change Password'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
