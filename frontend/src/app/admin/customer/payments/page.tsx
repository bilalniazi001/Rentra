'use client';

import React, { useState, useEffect } from 'react';
import RegisterTable from '@/components/RegisterTable';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

const CustomerPaymentsPage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('This Month');

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch all CREDIT transactions related to customer bookings
      const res = await api.get('/finance/customer-history');
      const payments = res.data.filter((t: any) => t.type === 'CREDIT');
      setData(payments);
    } catch (err: any) {
      console.error('Error fetching customer payments:', err);
      toast.error('Failed to index customer payment nodes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { key: 'date', label: 'Payment Date', className: 'w-32' },
    { key: 'customer', label: 'Customer Name', className: 'w-48 font-black uppercase text-slate-900' },
    { key: 'refNo', label: 'Reference / Receipt', className: 'w-32' },
    { key: 'method', label: 'Payment Method', className: 'w-40 uppercase font-bold' },
    { key: 'category', label: 'Account', className: 'w-32' },
    { key: 'amount', label: 'Amount Received', align: 'right' as const, className: 'font-black text-emerald-600' },
  ];

  const formattedData = data.map(item => ({
    ...item,
    date: new Date(item.createdAt).toLocaleDateString(),
    customer: item.booking?.customer?.name || 'Client Node',
    refNo: item.referenceNo || `REC-${item.id}`,
    method: item.paymentMethod || 'CASH',
    category: item.category,
    amount: `PKR ${parseFloat(item.amount).toLocaleString()}`,
  }));

  const totalReceived = data.reduce((acc, i) => acc + parseFloat(i.amount), 0);

  return (
    <div className="space-y-6 container mx-auto py-10 px-4">
      <RegisterTable 
        title="Customer Payment Register"
        data={formattedData}
        columns={columns}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        totalBalance={totalReceived}
        loading={loading}
      />
    </div>
  );
};

export default CustomerPaymentsPage;
