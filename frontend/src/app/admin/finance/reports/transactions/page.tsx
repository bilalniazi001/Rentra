'use client';

import React, { useState, useEffect, useCallback } from 'react';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';
import { ArrowUpRight, ArrowDownRight, Download, Filter, Search } from 'lucide-react';

interface Transaction {
  id: number;
  type: 'CREDIT' | 'DEBIT';
  category: string;
  amount: string;
  description: string;
  accountType: string;
  paymentMethod: string;
  referenceNo: string;
  payee: string;
  createdAt: string;
  booking?: { id: number; customer?: { name: string } };
  creator?: { role: string };
}

const CATEGORY_LABELS: Record<string, string> = {
  RENT: 'Rental Revenue',
  SALARY: 'Salary',
  MAINTENANCE: 'Maintenance',
  FUEL: 'Fuel',
  PAYOUT: 'Owner Payout',
  OWNER_SETTLEMENT: 'Owner Settlement',
  PETTY_CASH: 'Petty Cash',
  MISC: 'Miscellaneous',
};

const MONTHS = [
  { value: '', label: 'All Months' },
  { value: '1', label: 'January' }, { value: '2', label: 'February' },
  { value: '3', label: 'March' }, { value: '4', label: 'April' },
  { value: '5', label: 'May' }, { value: '6', label: 'June' },
  { value: '7', label: 'July' }, { value: '8', label: 'August' },
  { value: '9', label: 'September' }, { value: '10', label: 'October' },
  { value: '11', label: 'November' }, { value: '12', label: 'December' },
];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => (currentYear - i).toString());

const FinanceTransactionsReportPage = () => {
  const [data, setData] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState(currentYear.toString());

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (categoryFilter !== 'ALL') params.append('category', categoryFilter);
      const res = await api.get(`/finance/ledger?${params.toString()}`);
      setData(res.data);
    } catch (err: any) {
      toast.error('Failed to load transaction history.');
    } finally {
      setLoading(false);
    }
  }, [categoryFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Client-side filtering for type, month, year, and search
  const filtered = data.filter(tx => {
    const d = new Date(tx.createdAt);
    const matchType = typeFilter === 'ALL' || tx.type === typeFilter;
    const matchMonth = !month || (d.getMonth() + 1) === parseInt(month);
    const matchYear = !year || d.getFullYear() === parseInt(year);
    const matchSearch = !search ||
      tx.description?.toLowerCase().includes(search.toLowerCase()) ||
      (tx.payee || '').toLowerCase().includes(search.toLowerCase()) ||
      (tx.referenceNo || '').toLowerCase().includes(search.toLowerCase()) ||
      (tx.booking?.customer?.name || '').toLowerCase().includes(search.toLowerCase());
    return matchType && matchMonth && matchYear && matchSearch;
  });

  const totalCredits = filtered.filter(t => t.type === 'CREDIT').reduce((a, t) => a + parseFloat(t.amount), 0);
  const totalDebits = filtered.filter(t => t.type === 'DEBIT').reduce((a, t) => a + parseFloat(t.amount), 0);
  const netBalance = totalCredits - totalDebits;

  const exportCSV = () => {
    if (!filtered.length) return;
    const headers = 'Date,Type,Category,Description,Payee,Ref No,Account,Amount (PKR)';
    const rows = filtered.map(tx =>
      [
        new Date(tx.createdAt).toLocaleDateString('en-PK'),
        tx.type,
        CATEGORY_LABELS[tx.category] || tx.category,
        `"${tx.description || ''}"`,
        tx.payee || '',
        tx.referenceNo || '',
        tx.accountType,
        parseFloat(tx.amount),
      ].join(',')
    );
    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Transaction_History_${year || 'All'}_${month || 'All'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 pb-20 px-4 py-8">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
            Transaction <span className="text-rentra-orange">History</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">
            Complete Financial Audit Trail
          </p>
        </div>
        <button
          onClick={exportCSV}
          className="flex items-center gap-2 px-5 py-3 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 transition-all"
        >
          <Download size={15} /> Export CSV
        </button>
      </div>

      {/* Filters Row */}
      <div className="flex flex-wrap gap-3 items-end">
        {/* Search */}
        <div className="relative">
          <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search description, payee, ref..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 transition-all w-64 shadow-sm"
          />
        </div>

        {/* Type Filter */}
        <div className="space-y-1">
          <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Type</label>
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none appearance-none focus:border-rentra-orange/50 transition-all"
          >
            <option value="ALL">All Types</option>
            <option value="CREDIT">Credits Only</option>
            <option value="DEBIT">Debits Only</option>
          </select>
        </div>

        {/* Category Filter */}
        <div className="space-y-1">
          <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Category</label>
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none appearance-none focus:border-rentra-orange/50 transition-all"
          >
            <option value="ALL">All Categories</option>
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>

        {/* Month Filter */}
        <div className="space-y-1">
          <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Month</label>
          <select
            value={month}
            onChange={e => setMonth(e.target.value)}
            className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none appearance-none focus:border-rentra-orange/50 transition-all min-w-[130px]"
          >
            {MONTHS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
        </div>

        {/* Year Filter */}
        <div className="space-y-1">
          <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Year</label>
          <select
            value={year}
            onChange={e => setYear(e.target.value)}
            className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none appearance-none focus:border-rentra-orange/50 transition-all"
          >
            <option value="">All Years</option>
            {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Credits</p>
            <ArrowUpRight size={16} className="text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-emerald-600">PKR {totalCredits.toLocaleString()}</p>
          <p className="text-[9px] text-slate-400 font-bold mt-1">
            {filtered.filter(t => t.type === 'CREDIT').length} transactions
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Debits</p>
            <ArrowDownRight size={16} className="text-rose-500" />
          </div>
          <p className="text-2xl font-black text-rose-500">PKR {totalDebits.toLocaleString()}</p>
          <p className="text-[9px] text-slate-400 font-bold mt-1">
            {filtered.filter(t => t.type === 'DEBIT').length} transactions
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Net Balance</p>
          </div>
          <p className={`text-2xl font-black ${netBalance >= 0 ? 'text-rentra-orange' : 'text-rose-600'}`}>
            PKR {Math.abs(netBalance).toLocaleString()}
            <span className="text-sm ml-1">{netBalance >= 0 ? 'CR' : 'DR'}</span>
          </p>
          <p className="text-[9px] text-slate-400 font-bold mt-1">{filtered.length} total records</p>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50">
                {['#', 'Date', 'Type', 'Category', 'Description / Payee', 'Ref No', 'Account', 'Amount'].map(h => (
                  <th key={h} className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {[...Array(8)].map((_, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-3 bg-slate-100 rounded" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-8 py-20 text-center text-slate-300 font-black uppercase tracking-widest text-sm">
                    No transactions found
                  </td>
                </tr>
              ) : (
                filtered.map((tx, i) => (
                  <tr key={tx.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4">
                      <span className="text-xs font-black text-slate-400">#{tx.id.toString().padStart(4, '0')}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-slate-700">
                        {new Date(tx.createdAt).toLocaleDateString('en-PK')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        {tx.type === 'CREDIT'
                          ? <ArrowUpRight size={13} className="text-emerald-500" />
                          : <ArrowDownRight size={13} className="text-rose-500" />
                        }
                        <span className={`text-[10px] font-black uppercase tracking-widest ${
                          tx.type === 'CREDIT' ? 'text-emerald-600' : 'text-rose-500'
                        }`}>
                          {tx.type === 'CREDIT' ? 'Credit' : 'Debit'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[9px] font-black uppercase tracking-wider text-slate-500">
                        {CATEGORY_LABELS[tx.category] || tx.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-slate-900 truncate max-w-[220px]">
                        {tx.description || '—'}
                      </p>
                      {tx.payee && (
                        <p className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">{tx.payee}</p>
                      )}
                      {tx.booking?.customer?.name && (
                        <p className="text-[9px] font-bold text-rentra-orange uppercase mt-0.5">
                          Customer: {tx.booking.customer.name}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-slate-500">{tx.referenceNo || '—'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] font-black uppercase text-slate-500">
                        {tx.accountType}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={`text-sm font-black ${
                        tx.type === 'CREDIT' ? 'text-emerald-600' : 'text-rose-500'
                      }`}>
                        {tx.type === 'CREDIT' ? '+' : '-'} PKR {parseFloat(tx.amount).toLocaleString()}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>

            {/* Footer totals */}
            {!loading && filtered.length > 0 && (
              <tfoot>
                <tr className="border-t-2 border-slate-200 bg-slate-50">
                  <td colSpan={6} className="px-6 py-4">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                      {filtered.length} transactions shown
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-[10px] font-black text-emerald-600 uppercase">+PKR {totalCredits.toLocaleString()}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`text-sm font-black ${netBalance >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                      Net: PKR {Math.abs(netBalance).toLocaleString()} {netBalance >= 0 ? 'CR' : 'DR'}
                    </span>
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
};

export default FinanceTransactionsReportPage;
