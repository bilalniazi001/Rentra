'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  LayoutDashboard, 
  Car, 
  Navigation, 
  Wrench, 
  CalendarDays, 
  CircleDollarSign,
  Banknote,
  BarChart3, 
  Users, 
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  ChevronDown,
  ChevronUp,
  CreditCard,
  FileText,
  History,
  TrendingUp,
  Building2,
  Wallet,
  Receipt
} from 'lucide-react';

interface SubMenuItem {
  name: string;
  path: string;
}

interface MenuItem {
  name: string;
  icon: React.ReactNode;
  path?: string;
  roles: string[];
  children?: SubMenuItem[];
}

const Sidebar = () => {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);

  const menuItems: MenuItem[] = [
    { name: 'Dashboard', icon: <LayoutDashboard />, path: '/admin/dashboard', roles: ['ADMIN', 'HR', 'OWNER', 'CUSTOMER'] },
    { name: 'Vehicles', icon: <Car />, path: '/admin/vehicles', roles: ['ADMIN', 'HR', 'OWNER'] },
    { name: 'Driver Fleet', icon: <Users />, path: '/admin/drivers', roles: ['ADMIN', 'HR'] },
    { name: 'Tracking', icon: <Navigation />, path: '/admin/telematics', roles: ['ADMIN', 'HR', 'OWNER', 'CUSTOMER'] },
    { name: 'Maintenance', icon: <Wrench />, path: '/admin/maintenance', roles: ['ADMIN', 'HR', 'OWNER'] },
    { name: 'Bookings', icon: <CalendarDays />, path: '/admin/bookings', roles: ['ADMIN', 'HR', 'OWNER', 'CUSTOMER'] },
    { 
      name: 'Finance', 
      icon: <CircleDollarSign />, 
      roles: ['ADMIN', 'HR'],
      children: [
        { name: 'Transactions', path: '/admin/finance/transactions' },
        { name: 'General Ledger', path: '/admin/finance/ledger' },
        { name: 'Expenses', path: '/admin/finance/expenses' },
      ]
    },
    { 
      name: 'Customer', 
      icon: <Users />, 
      roles: ['ADMIN', 'HR'],
      children: [
        { name: 'Sales Receipt', path: '/admin/customer/receipts' },
        { name: 'Invoice', path: '/admin/customer/invoices' },
        { name: 'Customer Payments', path: '/admin/customer/payments' },
        { name: 'Payment Refunds', path: '/admin/customer/refunds' },
      ]
    },
    { 
      name: 'Owners', 
      icon: <Building2 />, 
      roles: ['ADMIN', 'HR'],
      children: [
        { name: 'Payouts', path: '/admin/owners/payouts' },
        { name: 'Settlement History', path: '/admin/owners/settlements' },
      ]
    },
    { 
      name: 'Reports', 
      icon: <BarChart3 />, 
      roles: ['ADMIN', 'HR'],
      children: [
        { name: 'Balance Sheet', path: '/admin/finance/reports/balance-sheet' },
        { name: 'Trial Balance', path: '/admin/finance/reports/trial-balance' },
        { name: 'Income Statement', path: '/admin/finance/reports/income-statement' },
        { name: 'Transaction History', path: '/admin/finance/reports/transactions' },
        { name: 'Customer Pendings', path: '/admin/finance/reports/customer-pendings' },
        { name: 'Check Register', path: '/admin/reports/check-register' },
        { name: 'Deposit Details', path: '/admin/reports/deposits' },
      ]
    },
    { name: 'HR/Staff', icon: <Users />, path: '/admin/hr', roles: ['ADMIN', 'HR'] },
    { name: 'Settings', icon: <Settings />, path: '/admin/settings', roles: ['ADMIN', 'HR', 'OWNER', 'CUSTOMER'] },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(user?.role || ''));

  const toggleSubmenu = (name: string) => {
    if (collapsed) setCollapsed(false);
    setOpenSubmenu(openSubmenu === name ? null : name);
  };

  return (
    <div className={`relative h-full bg-white border-r border-slate-200 transition-all duration-300 ease-in-out ${collapsed ? 'w-20' : 'w-72'} flex flex-col`}>
      {/* Collapse Toggle */}
      <button 
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-10 w-6 h-6 bg-rentra-orange rounded-full flex items-center justify-center text-white shadow-lg shadow-rentra-orange/20 z-50 hover:scale-110 active:scale-95 transition-all"
      >
        {collapsed ? <ChevronRight size={14} strokeWidth={3} /> : <ChevronLeft size={14} strokeWidth={3} />}
      </button>

      {/* Brand Header */}
      <div className={`p-8 ${collapsed ? 'px-4' : 'px-8'} flex items-center gap-3 overflow-hidden whitespace-nowrap`}>
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 flex-shrink-0 flex items-center justify-center shadow-lg shadow-black/10 overflow-hidden">
            <img src="/images/logo.png" alt="Logo" className="w-7 h-7 object-contain brightness-0 invert" />
          </div>
          {!collapsed && (
            <h1 className="text-2xl font-black tracking-tighter text-slate-900">
              REN<span className="text-rentra-orange">TRA.</span>
            </h1>
          )}
        </Link>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 mt-6 px-4 space-y-2 overflow-y-auto no-scrollbar pb-10">
        {!collapsed && (
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-6 px-4">Registry Control</p>
        )}
        <ul className="space-y-1.5">
          {filteredItems.map((item) => {
            const hasChildren = item.children && item.children.length > 0;
            const isSubmenuOpen = openSubmenu === item.name;
            const isActive = item.path ? pathname === item.path : item.children?.some(c => pathname === c.path);

            return (
              <li key={item.name} className="group">
                {item.path ? (
                  <Link
                    href={item.path}
                    className={`flex items-center ${collapsed ? 'justify-center' : 'px-4'} py-3.5 rounded-2xl transition-all duration-300 relative group/link ${
                      isActive 
                        ? 'bg-rentra-orange text-white shadow-lg shadow-rentra-orange/20' 
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`${collapsed ? 'mr-0' : 'mr-4'} transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110 opacity-70 group-hover:opacity-100'}`}>
                      {React.cloneElement(item.icon as React.ReactElement<any>, { size: 20 })}
                    </span>
                    {!collapsed && (
                      <span className="text-xs font-black uppercase tracking-widest">{item.name}</span>
                    )}
                    {isActive && !collapsed && (
                      <div className="ml-auto w-1.5 h-1.5 bg-white rounded-full"></div>
                    )}
                  </Link>
                ) : (
                  <div>
                    <button
                      onClick={() => toggleSubmenu(item.name)}
                      className={`w-full flex items-center ${collapsed ? 'justify-center' : 'px-4'} py-3.5 rounded-2xl transition-all duration-300 relative group/link ${
                        isActive 
                          ? 'bg-slate-900 text-white' 
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <span className={`${collapsed ? 'mr-0' : 'mr-4'} transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110 opacity-70 group-hover:opacity-100'}`}>
                        {React.cloneElement(item.icon as React.ReactElement<any>, { size: 20 })}
                      </span>
                      {!collapsed && (
                        <>
                          <span className="text-xs font-black uppercase tracking-widest">{item.name}</span>
                          <span className="ml-auto">
                            {isSubmenuOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          </span>
                        </>
                      )}
                    </button>
                    
                    {!collapsed && isSubmenuOpen && hasChildren && (
                      <ul className="mt-2 ml-10 space-y-1 relative before:absolute before:left-[-1.5rem] before:top-0 before:bottom-0 before:w-px before:bg-slate-100">
                        {item.children?.map((child) => {
                          const isChildActive = pathname === child.path;
                          return (
                            <li key={child.name}>
                              <Link
                                href={child.path}
                                className={`block px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${
                                  isChildActive 
                                    ? 'text-rentra-orange bg-rentra-orange/5' 
                                    : 'text-slate-400 hover:text-slate-900 hover:translate-x-1'
                                }`}
                              >
                                {child.name}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-6">
        <button 
          onClick={logout}
          className={`w-full flex items-center ${collapsed ? 'justify-center' : 'px-6'} py-4 bg-slate-50 hover:bg-rose-50 border border-slate-200 text-slate-500 hover:text-rose-600 rounded-2xl transition-all group`}
        >
          <LogOut className={`w-4 h-4 ${collapsed ? '' : 'mr-3'} group-hover:-translate-x-1 transition-transform`} />
          {!collapsed && <span className="text-[10px] font-black uppercase tracking-widest">End Session</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
