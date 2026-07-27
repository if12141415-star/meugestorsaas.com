/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDb } from '../hooks/useDb';
import { 
  LayoutDashboard, ShoppingCart, Package, DollarSign, 
  ShoppingBag, Users, FileBarChart, Settings, ShieldCheck, 
  LogOut, Menu, X, User, UserCheck, Bell
} from 'lucide-react';

export default function MainLayout() {
  const { getCurrentUser, getSettings, setCurrentUser, tick } = useDb();
  const user = getCurrentUser();
  const settings = getSettings();
  const navigate = useNavigate();
  
  // Mobile drawer state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const operatorStr = localStorage.getItem('mg_pdv_operator');
  const activeOperator = operatorStr ? JSON.parse(operatorStr) : null;

  // Security Lock check: If operator is active in shift or system user role is operator, lock to /pdv
  const userRole = user?.role || 'operator';
  const shouldLockPdv = activeOperator || userRole === 'operator';

  React.useEffect(() => {
    if (shouldLockPdv && window.location.pathname !== '/pdv') {
      navigate('/pdv');
    }
  }, [shouldLockPdv, navigate, tick]);

  // Define sidebar menu options
  const navigationItems = [
    { to: '/dashboard', name: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'manager'] },
    { to: '/pdv', name: 'PDV', icon: ShoppingCart, roles: ['operator', 'admin', 'manager'] },
    { to: '/estoque', name: 'Estoque', icon: Package, roles: ['admin', 'manager', 'stockist'] },
    { to: '/compras', name: 'Compras', icon: ShoppingBag, roles: ['admin', 'manager', 'stockist'] },
    { to: '/clientes', name: 'Clientes', icon: Users, roles: ['admin', 'manager'] },
    { to: '/funcionarios', name: 'Funcionários', icon: UserCheck, roles: ['admin', 'manager'] },
    { to: '/financeiro', name: 'Financeiro', icon: DollarSign, roles: ['admin', 'manager'] },
    { to: '/relatorios', name: 'Relatórios', icon: FileBarChart, roles: ['admin', 'manager'] },
    { to: '/configuracoes', name: 'Configurações', icon: Settings, roles: ['admin', 'manager'] },
    { to: '/superadmin', name: 'SuperAdmin', icon: ShieldCheck, roles: ['superadmin'] },
  ].filter(item => item.roles.includes(userRole));

  const handleLogout = () => {
    setCurrentUser(null);
    navigate('/login');
  };

  if (shouldLockPdv) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col" id="erp-layout-container">
        {/* Simple Operator Header */}
        <header className="h-16 bg-slate-900 text-white px-6 flex items-center justify-between sticky top-0 z-30 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center font-bold text-xl italic shadow-md">
              M
            </div>
            <div>
              <span className="font-extrabold text-white tracking-tight text-sm block">
                {settings?.companyName || 'Meu Gestor'}
              </span>
              <span className="text-[9px] text-blue-400 font-extrabold uppercase tracking-widest block">
                PDV - Frente de Caixa Protegido
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs font-extrabold text-slate-100">Operador: {activeOperator?.name || user?.name || 'Caixa'}</p>
              <span className="inline-block bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider mt-0.5">
                Turno em Andamento
              </span>
            </div>
            <div className="w-9 h-9 bg-slate-800 text-slate-300 rounded-full flex items-center justify-center font-bold text-xs border border-slate-700 shadow-sm shrink-0">
              <User className="w-4.5 h-4.5 text-slate-450" />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 bg-slate-100" id="outlet-render-container">
          <Outlet />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex" id="erp-layout-container">
      
      {/* SIDEBAR FOR DESKTOP - FIXED & DARK BLUE */}
      <aside 
        className="hidden lg:flex flex-col w-64 bg-slate-900 text-slate-300 shrink-0 h-screen sticky top-0 border-r border-slate-800"
        id="desktop-sidebar"
      >
        {/* Company Identity Banner */}
        <div className="h-16 flex items-center px-6 border-b border-slate-850 gap-3 bg-slate-950/40">
          <div className="w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center font-bold text-xl italic shadow-md shadow-blue-500/10">
            M
          </div>
          <div>
            <span className="font-extrabold text-white tracking-tight text-sm block">
              {settings?.companyName || 'Meu Gestor'}
            </span>
            <span className="text-[10px] text-blue-400 font-extrabold uppercase tracking-widest block">
              ERP SISTEMA V2
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 py-6 px-4 space-y-7 overflow-y-auto">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-550 uppercase tracking-widest px-3 block mb-3">
              Módulos do Sistema
            </span>
            
            <nav className="space-y-1.5">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) => `
                      w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-xs font-bold tracking-wide transition-all uppercase text-left whitespace-nowrap
                      ${isActive 
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/15' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                      }
                    `}
                  >
                    <Icon className="w-4.5 h-4.5 shrink-0" />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Sidebar Footer with system information */}
        <div className="p-4 border-t border-slate-850 bg-slate-950/20 text-center">
          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">
            Licenciado para Produção
          </p>
        </div>
      </aside>

      {/* MOBILE DRAWER SIDEBAR (SLIDEOUT) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" id="mobile-sidebar-drawer">
          {/* Overlay background */}
          <div 
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          
          {/* Drawer content */}
          <aside className="relative flex flex-col w-64 max-w-xs bg-slate-900 text-slate-300 h-full shadow-2xl animate-slideIn">
            <div className="h-16 flex items-center justify-between px-6 border-b border-slate-850 bg-slate-950/40">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center font-bold text-xl italic">
                  M
                </div>
                <span className="font-extrabold text-white tracking-tight text-xs block">
                  {settings?.companyName || 'Meu Gestor'} <span className="text-blue-500 font-black">V2</span>
                </span>
              </div>
              <button 
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 py-5 px-4 overflow-y-auto">
              <nav className="space-y-1.5">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) => `
                        w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-xs font-bold tracking-wide transition-all uppercase text-left whitespace-nowrap
                        ${isActive 
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-600/15' 
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                        }
                      `}
                    >
                      <Icon className="w-4.5 h-4.5 shrink-0" />
                      <span>{item.name}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          </aside>
        </div>
      )}

      {/* RIGHT SIDE AREA (HEADER + SCROLLABLE CENTRAL MODULE CONTENT) */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden" id="main-content-area">
        
        {/* WHITE HEADER WITH SHADOW */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm shrink-0">
          
          {/* Left search bar / mobile toggle combo */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-50 lg:hidden transition-colors"
              title="Abrir menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest hidden md:inline-block">
              Ambiente de Trabalho Ativo
            </span>
          </div>

          {/* User profile dropdown and system actions */}
          <div className="flex items-center gap-5">
            {/* Notification alert simulator */}
            <button 
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-xl relative transition-all"
              title="Notificações do sistema"
            >
              <Bell className="w-4.5 h-4.5" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rose-600 rounded-full" />
            </button>

            {/* Profile detail display */}
            <div className="flex items-center gap-3.5 pl-4 border-l border-slate-100">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-extrabold text-slate-800">{user?.name || 'Administrador'}</p>
                <span className="inline-block bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider mt-0.5">
                  {user?.role || 'Acesso Total'}
                </span>
              </div>
              
              <div className="w-9 h-9 bg-slate-100 text-slate-600 rounded-full flex items-center justify-center font-bold text-xs border border-white shadow-sm overflow-hidden shrink-0">
                <User className="w-4.5 h-4.5 text-slate-400" />
              </div>

              <button 
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition-all ml-1"
                title="Sair do ERP"
              >
                <LogOut className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        </header>

        {/* CENTRAL SCROLLABLE AREA */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-100" id="outlet-render-container">
          <Outlet />
        </main>
      </div>

    </div>
  );
}
