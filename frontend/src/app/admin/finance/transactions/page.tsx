'use client';

import React, { useState, useEffect } from 'react';
import RegisterTable from '@/components/RegisterTable';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

const TransactionsPage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('This Month');

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/finance/ledger');
      setData(res.data);
    } catch (err: any) {
      console.error('Error fetching transactions:', err);
      toast.error('Failed to index transaction node.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { key: 'date', label: 'Date', className: 'w-24' },
    { key: 'type', label: 'Type', className: 'w-24 font-bold uppercase tracking-tighter' },
    { key: 'refNo', label: 'Ref. No.', className: 'w-32' },
    { key: 'payee', label: 'Payee', className: 'w-48 font-black uppercase text-slate-900' },
    { key: 'account', label: 'CoA Account', className: 'w-40' },
    { key: 'description', label: 'Description', className: 'w-1/4 italic' },
    { key: 'payments', label: 'Payments', align: 'right' as const, className: 'text-rose-600' },
    { key: 'deposits', label: 'Deposits', align: 'right' as const, className: 'text-emerald-600' },
  ];

  const formattedData = data.map(item => ({
    ...item,
    date: new Date(item.createdAt).toLocaleDateString(),
    type: item.type === 'CREDIT' ? 'Deposit' : 'Payment',
    refNo: item.referenceNo || '---',
    payee: item.payee || 'System / Booking',
    account: item.category,
    payments: item.type === 'DEBIT' ? `PKR ${parseFloat(item.amount).toLocaleString()}` : '',
    deposits: item.type === 'CREDIT' ? `PKR ${parseFloat(item.amount).toLocaleString()}` : '',
  }));

  const totalPayments = data.filter(t => t.type === 'DEBIT').reduce((acc, i) => acc + parseFloat(i.amount), 0);
  const totalDeposits = data.filter(t => t.type === 'CREDIT').reduce((acc, i) => acc + parseFloat(i.amount), 0);

  return (
    <div className="space-y-6 container mx-auto py-10 px-4">
      <RegisterTable 
        title="Transaction Register"
        data={formattedData}
        columns={columns}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        totalBalance={totalDeposits - totalPayments}
        loading={loading}
        filters={[
          {
            label: 'Account',
            options: ['All Accounts', 'CASH', 'BANK'],
            value: 'All Accounts',
            onChange: () => {}
          }
        ]}
      />
    </div>
  );
};

export default TransactionsPage;
