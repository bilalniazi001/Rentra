'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { Activity, Signal, Navigation2, Zap } from 'lucide-react';
import api from '@/lib/axios';

const Map = dynamic(() => import('../telematics/components/Map'), { 
  ssr: false,
  loading: () => <div className="w-full h-full bg-slate-50 animate-pulse rounded-[2.5rem] flex items-center justify-center text-slate-300 font-black tracking-[0.3em] uppercase text-xs">Initiating Satellite Uplink...</div>
});

const TelematicsSidebar = dynamic(() => import('../telematics/components/Sidebar'), { ssr: false });

export default function TelematicsPage() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVehicles = async () => {
    try {
      const [vRes, bRes] = await Promise.all([
        api.get('/vehicles'),
        api.get('/bookings'),
      ]);

      const activeBookings = bRes.data.filter((b: any) => b.status === 'ACTIVE');

      // Show RENTED vehicles with real booking info, plus available ones as parked
      const mappedVehicles = vRes.data.map((v: any, index: number) => {
        const booking = activeBookings.find((b: any) => b.vehicleId === v.id || b.vehicle?.id === v.id);
        return {
          id: v.id,
          plateNo: v.plateNo,
          model: v.model,
          lat: 31.5204 + (index * 0.025),
          lng: 74.3587 + (index * 0.025),
          speed: v.status === 'RENTED' ? Math.floor(Math.random() * 60) + 20 : 0,
          status: v.status,
          customerName: booking?.customer?.name || null,
          driverName: booking?.assignedDriver?.name || null,
          bookingId: booking?.id || null,
          tripStartedAt: booking?.tripStartedAt || null,
        };
      });
      setVehicles(mappedVehicles);
    } catch (err) {
      console.error('Error fetching vehicles for telematics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  useEffect(() => {
    if (vehicles.length === 0) return;
    
    const interval = setInterval(() => {
      setVehicles(prev => prev.map(v => ({
        ...v,
        lat: v.speed > 0 ? v.lat + (Math.random() - 0.5) * 0.0005 : v.lat,
        lng: v.speed > 0 ? v.lng + (Math.random() - 0.5) * 0.0005 : v.lng,
        speed: v.speed > 0 ? Math.max(10, v.speed + (Math.random() - 0.5) * 2) : 0
      })));
    }, 3000);
    return () => clearInterval(interval);
  }, [vehicles.length === 0]);

  return (
    <div className="h-[calc(100vh-140px)] flex gap-8 overflow-hidden">
      {/* Map Section */}
      <div className="flex-1 min-w-0 h-full relative rounded-[3rem] overflow-hidden border border-slate-200 bg-white shadow-lg">
        {!loading && <Map vehicles={vehicles} />}
        
        {/* Floating Controls Overlay */}
        <div className="absolute top-8 left-8 z-[1000] flex flex-col gap-3 pointer-events-none">
          <div className="bg-white/80 backdrop-blur-xl px-6 py-4 rounded-2xl shadow-xl border border-slate-200 group">
             <div className="flex items-center gap-4">
                <div className="relative flex items-center justify-center">
                   <div className="w-2.5 h-2.5 bg-rentra-orange rounded-full animate-ping"></div>
                   <div className="w-2.5 h-2.5 bg-rentra-orange rounded-full absolute"></div>
                </div>
                <div>
                   <span className="text-[10px] font-black text-slate-900 uppercase tracking-[0.3em] block">Global Telemetry Stream</span>
                   <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 block">Nodes Monitored: {vehicles.length}</span>
                </div>
             </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-xl px-4 py-3 rounded-xl border border-slate-200 flex items-center gap-4">
             <div className="flex items-center gap-2 text-emerald-600">
                <Signal size={12} /> <span className="text-[9px] font-black uppercase tracking-widest leading-none">Uplink Stable</span>
             </div>
             <div className="w-px h-3 bg-slate-200"></div>
             <div className="flex items-center gap-2 text-slate-400">
                <Navigation2 size={12} /> <span className="text-[9px] font-black uppercase tracking-widest leading-none">Target Tracking...</span>
             </div>
          </div>
        </div>

        {/* Action Overlay Bottom */}
        <div className="absolute bottom-8 right-8 z-[1000] pointer-events-auto">
           <button className="p-4 bg-rentra-orange text-white rounded-2xl shadow-xl shadow-rentra-orange/30 hover:scale-110 active:scale-95 transition-all">
              <Zap size={20} />
           </button>
        </div>
      </div>

      {/* Stats Sidebar */}
      <TelematicsSidebar 
        activeVehicles={vehicles.length} 
        avgSpeed={vehicles.length > 0 ? Math.round(vehicles.reduce((a, b) => a + b.speed, 0) / vehicles.length) : 0} 
        fuelLevel={74}
      />
    </div>
  );
}
