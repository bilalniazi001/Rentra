'use client';

import React from 'react';
import { 
  X, 
  Trash2, 
  Edit3, 
  Download, 
  Printer, 
  MoreVertical,
  ChevronDown,
  Paperclip,
  History,
  Info
} from 'lucide-react';

interface GLSummary {
  account: string;
  debit: number;
  credit: number;
}

interface DocumentViewProps {
  title: string;
  documentNo: string;
  status: 'Paid' | 'Pending' | 'Cancelled';
  date: string;
  customer: {
    name: string;
    address?: string;
    phone?: string;
  };
  items: {
    service: string;
    description: string;
    qty: number;
    rate: number;
    amount: number;
  }[];
  total: number;
  paymentMethod?: string;
  glSummary?: GLSummary[];
  history?: {
    user: string;
    action: string;
    timestamp: string;
  }[];
  onClose?: () => void;
}

const DocumentView: React.FC<DocumentViewProps> = ({
  title,
  documentNo,
  status,
  date,
  customer,
  items,
  total,
  paymentMethod,
  glSummary,
  history,
  onClose
}) => {
  return (
    <div className="bg-[#f0f3f5] min-h-screen p-6 flex gap-6 overflow-hidden">
      {/* Left Navigation (Placeholder for history list like in screenshot) */}
      <div className="w-80 bg-white border border-slate-200 rounded-lg shadow-sm hidden lg:block overflow-y-auto">
         <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
            <h3 className="text-xs font-black uppercase tracking-tighter text-slate-900">{title} History</h3>
         </div>
         <div className="divide-y divide-slate-50">
            {[1,2,3].map(i => (
              <div key={i} className={`p-4 hover:bg-slate-50 cursor-pointer transition-colors ${i === 1 ? 'bg-blue-50 border-l-4 border-blue-500' : ''}`}>
                 <div className="flex justify-between text-[11px] font-bold">
                    <span className="text-slate-400">{date}</span>
                    <span className="text-slate-900">PKR {total.toLocaleString()}</span>
                 </div>
                 <p className="text-xs font-black text-slate-800 mt-1">{customer.name}</p>
                 <span className="text-[10px] text-slate-400 mt-0.5 block">{title} #{i}</span>
              </div>
            ))}
         </div>
      </div>

      {/* Main Document Area */}
      <div className="flex-1 flex flex-col gap-6 overflow-y-auto">
         <div className="bg-white border border-slate-200 rounded-lg shadow-xl min-h-[400px] flex flex-col">
            {/* Document Header Bar */}
            <div className="p-3 border-b border-slate-100 flex items-center justify-between">
               <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded text-slate-400"><X size={18} /></button>
               <div className="flex items-center gap-1">
                  <button className="p-2 hover:bg-slate-100 rounded text-slate-600"><Trash2 size={16} /></button>
                  <button className="p-2 hover:bg-slate-100 rounded text-slate-600"><Edit3 size={16} /></button>
                  <button className="p-2 hover:bg-slate-100 rounded text-slate-600"><Download size={16} /></button>
                  <button className="p-2 hover:bg-slate-100 rounded text-slate-600"><Printer size={16} /></button>
                  <button className="p-2 hover:bg-slate-100 rounded text-slate-600"><MoreVertical size={16} /></button>
               </div>
            </div>

            {/* Document Body */}
            <div className="p-10 space-y-12">
               <div className="flex justify-between items-start">
                  <div className="space-y-4">
                     <div>
                        <h4 className="text-sm font-black text-slate-900">Rentra Global Co.</h4>
                        <p className="text-[10px] text-slate-400 leading-relaxed uppercase font-bold">
                           Authorized Mobility Solutions<br />
                           Pakistan Operations Node
                        </p>
                     </div>
                     <div className="pt-6">
                        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Bill To:</p>
                        <h4 className="text-sm font-black text-slate-900">{customer.name}</h4>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">{customer.address || customer.phone}</p>
                     </div>
                  </div>
                  <div className="text-right space-y-4">
                     <div>
                        <h1 className="text-2xl font-black text-[#0c313d] uppercase tracking-tighter">{title}</h1>
                        <p className="text-xs font-bold text-slate-400">#{documentNo}</p>
                        <span className={`inline-block px-3 py-1 rounded mt-2 text-[10px] font-black uppercase tracking-widest ${
                          status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'
                        }`}>
                          {status}
                        </span>
                     </div>
                     <div className="pt-4 grid grid-cols-2 gap-x-8 gap-y-2 text-right">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Date:</span>
                        <span className="text-[11px] font-black text-slate-900">{date}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Amount:</span>
                        <span className="text-[11px] font-black text-slate-900">PKR {total.toLocaleString()}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Payment:</span>
                        <span className="text-[11px] font-black text-slate-900">{paymentMethod || 'Credit/Cash'}</span>
                     </div>
                  </div>
               </div>

               {/* Items Table */}
               <div className="border border-slate-100 rounded-lg overflow-hidden">
                  <table className="w-full text-left">
                     <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                           <th className="p-4 text-[10px] font-black uppercase text-slate-400">Service / Node</th>
                           <th className="p-4 text-[10px] font-black uppercase text-slate-400">Description</th>
                           <th className="p-4 text-[10px] font-black uppercase text-slate-400 text-center">Qty</th>
                           <th className="p-4 text-[10px] font-black uppercase text-slate-400 text-right">Rate</th>
                           <th className="p-4 text-[10px] font-black uppercase text-slate-400 text-right">Amount</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-50">
                        {items.map((item, i) => (
                          <tr key={i}>
                             <td className="p-4 text-[11px] font-black text-slate-800">{item.service}</td>
                             <td className="p-4 text-[10px] text-slate-500 font-bold italic">{item.description}</td>
                             <td className="p-4 text-[11px] text-center font-bold">{item.qty}</td>
                             <td className="p-4 text-[11px] text-right font-bold">PKR {item.rate.toLocaleString()}</td>
                             <td className="p-4 text-[11px] text-right font-black text-slate-900">PKR {item.amount.toLocaleString()}</td>
                          </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </div>
         </div>
      </div>

      {/* Right Sidebar */}
      <div className="w-80 flex flex-col gap-6">
         {/* Attachments Section */}
         <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
            <div className="p-3 border-b border-slate-100 flex justify-between items-center group cursor-pointer">
               <span className="text-[11px] font-black uppercase tracking-tight text-slate-900">Attachments</span>
               <ChevronDown size={14} className="text-slate-400" />
            </div>
            <div className="p-8 flex flex-col items-center justify-center text-center space-y-2 opacity-30">
               <Paperclip size={32} />
               <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">No Attachments</p>
            </div>
         </div>

         {/* GL Summary (The Detailed Entry Log) */}
         <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
            <div className="p-3 border-b border-slate-100 flex justify-between items-center group cursor-pointer">
               <span className="text-[11px] font-black uppercase tracking-tight text-slate-900">GL Summary</span>
               <ChevronDown size={14} className="text-slate-400" />
            </div>
            <div className="p-4 space-y-4">
               <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                  Entry Log: Primary operational record for this document node. (USD)
               </p>
               <table className="w-full text-left">
                  <thead>
                     <tr className="border-b border-slate-100">
                        <th className="pb-2 text-[9px] font-black uppercase text-slate-400">Account</th>
                        <th className="pb-2 text-[9px] font-black uppercase text-slate-400 text-right">Debit</th>
                        <th className="pb-2 text-[9px] font-black uppercase text-slate-400 text-right">Credit</th>
                     </tr>
                  </thead>
                  <tbody>
                     {glSummary?.map((gl, i) => (
                       <tr key={i} className="text-[10px] font-bold">
                          <td className="py-2 text-slate-600">{gl.account}</td>
                          <td className="py-2 text-right text-slate-900">PKR {gl.debit.toLocaleString()}</td>
                          <td className="py-2 text-right text-slate-900">PKR {gl.credit.toLocaleString()}</td>
                       </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>

         {/* Notes & History */}
         <div className="bg-white border border-slate-200 rounded-lg shadow-sm flex-1 flex flex-col overflow-hidden">
            <div className="p-3 border-b border-slate-100 flex justify-between items-center group cursor-pointer">
               <span className="text-[11px] font-black uppercase tracking-tight text-slate-900">Audit Node</span>
               <ChevronDown size={14} className="text-slate-400" />
            </div>
            <div className="p-4 flex-1 flex flex-col">
               <div className="flex-1 space-y-4">
                  <div className="bg-blue-50/50 p-4 rounded text-[10px] font-bold text-blue-800 flex items-start gap-3">
                     <Info size={14} className="mt-0.5" />
                     <span>This document has been finalized and locked as of the last audit.</span>
                  </div>
                  
                  {history?.map((entry, i) => (
                    <div key={i} className="flex gap-4 items-start pb-4 border-b border-slate-50 last:border-0">
                       <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 flex-shrink-0">
                          <History size={14} />
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-slate-900">{entry.user}</p>
                          <p className="text-[9px] text-slate-400 mt-0.5 leading-tight">{entry.action}</p>
                          <p className="text-[9px] text-slate-300 mt-1 uppercase tracking-tighter">{entry.timestamp}</p>
                       </div>
                    </div>
                  ))}
               </div>
               
               <div className="relative mt-4">
                  <input 
                    type="text" 
                    placeholder="Add audit note..."
                    className="w-full bg-slate-50 border border-slate-100 rounded px-3 py-2 text-[10px] font-bold outline-none focus:border-blue-500"
                  />
                  <button className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-black text-blue-500 uppercase tracking-widest">Add</button>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default DocumentView;
