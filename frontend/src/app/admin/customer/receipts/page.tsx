'use client';

import React, { useState, useEffect } from 'react';
import RegisterTable from '@/components/RegisterTable';
import DocumentView from '@/components/DocumentView';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';
import { X } from 'lucide-react';

const SalesReceiptsPage = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);
  const [dateRange, setDateRange] = useState('This Year');

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch transactions that are related to bookings (Sales/Revenue)
      const res = await api.get('/finance/customer-history');
      setData(res.data);
    } catch (err: any) {
      console.error('Error fetching receipts:', err);
      toast.error('Failed to index receipt nodes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = [
    { key: 'date', label: 'Date', className: 'w-32' },
    { key: 'receiptNo', label: 'Receipt #', className: 'w-32 font-bold' },
    { key: 'customer', label: 'Customer', className: 'w-48 font-black uppercase text-slate-900' },
    { key: 'method', label: 'Payment Method', className: 'w-40 uppercase' },
    { key: 'amount', label: 'Total Amount', align: 'right' as const, className: 'font-black text-emerald-600' },
    { key: 'status', label: 'Status', className: 'w-24 text-center' }
  ];

  const formattedData = data.map(item => ({
    ...item,
    date: new Date(item.createdAt).toLocaleDateString(),
    receiptNo: `REC-${item.id.toString().padStart(5, '0')}`,
    customer: item.booking?.customer?.name || 'Guest Customer',
    method: item.paymentMethod || 'CASH',
    amount: `PKR ${parseFloat(item.amount).toLocaleString()}`,
    status: 'Paid'
  }));

  const handleRowClick = (row: any) => {
    // Transform transaction data for DocumentView
    const docData = {
      title: 'Sales Receipt',
      documentNo: row.receiptNo,
      status: 'Paid' as const,
      date: row.date,
      customer: {
        name: row.customer,
        phone: row.booking?.customer?.phone,
        address: row.booking?.customer?.address
      },
      items: [
        {
          service: 'Vehicle Rental Service',
          description: `Contract Node #BK-${row.bookingId} | ${row.booking?.vehicle?.plateNo} - ${row.booking?.vehicle?.model}`,
          qty: 1,
          rate: parseFloat(row.amount),
          amount: parseFloat(row.amount)
        }
      ],
      total: parseFloat(row.amount),
      paymentMethod: row.method,
      glSummary: [
        { account: 'Accounts Receivable', debit: parseFloat(row.amount), credit: 0 },
        { account: row.category, debit: 0, credit: parseFloat(row.amount) }
      ],
      history: [
        { user: 'System Admin', action: 'Sales receipt generated from booking completion.', timestamp: row.date }
      ]
    };
    setSelectedReceipt(docData);
  };

  return (
    <div className="container mx-auto py-10 px-4 relative">
      <RegisterTable 
        title="Sales Receipt Register"
        data={formattedData}
        columns={columns}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        onRowClick={handleRowClick}
        loading={loading}
      />

      {/* DOCUMENT MODAL */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
           <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setSelectedReceipt(null)}></div>
           <div className="relative z-10 w-full h-[95vh] max-w-[95vw] overflow-hidden rounded-2xl shadow-2xl border border-slate-200">
              <DocumentView 
                {...selectedReceipt} 
                onClose={() => setSelectedReceipt(null)}
              />
           </div>
        </div>
      )}
    </div>
  );
};

export default SalesReceiptsPage;
