'use client';

import React, { useState, useEffect } from 'react';
import RegisterTable from '@/components/RegisterTable';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

const BalanceSheetPage = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('This Year');

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/finance/balance-sheet');
      setData(res.data);
    } catch (err: any) {
      console.error('Error fetching balance sheet:', err);
      toast.error('Failed to index balance sheet node.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { key: 'category', label: 'Financial Account', className: 'w-1/2' },
    { key: 'amount', label: 'Balance Node', align: 'right' as const, className: 'font-black' },
  ];

  const formattedData: any[] = [];
  if (data) {
    if (data.assets) {
       data.assets.forEach((a: any) => formattedData.push({ category: a.name, amount: `$${parseFloat(a.amount).toLocaleString()}` }));
    }
    if (data.liabilities) {
       data.liabilities.forEach((l: any) => formattedData.push({ category: l.name, amount: `($${parseFloat(l.amount).toLocaleString()})` }));
    }
    if (data.equity) {
       data.equity.forEach((e: any) => formattedData.push({ category: e.name, amount: `$${parseFloat(e.amount).toLocaleString()}` }));
    }
  }

  return (
    <div className="space-y-6 container mx-auto py-10 px-4">
      <RegisterTable 
        title="Balance Sheet Control"
        data={formattedData}
        columns={columns}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        totalBalance={data?.assets?.reduce((acc: any, i: any) => acc + parseFloat(i.amount), 0) - 
                    data?.liabilities?.reduce((acc: any, i: any) => acc + parseFloat(i.amount), 0)}
        loading={loading}
      />
    </div>
  );
};

export default BalanceSheetPage;
