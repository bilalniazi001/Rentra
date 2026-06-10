'use client';

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  UserPlus, 
  Shield, 
  Mail, 
  Smartphone,
  MoreVertical,
  X,
  CreditCard,
  Building2,
  Trash2,
  Plus
} from 'lucide-react';
import api from '@/lib/axios';

interface Owner {
  id: number;
  name: string;
  email: string;
  phone: string;
  cnic: string;
  role: string;
  createdAt: string;
}

const OwnersPage = () => {
  const [owners, setOwners] = useState<Owner[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: 'password123', // Default for initial setup
    phone: '',
    cnic: '',
    role: 'OWNER'
  });

  const fetchOwners = async () => {
    try {
      const res = await api.get('/users/owners');
      setOwners(res.data);
    } catch (err) {
      console.error('Error fetching owners:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwners();
  }, []);

  const handleCreateOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/users', formData);
      setIsModalOpen(false);
      setFormData({ name: '', email: '', password: 'password123', phone: '', cnic: '', role: 'OWNER' });
      fetchOwners();
    } catch (err) {
      console.error('Error creating owner:', err);
      alert('Failed to register owner node.');
    }
  };

  const filteredOwners = owners.filter(o => 
    o.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    o.cnic?.includes(searchQuery) ||
    o.phone?.includes(searchQuery)
  );

  return (
    <div className="space-y-10 pb-20 text-slate-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
            Asset <span className="text-rentra-orange">Owners</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">Vehicle Node Lease Management</p>
        </div>
        <div className="flex gap-4">
           <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:border-rentra-orange/50 outline-none transition-all w-full md:w-80 text-slate-900 shadow-sm"
              />
           </div>
           <button 
             onClick={() => setIsModalOpen(true)}
             className="px-6 py-3 bg-rentra-orange hover:scale-105 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white transition-all shadow-lg shadow-rentra-orange/30 flex items-center gap-2 group"
           >
              <UserPlus size={16} className="group-hover:rotate-12 transition-transform" /> Register Owner
           </button>
        </div>
      </div>

      {/* OWNER LIST */}
      <div className="bg-white border border-slate-200 rounded-[3.5rem] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-10 py-8 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Owner Profile</th>
                <th className="px-10 py-8 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Contact & Identity</th>
                <th className="px-10 py-8 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Joined Date</th>
                <th className="px-10 py-8"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredOwners.map((owner) => (
                <tr key={owner.id} className="group hover:bg-slate-50 transition-colors">
                  <td className="px-10 py-10">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-slate-50 rounded-[1.2rem] flex items-center justify-center font-black text-slate-400 text-xl border border-slate-100 group-hover:border-rentra-orange/50 transition-all">
                        {owner.name[0]}
                      </div>
                      <div>
                        <p className="text-lg font-black tracking-tight text-slate-900">{owner.name}</p>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                           OWNER NODE: #{owner.id.toString().padStart(4, '0')}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-10">
                    <div className="space-y-2">
                       <div className="flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-colors cursor-pointer group/mail">
                          <Mail size={12} className="group-hover/mail:text-rentra-orange" />
                          <span className="text-sm font-bold">{owner.email}</span>
                       </div>
                       <div className="flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-colors cursor-pointer group/phone">
                          <Smartphone size={12} className="group-hover/phone:text-rentra-orange" />
                          <span className="text-sm font-bold">{owner.phone || 'No phone'}</span>
                       </div>
                       <div className="flex items-center gap-2 text-rentra-orange">
                          <Shield size={12} />
                          <span className="text-[10px] font-black uppercase tracking-widest">{owner.cnic || 'NO CNIC REGISTERED'}</span>
                       </div>
                    </div>
                  </td>
                  <td className="px-10 py-10 text-slate-400 text-xs font-bold uppercase tracking-widest">
                    {new Date(owner.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-10 py-10 text-right">
                    <button className="p-3.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-400 hover:text-slate-900 transition-all border border-slate-200">
                       <MoreVertical size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && (filteredOwners?.length === 0 || owners?.length === 0) && (
          <div className="p-20 text-center">
            <p className="text-sm font-black uppercase tracking-[0.5em] text-slate-400">No Owners Registered</p>
          </div>
        )}
      </div>

      {/* NEW OWNER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)}></div>
          <div className="flex min-h-full items-center justify-center p-4 py-8">
          <div className="relative z-10 bg-white border border-slate-200 w-full max-w-2xl rounded-[3rem] p-6 md:p-10 shadow-2xl">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">Register <span className="text-rentra-orange">Asset Owner</span></h2>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-2">Initialize new lease node record</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateOwner} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Full Legal Name</label>
                  <input 
                    required
                    type="text" 
                    placeholder="Owner Full Name"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Email Identity</label>
                  <input 
                    required
                    type="email" 
                    placeholder="owner@email.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Phone Identity</label>
                  <input 
                    required
                    type="text" 
                    placeholder="03XX-XXXXXXX"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">CNIC Number</label>
                  <input 
                    required
                    type="text" 
                    placeholder="XXXXX-XXXXXXX-X"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                    value={formData.cnic}
                    onChange={(e) => setFormData({...formData, cnic: e.target.value})}
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 flex gap-4">
                 <button 
                   type="button" 
                   onClick={() => setIsModalOpen(false)}
                   className="flex-1 px-8 py-5 bg-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all"
                 >
                   Cancel Registry
                 </button>
                 <button 
                   type="submit" 
                   className="flex-[2] px-8 py-5 bg-rentra-orange text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-rentra-orange/20"
                 >
                   Complete Owner Registry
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

export default OwnersPage;
