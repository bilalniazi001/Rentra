'use client';

import React, { useState, useEffect } from 'react';
import RegisterTable from '@/components/RegisterTable';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

const RefundsPage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('This Month');

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch all DEBIT transactions related to customers (Refunds)
      const res = await api.get('/finance/customer-history');
      const refunds = res.data.filter((t: any) => t.type === 'DEBIT');
      setData(refunds);
    } catch (err: any) {
      console.error('Error fetching refunds:', err);
      toast.error('Failed to index refund nodes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { key: 'date', label: 'Refund Date', className: 'w-32' },
    { key: 'customer', label: 'Client Node', className: 'w-48 font-black uppercase text-slate-900' },
    { key: 'refNo', label: 'Ref. No.', className: 'w-32' },
    { key: 'method', label: 'Refund Method', className: 'w-40 uppercase font-bold' },
    { key: 'amount', label: 'Refunded Amount', align: 'right' as const, className: 'font-black text-rose-600' },
  ];

  const formattedData = data.map(item => ({
    ...item,
    date: new Date(item.createdAt).toLocaleDateString(),
    customer: item.booking?.customer?.name || 'Client',
    refNo: item.referenceNo || `REF-${item.id}`,
    method: item.paymentMethod || 'CASH',
    amount: `PKR ${parseFloat(item.amount).toLocaleString()}`,
  }));

  const totalRefunded = data.reduce((acc, i) => acc + parseFloat(i.amount), 0);

  return (
    <div className="space-y-6 container mx-auto py-10 px-4">
      <RegisterTable 
        title="Payment Refund Register"
        data={formattedData}
        columns={columns}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        totalBalance={-totalRefunded}
        loading={loading}
      />
    </div>
  );
};

export default RefundsPage;
