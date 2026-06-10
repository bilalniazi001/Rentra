'use client';

import React, { useState, useEffect } from 'react';
import RegisterTable from '@/components/RegisterTable';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

const CustomerPendingsPage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch bookings that are not COMPLETED or CANCELLED (Pending/Active)
      const res = await api.get('/bookings');
      const pendings = res.data.filter((b: any) => b.status === 'ACTIVE' || b.status === 'DRAFT');
      setData(pendings);
    } catch (err: any) {
      console.error('Error fetching pendings:', err);
      toast.error('Failed to index pending receivables.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { key: 'customer', label: 'Customer Node', className: 'w-48 font-black uppercase text-slate-900' },
    { key: 'bookingId', label: 'Contract #', className: 'w-32 font-bold' },
    { key: 'vehicle', label: 'Unit Allocation', className: 'w-48' },
    { key: 'duration', label: 'Lease Duration', className: 'w-48 italic text-slate-400' },
    { key: 'amount', label: 'Projected Revenue', align: 'right' as const, className: 'font-black text-rose-600' },
  ];

  const formattedData = data.map(item => ({
    ...item,
    customer: item.customer?.name || 'Client Node',
    bookingId: `BK-${item.id}`,
    vehicle: `${item.vehicle?.plateNo} - ${item.vehicle?.model}`,
    duration: `${new Date(item.startDate).toLocaleDateString()} -> ${item.endDate ? new Date(item.endDate).toLocaleDateString() : 'Active'}`,
    amount: `$${parseFloat(item.totalRent || 0).toLocaleString()}`,
  }));

  const totalProjected = data.reduce((acc, i) => acc + parseFloat(i.totalRent || 0), 0);

  return (
    <div className="container mx-auto py-10 px-4">
      <RegisterTable 
        title="Predictive Customer Receivables"
        data={formattedData}
        columns={columns}
        totalBalance={totalProjected}
        loading={loading}
      />
    </div>
  );
};

export default CustomerPendingsPage;
