'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';
import { AlertCircle, CheckCircle2, Clock, TrendingUp } from 'lucide-react';

interface PendingBooking {
  id: number;
  customer: { name: string; phone?: string };
  vehicle: { plateNo: string; model: string };
  startDate: string;
  endDate: string | null;
  status: string;
  totalRent: string;
  securityDeposit: string;
  totalPaid: number;
  totalDue: number;
  balance: number;
  isOverdue: boolean;
  paymentsCount: number;
}

const CustomerPendingsPage = () => {
  const [data, setData] = useState<PendingBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/finance/customer-pendings');
      setData(res.data);
    } catch (err: any) {
      toast.error('Failed to load pending receivables.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const totalOutstanding = data.reduce((acc, d) => acc + d.balance, 0);
  const overdueCount = data.filter(d => d.isOverdue).length;

  return (
    <div className="space-y-8 pb-20 px-4 py-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
          Customer <span className="text-rentra-orange">Pendings</span>
        </h1>
        <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">
          Outstanding Receivables Report
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Outstanding</p>
          <p className="text-2xl font-black text-rose-500 mt-1">PKR {totalOutstanding.toLocaleString()}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Open Contracts</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{data.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Overdue</p>
          <p className="text-2xl font-black text-rose-600 mt-1">{overdueCount}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Avg. Balance</p>
          <p className="text-2xl font-black text-amber-600 mt-1">
            PKR {data.length > 0 ? Math.round(totalOutstanding / data.length).toLocaleString() : 0}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50">
                {['Contract', 'Customer', 'Vehicle', 'Duration', 'Total Due', 'Paid', 'Balance', 'Status'].map(h => (
                  <th key={h} className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={8} className="px-8 py-20 text-center text-slate-400 text-sm font-bold">Loading...</td></tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-8 py-20 text-center">
                    <CheckCircle2 size={40} className="text-emerald-400 mx-auto mb-2" />
                    <p className="text-slate-400 font-black uppercase tracking-widest text-sm">No Pending Receivables</p>
                  </td>
                </tr>
              ) : data.map(item => (
                <tr key={item.id} className={`hover:bg-slate-50 transition-colors ${item.isOverdue ? 'bg-rose-50/30' : ''}`}>
                  <td className="px-6 py-5">
                    <span className="text-sm font-black text-slate-900">#BK-{item.id.toString().padStart(4, '0')}</span>
                  </td>
                  <td className="px-6 py-5">
                    <p className="text-sm font-black text-slate-900">{item.customer?.name}</p>
                    {item.customer?.phone && <p className="text-[10px] text-slate-400 font-bold">{item.customer.phone}</p>}
                  </td>
                  <td className="px-6 py-5">
                    <p className="text-sm font-bold text-slate-700">{item.vehicle?.plateNo}</p>
                    <p className="text-[10px] text-slate-400">{item.vehicle?.model}</p>
                  </td>
                  <td className="px-6 py-5">
                    <p className="text-xs font-bold text-slate-700">{new Date(item.startDate).toLocaleDateString('en-PK')}</p>
                    <p className="text-[10px] text-slate-400">→ {item.endDate ? new Date(item.endDate).toLocaleDateString('en-PK') : 'Ongoing'}</p>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-sm font-black text-slate-900">PKR {item.totalDue.toLocaleString()}</span>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-sm font-black text-emerald-600">PKR {item.totalPaid.toLocaleString()}</span>
                    {item.paymentsCount > 0 && (
                      <p className="text-[9px] text-slate-400 font-bold">{item.paymentsCount} payment(s)</p>
                    )}
                  </td>
                  <td className="px-6 py-5">
                    <span className={`text-sm font-black ${item.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      PKR {item.balance.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    {item.isOverdue ? (
                      <span className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 border border-rose-200 rounded-full text-[10px] font-black text-rose-600 uppercase">
                        <AlertCircle size={11} /> Overdue
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 border border-orange-200 rounded-full text-[10px] font-black text-orange-600 uppercase">
                        <Clock size={11} /> {item.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CustomerPendingsPage;
