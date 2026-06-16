'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Car, CalendarDays, CircleDollarSign, Users,
  TrendingUp, ArrowUpRight, Activity, Plus,
  CheckCircle2, Clock, Ban, Wrench, BarChart3
} from 'lucide-react';
import api from '@/lib/axios';

interface Stats {
  totalVehicles: number;
  availableVehicles: number;
  rentedVehicles: number;
  activeBookings: number;
  totalBookings: number;
  completedBookings: number;
  totalRevenue: number;
  totalUsers: number;
  totalCustomers: number;
}

const DashboardPage = () => {
  const [stats, setStats] = useState<Stats>({
    totalVehicles: 0, availableVehicles: 0, rentedVehicles: 0,
    activeBookings: 0, totalBookings: 0, completedBookings: 0,
    totalRevenue: 0, totalUsers: 0, totalCustomers: 0,
  });
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [vRes, bRes, uRes, fRes] = await Promise.all([
          api.get('/vehicles'),
          api.get('/bookings'),
          api.get('/users'),
          api.get('/finance/stats'),
        ]);

        const vehicles = vRes.data;
        const bookings = bRes.data;
        const users = uRes.data;

        setStats({
          totalVehicles: vehicles.length,
          availableVehicles: vehicles.filter((v: any) => v.status === 'AVAILABLE').length,
          rentedVehicles: vehicles.filter((v: any) => v.status === 'RENTED').length,
          activeBookings: bookings.filter((b: any) => b.status === 'ACTIVE').length,
          totalBookings: bookings.length,
          completedBookings: bookings.filter((b: any) => b.status === 'COMPLETED').length,
          totalRevenue: fRes.data.totalIncome || 0,
          totalUsers: users.length,
          totalCustomers: users.filter((u: any) => u.role === 'CUSTOMER').length,
        });

        setRecentBookings(bookings.slice(0, 6));
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const STATUS_STYLES: Record<string, string> = {
    DRAFT:     'text-slate-500 bg-slate-50 border-slate-200',
    ACTIVE:    'text-orange-600 bg-orange-50 border-orange-200',
    COMPLETED: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    CANCELLED: 'text-rose-500 bg-rose-50 border-rose-200',
  };

  const utilizationRate = stats.totalVehicles > 0
    ? Math.round((stats.rentedVehicles / stats.totalVehicles) * 100)
    : 0;

  return (
    <div className="space-y-8 pb-20">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">
            Command <span className="text-rentra-orange">Center</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">
            Live Operational Overview
          </p>
        </div>
        <Link href="/admin/bookings">
          <button className="px-6 py-3 bg-rentra-orange hover:scale-105 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white transition-all shadow-lg shadow-rentra-orange/30 flex items-center gap-2">
            <Plus size={15} /> New Booking
          </button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-5">
        {[
          {
            title: 'Total Fleet',
            value: loading ? '...' : stats.totalVehicles,
            sub: `${stats.availableVehicles} available · ${stats.rentedVehicles} rented`,
            icon: <Car size={24} />,
            color: 'text-rentra-orange',
            bg: 'bg-rentra-orange/10',
          },
          {
            title: 'Active Bookings',
            value: loading ? '...' : stats.activeBookings,
            sub: `${stats.totalBookings} total · ${stats.completedBookings} completed`,
            icon: <CalendarDays size={24} />,
            color: 'text-blue-600',
            bg: 'bg-blue-50',
          },
          {
            title: 'Total Revenue',
            value: loading ? '...' : `PKR ${(stats.totalRevenue / 1000).toFixed(0)}k`,
            sub: `${stats.completedBookings} paid bookings`,
            icon: <CircleDollarSign size={24} />,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50',
          },
          {
            title: 'Customers',
            value: loading ? '...' : stats.totalCustomers,
            sub: `${stats.totalUsers} total users`,
            icon: <Users size={24} />,
            color: 'text-purple-600',
            bg: 'bg-purple-50',
          },
        ].map((card, i) => (
          <div key={i} className="bg-white border border-slate-200 p-7 rounded-[2.5rem] shadow-sm hover:border-rentra-orange/20 transition-all group">
            <div className="flex items-start justify-between mb-5">
              <div className={`w-12 h-12 ${card.bg} rounded-2xl flex items-center justify-center ${card.color} group-hover:scale-110 transition-transform`}>
                {card.icon}
              </div>
              <ArrowUpRight size={16} className="text-slate-200 group-hover:text-rentra-orange transition-colors" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{card.title}</p>
            <p className={`text-3xl font-black ${card.color} tracking-tighter`}>{card.value}</p>
            <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mt-1">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Fleet Utilization + Recent Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Fleet Utilization */}
        <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-lg font-black uppercase tracking-tight text-slate-900">Fleet Status</h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Live utilization</p>
            </div>
            <Activity className="text-rentra-orange" size={20} />
          </div>

          {/* Utilization Ring */}
          <div className="flex items-center justify-center mb-8">
            <div className="relative w-40 h-40">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#f1f5f9" strokeWidth="10" />
                <circle
                  cx="50" cy="50" r="40" fill="none"
                  stroke="#f97316" strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${utilizationRate * 2.51} 251`}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-3xl font-black text-slate-900">{utilizationRate}%</p>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Utilized</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { label: 'Available', count: stats.availableVehicles, color: 'bg-emerald-500', text: 'text-emerald-600' },
              { label: 'Rented', count: stats.rentedVehicles, color: 'bg-rentra-orange', text: 'text-orange-600' },
              { label: 'Total', count: stats.totalVehicles, color: 'bg-slate-300', text: 'text-slate-600' },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{item.label}</span>
                </div>
                <span className={`text-sm font-black ${item.text}`}>{item.count}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <Link href="/admin/vehicles">
              <button className="w-full py-3 bg-slate-50 hover:bg-slate-100 rounded-2xl text-[9px] font-black uppercase tracking-widest text-slate-500 transition-all border border-slate-100">
                View Fleet
              </button>
            </Link>
            <Link href="/admin/maintenance">
              <button className="w-full py-3 bg-slate-50 hover:bg-slate-100 rounded-2xl text-[9px] font-black uppercase tracking-widest text-slate-500 transition-all border border-slate-100 flex items-center justify-center gap-1.5">
                <Wrench size={12} /> Maintenance
              </button>
            </Link>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
          <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-black uppercase tracking-tight text-slate-900">Recent Bookings</h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Latest 6 contracts</p>
            </div>
            <Link href="/admin/bookings">
              <button className="px-4 py-2 bg-slate-50 hover:bg-slate-100 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-500 transition-all border border-slate-100">
                View All
              </button>
            </Link>
          </div>

          <div className="divide-y divide-slate-50">
            {loading ? (
              [1,2,3,4].map(i => (
                <div key={i} className="px-8 py-5 flex items-center gap-4 animate-pulse">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-slate-100 rounded w-1/3" />
                    <div className="h-2.5 bg-slate-50 rounded w-1/2" />
                  </div>
                </div>
              ))
            ) : recentBookings.length === 0 ? (
              <div className="py-20 text-center">
                <CalendarDays size={32} className="text-slate-200 mx-auto mb-3" />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">No bookings yet</p>
              </div>
            ) : recentBookings.map(bk => (
              <div key={bk.id} className="px-8 py-5 flex items-center gap-4 hover:bg-slate-50/80 transition-colors group">
                <div className="w-10 h-10 rounded-xl bg-rentra-orange/10 flex items-center justify-center text-rentra-orange flex-shrink-0">
                  <CalendarDays size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-black text-slate-900">
                      #BK-{bk.id.toString().padStart(4, '0')}
                    </p>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black border uppercase ${STATUS_STYLES[bk.status] || STATUS_STYLES.DRAFT}`}>
                      {bk.status}
                    </span>
                  </div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">
                    {bk.vehicle?.plateNo} · {bk.customer?.name}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-black text-slate-900">
                    PKR {parseFloat(bk.totalRent || '0').toLocaleString()}
                  </p>
                  <p className="text-[9px] text-slate-400 font-bold">
                    {new Date(bk.startDate).toLocaleDateString('en-PK')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Finance', sub: 'Transactions & Ledger', icon: <CircleDollarSign size={20} />, href: '/admin/finance' },
          { label: 'HR / Staff', sub: 'Manage employees', icon: <Users size={20} />, href: '/admin/hr' },
          { label: 'Reports', sub: 'Balance sheet & more', icon: <BarChart3 size={20} />, href: '/admin/reports' },
          { label: 'Telematics', sub: 'Live vehicle tracking', icon: <Activity size={20} />, href: '/admin/telematics' },
        ].map(item => (
          <Link key={item.label} href={item.href}>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 hover:border-rentra-orange/30 hover:shadow-md transition-all cursor-pointer group">
              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-rentra-orange group-hover:text-white transition-all mb-3">
                {item.icon}
              </div>
              <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{item.label}</p>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{item.sub}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default DashboardPage;
