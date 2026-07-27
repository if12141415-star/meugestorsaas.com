/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useDb } from '../hooks/useDb';
import { 
  LayoutDashboard, ShoppingCart, Package, DollarSign, 
  ShoppingBag, Users, FileBarChart, Settings, ShieldCheck, 
  LogOut, Menu, X, User, UserCheck
} from 'lucide-react';

// Modules import
import { DashboardModule } from '../modules/dashboard/DashboardModule';
import { PdvModule } from '../modules/pdv/PdvModule';
import { EstoqueModule } from '../modules/estoque/EstoqueModule';
import { FinanceiroModule } from '../modules/financeiro/FinanceiroModule';
import { ComprasModule } from '../modules/compras/ComprasModule';
import { ClientesModule } from '../modules/clientes/ClientesModule';
import { RelatoriosModule } from '../modules/relatorios/RelatoriosModule';
import { ConfiguracoesModule } from '../modules/configuracoes/ConfiguracoesModule';
import { SuperadminModule } from '../modules/superadmin/SuperadminModule';
import { FuncionariosModule } from '../modules/funcionarios/FuncionariosModule';

interface MainLayoutProps {
  onLogout: () => void;
}

export function MainLayout({ onLogout }: MainLayoutProps) {
  const { getCurrentUser, getSettings } = useDb();
  const user = getCurrentUser();
  const settings = getSettings();

  // Navigation route state
  // Default operators directly to PDV, and admins directly to Dashboard!
  const defaultModule = user?.role === 'operator' ? 'pdv' : 'dashboard';
  const [currentModule, setCurrentModule] = useState<string>(defaultModule);
  
  // Mobile drawer state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Define sidebar menu options with roles checks
  const navigationItems = [
    { id: 'dashboard', name: 'Painel Geral', icon: LayoutDashboard, roles: ['admin', 'superadmin'] },
    { id: 'pdv', name: 'Frente de Caixa (PDV)', icon: ShoppingCart, roles: ['operator', 'admin', 'superadmin'] },
    { id: 'estoque', name: 'Controle de Estoque', icon: Package, roles: ['admin', 'superadmin'] },
    { id: 'financeiro', name: 'Fluxo Financeiro', icon: DollarSign, roles: ['admin', 'superadmin'] },
    { id: 'compras', name: 'Pedidos de Compras', icon: ShoppingBag, roles: ['admin', 'superadmin'] },
    { id: 'clientes', name: 'Cadastro Clientes', icon: Users, roles: ['operator', 'admin', 'superadmin'] },
    { id: 'funcionarios', name: 'Controle de Equipe', icon: UserCheck, roles: ['admin', 'superadmin'] },
    { id: 'relatorios', name: 'Relatórios & Auditoria', icon: FileBarChart, roles: ['admin', 'superadmin'] },
    { id: 'configuracoes', name: 'Configurações', icon: Settings, roles: ['admin', 'superadmin'] },
    { id: 'superadmin', name: 'Painel Superadmin', icon: ShieldCheck, roles: ['superadmin'] },
  ];

  // Filter items based on logged in user role
  const allowedItems = navigationItems.filter(item => item.roles.includes(user?.role || 'operator'));

  const handleNavigate = (moduleId: string) => {
    setCurrentModule(moduleId);
    setMobileMenuOpen(false);
  };

  // Render active component
  const renderActiveModule = () => {
    switch (currentModule) {
      case 'dashboard':
        return <DashboardModule onNavigate={handleNavigate} />;
      case 'pdv':
        return <PdvModule />;
      case 'estoque':
        return <EstoqueModule />;
      case 'financeiro':
        return <FinanceiroModule />;
      case 'compras':
        return <ComprasModule />;
      case 'clientes':
        return <ClientesModule />;
      case 'funcionarios':
        return <FuncionariosModule />;
      case 'relatorios':
        return <RelatoriosModule />;
      case 'configuracoes':
        return <ConfiguracoesModule />;
      case 'superadmin':
        return <SuperadminModule />;
      default:
        return <DashboardModule onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col" id="main-layout">
      
      {/* TOP HEADER */}
      <header className="bg-white border-b border-slate-200 h-16 px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-50 lg:hidden transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl italic">G</div>
            <span className="font-bold tracking-tight text-slate-800 text-md hidden sm:inline-block">
              {settings.companyName} <span className="text-blue-600 font-black">V2</span>
            </span>
          </div>
        </div>

        {/* User profile dropdown simulator */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5 text-right">
            <div className="hidden sm:block">
              <p className="text-xs font-bold text-slate-800">{user?.name}</p>
              <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{user?.role}</p>
            </div>
            <div className="w-9 h-9 bg-slate-100 text-slate-600 rounded-full flex items-center justify-center font-bold text-xs border border-white shadow-sm overflow-hidden">
              <User className="w-4 h-4" />
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
            title="Sair do ERP"
          >
            <LogOut className="w-4.5 h-4.5" />
          </button>
        </div>
      </header>

      {/* VIEW WRAPPER */}
      <div className="flex flex-1 relative">
        
        {/* DESKTOP SIDEBAR */}
        <aside className="hidden lg:block w-64 bg-white border-r border-slate-200 py-6 px-4 space-y-6 shrink-0 h-[calc(100vh-4rem)] sticky top-16">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 block mb-2">Módulos ERP</span>
            
            <nav className="space-y-1">
              {allowedItems.map((item) => {
                const isSelected = currentModule === item.id;
                const Icon = item.icon;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left ${isSelected ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}
                  >
                    <Icon className={`w-4.5 h-4.5 shrink-0 ${isSelected ? 'text-blue-600 opacity-100' : 'opacity-80'}`} />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* MOBILE SIDEBAR DRAWERS */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
            <div className="w-64 bg-white h-full p-6 space-y-6 flex flex-col justify-between" onClick={(e) => e.stopPropagation()}>
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl italic">G</div>
                    <span className="font-bold text-xs text-slate-800">{settings.companyName} <span className="text-blue-600 font-black">V2</span></span>
                  </div>
                  <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 hover:bg-slate-100 rounded text-slate-400">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Acessos</span>
                  <nav className="space-y-1">
                    {allowedItems.map((item) => {
                      const isSelected = currentModule === item.id;
                      const Icon = item.icon;

                      return (
                        <button
                          key={item.id}
                          onClick={() => handleNavigate(item.id)}
                          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all text-left ${isSelected ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}
                        >
                          <Icon className={`w-4.5 h-4.5 shrink-0 ${isSelected ? 'text-blue-600 opacity-100' : 'opacity-80'}`} />
                          <span>{item.name}</span>
                        </button>
                      );
                    })}
                  </nav>
                </div>
              </div>

              <button 
                onClick={onLogout}
                className="w-full flex items-center justify-center gap-2 py-3 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition-all"
              >
                <LogOut className="w-4 h-4" /> Sair do Sistema
              </button>
            </div>
          </div>
        )}

        {/* PRIMARY CONTAINER AREA */}
        <main className="flex-1 p-6 sm:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
          {renderActiveModule()}
        </main>

      </div>

    </div>
  );
}
