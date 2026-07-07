'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';
import { TrendingUp, TrendingDown, DollarSign, BarChart3 } from 'lucide-react';

interface IncomeData {
  revenue: number;
  expenses: number;
  netIncome: number;
  period: { month?: string; year?: string };
}

const MONTHS = [
  { value: '', label: 'All Months' },
  { value: '1', label: 'January' },
  { value: '2', label: 'February' },
  { value: '3', label: 'March' },
  { value: '4', label: 'April' },
  { value: '5', label: 'May' },
  { value: '6', label: 'June' },
  { value: '7', label: 'July' },
  { value: '8', label: 'August' },
  { value: '9', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => (currentYear - i).toString());

const IncomeStatementPage = () => {
  const [data, setData] = useState<IncomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState('');
  const [year, setYear] = useState(currentYear.toString());

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (month) params.append('month', month);
      if (year) params.append('year', year);
      const res = await api.get(`/finance/income-statement?${params.toString()}`);
      setData(res.data);
    } catch (err: any) {
      toast.error('Failed to load income statement.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [month, year]);

  const profitMargin = data && data.revenue > 0
    ? ((data.netIncome / data.revenue) * 100).toFixed(1)
    : '0';

  const periodLabel = month && year
    ? `${MONTHS.find(m => m.value === month)?.label} ${year}`
    : year
    ? `Year ${year}`
    : 'All Time';

  return (
    <div className="space-y-8 pb-20 px-4 py-8">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
            Income <span className="text-rentra-orange">Statement</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">
            {periodLabel}
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Month</label>
            <select
              value={month}
              onChange={e => setMonth(e.target.value)}
              className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none appearance-none focus:border-rentra-orange/50 transition-all min-w-[140px]"
            >
              {MONTHS.map(m => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Year</label>
            <select
              value={year}
              onChange={e => setYear(e.target.value)}
              className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none appearance-none focus:border-rentra-orange/50 transition-all"
            >
              <option value="">All Years</option>
              {YEARS.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Revenue',
            value: `PKR ${(data?.revenue || 0).toLocaleString()}`,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50',
            icon: <TrendingUp size={20} className="text-emerald-600" />,
          },
          {
            label: 'Total Expenses',
            value: `PKR ${(data?.expenses || 0).toLocaleString()}`,
            color: 'text-rose-500',
            bg: 'bg-rose-50',
            icon: <TrendingDown size={20} className="text-rose-500" />,
          },
          {
            label: 'Net Income',
            value: `PKR ${(data?.netIncome || 0).toLocaleString()}`,
            color: (data?.netIncome || 0) >= 0 ? 'text-rentra-orange' : 'text-rose-600',
            bg: 'bg-orange-50',
            icon: <DollarSign size={20} className="text-rentra-orange" />,
          },
          {
            label: 'Profit Margin',
            value: `${profitMargin}%`,
            color: parseFloat(profitMargin) >= 0 ? 'text-blue-600' : 'text-rose-600',
            bg: 'bg-blue-50',
            icon: <BarChart3 size={20} className="text-blue-600" />,
          },
        ].map(s => (
          <div key={s.label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">{s.label}</p>
              <div className={`w-8 h-8 ${s.bg} rounded-xl flex items-center justify-center`}>{s.icon}</div>
            </div>
            <p className={`text-xl font-black ${s.color}`}>{loading ? '...' : s.value}</p>
          </div>
        ))}
      </div>

      {/* Detailed Table */}
      <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
        <div className="px-8 py-5 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-sm font-black uppercase tracking-widest text-slate-900">Detailed Breakdown</h2>
          <p className="text-[10px] text-slate-400 font-bold mt-0.5 uppercase">{periodLabel}</p>
        </div>
        <div className="divide-y divide-slate-100">
          {loading ? (
            <div className="px-8 py-16 text-center text-slate-400 font-bold text-sm animate-pulse">Loading...</div>
          ) : (
            <>
              {/* Revenue Row */}
              <div className="px-8 py-5 flex justify-between items-center hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <div>
                    <p className="text-sm font-black text-slate-900">Gross Rental Revenue</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">All completed bookings</p>
                  </div>
                </div>
                <p className="text-sm font-black text-emerald-600">PKR {(data?.revenue || 0).toLocaleString()}</p>
              </div>

              {/* Expenses Row */}
              <div className="px-8 py-5 flex justify-between items-center hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-rose-500" />
                  <div>
                    <p className="text-sm font-black text-slate-900">Total Operating Expenses</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Salaries, maintenance, fuel, misc</p>
                  </div>
                </div>
                <p className="text-sm font-black text-rose-500">(PKR {(data?.expenses || 0).toLocaleString()})</p>
              </div>

              {/* Divider */}
              <div className="h-px bg-slate-200 mx-8" />

              {/* Net Income Row */}
              <div className={`px-8 py-5 flex justify-between items-center ${(data?.netIncome || 0) >= 0 ? 'bg-emerald-50/50' : 'bg-rose-50/50'}`}>
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${(data?.netIncome || 0) >= 0 ? 'bg-rentra-orange' : 'bg-rose-600'}`} />
                  <div>
                    <p className="text-sm font-black text-slate-900">Net Income / (Loss)</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Revenue minus expenses</p>
                  </div>
                </div>
                <p className={`text-lg font-black ${(data?.netIncome || 0) >= 0 ? 'text-rentra-orange' : 'text-rose-600'}`}>
                  PKR {(data?.netIncome || 0).toLocaleString()}
                </p>
              </div>

              {/* Profit Margin Row */}
              <div className="px-8 py-5 flex justify-between items-center bg-blue-50/30">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  <p className="text-sm font-black text-slate-900">Profit Margin</p>
                </div>
                <p className={`text-sm font-black ${parseFloat(profitMargin) >= 0 ? 'text-blue-600' : 'text-rose-600'}`}>
                  {profitMargin}%
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default IncomeStatementPage;
