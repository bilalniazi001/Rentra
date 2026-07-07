'use client';

import React, { useState, useEffect } from 'react';
import RegisterTable from '@/components/RegisterTable';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

const LedgerPage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('This Year');

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/finance/ledger'); // Similar data source but can be filtered/categorized
      setData(res.data);
    } catch (err: any) {
      console.error('Error fetching ledger:', err);
      toast.error('Failed to index general ledger nodes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { key: 'account', label: 'CoA Account', className: 'w-48 font-black uppercase text-slate-900 bg-slate-50/50' },
    { key: 'date', label: 'Activity Date', className: 'w-32' },
    { key: 'type', label: 'Nature', className: 'w-24 uppercase' },
    { key: 'description', label: 'Memo / Description', className: 'w-1/3' },
    { key: 'debit', label: 'Debit', align: 'right' as const, className: 'text-rose-600' },
    { key: 'credit', label: 'Credit', align: 'right' as const, className: 'text-emerald-600' },
  ];

  const formattedData = data.map(item => ({
    ...item,
    account: item.category,
    date: new Date(item.createdAt).toLocaleDateString(),
    debit: item.type === 'DEBIT' ? `PKR ${parseFloat(item.amount).toLocaleString()}` : '',
    credit: item.type === 'CREDIT' ? `PKR ${parseFloat(item.amount).toLocaleString()}` : '',
  }));

  const totalDebit = data.filter(t => t.type === 'DEBIT').reduce((acc, i) => acc + parseFloat(i.amount), 0);
  const totalCredit = data.filter(t => t.type === 'CREDIT').reduce((acc, i) => acc + parseFloat(i.amount), 0);

  return (
    <div className="space-y-6 container mx-auto py-10 px-4">
      <RegisterTable 
        title="General Ledger Register"
        data={formattedData}
        columns={columns}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        totalBalance={totalCredit - totalDebit}
        loading={loading}
      />
    </div>
  );
};

export default LedgerPage;
