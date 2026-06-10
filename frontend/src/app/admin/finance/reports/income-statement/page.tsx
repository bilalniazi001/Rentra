'use client';

import React, { useState, useEffect } from 'react';
import RegisterTable from '@/components/RegisterTable';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

const IncomeStatementPage = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('This Year');

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/finance/income-statement');
      setData(res.data);
    } catch (err: any) {
      console.error('Error fetching income statement:', err);
      toast.error('Failed to index income statement data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { key: 'category', label: 'Financial Node', className: 'w-1/2' },
    { key: 'type', label: 'Nature', className: 'uppercase tracking-tighter' },
    { key: 'amount', label: 'Value', align: 'right' as const, className: 'font-black' },
  ];

  // Map data correctly for the table
  const formattedData: any[] = [];
  if (data) {
    if (data.revenue) {
       formattedData.push({ category: 'Gross Rental Revenue', type: 'Credit', amount: `$${data.revenue.toLocaleString()}` });
    }
    if (data.expenses) {
       formattedData.push({ category: 'Total Operating Expenses', type: 'Debit', amount: `($${data.expenses.toLocaleString()})` });
    }
  }

  return (
    <div className="space-y-6 container mx-auto py-10 px-4">
      <RegisterTable 
        title="Income Statement Matrix"
        data={formattedData}
        columns={columns}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        totalBalance={data?.netIncome || 0}
        loading={loading}
      />
    </div>
  );
};

export default IncomeStatementPage;
