'use client';

import React, { useState, useEffect } from 'react';
import RegisterTable from '@/components/RegisterTable';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

const ExpensesPage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('This Month');

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/finance/ledger');
      // Filter for DEBIT only in frontend for now, or use a specific backend endpoint if performance is key
      const debits = res.data.filter((t: any) => t.type === 'DEBIT');
      setData(debits);
    } catch (err: any) {
      console.error('Error fetching expenses:', err);
      toast.error('Failed to index expense ledger.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { key: 'date', label: 'Date', className: 'w-32' },
    { key: 'refNo', label: 'Ref. No.', className: 'w-32' },
    { key: 'payee', label: 'Vendor / Payee', className: 'w-48 font-black uppercase' },
    { key: 'category', label: 'Expense Category', className: 'w-40 font-bold text-rose-600' },
    { key: 'description', label: 'Memo', className: 'w-1/3 italic' },
    { key: 'amount', label: 'Payment Amount', align: 'right' as const, className: 'font-black' },
  ];

  const formattedData = data.map(item => ({
    ...item,
    date: new Date(item.createdAt).toLocaleDateString(),
    refNo: item.referenceNo || '---',
    payee: item.payee || 'Expense Node',
    category: item.category,
    amount: `PKR ${parseFloat(item.amount).toLocaleString()}`,
  }));

  const totalExpense = data.reduce((acc, i) => acc + parseFloat(i.amount), 0);

  return (
    <div className="space-y-6 container mx-auto py-10 px-4">
      <RegisterTable 
        title="Expense Outflow Register"
        data={formattedData}
        columns={columns}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        totalBalance={-totalExpense}
        loading={loading}
      />
    </div>
  );
};

export default ExpensesPage;
