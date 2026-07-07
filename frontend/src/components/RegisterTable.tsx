'use client';

import React, { useMemo } from 'react';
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
  /** If provided, this key is used to get the raw date value for filtering */
  dateKey?: string;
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
  /** raw ISO date field name on each row — used for client-side date filtering */
  dateField?: string;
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
  dateField = 'createdAt',
  totalBalance,
  loading,
  onRowClick
}) => {

  // ── Client-side date filtering ─────────────────────────────────────────────
  const filteredData = useMemo(() => {
    if (!dateRange || dateRange === 'All Time') return data;

    const now = new Date();
    return data.filter(row => {
      const raw = row[dateField] || row.createdAt || row.date;
      if (!raw) return true;
      const d = new Date(raw);
      if (isNaN(d.getTime())) return true;

      if (dateRange === 'This Month') {
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }
      if (dateRange === 'This Year') {
        return d.getFullYear() === now.getFullYear();
      }
      if (dateRange === 'Last Month') {
        const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        return d.getMonth() === lm.getMonth() && d.getFullYear() === lm.getFullYear();
      }
      if (dateRange === 'Last 7 Days') {
        const cutoff = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return d >= cutoff;
      }
      if (dateRange === 'Last 30 Days') {
        const cutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return d >= cutoff;
      }
      return true;
    });
  }, [data, dateRange, dateField]);

  // Recalculate balance from filtered data
  const displayBalance = useMemo(() => {
    if (totalBalance === undefined) return undefined;
    // If caller passed totalBalance, recompute from filtered rows automatically
    // by checking if rows have amount field
    if (filteredData.length === 0) return 0;
    const first = filteredData[0];
    if (first?.type === 'CREDIT' || first?.type === 'DEBIT') {
      // Finance data — recompute balance
      return filteredData.reduce((acc, row) => {
        const amt = parseFloat(
          (row.amount || '').toString().replace(/[^0-9.-]/g, '')
        ) || 0;
        return row.type === 'CREDIT' ? acc + amt : acc - amt;
      }, 0);
    }
    // For non-finance pages (settlements, payouts) just use totalBalance as-is
    // but scaled to filtered count
    if (data.length === 0) return 0;
    return (filteredData.length / data.length) * totalBalance;
  }, [filteredData, totalBalance, data.length]);

  const exportCSV = () => {
    if (!filteredData.length) return;
    const headers = columns.map(c => c.label).join(',');
    const rows = filteredData.map(row =>
      columns.map(c => {
        const val = row[c.key] ?? '';
        return typeof val === 'string' && val.includes(',') ? `"${val}"` : val;
      }).join(',')
    );
    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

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
                  className="bg-white text-slate-900 border-none rounded-sm px-3 py-1 text-[11px] font-bold appearance-none pr-8 cursor-pointer min-w-[120px]"
                >
                   <option value="All Time">All Time</option>
                   <option value="This Month">This Month</option>
                   <option value="Last Month">Last Month</option>
                   <option value="Last 7 Days">Last 7 Days</option>
                   <option value="Last 30 Days">Last 30 Days</option>
                   <option value="This Year">This Year</option>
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
           <button
             onClick={exportCSV}
             title="Export CSV"
             className="p-1.5 hover:bg-white/10 rounded transition-colors text-slate-300 hover:text-white"
           >
             <Download size={16} />
           </button>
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
            ) : filteredData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-16 text-center text-[11px] font-black uppercase tracking-widest text-slate-300">
                  No records found
                  {dateRange && dateRange !== 'All Time' && (
                    <span className="block mt-1 text-[10px] font-bold text-slate-200">for {dateRange}</span>
                  )}
                </td>
              </tr>
            ) : filteredData.map((row, i) => (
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
      {displayBalance !== undefined && (
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-between items-center">
           <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
             {filteredData.length} of {data.length} records
             {dateRange && dateRange !== 'All Time' && <span className="ml-2 text-rentra-orange">({dateRange})</span>}
           </div>
           <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Balance:</span>
              <span className={`text-sm font-black ${displayBalance >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                PKR {Math.abs(displayBalance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                {displayBalance < 0 && ' (DR)'}
              </span>
           </div>
        </div>
      )}
    </div>
  );
};

export default RegisterTable;
