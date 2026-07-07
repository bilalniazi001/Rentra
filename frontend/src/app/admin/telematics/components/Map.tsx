'use client';

import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in Leaflet with Next.js
const customIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

interface Vehicle {
  id: number;
  plateNo: string;
  model?: string;
  lat: number;
  lng: number;
  speed: number;
  status: string;
  customerName?: string | null;
  driverName?: string | null;
  bookingId?: number | null;
  tripStartedAt?: string | null;
}

const Map = ({ vehicles }: { vehicles: Vehicle[] }) => {
  return (
    <div className="w-full h-full">
      <MapContainer 
        center={[31.5204, 74.3587]} 
        zoom={12} 
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; Rentra Global Grid'
        />
        {vehicles.map((v) => (
          <React.Fragment key={v.id}>
            <Marker position={[v.lat, v.lng]} icon={customIcon}>
              <Popup className="custom-popup">
                <div className="p-3 min-w-[180px]">
                  <p className="text-[10px] font-black uppercase text-rentra-orange tracking-widest">{v.plateNo}</p>
                  <p className="text-xs font-bold mt-1 text-slate-900">{v.model || ''}</p>
                  <p className="text-[10px] font-bold text-slate-500 mt-0.5">
                    {v.status} {v.speed > 0 ? `• ${Math.round(v.speed)} km/h` : '• Parked'}
                  </p>
                  {v.customerName && (
                    <p className="text-[10px] text-slate-600 mt-1.5 pt-1.5 border-t border-slate-100">
                      👤 {v.customerName}
                    </p>
                  )}
                  {v.driverName && (
                    <p className="text-[10px] text-slate-500">🚗 {v.driverName}</p>
                  )}
                  {v.bookingId && (
                    <p className="text-[9px] text-slate-400 mt-0.5">#BK-{v.bookingId.toString().padStart(4,'0')}</p>
                  )}
                  {v.tripStartedAt && (
                    <p className="text-[9px] text-emerald-600 font-bold mt-0.5">
                      Trip started {new Date(v.tripStartedAt).toLocaleTimeString('en-PK', {hour:'2-digit', minute:'2-digit'})}
                    </p>
                  )}
                </div>
              </Popup>
            </Marker>
            <Circle 
                center={[v.lat, v.lng]} 
                radius={200} 
                pathOptions={{ color: v.speed > 0 ? '#FF5F00' : '#3b82f6', fillColor: v.speed > 0 ? '#FF5F00' : '#3b82f6', fillOpacity: 0.1 }} 
            />
          </React.Fragment>
        ))}
      </MapContainer>
      
      {/* Map Custom Styles */}
      <style jsx global>{`
        .leaflet-container {
          background: #f8fafc !important;
        }
        .custom-popup .leaflet-popup-content-wrapper {
          background: white;
          color: #0f172a;
          border: 1px solid rgba(0,0,0,0.05);
          border-radius: 12px;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        }
        .custom-popup .leaflet-popup-tip {
          background: white;
        }
      `}</style>
    </div>
  );
};

export default Map;
