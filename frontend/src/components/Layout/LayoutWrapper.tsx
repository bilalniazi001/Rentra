'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/Dashboard/Sidebar';
import TopBar from '@/components/Dashboard/TopBar';
import Footer from '@/components/Layout/Footer';

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  
  // Define public/marketing routes
  const publicRoutes = ['/', '/login', '/register', '/rewards', '/app', '/business', '/fleet'];
  const isPublicPage = publicRoutes.includes(pathname) || 
    pathname.startsWith('/offers') || 
    pathname.startsWith('/bookings') ||
    pathname.startsWith('/fleet/');
  
  // Admin pages need the admin layout (Admin and HR can access)
  const isAdminPage = pathname.startsWith('/admin');

  // Customer dashboard (/dashboard, /profile) needs auth but public layout
  const isCustomerDashboard = pathname.startsWith('/dashboard') || pathname.startsWith('/profile');

  // Driver portal (/driver) needs auth but its own layout
  const isDriverPortal = pathname.startsWith('/driver');

  // Owner portal (/owner) needs auth but its own layout
  const isOwnerPortal = pathname.startsWith('/owner');
  
  React.useEffect(() => {
    if (loading) return;

    // Admin panel — ONLY ADMIN and HR can access
    if (isAdminPage) {
      if (!user) {
        router.push('/login');
        return;
      }
      if (!['ADMIN', 'HR'].includes(user.role)) {
        // Non-admin user tried to access admin panel — redirect to their portal
        if (user.role === 'CUSTOMER') router.push('/dashboard');
        else if (user.role === 'DRIVER') router.push('/driver');
        else if (user.role === 'OWNER') router.push('/owner');
        else router.push('/');
        return;
      }
    }

    // Customer dashboard — must be logged in
    if (isCustomerDashboard && !user) {
      router.push('/login');
      return;
    }

    // Driver portal — must be logged in AND be a DRIVER
    if (isDriverPortal) {
      if (!user) { router.push('/login'); return; }
      if (user.role !== 'DRIVER') {
        if (['ADMIN', 'HR'].includes(user.role)) router.push('/admin/dashboard');
        else if (user.role === 'CUSTOMER') router.push('/dashboard');
        else if (user.role === 'OWNER') router.push('/owner');
        else router.push('/');
      }
    }

    // Owner portal — must be logged in AND be an OWNER
    if (isOwnerPortal) {
      if (!user) { router.push('/login'); return; }
      if (user.role !== 'OWNER') {
        if (['ADMIN', 'HR'].includes(user.role)) router.push('/admin/dashboard');
        else if (user.role === 'CUSTOMER') router.push('/dashboard');
        else if (user.role === 'DRIVER') router.push('/driver');
        else router.push('/');
      }
    }
  }, [user, loading, isAdminPage, isCustomerDashboard, isDriverPortal, isOwnerPortal, router]);

  if (isPublicPage) {
    return (
      <main className="min-h-screen w-full bg-white text-black flex flex-col">
        <div className="flex-1">
          {children}
        </div>
        <Footer />
      </main>
    );
  }

  // Customer dashboard — public-style layout but with auth
  if (isCustomerDashboard) {
    if (loading || !user) {
      return (
        <div className="h-screen w-screen flex items-center justify-center bg-white">
          <div className="text-slate-400 text-xs font-black uppercase tracking-[0.5em] animate-pulse">Loading...</div>
        </div>
      );
    }
    return (
      <main className="min-h-screen w-full bg-slate-50 text-black flex flex-col">
        <div className="flex-1">{children}</div>
        <Footer />
      </main>
    );
  }

  // Driver portal — its own minimal layout
  if (isDriverPortal) {
    if (loading || !user) {
      return (
        <div className="h-screen w-screen flex items-center justify-center bg-slate-900">
          <div className="text-white text-xs font-black uppercase tracking-[0.5em] animate-pulse">Loading Driver Portal...</div>
        </div>
      );
    }
    return (
      <main className="min-h-screen w-full bg-slate-900 text-white">
        {children}
      </main>
    );
  }

  // Owner portal — light layout
  if (isOwnerPortal) {
    if (loading || !user) {
      return (
        <div className="h-screen w-screen flex items-center justify-center bg-white">
          <div className="text-slate-400 text-xs font-black uppercase tracking-[0.5em] animate-pulse">Loading Owner Portal...</div>
        </div>
      );
    }
    return (
      <main className="min-h-screen w-full bg-slate-50 text-slate-900 flex flex-col">
        <div className="flex-1">{children}</div>
      </main>
    );
  }

  // Admin and other private dashboard layouts
  if (loading || !user) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-black">
        <div className="text-white text-xs font-black uppercase tracking-[0.5em] animate-pulse">
           Establishing Node Connection...
        </div>
      </div>
    );
  }

  // Final guard — non-admin user somehow reached admin layout
  if (!['ADMIN', 'HR'].includes(user.role)) {
    if (user.role === 'CUSTOMER') { router.push('/dashboard'); return null; }
    if (user.role === 'DRIVER')   { router.push('/driver');    return null; }
    if (user.role === 'OWNER')    { router.push('/owner');     return null; }
    router.push('/'); return null;
  }

  return (
    <div className="flex h-screen bg-slate-50 select-none">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50">
          <div className="max-w-[1600px] mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
