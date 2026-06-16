'use client';

import React, { useState, useEffect } from 'react';
import RegisterTable from '@/components/RegisterTable';
import DocumentView from '@/components/DocumentView';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

const InvoicesPage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [dateRange, setDateRange] = useState('This Year');

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch bookings that are not yet cancelled (Active/Completed/Draft)
      const res = await api.get('/bookings');
      setData(res.data);
    } catch (err: any) {
      console.error('Error fetching invoices:', err);
      toast.error('Failed to index invoice nodes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { key: 'date', label: 'Billing Date', className: 'w-32' },
    { key: 'invoiceNo', label: 'Invoice #', className: 'w-32 font-bold' },
    { key: 'customer', label: 'Customer', className: 'w-48 font-black uppercase text-slate-900' },
    { key: 'vehicle', label: 'Vehicle Unit', className: 'w-48' },
    { key: 'amount', label: 'Balance Due', align: 'right' as const, className: 'font-black text-rose-600' },
    { key: 'status', label: 'Status', className: 'w-24 text-center' }
  ];

  const formattedData = data.map(item => ({
    ...item,
    date: new Date(item.createdAt).toLocaleDateString(),
    invoiceNo: `INV-${item.id.toString().padStart(5, '0')}`,
    customer: item.customer?.name || 'Guest',
    vehicle: `${item.vehicle?.plateNo} - ${item.vehicle?.model}`,
    amount: `PKR ${parseFloat(item.totalRent || 0).toLocaleString()}`,
    status: item.status === 'COMPLETED' ? 'Paid' : 'Pending'
  }));

  const handleRowClick = (row: any) => {
    const docData = {
      title: 'Sales Invoice',
      documentNo: row.invoiceNo,
      status: row.status as any,
      date: row.date,
      customer: {
        name: row.customer,
        phone: row.customer?.phone,
        address: row.customer?.address
      },
      items: [
        {
          service: 'Rental Node Allocation',
          description: `Contract ID #BK-${row.id} | Period: ${new Date(row.startDate).toLocaleDateString()} to ${row.endDate ? new Date(row.endDate).toLocaleDateString() : 'Active'}`,
          qty: 1,
          rate: parseFloat(row.totalRent || 0),
          amount: parseFloat(row.totalRent || 0)
        }
      ],
      total: parseFloat(row.totalRent || 0),
      paymentMethod: row.paymentMethod || 'Manual Entry',
      glSummary: [
        { account: 'Accounts Receivable', debit: parseFloat(row.totalRent || 0), credit: 0 },
        { account: 'Rental Revenue', debit: 0, credit: parseFloat(row.totalRent || 0) }
      ],
      history: [
        { user: 'System', action: 'Invoice generated automatically upon contract activation.', timestamp: row.date }
      ]
    };
    setSelectedInvoice(docData);
  };

  return (
    <div className="container mx-auto py-10 px-4 relative">
      <RegisterTable 
        title="Invoice Register"
        data={formattedData}
        columns={columns}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onRowClick={handleRowClick}
        loading={loading}
      />

      {/* DOCUMENT MODAL */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
           <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setSelectedInvoice(null)}></div>
           <div className="relative z-10 w-full h-[95vh] max-w-[95vw] overflow-hidden rounded-2xl shadow-2xl border border-slate-200">
              <DocumentView 
                {...selectedInvoice} 
                onClose={() => setSelectedInvoice(null)}
              />
           </div>
        </div>
      )}
    </div>
  );
};

export default InvoicesPage;
