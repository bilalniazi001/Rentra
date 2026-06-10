'use client';

import React, { useRef } from 'react';
import { 
  X, 
  Printer, 
  Download, 
  FileText, 
  Globe, 
  Phone, 
  Mail,
  Zap,
  CheckCircle,
  QrCode
} from 'lucide-react';

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
}

const InvoiceModal: React.FC<InvoiceModalProps> = ({ isOpen, onClose, data }) => {
  const printRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !data) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      ></div>
      <div className="flex min-h-full items-center justify-center p-4 py-8">

        {/* Modal Container */}
        <div className="relative z-10 w-full max-w-4xl bg-white rounded-[2rem] shadow-2xl overflow-hidden flex flex-col">
        
        {/* Toolbar */}
        <div className="flex items-center justify-between px-8 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <p className="text-xs font-black text-slate-900 uppercase tracking-widest">Billing Engine</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handlePrint}
              className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-all flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest"
            >
              <Printer className="w-4 h-4" /> Print
            </button>
            <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-all flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest">
              <Download className="w-4 h-4" /> PDF
            </button>
            <div className="w-[1px] h-4 bg-slate-200 mx-2"></div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Invoice Body */}
        <div className="flex-1 overflow-y-auto p-12 print:p-0" id="invoice-content" ref={printRef}>
          <div className="space-y-12">
            {/* Header */}
            <div className="flex justify-between items-start">
              <div className="space-y-4">
                <h1 className="text-5xl font-black text-slate-900 tracking-tighter">
                  REN<span className="text-rose-600">TRA.</span>
                </h1>
                <div className="space-y-0.5">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rentra Fleet Global HQ</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">DHA Phase 6, Karachi, Pakistan</p>
                </div>
              </div>
              <div className="text-right space-y-2">
                <div className="inline-flex px-3 py-1 bg-green-50 text-green-600 rounded-full text-[9px] font-black uppercase tracking-widest">Confirmed Payment</div>
                <p className="text-xs font-bold text-slate-400 uppercase">{data.invoiceNo}</p>
                <p className="text-sm font-black text-slate-900">{new Date(data.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-12 pt-8 border-t border-slate-100">
               <div className="space-y-4">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Billed To</p>
                  <div className="space-y-1">
                    <p className="text-lg font-black text-slate-900">{data.customer.name}</p>
                    <p className="text-xs font-bold text-slate-500">{data.customer.email}</p>
                    <p className="text-xs font-bold text-slate-500">{data.customer.phone}</p>
                  </div>
               </div>
               <div className="space-y-4">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Asset Details</p>
                  <div className="space-y-1">
                    <p className="text-lg font-black text-slate-900">{data.vehicle.model}</p>
                    <p className="text-xs font-black text-rose-600 uppercase tracking-widest">{data.vehicle.plateNo}</p>
                    <p className="text-xs font-bold text-slate-500">Rental Period: {new Date(data.duration.from).toLocaleDateString()} - {new Date(data.duration.to).toLocaleDateString()}</p>
                  </div>
               </div>
            </div>

            {/* Table */}
            <div className="space-y-4">
               <div className="grid grid-cols-4 px-4 py-2 bg-slate-50 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-400">
                  <div className="col-span-2">Service Description</div>
                  <div className="text-center">Tax</div>
                  <div className="text-right">Amount</div>
               </div>
               <div className="space-y-3 px-4">
                  {data.charges.map((charge: any, i: number) => (
                    <div key={i} className="grid grid-cols-4 items-center">
                       <div className="col-span-2">
                          <p className="text-sm font-bold text-slate-700">{charge.desc}</p>
                       </div>
                       <div className="text-center text-xs font-bold text-slate-400">0%</div>
                       <div className="text-right text-sm font-black text-slate-900">Rs. {charge.amount.toLocaleString()}</div>
                    </div>
                  ))}
               </div>
            </div>

            {/* Total Section */}
            <div className="flex justify-between items-end pt-12 border-t border-slate-100">
               <div className="flex items-center gap-6">
                  <div className="p-4 bg-slate-900 rounded-2xl">
                    <QrCode className="w-12 h-12 text-white" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-green-500" /> Digital Signature
                    </p>
                    <p className="text-[9px] font-bold text-slate-400 max-w-[150px]">Verified transaction recorded on Rentra Ledger Node.</p>
                  </div>
               </div>
               <div className="text-right space-y-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Grand Total</p>
                  <p className="text-5xl font-black text-slate-900 tracking-tighter">Rs. {data.total.toLocaleString()}</p>
               </div>
            </div>

            {/* Footer */}
            <div className="pt-12 flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase tracking-widest opacity-60">
               <div className="flex gap-6">
                 <span className="flex items-center gap-1"><Globe className="w-3 h-3" /> rentra.io</span>
                 <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> accounts@rentra.com</span>
               </div>
               <p>© 2026 Rentra Global Ops.</p>
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceModal;
