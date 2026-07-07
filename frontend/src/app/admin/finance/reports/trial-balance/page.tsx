'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';
import { Scale, TrendingUp, TrendingDown, CheckCircle2, AlertCircle, Download } from 'lucide-react';

interface TrialBalanceRow {
  account: string;
  debit: number;
  credit: number;
  balance: number;
}

const ACCOUNT_LABELS: Record<string, string> = {
  RENT: 'Rental Revenue',
  SALARY: 'Salaries & Wages',
  MAINTENANCE: 'Maintenance Expense',
  FUEL: 'Fuel Expense',
  PAYOUT: 'Owner Payouts',
  OWNER_SETTLEMENT: 'Owner Settlements',
  PETTY_CASH: 'Petty Cash',
  MISC: 'Miscellaneous',
};

const TrialBalancePage = () => {
  const [data, setData] = useState<TrialBalanceRow[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/finance/trial-balance');
      setData(res.data);
    } catch (err: any) {
      toast.error('Failed to load trial balance.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const totalDebit = data.reduce((acc, row) => acc + row.debit, 0);
  const totalCredit = data.reduce((acc, row) => acc + row.credit, 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 1;

  const fmt = (n: number) => `PKR ${(n || 0).toLocaleString()}`;

  const exportCSV = () => {
    if (!data.length) return;
    const headers = 'Account,Debit (PKR),Credit (PKR),Balance (PKR)';
    const rows = data.map(row =>
      `${ACCOUNT_LABELS[row.account] || row.account},${row.debit},${row.credit},${row.balance}`
    );
    rows.push(`TOTALS,${totalDebit},${totalCredit},${totalCredit - totalDebit}`);
    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Trial_Balance_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 pb-20 px-4 py-8">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
            Trial <span className="text-rentra-orange">Balance</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">
            Chart of Accounts — As of {new Date().toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <button
          onClick={exportCSV}
          className="flex items-center gap-2 px-5 py-3 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 transition-all"
        >
          <Download size={15} /> Export CSV
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Debits</p>
            <TrendingDown size={16} className="text-rose-500" />
          </div>
          <p className="text-2xl font-black text-rose-500">{loading ? '—' : fmt(totalDebit)}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Credits</p>
            <TrendingUp size={16} className="text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-emerald-500">{loading ? '—' : fmt(totalCredit)}</p>
        </div>
        <div className={`border rounded-2xl p-5 shadow-sm ${isBalanced ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'}`}>
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Balance Status</p>
            {isBalanced
              ? <CheckCircle2 size={16} className="text-emerald-600" />
              : <AlertCircle size={16} className="text-rose-600" />
            }
          </div>
          <p className={`text-2xl font-black ${isBalanced ? 'text-emerald-700' : 'text-rose-600'}`}>
            {loading ? '—' : (isBalanced ? 'Balanced ✓' : `Off by PKR ${Math.abs(totalDebit - totalCredit).toLocaleString()}`)}
          </p>
        </div>
      </div>

      {/* Trial Balance Table */}
      <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
        {/* Table Header Bar */}
        <div className="px-8 py-5 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
          <Scale size={18} className="text-rentra-orange" />
          <h2 className="text-sm font-black uppercase tracking-widest text-slate-900">Account Balances</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/30">
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 w-1/2">Account</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 text-right">Debit</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 text-right">Credit</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 text-right">Net Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-8 py-5"><div className="h-4 bg-slate-100 rounded w-40" /></td>
                    <td className="px-8 py-5"><div className="h-4 bg-slate-100 rounded w-24 ml-auto" /></td>
                    <td className="px-8 py-5"><div className="h-4 bg-slate-100 rounded w-24 ml-auto" /></td>
                    <td className="px-8 py-5"><div className="h-4 bg-slate-100 rounded w-24 ml-auto" /></td>
                  </tr>
                ))
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center text-slate-300 font-black uppercase tracking-widest text-sm">
                    No transactions recorded
                  </td>
                </tr>
              ) : (
                data.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${row.credit > row.debit ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                        <div>
                          <p className="text-sm font-black text-slate-900">{ACCOUNT_LABELS[row.account] || row.account}</p>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{row.account}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <span className={`text-sm font-black ${row.debit > 0 ? 'text-rose-500' : 'text-slate-300'}`}>
                        {row.debit > 0 ? fmt(row.debit) : '—'}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <span className={`text-sm font-black ${row.credit > 0 ? 'text-emerald-600' : 'text-slate-300'}`}>
                        {row.credit > 0 ? fmt(row.credit) : '—'}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <span className={`text-sm font-black ${row.balance >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                        {fmt(Math.abs(row.balance))}
                        <span className="text-[9px] font-black ml-1 text-slate-400">
                          {row.balance >= 0 ? 'CR' : 'DR'}
                        </span>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>

            {/* Totals Footer */}
            {!loading && data.length > 0 && (
              <tfoot>
                <tr className="border-t-2 border-slate-900 bg-slate-900 text-white">
                  <td className="px-8 py-5">
                    <span className="text-sm font-black uppercase tracking-widest">TOTALS</span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <span className="text-sm font-black text-rose-300">{fmt(totalDebit)}</span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <span className="text-sm font-black text-emerald-300">{fmt(totalCredit)}</span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <span className={`text-sm font-black ${isBalanced ? 'text-emerald-300' : 'text-rose-300'}`}>
                      {isBalanced ? '✓ Balanced' : fmt(Math.abs(totalDebit - totalCredit))}
                    </span>
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Accounting Note */}
      <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Note: Trial balance is generated from all recorded transactions. Debit entries represent expenses/outflows;
          Credit entries represent income/inflows. A balanced trial balance confirms arithmetic accuracy of the ledger.
        </p>
      </div>
    </div>
  );
};

export default TrialBalancePage;
