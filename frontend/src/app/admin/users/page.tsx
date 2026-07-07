'use client';

import React, { useState, useEffect } from 'react';
import {
  Users, Search, UserPlus, Shield, Briefcase,
  Wallet, MoreVertical, Mail, Smartphone, X,
  Edit2, Trash2, Eye, EyeOff
} from 'lucide-react';
import api from '@/lib/axios';
import { toast } from 'react-hot-toast';

interface UserNode {
  id: number;
  name: string;
  email: string;
  role: string;
  phone: string;
  cnic?: string;
  baseSalary?: string;
}

const ROLE_STYLES: Record<string, string> = {
  ADMIN:    'text-purple-600 bg-purple-50 border-purple-200',
  HR:       'text-blue-600   bg-blue-50   border-blue-200',
  EMPLOYEE: 'text-slate-600  bg-slate-50  border-slate-200',
  DRIVER:   'text-orange-600 bg-orange-50 border-orange-200',
  CUSTOMER: 'text-emerald-600 bg-emerald-50 border-emerald-200',
  OWNER:    'text-rose-600   bg-rose-50   border-rose-200',
};

const ROLE_OPTIONS_BY_TAB: Record<string, string[]> = {
  EMPLOYEES: ['ADMIN', 'HR', 'EMPLOYEE', 'DRIVER'],
  OWNERS:    ['OWNER'],
  CUSTOMERS: ['CUSTOMER'],
};

const UsersPage = () => {
  const [activeTab, setActiveTab] = useState<'EMPLOYEES' | 'OWNERS' | 'CUSTOMERS'>('EMPLOYEES');
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<UserNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: '', email: '', password: 'rentra123',
    role: 'EMPLOYEE', phone: '', cnic: '', baseSalary: '',
  });

  const tabs = [
    { id: 'EMPLOYEES', label: 'Staff / Nodes',      icon: <Briefcase size={16} /> },
    { id: 'OWNERS',    label: 'Borrowers / Owners', icon: <Wallet size={16} /> },
    { id: 'CUSTOMERS', label: 'Clients / Holders',  icon: <Users size={16} /> },
  ];

  const fetchUsers = async () => {
    setLoading(true);
    try {
      let endpoint = '/users';
      if (activeTab === 'EMPLOYEES') endpoint = '/users/employees';
      else if (activeTab === 'OWNERS')    endpoint = '/users/owners';
      else if (activeTab === 'CUSTOMERS') endpoint = '/users/customers';
      const res = await api.get(endpoint);
      setUsers(res.data);
    } catch {
      toast.error('Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [activeTab]);

  const openCreate = () => {
    const defaultRole = ROLE_OPTIONS_BY_TAB[activeTab]?.[0] || 'EMPLOYEE';
    setIsEditMode(false);
    setSelectedId(null);
    setFormData({ name: '', email: '', password: 'rentra123', role: defaultRole, phone: '', cnic: '', baseSalary: '' });
    setIsModalOpen(true);
  };

  const openEdit = (u: UserNode) => {
    setIsEditMode(true);
    setSelectedId(u.id);
    setFormData({
      name: u.name, email: u.email || '', password: '',
      role: u.role, phone: u.phone || '', cnic: u.cnic || '',
      baseSalary: u.baseSalary?.toString() || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = { ...formData, baseSalary: parseFloat(formData.baseSalary) || 0 };
      if (isEditMode && !formData.password) delete payload.password;
      if (isEditMode && selectedId) {
        await api.put(`/users/${selectedId}`, payload);
        toast.success('User updated.');
      } else {
        await api.post('/users', payload);
        toast.success('User created.');
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to save user.');
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Remove ${name} from the system?`)) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('User removed.');
      fetchUsers();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to delete user.');
    }
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.phone?.includes(searchQuery)
  );

  return (
    <div className="space-y-10 pb-20 text-slate-900">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase">
            Identity <span className="text-rentra-orange">Registry</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">
            Authorized Node Access Control — {users.length} registered
          </p>
        </div>
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search name, email, phone..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:border-rentra-orange/50 outline-none w-full md:w-72 shadow-sm"
            />
          </div>
          <button
            onClick={openCreate}
            className="px-6 py-3 bg-rentra-orange hover:scale-105 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white transition-all shadow-lg shadow-rentra-orange/30 flex items-center gap-2 group"
          >
            <UserPlus size={16} className="group-hover:rotate-12 transition-transform" /> Register Node
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1.5 bg-slate-100 border border-slate-200 rounded-[2.5rem] w-fit shadow-inner">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-3 px-8 py-3.5 rounded-[2rem] text-[10px] font-black uppercase tracking-widest transition-all ${
              activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-md border border-slate-100'
                : 'text-slate-400 hover:text-slate-600 hover:bg-white/50'
            }`}
          >
            <span className={activeTab === tab.id ? 'text-rentra-orange' : ''}>{tab.icon}</span>
            {tab.label}
            <span className="opacity-40">({activeTab === tab.id ? filteredUsers.length : users.length})</span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-[3.5rem] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Profile</th>
                <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Contact</th>
                <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Role</th>
                <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Status</th>
                <th className="px-8 py-6"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan={5} className="py-20 text-center text-slate-300 font-bold animate-pulse">Loading...</td></tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-20 text-center">
                    <p className="text-sm font-black uppercase tracking-[0.5em] text-slate-300">No users found</p>
                  </td>
                </tr>
              ) : filteredUsers.map(u => (
                <tr key={u.id} className="group hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-8">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-50 rounded-[1rem] flex items-center justify-center font-black text-slate-400 text-lg border border-slate-100 group-hover:border-rentra-orange/40 transition-all">
                        {u.name[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="text-base font-black tracking-tight text-slate-900">{u.name}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                          ID #{u.id.toString().padStart(4, '0')}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-8">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-slate-500">
                        <Mail size={11} className="text-slate-300" />
                        <span className="text-xs font-bold">{u.email || '—'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-500">
                        <Smartphone size={11} className="text-slate-300" />
                        <span className="text-xs font-bold">{u.phone || '—'}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-8">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black border uppercase tracking-widest ${ROLE_STYLES[u.role] || ROLE_STYLES.EMPLOYEE}`}>
                      <Shield size={10} /> {u.role}
                    </span>
                  </td>
                  <td className="px-8 py-8">
                    <span className="px-3 py-1.5 rounded-full text-[9px] font-black border uppercase tracking-widest bg-emerald-50 border-emerald-100 text-emerald-600">
                      Active
                    </span>
                  </td>
                  <td className="px-8 py-8 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(u)}
                        className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-400 hover:text-slate-900 transition-all"
                        title="Edit"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(u.id, u.name)}
                        className="p-2 bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-xl text-rose-400 hover:text-rose-600 transition-all"
                        title="Delete"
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

      {/* ── Modal: Create / Edit User ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
          <div className="flex min-h-full items-center justify-center p-4 py-8">
            <div className="relative z-10 bg-white border border-slate-200 w-full max-w-xl rounded-[3rem] p-8 shadow-2xl">

              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-2xl font-black uppercase tracking-tighter text-slate-900">
                    {isEditMode ? 'Edit' : 'Register'} <span className="text-rentra-orange">Node</span>
                  </h2>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">
                    {isEditMode ? 'Update user record' : 'Create new user account'}
                  </p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</label>
                    <input required type="text" placeholder="Ahmed Ali"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50"
                      value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Role</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none appearance-none"
                      value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}
                    >
                      {(ROLE_OPTIONS_BY_TAB[activeTab] || ['EMPLOYEE', 'ADMIN', 'HR', 'DRIVER', 'CUSTOMER', 'OWNER']).map(r => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Email</label>
                    <input required={!isEditMode} type="email" placeholder="user@rentra.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50"
                      value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Phone</label>
                    <input type="text" placeholder="03XXXXXXXXX"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50"
                      value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">CNIC</label>
                    <input type="text" placeholder="XXXXX-XXXXXXX-X"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50"
                      value={formData.cnic} onChange={e => setFormData({ ...formData, cnic: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">Monthly Salary (PKR)</label>
                    <input type="number" min="0" placeholder="0"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50"
                      value={formData.baseSalary} onChange={e => setFormData({ ...formData, baseSalary: e.target.value })}
                    />
                  </div>

                  {/* Password */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">
                      {isEditMode ? 'New Password (leave blank to keep)' : 'Password'}
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required={!isEditMode}
                        placeholder={isEditMode ? 'Leave blank to keep current' : 'Min. 8 characters'}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 pr-12 text-sm font-bold text-slate-900 outline-none focus:border-rentra-orange/50"
                        value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })}
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600">
                        {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-2">
                  <button type="button" onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-4 bg-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all"
                  >
                    Cancel
                  </button>
                  <button type="submit"
                    className="flex-[2] py-4 bg-rentra-orange text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] transition-all shadow-xl shadow-rentra-orange/20"
                  >
                    {isEditMode ? 'Update User' : 'Create User'}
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

export default UsersPage;
