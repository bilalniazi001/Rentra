'use client';

import React, { useState, useEffect } from 'react';
import RegisterTable from '@/components/RegisterTable';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

const TrialBalancePage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('This Year');

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/finance/trial-balance');
      setData(res.data);
    } catch (err: any) {
      console.error('Error fetching trial balance:', err);
      toast.error('Failed to index trial balance node.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { key: 'account', label: 'CoA Account', className: 'w-1/3' },
    { key: 'debit', label: 'Debit', align: 'right' as const, className: 'text-rose-600' },
    { key: 'credit', label: 'Credit', align: 'right' as const, className: 'text-emerald-600' },
    { key: 'balance', label: 'Net Balance', align: 'right' as const, className: 'font-black' },
  ];

  const formattedData = data.map(item => ({
    ...item,
    debit: item.debit > 0 ? `$${parseFloat(item.debit).toLocaleString()}` : '',
    credit: item.credit > 0 ? `$${parseFloat(item.credit).toLocaleString()}` : '',
    balance: `$${parseFloat(item.balance).toLocaleString()}`
  }));

  const totalDebit = data.reduce((acc, i) => acc + parseFloat(i.debit), 0);
  const totalCredit = data.reduce((acc, i) => acc + parseFloat(i.credit), 0);

  return (
    <div className="space-y-6 container mx-auto py-10 px-4">
      <RegisterTable 
        title="Trial Balance Ledger"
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

export default TrialBalancePage;
