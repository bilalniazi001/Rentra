'use client';

import React from 'react';
import { 
  Search, 
  Download, 
  Printer, 
  Settings2,
  ChevronDown,
  Calendar,
  ArrowUpDown
} from 'lucide-react';

interface Column {
  key: string;
  label: string;
  className?: string;
  align?: 'left' | 'right' | 'center';
}

interface RegisterTableProps {
  title: string;
  data: any[];
  columns: Column[];
  filters?: {
    label: string;
    options: string[];
    value: string;
    onChange: (val: string) => void;
  }[];
  dateRange?: string;
  onDateRangeChange?: (range: string) => void;
  totalBalance?: number;
  loading?: boolean;
  onRowClick?: (row: any) => void;
}

const RegisterTable: React.FC<RegisterTableProps> = ({
  title,
  data,
  columns,
  filters,
  dateRange,
  onDateRangeChange,
  totalBalance,
  loading,
  onRowClick
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xl">
      {/* ... header code ... */}
      <div className="bg-[#0c313d] text-white p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-6">
           <h2 className="text-sm font-black uppercase tracking-tight">{title}</h2>
           
           {filters?.map((filter, i) => (
             <div key={i} className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-slate-400">{filter.label}</span>
                <div className="relative group">
                  <select 
                    value={filter.value}
                    onChange={(e) => filter.onChange(e.target.value)}
                    className="bg-white text-slate-900 border-none rounded-sm px-3 py-1 text-[11px] font-bold appearance-none pr-8 cursor-pointer min-w-[120px]"
                  >
                    {filter.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                  <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
             </div>
           ))}

           <div className="flex items-center gap-2">
              <div className="relative">
                <select 
                  value={dateRange}
                  onChange={(e) => onDateRangeChange?.(e.target.value)}
                  className="bg-white text-slate-900 border-none rounded-sm px-3 py-1 text-[11px] font-bold appearance-none pr-8 cursor-pointer min-w-[100px]"
                >
                   <option value="This Year">This Year</option>
                   <option value="This Month">This Month</option>
                   <option value="Custom">Custom Range</option>
                </select>
                <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
              <div className="bg-white p-1 rounded-sm">
                <Calendar size={12} className="text-slate-400" />
              </div>
           </div>
        </div>

        <div className="flex items-center gap-3">
           <button className="p-1.5 hover:bg-white/10 rounded transition-colors text-slate-300"><Search size={16} /></button>
           <button className="p-1.5 hover:bg-white/10 rounded transition-colors text-slate-300"><Download size={16} /></button>
           <button className="p-1.5 hover:bg-white/10 rounded transition-colors text-slate-300"><Printer size={16} /></button>
           <button className="p-1.5 hover:bg-white/10 rounded transition-colors text-slate-300"><Settings2 size={16} /></button>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              {columns.map((col) => (
                <th 
                  key={col.key} 
                  className={`px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-r border-slate-200 last:border-r-0 ${col.className}`}
                >
                  <div className={`flex items-center gap-1 ${col.align === 'right' ? 'justify-end' : col.align === 'center' ? 'justify-center' : ''}`}>
                    {col.label}
                    <ArrowUpDown size={10} className="text-slate-300" />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                   {columns.map(c => <td key={c.key} className="px-4 py-4 h-12 bg-slate-50/50"></td>)}
                </tr>
              ))
            ) : data.map((row, i) => (
              <tr 
                key={i} 
                onClick={() => onRowClick?.(row)}
                className={`transition-colors group ${onRowClick ? 'cursor-pointer hover:bg-blue-50' : 'hover:bg-slate-50/50'}`}
              >
                {columns.map((col) => (
                  <td 
                    key={col.key} 
                    className={`px-4 py-3 text-[11px] text-slate-600 border-r border-slate-100 last:border-r-0 ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''}`}
                  >
                    {row[col.key] || '---'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bottom Balance Bar */}
      {totalBalance !== undefined && (
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end items-center">
           <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Balance:</span>
              <span className={`text-sm font-black ${totalBalance >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                ${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                {totalBalance < 0 && ' (DR)'}
              </span>
           </div>
        </div>
      )}
    </div>
  );
};

export default RegisterTable;
