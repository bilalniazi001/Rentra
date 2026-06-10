'use client';

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Table as TableIcon, 
  UserPlus, 
  Shield, 
  Briefcase, 
  Wallet,
  MoreVertical,
  Mail,
  Smartphone,
  X
} from 'lucide-react';
import api from '@/lib/axios';

interface UserNode {
  id: number;
  name: string;
  email: string;
  role: string;
  phone: string;
  status?: string;
}

const UsersPage = () => {
  const [activeTab, setActiveTab] = useState<'EMPLOYEES' | 'OWNERS' | 'CUSTOMERS'>('EMPLOYEES');
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<UserNode[]>([]);
  const [loading, setLoading] = useState(true);

  const tabs = [
    { id: 'EMPLOYEES', label: 'Nodes / Staff', icon: <Briefcase size={16} /> },
    { id: 'OWNERS', label: 'Borrowers / Owners', icon: <Wallet size={16} /> },
    { id: 'CUSTOMERS', label: 'Clients / Holders', icon: <Users size={16} /> },
  ];

  const fetchUsers = async () => {
    setLoading(true);
    try {
      let endpoint = '/users';
      if (activeTab === 'EMPLOYEES') endpoint = '/users/employees';
      else if (activeTab === 'OWNERS') endpoint = '/users/owners';
      else if (activeTab === 'CUSTOMERS') endpoint = '/users/customers';
      
      const res = await api.get(endpoint);
      setUsers(res.data);
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [activeTab]);

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.phone?.includes(searchQuery)
  );

  return (
    <div className="space-y-10 pb-20 text-slate-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
            Identity <span className="text-rentra-orange">Registry</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">Authorized Node Access Control</p>
        </div>
        <div className="flex gap-4">
           <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search Identity..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:border-rentra-orange/50 outline-none transition-all w-full md:w-80 shadow-sm"
              />
           </div>
           <button className="px-6 py-3 bg-rentra-orange hover:scale-105 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white transition-all shadow-lg shadow-rentra-orange/30 flex items-center gap-2 group">
              <UserPlus size={16} className="group-hover:rotate-12 transition-transform" /> Register Node
           </button>
        </div>
      </div>

      {/* TABS */}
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
            <span className={activeTab === tab.id ? 'text-rentra-orange' : ''}>{tab.icon}</span> {tab.label}
          </button>
        ))}
      </div>

      {/* USER LIST */}
      <div className="bg-white border border-slate-200 rounded-[3.5rem] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-10 py-8 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Node Profile</th>
                <th className="px-10 py-8 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Contact Node</th>
                <th className="px-10 py-8 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Auth Role</th>
                <th className="px-10 py-8 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Status</th>
                <th className="px-10 py-8"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="group hover:bg-slate-50/50 transition-colors">
                  <td className="px-10 py-10">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-slate-50 rounded-[1.2rem] flex items-center justify-center font-black text-slate-400 text-xl border border-slate-100 group-hover:border-rentra-orange/50 transition-all">
                        {user.name[0]}
                      </div>
                      <div>
                        <p className="text-lg font-black tracking-tight text-slate-900">{user.name}</p>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                           ID: #{user.id.toString().padStart(4, '0')}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-10">
                    <div className="space-y-2">
                       <div className="flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-colors cursor-pointer group/mail">
                          <Mail size={12} className="group-hover/mail:text-rentra-orange" />
                          <span className="text-sm font-bold">{user.email}</span>
                       </div>
                       <div className="flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-colors cursor-pointer group/phone">
                          <Smartphone size={12} className="group-hover/phone:text-rentra-orange" />
                          <span className="text-sm font-bold">{user.phone || 'No phone'}</span>
                       </div>
                    </div>
                  </td>
                  <td className="px-10 py-10">
                    <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-rentra-orange">
                       <Shield size={14} /> {user.role}
                    </div>
                  </td>
                  <td className="px-10 py-10">
                    <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border bg-emerald-50 border-emerald-100 text-emerald-600`}>
                      ACTIVE
                    </span>
                  </td>
                  <td className="px-10 py-10 text-right">
                    <button className="p-3.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-400 hover:text-slate-900 transition-all">
                       <MoreVertical size={20} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && !loading && (
                <tr>
                   <td colSpan={5} className="py-20 text-center">
                      <p className="text-sm font-black uppercase tracking-[0.5em] text-slate-400">No Nodes Registered</p>
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UsersPage;
