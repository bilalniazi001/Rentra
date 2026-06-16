'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Bell, Search, User as UserIcon, Power, CheckCheck, X, Info, CheckCircle2, AlertTriangle, Zap } from 'lucide-react';
import api from '@/lib/axios';
import Link from 'next/link';

interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

const TYPE_STYLES: Record<string, { icon: React.ReactNode; color: string; bg: string }> = {
  SUCCESS: { icon: <CheckCircle2 size={14} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  INFO:    { icon: <Info size={14} />,         color: 'text-blue-600',    bg: 'bg-blue-50'    },
  WARNING: { icon: <AlertTriangle size={14} />, color: 'text-amber-600',  bg: 'bg-amber-50'   },
  ALERT:   { icon: <Zap size={14} />,          color: 'text-rose-600',    bg: 'bg-rose-50'    },
};

const TopBar = () => {
  const { user, logout } = useAuth();
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications);
      setUnreadCount(res.data.unreadCount);
    } catch {
      // silent fail
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll every 30 seconds for new notifications
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  // Close on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch { /* silent */ }
  };

  const handleMarkRead = async (id: number) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch { /* silent */ }
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <header className="h-24 bg-white border-b border-slate-200 px-10 flex items-center justify-between sticky top-0 z-30">
      {/* Left */}
      <div className="flex items-center gap-12">
        <div className="flex items-center gap-4">
          <div className="w-1.5 h-6 bg-rentra-orange rounded-full" />
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase">
              System <span className="text-rentra-orange">Node</span>
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">
                {user?.role || 'Guest'} Protocol Active
              </span>
            </div>
          </div>
        </div>

        <div className="hidden lg:flex items-center relative group">
          <Search className="w-4 h-4 absolute left-5 text-slate-300 group-focus-within:text-rentra-orange transition-colors" />
          <input
            type="text"
            placeholder="Global Search Index..."
            className="bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-14 pr-6 text-[11px] font-bold text-slate-700 outline-none focus:ring-4 focus:ring-rentra-orange/20 focus:border-rentra-orange/40 w-80 transition-all"
          />
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-8">

        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-all border border-slate-200"
          >
            <Bell className={`w-5 h-5 ${unreadCount > 0 ? 'text-rentra-orange' : 'text-slate-400'}`} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-rentra-orange text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Dropdown */}
          {notifOpen && (
            <div className="absolute right-0 top-full mt-3 w-96 bg-white border border-slate-200 rounded-3xl shadow-2xl shadow-slate-200/80 overflow-hidden z-50">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                <div>
                  <p className="text-sm font-black text-slate-900 uppercase tracking-tight">Notifications</p>
                  {unreadCount > 0 && (
                    <p className="text-[10px] font-bold text-rentra-orange">{unreadCount} unread</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-500 transition-all"
                    >
                      <CheckCheck size={12} /> Mark all read
                    </button>
                  )}
                  <button onClick={() => setNotifOpen(false)} className="p-1.5 hover:bg-slate-100 rounded-xl text-slate-400 transition-all">
                    <X size={14} />
                  </button>
                </div>
              </div>

              {/* List */}
              <div className="max-h-[420px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="py-16 text-center">
                    <Bell size={28} className="text-slate-200 mx-auto mb-3" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">No notifications yet</p>
                  </div>
                ) : notifications.map(notif => {
                  const style = TYPE_STYLES[notif.type] || TYPE_STYLES.INFO;
                  return (
                    <div
                      key={notif.id}
                      onClick={() => { handleMarkRead(notif.id); setNotifOpen(false); }}
                      className={`flex gap-4 px-5 py-4 hover:bg-slate-50 cursor-pointer transition-colors border-b border-slate-50 last:border-0 ${!notif.isRead ? 'bg-rentra-orange/[0.02]' : ''}`}
                    >
                      {/* Icon */}
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${style.bg} ${style.color}`}>
                        {style.icon}
                      </div>
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className={`text-xs font-black text-slate-900 leading-tight ${!notif.isRead ? '' : 'opacity-70'}`}>
                            {notif.title}
                          </p>
                          {!notif.isRead && (
                            <div className="w-2 h-2 rounded-full bg-rentra-orange flex-shrink-0 mt-1" />
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 font-bold mt-0.5 leading-tight line-clamp-2">
                          {notif.message}
                        </p>
                        <p className="text-[9px] text-slate-300 font-bold uppercase tracking-widest mt-1">
                          {timeAgo(notif.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer */}
              {notifications.length > 0 && (
                <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-300 text-center">
                    Showing last {notifications.length} notifications
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User */}
        <div className="flex items-center gap-5 pl-8 border-l border-slate-200">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-black text-slate-900 tracking-tight">{user?.name || 'Anonymous'}</p>
            <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em] mt-0.5">{user?.email}</p>
          </div>
          <div className="relative group">
            <div className="w-14 h-14 rounded-[1.2rem] bg-rentra-orange text-white flex items-center justify-center font-black text-lg shadow-2xl shadow-rentra-orange/20 transition-all hover:scale-105 cursor-pointer border-2 border-white/10">
              {user?.name?.split(' ').map((n: string) => n[0]).join('') || <UserIcon className="w-6 h-6" />}
            </div>
            <div className="absolute top-full right-0 mt-4 w-48 bg-white border border-slate-200 p-2 rounded-2xl shadow-2xl opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all z-50">
              <button
                onClick={logout}
                className="w-full flex items-center gap-3 p-3 hover:bg-rose-50 text-rose-600 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
              >
                <Power size={14} /> Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
