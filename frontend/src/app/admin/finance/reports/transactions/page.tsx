'use client';

import React, { useState, useEffect } from 'react';
import RegisterTable from '@/components/RegisterTable';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

const TransactionHistoryPage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/finance/ledger');
      setData(res.data);
    } catch (err: any) {
      console.error('Error fetching transactions:', err);
      toast.error('Failed to index historical nodes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { key: 'date', label: 'Timestamp', className: 'w-40' },
    { key: 'type', label: 'Type', className: 'w-24 uppercase' },
    { key: 'category', label: 'Segment', className: 'w-32' },
    { key: 'payee', label: 'Entity', className: 'w-48 font-black text-slate-900' },
    { key: 'description', label: 'Audit Memo', className: 'w-1/3 italic' },
    { key: 'amount', label: 'Transaction Value', align: 'right' as const, className: 'font-black' },
  ];

  const formattedData = data.map(item => ({
    ...item,
    date: new Date(item.createdAt).toLocaleString(),
    amount: `$${parseFloat(item.amount).toLocaleString()}`,
    payee: item.payee || 'System Node'
  }));

  return (
    <div className="container mx-auto py-10 px-4">
      <RegisterTable 
        title="Comprehensive Transaction History"
        data={formattedData}
        columns={columns}
        loading={loading}
      />
    </div>
  );
};

export default TransactionHistoryPage;
