'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Car, CalendarDays, CircleDollarSign, Users,
  TrendingUp, ArrowUpRight, Activity, Plus,
  CheckCircle2, Clock, Ban, Wrench, BarChart3,
  AlertCircle, Navigation, CreditCard, AlertTriangle
} from 'lucide-react';
import api from '@/lib/axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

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
  const [bookingChartData, setBookingChartData] = useState<any[]>([]);
  const [monthlyRevenueData, setMonthlyRevenueData] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<{id: number; plateNo: string; model: string; issue: string; daysLeft: number}[]>([]);

  // Phase 10 — new intelligence state
  const [overdueBookings, setOverdueBookings]   = useState<any[]>([]);
  const [pendingPayments, setPendingPayments]   = useState({ count: 0, total: 0 });
  const [availableDrivers, setAvailableDrivers] = useState<any[]>([]);
  const [cashBalance, setCashBalance]           = useState(0);
  const [topVehicles, setTopVehicles]           = useState<{ plateNo: string; model: string; revenue: number }[]>([]);
  const [rentalBasisData, setRentalBasisData]   = useState<{ name: string; value: number; color: string }[]>([]);
  const [conversionData, setConversionData]     = useState<{ stage: string; count: number; pct: number }[]>([]);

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

        // ── Maintenance Alerts ──
        const today = new Date();
        const vehicleAlerts: typeof alerts = [];
        vehicles.forEach((v: any) => {
          if (v.insuranceExpiry) {
            const expiry = new Date(v.insuranceExpiry);
            const daysLeft = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            if (daysLeft <= 30) {
              vehicleAlerts.push({
                id: v.id, plateNo: v.plateNo, model: v.model,
                issue: `Insurance expires in ${daysLeft <= 0 ? 'EXPIRED' : daysLeft + ' days'}`,
                daysLeft,
              });
            }
          }
          if (v.registrationDate) {
            const expiry = new Date(v.registrationDate);
            const daysLeft = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            if (daysLeft <= 30) {
              vehicleAlerts.push({
                id: v.id, plateNo: v.plateNo, model: v.model,
                issue: `Registration renewal in ${daysLeft <= 0 ? 'EXPIRED' : daysLeft + ' days'}`,
                daysLeft,
              });
            }
          }
        });
        setAlerts(vehicleAlerts.sort((a, b) => a.daysLeft - b.daysLeft));

        // ── Phase 10: Operational Intelligence ──
        const today2 = new Date();

        // Overdue returns: ACTIVE bookings where endDate < today
        const overdue = bookings.filter((b: any) =>
          b.status === 'ACTIVE' && b.endDate && new Date(b.endDate) < today2
        );
        setOverdueBookings(overdue);

        // Available drivers: DRIVER users not assigned to any ACTIVE booking
        const employeesRes = await api.get('/users/employees');
        const drivers = employeesRes.data.filter((u: any) => u.role === 'DRIVER');
        const activeAssignedDriverIds = new Set(
          bookings
            .filter((b: any) => b.status === 'ACTIVE' && b.assignedDriverId)
            .map((b: any) => b.assignedDriverId)
        );
        setAvailableDrivers(drivers.filter((d: any) => !activeAssignedDriverIds.has(d.id)));

        // Pending payments: from customer-pendings endpoint
        const pendingsRes = await api.get('/finance/customer-pendings');
        const pendings = pendingsRes.data;
        setPendingPayments({
          count: pendings.length,
          total: pendings.reduce((acc: number, p: any) => acc + p.balance, 0),
        });

        // Cash balance
        const balRes = await api.get('/finance/balance');
        setCashBalance(balRes.data.balance || 0);

        // Top 5 vehicles by revenue (from completed bookings)
        const vehicleRevMap: Record<string, { plateNo: string; model: string; revenue: number }> = {};
        bookings
          .filter((b: any) => b.status === 'COMPLETED' && b.vehicle)
          .forEach((b: any) => {
            const key = b.vehicleId || b.vehicle?.id;
            if (!vehicleRevMap[key]) {
              vehicleRevMap[key] = { plateNo: b.vehicle.plateNo, model: b.vehicle.model, revenue: 0 };
            }
            vehicleRevMap[key].revenue += parseFloat(b.totalRent || '0');
          });
        setTopVehicles(
          Object.values(vehicleRevMap)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5)
        );

        // Revenue by rental basis
        const basisMap: Record<string, number> = {};
        bookings
          .filter((b: any) => b.status === 'COMPLETED')
          .forEach((b: any) => {
            const basis = b.rentalBasis || 'DAILY';
            basisMap[basis] = (basisMap[basis] || 0) + parseFloat(b.totalRent || '0');
          });
        const basisColors: Record<string, string> = {
          DAILY: '#f97316', WEEKLY: '#3b82f6', MONTHLY: '#22c55e',
          HOURLY: '#a855f7', MILEAGE: '#ec4899', AREA: '#f59e0b',
        };
        setRentalBasisData(
          Object.entries(basisMap).map(([name, value]) => ({
            name, value, color: basisColors[name] || '#94a3b8',
          }))
        );

        // Booking conversion funnel
        const total = bookings.length || 1;
        const draftC = bookings.filter((b: any) => b.status !== 'CANCELLED').length;
        const activeC = bookings.filter((b: any) => ['ACTIVE', 'COMPLETED'].includes(b.status)).length;
        const completedC = bookings.filter((b: any) => b.status === 'COMPLETED').length;
        setConversionData([
          { stage: 'Created', count: bookings.length, pct: 100 },
          { stage: 'Activated', count: activeC, pct: Math.round((activeC / total) * 100) },
          { stage: 'Completed', count: completedC, pct: Math.round((completedC / total) * 100) },
        ]);

        // ── Booking Status Pie Chart Data ──
        const statusCounts = {
          DRAFT: bookings.filter((b: any) => b.status === 'DRAFT').length,
          ACTIVE: bookings.filter((b: any) => b.status === 'ACTIVE').length,
          COMPLETED: bookings.filter((b: any) => b.status === 'COMPLETED').length,
          CANCELLED: bookings.filter((b: any) => b.status === 'CANCELLED').length,
        };
        setBookingChartData([
          { name: 'Draft', value: statusCounts.DRAFT, color: '#94a3b8' },
          { name: 'Active', value: statusCounts.ACTIVE, color: '#f97316' },
          { name: 'Completed', value: statusCounts.COMPLETED, color: '#22c55e' },
          { name: 'Cancelled', value: statusCounts.CANCELLED, color: '#f43f5e' },
        ].filter(d => d.value > 0));

        // ── Monthly Revenue Bar Chart (last 6 months) ──
        const now = new Date();
        const months: any[] = [];
        for (let i = 5; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const monthName = d.toLocaleString('en-PK', { month: 'short' });
          const year = d.getFullYear();
          const month = d.getMonth();
          const revenue = bookings
            .filter((b: any) => {
              const bd = new Date(b.createdAt || b.startDate);
              return b.status === 'COMPLETED' && bd.getMonth() === month && bd.getFullYear() === year;
            })
            .reduce((acc: number, b: any) => acc + parseFloat(b.totalRent || '0'), 0);
          months.push({ month: `${monthName} ${year !== now.getFullYear() ? year : ''}`.trim(), revenue });
        }
        setMonthlyRevenueData(months);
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

      {/* Maintenance Alerts */}
      {alerts.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-[2rem] p-6 space-y-3">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-amber-100 rounded-xl flex items-center justify-center">
              <Wrench size={16} className="text-amber-600" />
            </div>
            <div>
              <p className="text-sm font-black text-amber-800 uppercase tracking-tight">
                {alerts.length} Maintenance Alert{alerts.length > 1 ? 's' : ''}
              </p>
              <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">
                Vehicles requiring immediate attention
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {alerts.map((alert, i) => (
              <div key={i} className={`flex items-center gap-3 p-4 rounded-2xl border ${
                alert.daysLeft <= 0
                  ? 'bg-rose-50 border-rose-200'
                  : alert.daysLeft <= 7
                  ? 'bg-orange-50 border-orange-200'
                  : 'bg-amber-50 border-amber-200'
              }`}>
                <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                  alert.daysLeft <= 0 ? 'bg-rose-500' :
                  alert.daysLeft <= 7 ? 'bg-orange-500' : 'bg-amber-500'
                }`} />
                <div className="min-w-0">
                  <p className="text-xs font-black text-slate-900 uppercase">{alert.plateNo} — {alert.model}</p>
                  <p className={`text-[10px] font-bold mt-0.5 ${
                    alert.daysLeft <= 0 ? 'text-rose-600' :
                    alert.daysLeft <= 7 ? 'text-orange-600' : 'text-amber-600'
                  }`}>{alert.issue}</p>
                </div>
              </div>
            ))}
          </div>
          <Link href="/admin/vehicles">
            <button className="mt-2 px-5 py-2.5 bg-amber-100 hover:bg-amber-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-amber-700 transition-all">
              Manage Vehicles →
            </button>
          </Link>
        </div>
      )}

      {/* Fleet Utilization + Recent Bookings */}      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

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

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Monthly Revenue Bar Chart */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-black uppercase tracking-tight text-slate-900">Monthly Revenue</h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Last 6 months (PKR)</p>
            </div>
            <TrendingUp size={20} className="text-rentra-orange" />
          </div>
          {monthlyRevenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyRevenueData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8', textTransform: 'uppercase' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={v => v > 0 ? `${(v / 1000).toFixed(0)}k` : '0'}
                />
                <Tooltip
                  formatter={(value: any) => [`PKR ${parseFloat(value).toLocaleString()}`, 'Revenue']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '11px', fontWeight: 700 }}
                />
                <Bar dataKey="revenue" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-slate-300">
              <p className="text-[10px] font-black uppercase tracking-widest">No revenue data yet</p>
            </div>
          )}
        </div>

        {/* Booking Status Pie Chart */}
        <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-black uppercase tracking-tight text-slate-900">Booking Status</h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Distribution</p>
            </div>
            <BarChart3 size={20} className="text-rentra-orange" />
          </div>
          {bookingChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={bookingChartData}
                  cx="50%"
                  cy="45%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {bookingChartData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any, name: any) => [value, name]}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '11px', fontWeight: 700 }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-slate-300">
              <p className="text-[10px] font-black uppercase tracking-widest">No bookings yet</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Phase 10: Operational Intelligence Panel ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {/* Overdue Returns */}
        <div className={`rounded-[2rem] p-6 border ${overdueBookings.length > 0 ? 'bg-rose-50 border-rose-200' : 'bg-white border-slate-200'} shadow-sm`}>
          <div className="flex items-center justify-between mb-4">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${overdueBookings.length > 0 ? 'bg-rose-100' : 'bg-slate-100'}`}>
              <Clock size={16} className={overdueBookings.length > 0 ? 'text-rose-600' : 'text-slate-400'} />
            </div>
            {overdueBookings.length > 0 && (
              <span className="text-[9px] font-black uppercase tracking-widest text-rose-600 bg-rose-100 px-2 py-1 rounded-full">Overdue</span>
            )}
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Overdue Returns</p>
          <p className={`text-3xl font-black ${overdueBookings.length > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
            {loading ? '—' : overdueBookings.length}
          </p>
          {overdueBookings.length > 0 && (
            <div className="mt-3 space-y-1.5 max-h-24 overflow-y-auto">
              {overdueBookings.slice(0, 3).map(b => (
                <p key={b.id} className="text-[9px] font-bold text-rose-500 uppercase truncate">
                  #BK-{b.id.toString().padStart(4,'0')} · {b.vehicle?.plateNo} · {b.customer?.name}
                </p>
              ))}
            </div>
          )}
          <Link href="/admin/bookings">
            <button className="mt-3 text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-rentra-orange transition-colors">
              View All →
            </button>
          </Link>
        </div>

        {/* Pending Payments */}
        <div className={`rounded-[2rem] p-6 border ${pendingPayments.total > 0 ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-200'} shadow-sm`}>
          <div className="flex items-center justify-between mb-4">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${pendingPayments.total > 0 ? 'bg-amber-100' : 'bg-slate-100'}`}>
              <CreditCard size={16} className={pendingPayments.total > 0 ? 'text-amber-600' : 'text-slate-400'} />
            </div>
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Pending Payments</p>
          <p className={`text-2xl font-black ${pendingPayments.total > 0 ? 'text-amber-700' : 'text-slate-900'}`}>
            {loading ? '—' : `PKR ${pendingPayments.total.toLocaleString()}`}
          </p>
          <p className="text-[10px] text-slate-400 font-bold mt-1">{pendingPayments.count} open contract{pendingPayments.count !== 1 ? 's' : ''}</p>
          <Link href="/admin/finance/reports/customer-pendings">
            <button className="mt-3 text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-rentra-orange transition-colors">
              View Pendings →
            </button>
          </Link>
        </div>

        {/* Available Drivers */}
        <div className="bg-white border border-slate-200 rounded-[2rem] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
              <Navigation size={16} className="text-emerald-600" />
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
              On-Call
            </span>
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Available Drivers</p>
          <p className="text-3xl font-black text-emerald-600">{loading ? '—' : availableDrivers.length}</p>
          <div className="mt-3 space-y-1 max-h-16 overflow-hidden">
            {availableDrivers.slice(0, 2).map(d => (
              <p key={d.id} className="text-[9px] font-bold text-slate-400 uppercase truncate">{d.name}</p>
            ))}
            {availableDrivers.length > 2 && (
              <p className="text-[9px] font-bold text-slate-300">+{availableDrivers.length - 2} more</p>
            )}
          </div>
          <Link href="/admin/drivers">
            <button className="mt-3 text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-rentra-orange transition-colors">
              Manage Drivers →
            </button>
          </Link>
        </div>

        {/* Cashbook Balance */}
        <div className={`rounded-[2rem] p-6 border ${cashBalance < 10000 && cashBalance >= 0 ? 'bg-orange-50 border-orange-200' : cashBalance < 0 ? 'bg-rose-50 border-rose-200' : 'bg-white border-slate-200'} shadow-sm`}>
          <div className="flex items-center justify-between mb-4">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${cashBalance < 0 ? 'bg-rose-100' : cashBalance < 10000 ? 'bg-orange-100' : 'bg-emerald-50'}`}>
              <CircleDollarSign size={16} className={cashBalance < 0 ? 'text-rose-600' : cashBalance < 10000 ? 'text-orange-600' : 'text-emerald-600'} />
            </div>
            {cashBalance < 10000 && (
              <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-full ${cashBalance < 0 ? 'text-rose-600 bg-rose-100' : 'text-orange-600 bg-orange-100'}`}>
                {cashBalance < 0 ? 'Negative' : 'Low'}
              </span>
            )}
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Cashbook Balance</p>
          <p className={`text-2xl font-black ${cashBalance < 0 ? 'text-rose-600' : cashBalance < 10000 ? 'text-orange-600' : 'text-emerald-600'}`}>
            {loading ? '—' : `PKR ${Math.abs(cashBalance).toLocaleString()}`}
          </p>
          {cashBalance < 0 && <p className="text-[9px] font-black text-rose-500 mt-1 uppercase">Deficit Balance</p>}
          {cashBalance >= 0 && cashBalance < 10000 && <p className="text-[9px] font-black text-orange-500 mt-1 uppercase">Below threshold</p>}
          <Link href="/admin/finance">
            <button className="mt-3 text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-rentra-orange transition-colors">
              Finance Ledger →
            </button>
          </Link>
        </div>
      </div>

      {/* ── Phase 10: Analytics Row — Top Vehicles + Rental Basis + Conversion ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Top 5 Vehicles by Revenue */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-black uppercase tracking-tight text-slate-900">Top Vehicles</h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">By revenue from completed bookings</p>
            </div>
            <Car size={20} className="text-rentra-orange" />
          </div>
          {topVehicles.length > 0 ? (
            <div className="space-y-3">
              {topVehicles.map((v, i) => {
                const maxRev = topVehicles[0].revenue || 1;
                const pct = Math.round((v.revenue / maxRev) * 100);
                return (
                  <div key={i} className="flex items-center gap-4">
                    <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-black flex-shrink-0 ${
                      i === 0 ? 'bg-rentra-orange text-white' : 'bg-slate-100 text-slate-500'
                    }`}>{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-black text-slate-900 truncate">{v.plateNo} — {v.model}</p>
                        <p className="text-xs font-black text-rentra-orange flex-shrink-0 ml-2">PKR {v.revenue.toLocaleString()}</p>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${i === 0 ? 'bg-rentra-orange' : 'bg-slate-300'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-32 flex items-center justify-center text-slate-300">
              <p className="text-[10px] font-black uppercase tracking-widest">No completed bookings yet</p>
            </div>
          )}
        </div>

        {/* Rental Basis Breakdown + Conversion Funnel */}
        <div className="space-y-6">

          {/* Rental Basis Pie */}
          <div className="bg-white border border-slate-200 rounded-[2.5rem] p-6 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-tight text-slate-900 mb-4">Revenue by Basis</h2>
            {rentalBasisData.length > 0 ? (
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={rentalBasisData} cx="50%" cy="50%" outerRadius={55} innerRadius={30} paddingAngle={3} dataKey="value">
                    {rentalBasisData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip
                    formatter={(v: any) => [`PKR ${parseFloat(v).toLocaleString()}`, '']}
                    contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '10px', fontWeight: 700 }}
                  />
                  <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: '10px', fontWeight: 700 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-32 flex items-center justify-center text-slate-300">
                <p className="text-[9px] font-black uppercase tracking-widest">No data yet</p>
              </div>
            )}
          </div>

          {/* Booking Conversion Funnel */}
          <div className="bg-white border border-slate-200 rounded-[2.5rem] p-6 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-tight text-slate-900 mb-4">Conversion Funnel</h2>
            <div className="space-y-3">
              {conversionData.map((stage, i) => (
                <div key={i}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{stage.stage}</span>
                    <span className="text-[10px] font-black text-slate-900">{stage.count} <span className="text-slate-400">({stage.pct}%)</span></span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        i === 0 ? 'bg-blue-400' : i === 1 ? 'bg-rentra-orange' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${stage.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">        {[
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
