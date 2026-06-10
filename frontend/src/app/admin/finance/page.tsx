'use client';

import React, { useState, useEffect } from 'react';
import { 
  CircleDollarSign, 
  ArrowUpRight, 
  ArrowDownRight, 
  Filter, 
  Download,
  CreditCard,
  Wallet,
  Receipt,
  Search,
  X,
  CreditCard as CardIcon,
  TrendingUp,
  Banknote
} from 'lucide-react';
import api from '@/lib/axios';

interface Transaction {
  id: number;
  type: string;
  amount: number;
  category: string;
  description: string;
  accountType: string;
  createdAt: string;
}

const FinancePage = () => {
  const [stats, setStats] = useState({
    balance: 0,
    totalIncome: 0,
    totalExpenses: 0,
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    category: 'PETTY_CASH',
    amount: 0,
    description: '',
    accountType: 'CASH'
  });

  const fetchData = async () => {
    try {
      const [sRes, lRes] = await Promise.all([
        api.get('/finance/stats'),
        api.get('/finance/ledger')
      ]);
      setStats(sRes.data);
      setTransactions(lRes.data);
    } catch (err) {
      console.error('Error fetching finance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRecordExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/finance/expense', formData);
      setIsModalOpen(false);
      setFormData({ category: 'PETTY_CASH', amount: 0, description: '', accountType: 'CASH' });
      fetchData();
    } catch (err: any) {
      console.error('Error recording expense:', err);
      alert(err.response?.data?.error || 'Failed to record expense node.');
    }
  };

  const filteredTransactions = transactions.filter(tx => 
    tx.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tx.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-10 pb-20 text-slate-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
            Capital <span className="text-rentra-orange">Ledger</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">Fiscal Stream Monitoring Node</p>
        </div>
        <div className="flex gap-4">
           <button className="px-6 py-3 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 group text-slate-600">
              <Download size={16} /> Export Statement
           </button>
           <button 
             onClick={() => setIsModalOpen(true)}
             className="px-6 py-3 bg-rentra-orange hover:scale-105 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white transition-all shadow-lg shadow-rentra-orange/30"
           >
             Record Expense
           </button>
        </div>
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 p-8 rounded-[2.5rem] relative overflow-hidden group shadow-sm">
           <div className="absolute top-0 right-0 p-8 text-slate-500/5 group-hover:text-rentra-orange/10 transition-colors">
              <TrendingUp size={64} />
           </div>
           <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Total Node Balance</p>
           <h3 className={`text-4xl font-black ${stats.balance >= 0 ? 'text-slate-900' : 'text-rose-500'}`}>
              PKR {stats.balance.toLocaleString()}
           </h3>
        </div>
        <div className="bg-white border border-slate-200 p-8 rounded-[2.5rem] relative overflow-hidden group shadow-sm">
           <div className="absolute top-0 right-0 p-8 text-slate-500/5 group-hover:text-emerald-500/10 transition-colors">
              <ArrowUpRight size={64} />
           </div>
           <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Total Inflow (Credits)</p>
           <h3 className="text-3xl font-black text-emerald-500">PKR {stats.totalIncome.toLocaleString()}</h3>
        </div>
        <div className="bg-white border border-slate-200 p-8 rounded-[2.5rem] relative overflow-hidden group shadow-sm">
           <div className="absolute top-0 right-0 p-8 text-slate-500/5 group-hover:text-rose-500/10 transition-colors">
              <ArrowDownRight size={64} />
           </div>
           <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Total Outflow (Debits)</p>
           <h3 className="text-3xl font-black text-rose-500">PKR {stats.totalExpenses.toLocaleString()}</h3>
        </div>
      </div>

      {/* Transaction Ledger */}
      <div className="bg-white border border-slate-200 rounded-[3rem] overflow-hidden shadow-sm">
        <div className="p-10 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-50/50">
          <h2 className="text-xl font-black uppercase tracking-tight flex items-center gap-3 text-slate-900">
             <Receipt className="text-rentra-orange" /> Transaction Stream
          </h2>
          <div className="flex gap-4">
              <div className="relative">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                 <input 
                   type="text" 
                   placeholder="Filter..." 
                   value={searchQuery}
                   onChange={(e) => setSearchQuery(e.target.value)}
                   className="pl-12 pr-6 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:border-rentra-orange/50 outline-none transition-all w-48 text-slate-900 shadow-sm"
                 />
              </div>
              <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-slate-900 transition-all shadow-sm">
                 <Filter size={18} />
              </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/30">
                 <th className="px-10 py-6 text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">Ref Index</th>
                 <th className="px-10 py-6 text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">Protocol / Registry</th>
                 <th className="px-10 py-6 text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">Classification</th>
                 <th className="px-10 py-6 text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">Quantum</th>
                 <th className="px-10 py-6 text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              {!loading && filteredTransactions.map((tx) => (
                <tr key={tx.id} className="group hover:bg-slate-50 transition-colors">
                   <td className="px-10 py-7">
                      <span className="text-xs font-black text-slate-400 group-hover:text-slate-900 uppercase">#TX-{tx.id.toString().padStart(4, '0')}</span>
                   </td>
                   <td className="px-10 py-7">
                      <p className="text-sm font-bold text-slate-900 mb-0.5">{tx.description}</p>
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Account: {tx.accountType}</p>
                   </td>
                   <td className="px-10 py-7">
                      <span className="px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-500">
                         {tx.category}
                      </span>
                   </td>
                   <td className="px-10 py-7">
                      <div className="flex items-center gap-2">
                         {tx.type === 'CREDIT' ? 
                           <ArrowUpRight size={14} className="text-emerald-500" /> : 
                           <ArrowDownRight size={14} className="text-rose-500" />
                         }
                         <span className={`text-sm font-black ${tx.type === 'CREDIT' ? 'text-emerald-500' : 'text-rose-500'}`}>
                           {tx.type === 'CREDIT' ? '+' : '-'} PKR {tx.amount.toLocaleString()}
                         </span>
                      </div>
                   </td>
                   <td className="px-10 py-7">
                      <span className="text-xs font-bold text-slate-400">{new Date(tx.createdAt).toLocaleDateString()}</span>
                   </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredTransactions.length === 0 && !loading && (
             <div className="p-20 text-center">
                <p className="text-xs font-black uppercase tracking-[0.5em] text-slate-300">No Transactions Recorded in Node Ledger</p>
             </div>
          )}
        </div>
      </div>

      {/* RECORD EXPENSE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)}></div>
          <div className="flex min-h-full items-center justify-center p-4 py-8">
          <div className="relative z-10 bg-white border border-slate-200 w-full max-w-2xl rounded-[3rem] p-6 md:p-10 shadow-2xl">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">Record <span className="text-rentra-orange">Debit Node</span></h2>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-2">Initialize professional expense injection</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleRecordExpense} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 text-slate-900">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Expense Classification</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all appearance-none"
                    value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}
                  >
                    <option value="MAINTENANCE" className="bg-white">Operational Maintenance</option>
                    <option value="FUEL" className="bg-white">Fleet Fuel Inflow</option>
                    <option value="SALARY" className="bg-white">Node Staff Salaries</option>
                    <option value="PETTY_CASH" className="bg-white">Petty Cash Node</option>
                    <option value="MISC" className="bg-white">Miscellaneous Operational</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Quantum Amount (PKR)</label>
                  <input 
                    required type="number" placeholder="0.00"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                    value={formData.amount} onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value)})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Source Account</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all appearance-none"
                    value={formData.accountType} onChange={(e) => setFormData({...formData, accountType: e.target.value})}
                  >
                    <option value="CASH" className="bg-white">Primary Cash Node</option>
                    <option value="BANK" className="bg-white">Bank Settlement Node</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Detailed Narrative Descriptor</label>
                <textarea 
                  required placeholder="Transaction context and justification..."
                  rows={4}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all resize-none"
                  value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div className="pt-6 border-t border-slate-100 flex gap-4">
                 <button 
                   type="button" onClick={() => setIsModalOpen(false)}
                   className="flex-1 px-8 py-5 bg-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all"
                 >
                   Abort Record
                 </button>
                 <button 
                   type="submit" 
                   className="flex-[2] px-8 py-5 bg-rentra-orange text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-rentra-orange/20"
                 >
                   Inject Ledger Record
                 </button>
              </div>
            </form>
          </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinancePage;
