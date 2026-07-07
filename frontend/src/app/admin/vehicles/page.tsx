'use client';

import React, { useState, useEffect } from 'react';
import { 
  Car, 
  Plus, 
  Search, 
  MoreVertical, 
  Zap, 
  CheckCircle2,
  AlertCircle,
  Clock,
  X,
  FileText,
  Shield,
  Calendar,
  Settings,
  User as UserIcon
} from 'lucide-react';
import api from '@/lib/axios';
import FileUpload from '@/components/FileUpload';
import { toast } from 'react-hot-toast';

interface Vehicle {
  id: number;
  plateNo: string;
  model: string;
  status: string;
  ownershipType: string;
  engineNo: string;
  chassisNo: string;
  color: string;
  category: string;
  imageUrl?: string;
  owner?: { name: string };
}

interface Category {
  id: number;
  name: string;
}

interface Owner {
  id: number;
  name: string;
}

const VehiclesPage = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    model: '',
    plateNo: '',
    ownershipType: 'COMPANY',
    ownerId: '',
    engineNo: '',
    chassisNo: '',
    color: '',
    seatingCapacity: 4,
    category: '',
    imageUrl: '',
    insuranceExpiry: '',
    registrationDate: '',
    monthlyPayout: 0,
    dailyRate: '',
    weeklyRate: '',
    monthlyRate: '',
    hourlyRate: '',
  });

  const fetchData = async () => {
    try {
      const [vRes, cRes, oRes] = await Promise.all([
        api.get('/vehicles'),
        api.get('/vehicles/categories'),
        api.get('/users/owners')
      ]);
      setVehicles(vRes.data);
      setCategories(cRes.data);
      setOwners(oRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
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
      model: '', plateNo: '', ownershipType: 'COMPANY', ownerId: '',
      engineNo: '', chassisNo: '', color: '', seatingCapacity: 4,
      category: '', imageUrl: '', insuranceExpiry: '', registrationDate: '', monthlyPayout: 0,
      dailyRate: '', weeklyRate: '', monthlyRate: '', hourlyRate: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (v: Vehicle) => {
    setIsEditMode(true);
    setSelectedId(v.id);
    setFormData({
      model: v.model,
      plateNo: v.plateNo,
      ownershipType: v.ownershipType,
      ownerId: (v as any).ownerId?.toString() || '',
      engineNo: v.engineNo || '',
      chassisNo: v.chassisNo || '',
      color: v.color || '',
      seatingCapacity: (v as any).seatingCapacity || 4,
      category: v.category || '',
      imageUrl: v.imageUrl || '',
      insuranceExpiry: (v as any).insuranceExpiry ? new Date((v as any).insuranceExpiry).toISOString().split('T')[0] : '',
      registrationDate: (v as any).registrationDate ? new Date((v as any).registrationDate).toISOString().split('T')[0] : '',
      monthlyPayout: (v as any).monthlyPayout || 0,
      dailyRate: (v as any).dailyRate?.toString() || '',
      weeklyRate: (v as any).weeklyRate?.toString() || '',
      monthlyRate: (v as any).monthlyRate?.toString() || '',
      hourlyRate: (v as any).hourlyRate?.toString() || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEditMode && selectedId) {
        await api.put(`/vehicles/${selectedId}`, formData);
      } else {
        await api.post('/vehicles', formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      console.error('Error saving vehicle:', err);
      alert('Failed to save asset node.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to decommission this asset node?')) return;
    try {
      await api.delete(`/vehicles/${id}`);
      fetchData();
    } catch (err) {
      console.error('Error deleting vehicle:', err);
      alert('Failed to delete asset.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-black rounded-full uppercase tracking-widest"><CheckCircle2 size={10} /> Optimal</span>;
      case 'RENTED':
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-500 text-[10px] font-black rounded-full uppercase tracking-widest"><Clock size={10} /> Active</span>;
      case 'MAINTENANCE':
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[10px] font-black rounded-full uppercase tracking-widest"><AlertCircle size={10} /> Offline</span>;
      default:
        return <span className="px-3 py-1 bg-white/5 text-[10px] text-white/40 font-black rounded-full">{status}</span>;
    }
  };

  const filteredVehicles = vehicles.filter(v => 
    v.model.toLowerCase().includes(searchQuery.toLowerCase()) || 
    v.plateNo.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-10 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">
            Fleet <span className="text-rentra-orange">Inventory</span>
          </h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-1">Authorized Node Assets: {vehicles.length}</p>
        </div>
        <div className="flex gap-4">
           <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold focus:border-rentra-orange/50 outline-none transition-all w-full md:w-64 text-slate-900 shadow-sm"
              />
           </div>
          <button 
            onClick={handleOpenCreate}
            className="px-6 py-3 bg-rentra-orange hover:scale-105 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white transition-all shadow-lg shadow-rentra-orange/30 flex items-center gap-2 group"
          >
            <Plus size={16} className="group-hover:rotate-90 transition-transform" /> Add Asset
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredVehicles.map((v) => (
          <div key={v.id} className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden group hover:border-rentra-orange/30 transition-all duration-500 flex flex-col shadow-sm hover:shadow-md">
            <div className="h-48 bg-slate-50 relative flex items-center justify-center overflow-hidden">
               {v.imageUrl ? (
                 <img src={v.imageUrl} alt={v.model} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
               ) : (
                 <Car size={80} className="text-slate-200 group-hover:scale-110 group-hover:text-rentra-orange/10 transition-all duration-700" />
               )}
               <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/40 opacity-60"></div>
               <div className="absolute top-6 right-6">
                 {getStatusBadge(v.status)}
               </div>
               <div className="absolute bottom-6 left-6">
                  <p className="text-[10px] font-black uppercase tracking-widest text-white mb-1">{v.category || 'Standard'}</p>
                  <h3 className="text-xl font-black text-white tracking-tight uppercase">{v.model}</h3>
               </div>
            </div>

            <div className="p-8 space-y-6 flex-1">
               <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                     <div className="flex items-center gap-2 text-slate-400 mb-1">
                        <Zap size={12} />
                        <span className="text-[9px] font-black uppercase tracking-widest">Plate</span>
                     </div>
                     <p className="text-sm font-black text-slate-900">{v.plateNo}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                     <div className="flex items-center gap-2 text-slate-400 mb-1">
                        <Shield size={12} />
                        <span className="text-[9px] font-black uppercase tracking-widest">Ownership</span>
                     </div>
                     <p className="text-sm font-black text-slate-900">{v.ownershipType}</p>
                  </div>
               </div>

               <div className="space-y-3">
                  <div className="flex items-center gap-3 text-slate-500">
                    <UserIcon size={14} className="text-rentra-orange" />
                    <span className="text-[10px] font-black uppercase tracking-widest">{v.owner?.name || 'Company Node'}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-500">
                    <Settings size={14} className="text-rentra-orange" />
                    <span className="text-[10px] font-black uppercase tracking-widest">E: {v.engineNo || '---'} | C: {v.chassisNo || '---'}</span>
                  </div>
                  {(v as any).dailyRate > 0 && (
                    <div className="flex items-center gap-3 text-slate-500">
                      <span className="text-[9px] font-black uppercase tracking-widest text-rentra-orange">PKR {parseFloat((v as any).dailyRate).toLocaleString()} / day</span>
                    </div>
                  )}
               </div>
            </div>

            <div className="px-8 pb-8 pt-0 flex gap-3">
               <button 
                 onClick={() => handleOpenEdit(v)}
                 className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-600 transition-all font-black"
               >
                  Edit Node
               </button>
               <button 
                onClick={() => handleDelete(v.id)}
                className="w-12 h-12 flex items-center justify-center bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-xl text-rose-400 hover:text-rose-600 transition-all"
               >
                  <X size={18} />
               </button>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsModalOpen(false)}></div>
          <div className="flex min-h-full items-center justify-center p-4 py-8">
          <div className="relative z-10 bg-white border border-slate-200 w-full max-w-4xl rounded-[3rem] p-6 md:p-10 shadow-2xl">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">{isEditMode ? 'Modify' : 'Register'} <span className="text-rentra-orange">Asset Node</span></h2>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-2">{isEditMode ? 'Update existing asset metrics' : 'Professional fleet injection system'}</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Visual/Specs Column */}
                <div className="space-y-6">
                  <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest mb-4 border-b border-slate-100 pb-2">1. Visual & Image</p>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Vehicle Model</label>
                    <input 
                      required type="text" placeholder="Honda Civic 2024"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                      value={formData.model} onChange={(e) => setFormData({...formData, model: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <FileUpload
                      label="Asset Image"
                      hint="JPG / PNG / WEBP max 5MB"
                      accept="image/*"
                      endpoint="image"
                      onUpload={urls => setFormData({ ...formData, imageUrl: urls[0] || '' })}
                      existingUrls={formData.imageUrl ? [formData.imageUrl] : []}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Category Identification</label>
                    <input 
                      required type="text" placeholder="Sedan / Luxury / SUV"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                      value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}
                    />
                  </div>
                </div>

                {/* technical Column */}
                <div className="space-y-6">
                  <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest mb-4 border-b border-slate-100 pb-2">2. Technical & Identity</p>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Plate Number (Registration)</label>
                    <input 
                       required type="text" placeholder="LED-1234"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                      value={formData.plateNo} onChange={(e) => setFormData({...formData, plateNo: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Color Specification</label>
                    <input 
                       type="text" placeholder="Obsidian Black"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                      value={formData.color} onChange={(e) => setFormData({...formData, color: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Engine Serial Number</label>
                    <input 
                      required type="text" placeholder="ENG-XXXXXX"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                      value={formData.engineNo} onChange={(e) => setFormData({...formData, engineNo: e.target.value})}
                    />
                  </div>
                </div>

                {/* Ownership/Financial Column */}
                <div className="space-y-6">
                  <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest mb-4 border-b border-slate-100 pb-2">3. Lease & Ownership</p>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Ownership Node Type</label>
                    <select 
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all appearance-none"
                      value={formData.ownershipType} onChange={(e) => setFormData({...formData, ownershipType: e.target.value})}
                    >
                      <option value="COMPANY" className="bg-white">Company Asset</option>
                      <option value="BORROWED" className="bg-white">Leased / Borrowed</option>
                    </select>
                  </div>
                  {formData.ownershipType === 'BORROWED' && (
                    <div className="space-y-2 animate-slide-up">
                      <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Assign Owner Node</label>
                      <select 
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all appearance-none"
                        value={formData.ownerId} onChange={(e) => setFormData({...formData, ownerId: e.target.value})}
                      >
                        <option value="" disabled className="bg-white">Select Owner</option>
                        {owners.map(o => <option key={o.id} value={o.id} className="bg-white">{o.name}</option>)}
                      </select>
                    </div>
                  )}
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">Registration Renewal Date</label>
                    <input 
                      type="date"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none transition-all"
                      value={formData.registrationDate} onChange={(e) => setFormData({...formData, registrationDate: e.target.value})}
                    />
                  </div>
                </div>

                {/* ── Pricing Column ── */}
                <div className="space-y-6 md:col-span-3">
                  <p className="text-[10px] font-black text-rentra-orange uppercase tracking-widest border-b border-slate-100 pb-2">4. Pricing Rates (PKR)</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: 'Daily Rate', field: 'dailyRate', placeholder: '5000' },
                      { label: 'Weekly Rate', field: 'weeklyRate', placeholder: '30000' },
                      { label: 'Monthly Rate', field: 'monthlyRate', placeholder: '100000' },
                      { label: 'Hourly Rate', field: 'hourlyRate', placeholder: '500' },
                    ].map(f => (
                      <div key={f.field} className="space-y-2">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-2">{f.label}</label>
                        <input
                          type="number" min="0" placeholder={f.placeholder}
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:border-rentra-orange/50 outline-none"
                          value={(formData as any)[f.field]}
                          onChange={e => setFormData({ ...formData, [f.field]: e.target.value })}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row gap-6">
                 <div className="flex-1 flex gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl items-center">
                    <Shield className="text-rentra-orange" size={24} />
                    <div>
                       <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Insurance Node Note</p>
                       <p className="text-[10px] font-bold text-slate-600 leading-tight">Asset will be marked for maintenance 14 days before registration expiry.</p>
                    </div>
                 </div>
                 <div className="flex gap-4 min-w-[300px]">
                    <button 
                      type="button" onClick={() => setIsModalOpen(false)}
                      className="px-8 py-5 bg-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="flex-1 px-8 py-5 bg-rentra-orange text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-rentra-orange/20"
                    >
                      {isEditMode ? 'Sync Asset' : 'Inject Asset'}
                    </button>
                 </div>
              </div>
            </form>
          </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VehiclesPage;
