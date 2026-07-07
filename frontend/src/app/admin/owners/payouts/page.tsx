'use client';

import React, { useState, useEffect } from 'react';
import RegisterTable from '@/components/RegisterTable';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

const PayoutsPage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('This Month');

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch withdrawals/payouts from transactions linked to owners
      const res = await api.get('/finance/ledger');
      const payouts = res.data.filter((t: any) => t.category === 'PAYOUT' || t.category === 'OWNER_SETTLEMENT');
      setData(payouts);
    } catch (err: any) {
      console.error('Error fetching payouts:', err);
      toast.error('Failed to index payout nodes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { key: 'date', label: 'Date', className: 'w-32' },
    { key: 'payee', label: 'Owner / Recipient', className: 'w-48 font-black uppercase text-slate-900' },
    { key: 'refNo', label: 'Instrument / Ref', className: 'w-32' },
    { key: 'method', label: 'Channel', className: 'w-32 uppercase' },
    { key: 'description', label: 'Description', className: 'w-1/3' },
    { key: 'amount', label: 'Disbursement', align: 'right' as const, className: 'font-black text-rose-600' },
  ];

  const formattedData = data.map(item => ({
    ...item,
    date: new Date(item.createdAt).toLocaleDateString(),
    payee: item.payee || 'Owner Node',
    refNo: item.referenceNo || item.chequeNo || '---',
    method: item.paymentMethod || 'BANK',
    amount: `PKR ${parseFloat(item.amount).toLocaleString()}`,
  }));

  const totalDisbursed = data.reduce((acc, i) => acc + parseFloat(i.amount), 0);

  return (
    <div className="space-y-6 container mx-auto py-10 px-4">
      <RegisterTable 
        title="Owner Payout Node Register"
        data={formattedData}
        columns={columns}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        totalBalance={-totalDisbursed}
        loading={loading}
      />
    </div>
  );
};

export default PayoutsPage;
