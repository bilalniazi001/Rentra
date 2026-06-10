'use client';
import { toast } from 'react-hot-toast';
import React, { useState, useEffect } from 'react';
import { 
  Navigation, 
  CircleDollarSign, 
  TrendingUp, 
  UserCheck, 
  Plus,
  CheckCircle2,
  X,
  CreditCard,
  Briefcase,
  Calendar,
  ShieldCheck,
  Search
} from 'lucide-react';
import api from '@/lib/axios';

interface Driver {
  id: number;
  name: string;
  role: string;
  baseSalary: number;
  licenseNo?: string;
  licenseExpiry?: string;
  phone?: string;
  cnic?: string;
  email?: string;
}

const DriversPage = () => {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: 'rentra_driver_pass',
    role: 'DRIVER',
    cnic: '',
    phone: '',
    baseSalary: 0,
    licenseNo: '',
    licenseExpiry: ''
  });

  const fetchData = async () => {
    try {
      // We'll use the existing employees endpoint but filter for DRIVER role
      const res = await api.get('/users/employees');
      const driverList = res.data.filter((u: any) => u.role === 'DRIVER');
      setDrivers(driverList);
    } catch (err) {
      console.error('Error fetching drivers:', err);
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
      name: '', email: '', password: 'rentra_driver_pass',
      role: 'DRIVER', cnic: '', phone: '', baseSalary: 0,
      licenseNo: '', licenseExpiry: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (driver: Driver) => {
    setIsEditMode(true);
    setSelectedId(driver.id);
    setFormData({
      name: driver.name,
      email: driver.email || '',
      password: '', // Don't edit password
      role: 'DRIVER',
      cnic: driver.cnic || '',
      phone: driver.phone || '',
      baseSalary: driver.baseSalary,
      licenseNo: driver.licenseNo || '',
      licenseExpiry: driver.licenseExpiry ? new Date(driver.licenseExpiry).toISOString().split('T')[0] : ''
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
      toast.success(isEditMode ? 'Driver record synchronized.' : 'New driver deployed to fleet.');
    } catch (err: any) {
      console.error('Error saving driver:', err);
      toast.error(err.response?.data?.error || 'Validation error: Check CNIC or License Number duplicates.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to decommission this driver?')) return;
    try {
      await api.delete(`/users/${id}`);
      fetchData();
      toast.success('Driver removed from active registry.');
    } catch (err) {
      console.error('Error deleting driver:', err);
      toast.error('Failed to decommission driver.');
    }
  };

  const filteredDrivers = drivers.filter(d => 
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    d.licenseNo?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-10 pb-20 text-slate-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900">
            Driver <span className="text-rentra-orange">Fleet</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">Operational Personnel & Credentials</p>
        </div>
        <div className="flex gap-4">
           <div className="relative hidden md:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Search Driver / License..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest w-64 outline-none focus:border-rentra-orange/50 transition-all shadow-sm"
              />
           </div>
           <button 
             onClick={handleOpenCreate}
             className="px-6 py-3 bg-black hover:bg-rentra-orange rounded-2xl text-[10px] font-black uppercase tracking-widest text-white transition-all shadow-lg shadow-black/10 flex items-center gap-2"
           >
              <Plus size={16} /> Register Driver
           </button>
        </div>
      </div>

      {/* Driver Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         {[
           { label: 'Active Drivers', value: drivers.length.toString(), icon: <Navigation />, color: 'text-indigo-600' },
           { label: 'Fleet Capacity', value: '100%', icon: <Briefcase />, color: 'text-emerald-600' },
           { label: 'Avg Duty Cycles', value: '12', icon: <TrendingUp />, color: 'text-rentra-orange' },
         ].map((card, i) => (
           <div key={i} className="bg-white border border-slate-200 p-8 rounded-[3rem] group shadow-sm hover:border-rentra-orange/30 transition-all">
              <div className="flex justify-between items-start mb-6">
                 <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-rentra-orange group-hover:rotate-12 transition-transform">
                    {card.icon}
                 </div>
                 <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Active</div>
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">{card.label}</p>
              <h3 className={`text-3xl font-black ${card.color}`}>{card.value}</h3>
           </div>
         ))}
      </div>

      {/* Driver Roster */}
      <div className="bg-white border border-slate-200 rounded-[3.5rem] overflow-hidden shadow-sm">
        <div className="p-10 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
           <div className="flex items-center gap-3">
              <UserCheck className="text-rentra-orange" size={24} />
              <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">Driver Registry</h2>
           </div>
           <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total: {drivers.length} Units</div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-10 py-7 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Driver Identity</th>
                <th className="px-10 py-7 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">License Intel</th>
                <th className="px-10 py-7 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Monthly Salary</th>
                <th className="px-10 py-7 text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Status</th>
                <th className="px-10 py-7"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredDrivers.map((driver) => (
                <tr key={driver.id} className="group hover:bg-slate-50/30 transition-colors">
                  <td className="px-10 py-10">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center font-black text-white text-xl">
                        {driver.name[0]}
                      </div>
                      <div>
                        <span className="text-lg font-black tracking-tight text-slate-900 block">{driver.name}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{driver.phone}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-10">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-slate-600 font-black text-xs uppercase">
                        <ShieldCheck size={14} className="text-emerald-500" /> {driver.licenseNo || 'NO_DATA'}
                      </div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest hover:text-rentra-orange transition-colors">
                        Exp: {driver.licenseExpiry ? new Date(driver.licenseExpiry).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                  </td>
                  <td className="px-10 py-10">
                    <span className="text-sm font-black text-slate-900">PKR {(driver.baseSalary || 0).toLocaleString()}</span>
                  </td>
                  <td className="px-10 py-10">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border bg-emerald-50 border-emerald-100 text-emerald-600 shadow-sm shadow-emerald-100/50">
                      <CheckCircle2 size={12} /> On-Call
                    </div>
                  </td>
                  <td className="px-10 py-10 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <button 
                        onClick={() => handleOpenEdit(driver)}
                        className="px-6 py-3 bg-slate-100 hover:bg-slate-900 hover:text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition-all text-slate-500 border border-slate-200"
                      >
                         Modify
                      </button>
                      <button 
                        onClick={() => handleDelete(driver.id)}
                        className="px-6 py-3 bg-rose-50 hover:bg-rose-500 hover:text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition-all text-rose-500 border border-rose-100"
                      >
                         Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredDrivers.length === 0 && (
            <div className="py-32 text-center">
              <Navigation className="mx-auto text-slate-200 mb-6" size={64} />
              <p className="text-xs font-black uppercase tracking-[0.5em] text-slate-300">No Professional Drivers Indexed</p>
            </div>
          )}
        </div>
      </div>

      {/* REGISTER DRIVER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative z-10 bg-white border border-slate-200 w-full max-w-4xl rounded-[3rem] p-10 shadow-2xl">
              <div className="flex justify-between items-center mb-10">
                <div>
                   <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">
                     {isEditMode ? 'Modify' : 'Register'} <span className="text-rentra-orange">Driver Node</span>
                   </h2>
                   <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-2">Personal & Licensing Credentials</p>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900 transition-all hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                   {/* Personal Section */}
                   <div className="space-y-6">
                      <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest mb-4 border-b border-slate-50 pb-2">1. Personal Identity</p>
                      <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Full Legal Name</label>
                        <input 
                          required type="text" placeholder="Driver Name"
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                          value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Email Address (Critical)</label>
                        <input 
                          required type="email" placeholder="driver@rentra.com"
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                          value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">CNIC Number</label>
                        <input 
                          required type="text" placeholder="XXXXX-XXXXXXX-X"
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                          value={formData.cnic} onChange={(e) => setFormData({...formData, cnic: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Mobile Terminal</label>
                        <input 
                          required type="text" placeholder="03XXXXXXXXX"
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                          value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        />
                      </div>
                   </div>

                   {/* Credentials Section */}
                   <div className="space-y-6">
                      <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest mb-4 border-b border-slate-50 pb-2">2. Licensing & Payroll</p>
                      <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Driving License No</label>
                        <input 
                          required type="text" placeholder="PK-XXXXX-XXXX"
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                          value={formData.licenseNo} onChange={(e) => setFormData({...formData, licenseNo: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">License Expiry Date</label>
                        <input 
                          required type="date"
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                          value={formData.licenseExpiry} onChange={(e) => setFormData({...formData, licenseExpiry: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Monthly Stipend (PKR)</label>
                        <input 
                          required type="number" placeholder="25000"
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                          value={formData.baseSalary} onChange={(e) => setFormData({...formData, baseSalary: parseInt(e.target.value)})}
                        />
                      </div>
                   </div>
                </div>

                <div className="pt-10 border-t border-slate-50 flex gap-4">
                  <button 
                    type="button" onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-8 py-5 bg-slate-50 hover:bg-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-[2] px-8 py-5 bg-rentra-orange text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] transition-all shadow-xl shadow-rentra-orange/30"
                  >
                    {isEditMode ? 'Sync Driver Intel' : 'Deploy Driver Node'}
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

export default DriversPage;
