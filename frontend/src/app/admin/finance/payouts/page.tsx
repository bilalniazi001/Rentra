'use client';

import React, { useState, useEffect } from 'react';
import { 
  Banknote, 
  Search, 
  ChevronRight, 
  Clock, 
  User as UserIcon,
  Plus,
  X,
  CreditCard,
  Building2,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  ArrowDownCircle,
  Users,
  Activity
} from 'lucide-react';
import api from '@/lib/axios';

interface Node {
  id: number;
  name: string;
  role: string;
  baseSalary?: number;
}

interface PayoutRecord {
  id: number;
  amount: number;
  category: string;
  description: string;
  accountType: string;
  createdAt: string;
}

const PayoutsManagementPage = () => {
  const [balance, setBalance] = useState(0);
  const [payouts, setPayouts] = useState<PayoutRecord[]>([]);
  const [employees, setEmployees] = useState<Node[]>([]);
  const [owners, setOwners] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    type: 'EMPLOYEE', // EMPLOYEE or OWNER
    nodeId: '',
    amount: 0,
    accountType: 'CASH',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear()
  });

  const fetchData = async () => {
    try {
      const [balRes, lRes, eRes, oRes] = await Promise.all([
        api.get('/finance/balance'),
        api.get('/finance/ledger'),
        api.get('/users/employees'),
        api.get('/users/owners')
      ]);
      setBalance(balRes.data.balance);
      setPayouts(lRes.data.filter((tx: any) => tx.category === 'SALARY' || tx.category === 'OWNER_SETTLEMENT' || tx.category === 'PAYOUT'));
      setEmployees(eRes.data);
      setOwners(oRes.data);
    } catch (err) {
      console.error('Error fetching payout data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleNodeChange = (id: string) => {
    const list = formData.type === 'EMPLOYEE' ? employees : owners;
    const node = list.find(n => n.id === parseInt(id));
    setFormData({ ...formData, nodeId: id, amount: node?.baseSalary || 0 });
  };

  const handleProcessPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.amount > balance) {
      alert('CRITICAL ERROR: Insufficient Quantum Balance in Node Cashbook.');
      return;
    }

    try {
      await api.post('/finance/payouts/pay', {
        employeeId: formData.nodeId,
        amount: formData.amount,
        month: formData.month,
        year: formData.year,
        accountType: formData.accountType,
        type: formData.type
      });
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to initialize payout node.');
    }
  };

  return (
    <div className="space-y-10 pb-20 text-slate-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
            Disbursement <span className="text-rentra-orange">System</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">Automated Settlement & Salary Node</p>
        </div>
        <div className="flex gap-4">
           <div className="px-8 py-4 bg-white border border-slate-200 rounded-3xl flex items-center gap-6 shadow-sm">
              <div>
                <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1">Available Liquidity</p>
                <p className="text-xl font-black text-emerald-600">PKR {balance.toLocaleString()}</p>
              </div>
              <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 border border-emerald-100">
                <TrendingUp size={20} />
              </div>
           </div>
           <button 
             onClick={() => setIsModalOpen(true)}
             className="px-8 py-4 bg-rentra-orange hover:scale-105 rounded-3xl text-[10px] font-black uppercase tracking-widest text-white transition-all shadow-xl shadow-rentra-orange/30 flex items-center gap-2"
           >
             <Banknote size={18} /> Initialize Payout
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Payout List */}
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-white border border-slate-200 rounded-[3rem] overflow-hidden shadow-sm">
              <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                 <h3 className="text-lg font-black uppercase tracking-tight flex items-center gap-3 text-slate-900">
                    <ArrowDownCircle className="text-rentra-orange" size={20} /> Disbursement History
                 </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                     <tr className="border-b border-slate-100 text-[9px] font-black uppercase tracking-[0.3em] text-slate-400 bg-slate-50/30">
                       <th className="px-8 py-6">Ref Index</th>
                       <th className="px-8 py-6">Recipient Node</th>
                       <th className="px-8 py-6">Quantum</th>
                       <th className="px-8 py-6">Status</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                     {payouts.map(p => (
                       <tr key={p.id} className="group hover:bg-slate-50/50 transition-colors">
                         <td className="px-8 py-7 text-xs font-black text-slate-400 group-hover:text-slate-900 uppercase">#DS-{p.id.toString().padStart(4, '0')}</td>
                         <td className="px-8 py-7">
                            <p className="text-sm font-bold text-slate-900 mb-0.5">{p.description}</p>
                            <p className="text-[10px] font-black uppercase tracking-widest text-rentra-orange">{p.category}</p>
                         </td>
                         <td className="px-8 py-7">
                            <span className="text-sm font-black text-rose-600">- PKR {p.amount.toLocaleString()}</span>
                         </td>
                         <td className="px-8 py-7">
                            <span className="px-3 py-1 bg-emerald-50 border border-emerald-100 text-emerald-600 text-[9px] font-black rounded-lg uppercase tracking-widest flex items-center gap-1.5 w-fit">
                               <CheckCircle2 size={10} /> CLEARANCE
                            </span>
                         </td>
                       </tr>
                     ))}
                  </tbody>
                </table>
                {!loading && payouts.length === 0 && (
                   <div className="p-20 text-center">
                     <p className="text-xs font-black uppercase tracking-[0.4em] text-slate-300">Fiscal Stream Ledger Empty</p>
                   </div>
                )}
              </div>
           </div>
        </div>

        {/* Node Index sidebar */}
        <div className="space-y-6">
           <div className="bg-white border border-slate-200 p-8 rounded-[3rem] space-y-6 shadow-sm">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 border-b border-slate-100 pb-4 flex items-center gap-2">
                 <Users size={14} className="text-rentra-orange" /> Registered Node Staff
              </h4>
              <div className="space-y-4 max-h-[400px] overflow-y-auto no-scrollbar">
                 {employees.map(e => (
                    <div key={e.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all cursor-pointer group border border-slate-100">
                       <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-rentra-orange/10 flex items-center justify-center text-rentra-orange font-black text-xs">{e.name[0]}</div>
                          <div>
                             <p className="text-xs font-black text-slate-900">{e.name}</p>
                             <p className="text-[9px] font-bold text-slate-400 uppercase">Base Salary: Rs. {e.baseSalary?.toLocaleString() || 0}</p>
                          </div>
                       </div>
                       <ChevronRight size={14} className="text-slate-300 group-hover:text-rentra-orange group-hover:translate-x-1 transition-all" />
                    </div>
                 ))}
              </div>
           </div>
        </div>
      </div>

      {/* NEW PAYOUT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)}></div>
          <div className="flex min-h-full items-center justify-center p-4 py-8">
          <div className="relative z-10 bg-white border border-slate-200 w-full max-w-2xl rounded-[3rem] p-6 md:p-10 shadow-2xl">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">Initialize <span className="text-rentra-orange">Disbursement</span></h2>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-2">Fiscal Clearance Protocol</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleProcessPayout} className="space-y-8">
              <div className="grid grid-cols-2 gap-6 bg-slate-50 p-6 rounded-3xl border border-slate-100">
                 <button 
                    type="button" onClick={() => setFormData({...formData, type: 'EMPLOYEE', nodeId: ''})}
                    className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${formData.type === 'EMPLOYEE' ? 'bg-white border-rentra-orange text-slate-900 shadow-sm' : 'bg-transparent border-slate-200 text-slate-400 hover:border-slate-300'}`}
                 >
                    <Users size={20} className={formData.type === 'EMPLOYEE' ? 'text-rentra-orange' : ''} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Employee Node</span>
                 </button>
                 <button 
                    type="button" onClick={() => setFormData({...formData, type: 'OWNER', nodeId: ''})}
                    className={`p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${formData.type === 'OWNER' ? 'bg-white border-rentra-orange text-slate-900 shadow-sm' : 'bg-transparent border-slate-200 text-slate-400 hover:border-slate-300'}`}
                 >
                    <Building2 size={20} className={formData.type === 'OWNER' ? 'text-rentra-orange' : ''} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Owner Entity</span>
                 </button>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Select Target Node</label>
                  <select 
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none appearance-none"
                    value={formData.nodeId} onChange={(e) => handleNodeChange(e.target.value)}
                  >
                    <option value="" disabled className="bg-white">Select Disburse Target</option>
                    {(formData.type === 'EMPLOYEE' ? employees : owners).map(n => (
                       <option key={n.id} value={n.id} className="bg-white">{n.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Disburse Quantum (PKR)</label>
                    <input 
                      required type="number"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                      value={formData.amount} onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Source Ledger</label>
                    <select 
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none appearance-none"
                      value={formData.accountType} onChange={(e) => setFormData({...formData, accountType: e.target.value})}
                    >
                       <option value="CASH" className="bg-white">Primary Cashbook</option>
                       <option value="BANK" className="bg-white">Bank Settlement Index</option>
                    </select>
                  </div>
                </div>

                <div className="p-6 bg-slate-50 border border-slate-100 rounded-3xl flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${balance >= formData.amount ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`}>
                         <Activity size={16} />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Node Balance Verification</span>
                   </div>
                   <span className={`text-xs font-black uppercase tracking-widest ${balance >= formData.amount ? 'text-emerald-600' : 'text-rose-600 animate-pulse'}`}>
                      {balance >= formData.amount ? 'AUTH SUCCESS' : 'INSUFFICIENT LIQUIDITY'}
                   </span>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 flex gap-4">
                 <button 
                   type="button" onClick={() => setIsModalOpen(false)}
                   className="flex-1 px-8 py-5 bg-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all"
                 >
                   Abort Process
                 </button>
                 <button 
                   type="submit" 
                   disabled={balance < formData.amount}
                   className="flex-[2] px-8 py-5 bg-rentra-orange disabled:opacity-30 disabled:hover:scale-100 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] transition-all shadow-xl shadow-rentra-orange/20"
                 >
                   Confirm Fiscal Disbursement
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

export default PayoutsManagementPage;
