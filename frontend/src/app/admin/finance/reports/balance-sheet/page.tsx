'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';
import { TrendingUp, TrendingDown, Scale, Car } from 'lucide-react';

interface BalanceSheetData {
  assets: { name: string; amount: number }[];
  liabilities: { name: string; amount: number }[];
  equity: { name: string; amount: number }[];
  summary: {
    totalAssets: number;
    totalLiabilities: number;
    netEquity: number;
    vehicleCount: number;
  };
}

const BalanceSheetPage = () => {
  const [data, setData] = useState<BalanceSheetData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/finance/balance-sheet');
      setData(res.data);
    } catch (err) {
      toast.error('Failed to load balance sheet.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const fmt = (n: number) => `PKR ${(n || 0).toLocaleString()}`;

  return (
    <div className="space-y-8 pb-20 px-4 py-8">
      <div>
        <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
          Balance <span className="text-rentra-orange">Sheet</span>
        </h1>
        <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">
          Financial Position as of {new Date().toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Summary Cards */}
      {data?.summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Assets</p>
            <p className="text-xl font-black text-emerald-600 mt-1">{fmt(data.summary.totalAssets)}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Liabilities</p>
            <p className="text-xl font-black text-rose-500 mt-1">{fmt(data.summary.totalLiabilities)}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Net Equity</p>
            <p className="text-xl font-black text-rentra-orange mt-1">{fmt(data.summary.netEquity)}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Fleet Size</p>
            <p className="text-xl font-black text-slate-900 mt-1 flex items-center gap-2">
              <Car size={18} className="text-rentra-orange" /> {data.summary.vehicleCount} Vehicles
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-20 text-slate-400 font-bold">Loading balance sheet...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Assets */}
          <div className="bg-white border border-slate-200 rounded-[2rem] overflow-hidden shadow-sm">
            <div className="px-8 py-5 border-b border-slate-100 flex items-center gap-3 bg-emerald-50/50">
              <TrendingUp size={18} className="text-emerald-600" />
              <h2 className="text-sm font-black uppercase tracking-widest text-slate-900">Assets</h2>
              <span className="ml-auto text-sm font-black text-emerald-600">
                {fmt(data?.assets?.reduce((a, i) => a + i.amount, 0) || 0)}
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {data?.assets?.map((item, i) => (
                <div key={i} className="px-8 py-4 flex justify-between items-center hover:bg-slate-50 transition-colors">
                  <p className="text-sm font-bold text-slate-700">{item.name}</p>
                  <p className="text-sm font-black text-slate-900">{fmt(item.amount)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Liabilities + Equity */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-[2rem] overflow-hidden shadow-sm">
              <div className="px-8 py-5 border-b border-slate-100 flex items-center gap-3 bg-rose-50/50">
                <TrendingDown size={18} className="text-rose-500" />
                <h2 className="text-sm font-black uppercase tracking-widest text-slate-900">Liabilities</h2>
                <span className="ml-auto text-sm font-black text-rose-500">
                  {fmt(data?.liabilities?.reduce((a, i) => a + i.amount, 0) || 0)}
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {data?.liabilities?.map((item, i) => (
                  <div key={i} className="px-8 py-4 flex justify-between items-center hover:bg-slate-50 transition-colors">
                    <p className="text-sm font-bold text-slate-700">{item.name}</p>
                    <p className="text-sm font-black text-slate-900">{fmt(item.amount)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-[2rem] overflow-hidden shadow-sm">
              <div className="px-8 py-5 border-b border-slate-100 flex items-center gap-3 bg-orange-50/50">
                <Scale size={18} className="text-rentra-orange" />
                <h2 className="text-sm font-black uppercase tracking-widest text-slate-900">Equity</h2>
                <span className="ml-auto text-sm font-black text-rentra-orange">
                  {fmt(data?.equity?.reduce((a, i) => a + i.amount, 0) || 0)}
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {data?.equity?.map((item, i) => (
                  <div key={i} className="px-8 py-4 flex justify-between items-center hover:bg-slate-50 transition-colors">
                    <p className="text-sm font-bold text-slate-700">{item.name}</p>
                    <p className="text-sm font-black text-slate-900">{fmt(item.amount)}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Accounting equation check */}
            {data?.summary && (
              <div className={`p-5 rounded-2xl border-2 ${
                Math.abs(data.summary.totalAssets - data.summary.totalLiabilities - data.summary.netEquity) < 1
                  ? 'border-emerald-200 bg-emerald-50'
                  : 'border-amber-200 bg-amber-50'
              }`}>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Accounting Equation</p>
                <p className="text-sm font-black text-slate-900">
                  Assets ({fmt(data.summary.totalAssets)}) = Liabilities ({fmt(data.summary.totalLiabilities)}) + Equity ({fmt(data.summary.netEquity)})
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default BalanceSheetPage;
