'use client';

import React, { useState, useEffect } from 'react';
import RegisterTable from '@/components/RegisterTable';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

const CheckRegisterPage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/finance/ledger');
      // Filter for transactions with a check number
      const checks = res.data.filter((t: any) => t.chequeNo || t.paymentMethod === 'BANK');
      setData(checks);
    } catch (err: any) {
      console.error('Error fetching check register:', err);
      toast.error('Failed to index instrument nodes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { key: 'date', label: 'Date', className: 'w-32' },
    { key: 'refNo', label: 'Check / Ref #', className: 'w-32 font-bold' },
    { key: 'payee', label: 'Payee / Recipient', className: 'w-48 font-black uppercase text-slate-900' },
    { key: 'category', label: 'CoA Account', className: 'w-40' },
    { key: 'amount', label: 'Disbursement', align: 'right' as const, className: 'font-black text-rose-600' },
  ];

  const formattedData = data.map(item => ({
    ...item,
    date: new Date(item.createdAt).toLocaleDateString(),
    refNo: item.chequeNo || item.referenceNo || '---',
    payee: item.payee || 'Vendor Node',
    amount: `PKR ${parseFloat(item.amount).toLocaleString()}`,
  }));

  const totalDisbursed = data.reduce((acc, i) => acc + parseFloat(i.amount), 0);

  return (
    <div className="container mx-auto py-10 px-4">
      <RegisterTable 
        title="Check & Instrument Register"
        data={formattedData}
        columns={columns}
        totalBalance={-totalDisbursed}
        loading={loading}
      />
    </div>
  );
};

export default CheckRegisterPage;
