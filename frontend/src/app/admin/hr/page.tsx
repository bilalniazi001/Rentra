'use client';
import { toast } from 'react-hot-toast';


import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  CircleDollarSign, 
  TrendingUp, 
  UserCheck, 
  History,
  Download,
  Plus,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  X,
  CreditCard
} from 'lucide-react';
import api from '@/lib/axios';

interface Employee {
  id: number;
  name: string;
  role: string;
  baseSalary: number;
  status?: string;
}

const HRPage = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: 'password123',
    role: 'EMPLOYEE',
    cnic: '',
    phone: '',
    baseSalary: 0
  });

  const fetchData = async () => {
    try {
      const res = await api.get('/users/employees');
      // Exclude drivers from the staff-only HR page
      const staffOnly = res.data.filter((u: any) => u.role !== 'DRIVER');
      setEmployees(staffOnly);
    } catch (err) {
      console.error('Error fetching employees:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenCreate = () => {
    setIsEditMode(false);
    setFormData({
      name: '', email: '', password: 'password123',
      role: 'EMPLOYEE', cnic: '', phone: '', baseSalary: 0
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (emp: Employee) => {
    setIsEditMode(true);
    setSelectedId(emp.id);
    setFormData({
      name: emp.name,
      email: (emp as any).email || '',
      password: '', // Don't edit password here
      role: emp.role,
      cnic: (emp as any).cnic || '',
      phone: (emp as any).phone || '',
      baseSalary: emp.baseSalary
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEditMode && selectedId) {
        await api.put(`/users/${selectedId}`, formData);
      } else {
        await api.post('/users', formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      console.error('Error saving employee:', err);
      toast.error(err.response?.data?.error || 'Failed to process personnel node.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to terminate this personnel node?')) return;
    try {
      await api.delete(`/users/${id}`);
      fetchData();
    } catch (err) {
      console.error('Error deleting employee:', err);
      alert('Failed to delete user.');
    }
  };

  const calculateTotalPayroll = () => {
    return employees.reduce((acc, emp) => acc + (Number(emp.baseSalary) || 0), 0);
  };

  return (
    <div className="space-y-10 pb-20 text-slate-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
            Human <span className="text-rentra-orange">Resources</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">Personnel & Payroll Engine</p>
        </div>
        <div className="flex gap-4">
           <button className="px-6 py-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm">
              Download Payroll
           </button>
           <button 
             onClick={handleOpenCreate}
             className="px-6 py-3 bg-rentra-orange hover:scale-105 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white transition-all shadow-lg shadow-rentra-orange/30 flex items-center gap-2"
           >
              <Plus size={16} /> Add Employee
           </button>
        </div>
      </div>

      {/* HR Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         {[
           { label: 'Active Staff Nodes', value: employees.length.toString(), icon: <UserCheck />, color: 'text-orange-600' },
           { label: 'Monthly Payroll Pool', value: `PKR ${calculateTotalPayroll().toLocaleString()}`, icon: <CircleDollarSign />, color: 'text-emerald-600' },
           { label: 'Avg Efficiency Rate', value: '94.2%', icon: <TrendingUp />, color: 'text-blue-600' },
         ].map((card, i) => (
           <div key={i} className="bg-white border border-slate-200 p-8 rounded-[3rem] group shadow-sm hover:border-rentra-orange/30 transition-all">
              <div className="flex justify-between items-start mb-6">
                 <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-rentra-orange group-hover:scale-110 transition-transform">
                    {card.icon}
                 </div>
                 <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest group-hover:text-rentra-orange transition-colors">Realtime</div>
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">{card.label}</p>
              <h3 className={`text-3xl font-black ${card.color}`}>{card.value}</h3>
           </div>
         ))}
      </div>

      {/* Employee List */}
      <div className="bg-white border border-slate-200 rounded-[3.5rem] overflow-hidden shadow-sm">
        <div className="p-10 border-b border-slate-100 bg-slate-50/30 flex items-center gap-3">
           <Briefcase className="text-rentra-orange" size={24} />
           <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">Active Duty Roster</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-10 py-7 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Employee Profile</th>
                <th className="px-10 py-7 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Operational Role</th>
                <th className="px-10 py-7 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Base Remuneration</th>
                <th className="px-10 py-7 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Status</th>
                <th className="px-10 py-7"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {employees.map((emp) => (
                <tr key={emp.id} className="group hover:bg-slate-50/50 transition-colors">
                  <td className="px-10 py-10">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 bg-rentra-orange/10 rounded-xl flex items-center justify-center font-black text-rentra-orange border border-rentra-orange/20">
                        {emp.name[0]}
                      </div>
                      <span className="text-lg font-black tracking-tight text-slate-900">{emp.name}</span>
                    </div>
                  </td>
                  <td className="px-10 py-10">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{emp.role}</span>
                  </td>
                  <td className="px-10 py-10">
                    <span className="text-sm font-black text-slate-700">PKR {(emp.baseSalary || 0).toLocaleString()}</span>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Per Month</p>
                  </td>
                  <td className="px-10 py-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border bg-emerald-50 border-emerald-100 text-emerald-600">
                      <CheckCircle2 size={10} /> ACTIVE
                    </div>
                  </td>
                  <td className="px-10 py-10 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <button 
                        onClick={() => handleOpenEdit(emp)}
                        className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all text-slate-500 hover:text-slate-900"
                      >
                         Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(emp.id)}
                        className="px-6 py-2.5 bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all text-rose-500 hover:text-rose-600"
                      >
                         Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {employees.length === 0 && !loading && (
                <tr>
                   <td colSpan={5} className="py-20 text-center">
                      <p className="text-xs font-black uppercase tracking-[0.4em] text-slate-300">No Personnel Records Indexed</p>
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)}></div>
          <div className="flex min-h-full items-center justify-center p-4 py-8">
          <div className="relative z-10 bg-white border border-slate-200 w-full max-w-4xl rounded-[3rem] p-6 md:p-10 shadow-2xl">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">{isEditMode ? 'Modify' : 'Add'} <span className="text-rentra-orange">Staff Node</span></h2>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-2">{isEditMode ? 'Update existing employee metrics' : 'Initialize employee identity record'}</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Full Legal Name</label>
                    <input 
                       required type="text" placeholder="John Doe"
                       className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 transition-all"
                       value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Email Address</label>
                    <input 
                       required type="email" placeholder="john@rentra.com"
                       className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 transition-all"
                       value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Role</label>
                    <select 
                       className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 outline-none appearance-none"
                       value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}
                    >
                       <option value="EMPLOYEE">Full-time Employee</option>
                       <option value="HR">HR Manager</option>
                       <option value="ADMIN">System Administrator</option>
                    </select>
                  </div>
               </div>
               <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">CNIC Number</label>
                    <input 
                       required type="text" placeholder="XXXXX-XXXXXXX-X"
                       className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 transition-all"
                       value={formData.cnic} onChange={(e) => setFormData({...formData, cnic: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Phone Number</label>
                    <input 
                       required type="text" placeholder="03XXXXXXXXX"
                       className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 transition-all"
                       value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Base Monthly Salary (PKR)</label>
                    <input 
                       required type="number" placeholder="0"
                       className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50 transition-all"
                       value={formData.baseSalary} onChange={(e) => setFormData({...formData, baseSalary: parseFloat(e.target.value)})}
                    />
                  </div>
               </div>

               <div className="md:col-span-2 pt-8 border-t border-slate-100 flex gap-4">
                  <button 
                    type="button" onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-8 py-5 bg-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all"
                  >
                    Abort
                  </button>
                  <button 
                    type="submit" 
                    className="flex-[2] px-8 py-5 bg-rentra-orange text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] transition-all shadow-xl shadow-rentra-orange/20"
                  >
                    {isEditMode ? 'Sync Record' : 'Deploy Personnel Node'}
                  </button>
               </div>
            </form>
          </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HRPage;
