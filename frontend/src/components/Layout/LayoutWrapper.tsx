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
  const isPublicPage = publicRoutes.includes(pathname) || pathname.startsWith('/offers');
  
  // Admin pages need the admin layout (Admin and HR can access)
  const isAdminPage = pathname.startsWith('/admin');
  
  React.useEffect(() => {
    if (!loading && isAdminPage && !user) {
      router.push('/login');
    }
  }, [user, loading, isAdminPage, router]);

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
