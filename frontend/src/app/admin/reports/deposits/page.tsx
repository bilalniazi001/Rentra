'use client';

import React, { useState, useEffect } from 'react';
import RegisterTable from '@/components/RegisterTable';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

const DepositDetailsPage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/finance/ledger');
      // Filter for CREDIT transactions (Deposits)
      const deposits = res.data.filter((t: any) => t.type === 'CREDIT');
      setData(deposits);
    } catch (err: any) {
      console.error('Error fetching deposits:', err);
      toast.error('Failed to index deposit nodes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { key: 'date', label: 'Deposit Date', className: 'w-32' },
    { key: 'customer', label: 'Source Entity', className: 'w-48 font-black uppercase text-slate-900' },
    { key: 'method', label: 'Channel', className: 'w-32 uppercase font-bold' },
    { key: 'refNo', label: 'Ref. #', className: 'w-32 font-bold' },
    { key: 'amount', label: 'Amount Deposited', align: 'right' as const, className: 'font-black text-emerald-600' },
  ];

  const formattedData = data.map(item => ({
    ...item,
    date: new Date(item.createdAt).toLocaleDateString(),
    customer: item.payee || item.booking?.customer?.name || 'Incoming Node',
    method: item.paymentMethod || 'CASH',
    refNo: item.referenceNo || `DEP-${item.id}`,
    amount: `PKR ${parseFloat(item.amount).toLocaleString()}`,
  }));

  const totalDeposits = data.reduce((acc, i) => acc + parseFloat(i.amount), 0);

  return (
    <div className="container mx-auto py-10 px-4">
      <RegisterTable 
        title="Revenue & Deposit Audit"
        data={formattedData}
        columns={columns}
        totalBalance={totalDeposits}
        loading={loading}
      />
    </div>
  );
};

export default DepositDetailsPage;
