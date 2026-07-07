'use client';

import React, { useState, useEffect } from 'react';
import RegisterTable from '@/components/RegisterTable';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

const SettlementsPage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('This Year');

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/finance/settlements');
      setData(res.data);
    } catch (err: any) {
      console.error('Error fetching settlements:', err);
      toast.error('Failed to index settlement records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { key: 'date', label: 'Settlement Date', className: 'w-32' },
    { key: 'owner', label: 'Asset Holder', className: 'w-48 font-black uppercase text-slate-900' },
    { key: 'vehicle', label: 'Vehicle Unit', className: 'w-48 font-bold' },
    { key: 'amount', label: 'Settled Amount', align: 'right' as const, className: 'font-black text-emerald-600' },
    { key: 'status', label: 'Status', className: 'w-24 text-center' }
  ];

  const formattedData = data.map(item => ({
    ...item,
    date: new Date(item.date).toLocaleDateString(),
    owner: item.owner?.name || 'Owner Node',
    vehicle: `${item.vehicle?.plateNo} - ${item.vehicle?.model}`,
    amount: `PKR ${parseFloat(item.amount).toLocaleString()}`,
    status: 'Settled'
  }));

  const totalSettled = data.reduce((acc, i) => acc + parseFloat(i.amount), 0);

  return (
    <div className="space-y-6 container mx-auto py-10 px-4">
      <RegisterTable 
        title="Owner Settlement History"
        data={formattedData}
        columns={columns}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        totalBalance={totalSettled}
        loading={loading}
      />
    </div>
  );
};

export default SettlementsPage;
