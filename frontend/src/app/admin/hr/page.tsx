'use client';

import React, { useState, useEffect } from 'react';
import {
  Users, CircleDollarSign, TrendingUp, UserCheck,
  Plus, X, CheckCircle2, Search, Mail, Phone,
  CreditCard, Shield, Edit2, Trash2, Eye, EyeOff,
  Car, Briefcase
} from 'lucide-react';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

interface Employee {
  id: number;
  name: string;
  email: string;
  role: string;
  phone: string;
  cnic: string;
  baseSalary: string;
  licenseNo?: string;
  licenseExpiry?: string;
  createdAt: string;
}

const ROLE_STYLES: Record<string, string> = {
  ADMIN:    'text-purple-600 bg-purple-50 border-purple-200',
  HR:       'text-blue-600   bg-blue-50   border-blue-200',
  EMPLOYEE: 'text-slate-600  bg-slate-50  border-slate-200',
  DRIVER:   'text-orange-600 bg-orange-50 border-orange-200',
};

const HRPage = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: '', email: '', password: 'rentra123',
    role: 'EMPLOYEE', cnic: '', phone: '',
    baseSalary: '', licenseNo: '', licenseExpiry: '',
  });

  const fetchData = async () => {
    try {
      const res = await api.get('/users/employees');
      setEmployees(res.data);
    } catch {
      toast.error('Failed to load staff.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleOpenCreate = () => {
    setIsEditMode(false);
    setFormData({ name: '', email: '', password: 'rentra123', role: 'EMPLOYEE', cnic: '', phone: '', baseSalary: '', licenseNo: '', licenseExpiry: '' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (emp: Employee) => {
    setIsEditMode(true);
    setSelectedId(emp.id);
    setFormData({
      name: emp.name, email: emp.email || '', password: '',
      role: emp.role, cnic: emp.cnic || '', phone: emp.phone || '',
      baseSalary: emp.baseSalary?.toString() || '',
      licenseNo: emp.licenseNo || '',
      licenseExpiry: emp.licenseExpiry ? new Date(emp.licenseExpiry).toISOString().split('T')[0] : '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        baseSalary: parseFloat(formData.baseSalary) || 0,
        licenseExpiry: formData.licenseExpiry || null,
      };
      if (isEditMode && !formData.password) delete (payload as any).password;

      if (isEditMode && selectedId) {
        await api.put(`/users/${selectedId}`, payload);
        toast.success('Staff record updated.');
      } else {
        await api.post('/users', payload);
        toast.success('Staff member added.');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to save staff record.');
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Remove ${name} from staff?`)) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('Staff member removed.');
      fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to remove staff.');
    }
  };

  const filteredEmployees = employees.filter(emp => {
    const matchSearch = emp.name.toLowerCase().includes(search.toLowerCase()) ||
      emp.email?.toLowerCase().includes(search.toLowerCase()) ||
      emp.phone?.includes(search);
    const matchRole = roleFilter === 'ALL' || emp.role === roleFilter;
    return matchSearch && matchRole;
  });

  const totalPayroll = employees.reduce((acc, e) => acc + parseFloat(e.baseSalary || '0'), 0);
  const driverCount = employees.filter(e => e.role === 'DRIVER').length;

  return (
    <div className="space-y-8 pb-20 text-slate-900">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase">
            HR & <span className="text-rentra-orange">Staff</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">
            Personnel Management — {employees.length} staff members
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="px-6 py-3 bg-rentra-orange hover:scale-105 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white transition-all shadow-lg shadow-rentra-orange/30 flex items-center gap-2 group"
        >
          <Plus size={16} className="group-hover:rotate-90 transition-transform" /> Add Staff
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Staff', value: employees.length, color: 'text-slate-900', icon: <Users size={18} className="text-slate-400" /> },
          { label: 'Drivers', value: driverCount, color: 'text-orange-600', icon: <Car size={18} className="text-orange-300" /> },
          { label: 'Monthly Payroll', value: `PKR ${totalPayroll.toLocaleString()}`, color: 'text-emerald-600', icon: <CircleDollarSign size={18} className="text-emerald-300" /> },
          { label: 'Roles', value: new Set(employees.map(e => e.role)).size, color: 'text-blue-600', icon: <Shield size={18} className="text-blue-300" /> },
        ].map(s => (
          <div key={s.label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">{s.label}</p>
              {s.icon}
            </div>
            <p className={`text-2xl font-black ${s.color}`}>{loading ? '—' : s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, email, phone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:border-rentra-orange/50 outline-none text-slate-900 shadow-sm"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['ALL', 'ADMIN', 'HR', 'EMPLOYEE', 'DRIVER'].map(r => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                roleFilter === r ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-400 hover:text-slate-900'
              }`}
            >
              {r} {r !== 'ALL' && <span className="opacity-50">({employees.filter(e => e.role === r).length})</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50">
                {['Employee', 'Role', 'Contact', 'Salary', 'License', 'Actions'].map(h => (
                  <th key={h} className="px-7 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="py-20 text-center text-slate-400 font-bold animate-pulse">Loading staff...</td></tr>
              ) : filteredEmployees.length === 0 ? (
                <tr><td colSpan={6} className="py-20 text-center text-slate-300 font-black uppercase tracking-widest text-sm">No staff found</td></tr>
              ) : filteredEmployees.map(emp => (
                <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-7 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-rentra-orange/10 flex items-center justify-center text-rentra-orange font-black text-sm flex-shrink-0">
                        {emp.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900">{emp.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold">{emp.cnic || '—'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-7 py-5">
                    <span className={`inline-block px-3 py-1.5 rounded-full text-[9px] font-black border uppercase tracking-widest ${ROLE_STYLES[emp.role] || ROLE_STYLES.EMPLOYEE}`}>
                      {emp.role}
                    </span>
                  </td>
                  <td className="px-7 py-5">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                        <Mail size={10} className="text-slate-300" /> {emp.email || '—'}
                      </span>
                      <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                        <Phone size={10} className="text-slate-300" /> {emp.phone || '—'}
                      </span>
                    </div>
                  </td>
                  <td className="px-7 py-5">
                    <p className="text-sm font-black text-slate-900">PKR {parseFloat(emp.baseSalary || '0').toLocaleString()}</p>
                    <p className="text-[9px] text-slate-400 font-bold">per month</p>
                  </td>
                  <td className="px-7 py-5">
                    {emp.role === 'DRIVER' ? (
                      <div>
                        <p className="text-xs font-bold text-slate-700">{emp.licenseNo || '—'}</p>
                        {emp.licenseExpiry && (
                          <p className={`text-[9px] font-bold ${
                            new Date(emp.licenseExpiry) < new Date() ? 'text-rose-500' :
                            new Date(emp.licenseExpiry) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) ? 'text-amber-500' :
                            'text-slate-400'
                          }`}>
                            Exp: {new Date(emp.licenseExpiry).toLocaleDateString('en-PK')}
                          </p>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-300 text-xs font-bold">N/A</span>
                    )}
                  </td>
                  <td className="px-7 py-5">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenEdit(emp)}
                        className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-400 hover:text-slate-900 transition-all"
                        title="Edit"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(emp.id, emp.name)}
                        className="p-2 bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-xl text-rose-400 hover:text-rose-600 transition-all"
                        title="Remove"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ═══════════════════════════════════════
          MODAL: ADD / EDIT STAFF
      ═══════════════════════════════════════ */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
          <div className="flex min-h-full items-center justify-center p-4 py-8">
            <div className="relative z-10 bg-white border border-slate-200 w-full max-w-2xl rounded-[3rem] p-8 md:p-10 shadow-2xl">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-2xl font-black uppercase tracking-tighter text-slate-900">
                    {isEditMode ? 'Edit' : 'Add'} <span className="text-rentra-orange">Staff Member</span>
                  </h2>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">
                    {isEditMode ? 'Update staff record' : 'Create new staff account'}
                  </p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  {/* Name */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</label>
                    <input required type="text" placeholder="Ahmed Ali"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50"
                      value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>

                  {/* Role */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Role</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none appearance-none"
                      value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}
                    >
                      <option value="EMPLOYEE">Employee</option>
                      <option value="DRIVER">Driver</option>
                      <option value="HR">HR Manager</option>
                      <option value="ADMIN">Administrator</option>
                    </select>
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Email</label>
                    <input required={!isEditMode} type="email" placeholder="ahmed@rentra.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50"
                      value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Phone</label>
                    <input type="text" placeholder="03XXXXXXXXX"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50"
                      value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>

                  {/* CNIC */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">CNIC</label>
                    <input type="text" placeholder="XXXXX-XXXXXXX-X"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50"
                      value={formData.cnic} onChange={e => setFormData({ ...formData, cnic: e.target.value })}
                    />
                  </div>

                  {/* Salary */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Monthly Salary (PKR)</label>
                    <input type="number" min="0" placeholder="50000"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50"
                      value={formData.baseSalary} onChange={e => setFormData({ ...formData, baseSalary: e.target.value })}
                    />
                  </div>

                  {/* Password */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">
                      {isEditMode ? 'New Password (leave blank to keep)' : 'Password'}
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        placeholder={isEditMode ? 'Leave blank to keep current' : 'Min. 8 characters'}
                        required={!isEditMode}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 pr-12 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50"
                        value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })}
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600">
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  {/* Driver License — only for DRIVER role */}
                  {formData.role === 'DRIVER' && (
                    <>
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">License Number</label>
                        <input type="text" placeholder="DL-XXXXXXX"
                          className="w-full bg-slate-50 border border-rentra-orange/30 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50"
                          value={formData.licenseNo} onChange={e => setFormData({ ...formData, licenseNo: e.target.value })}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">License Expiry Date</label>
                        <input type="date"
                          className="w-full bg-slate-50 border border-rentra-orange/30 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50"
                          value={formData.licenseExpiry} onChange={e => setFormData({ ...formData, licenseExpiry: e.target.value })}
                        />
                      </div>
                    </>
                  )}
                </div>

                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 bg-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all">
                    Cancel
                  </button>
                  <button type="submit" className="flex-[2] py-4 bg-rentra-orange text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] transition-all shadow-xl shadow-rentra-orange/20">
                    {isEditMode ? 'Update Staff' : 'Add Staff Member'}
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
