'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import api from '@/lib/axios';

interface User {
  id: number;
  name: string;
  role: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, redirectTo?: string) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const checkAuth = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
    } catch (err) {
      console.warn('Session expired or invalid');
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, [pathname]);

  const login = async (email: string, password: string, redirectTo?: string) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
      // If redirect param exists, go there
      if (redirectTo) {
        router.push(redirectTo);
        return;
      }
      // Role-based redirect
      const role = res.data.user?.role;
      if (role === 'CUSTOMER') {
        router.push('/dashboard');
      } else if (role === 'DRIVER') {
        router.push('/driver');
      } else if (role === 'OWNER') {
        router.push('/owner');
      } else {
        router.push('/admin/dashboard');
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Login failed');
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout'); // Fixed: removed double /api prefix
      localStorage.removeItem('token');
      setUser(null);
      router.push('/login');
    } catch (err) {
      console.error('Logout error', err);
      // Even if API fails, clear local state
      localStorage.removeItem('token');
      setUser(null);
      router.push('/login');
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
        {!loading || pathname === '/login' ? children : (
            <div className="h-screen w-screen flex items-center justify-center bg-rentra-blue-dark">
                <div className="text-white text-xl font-bold animate-pulse uppercase tracking-[0.3em]">
                    Authenticating Fleet Access...
                </div>
            </div>
        )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
