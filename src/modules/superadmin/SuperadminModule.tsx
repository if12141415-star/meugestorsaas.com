/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Meu Gestor ERP V2 - SuperAdmin Module
 * This module is completely isolated from the standard company administration.
 * SuperAdmin is dedicated to SaaS metrics, company lifecycle management, plan management,
 * global announcements, system audits, backups, and platform-wide configurations.
 */

import React, { useState } from 'react';
import { useDb } from '../../hooks/useDb';
import { 
  Company, SubscriptionPlan, GlobalAnnouncement, GlobalBackup, UserProfile, AuditLog 
} from '../../types';
import { 
  ShieldAlert, Users, Database, ShieldCheck, Check, Trash2, Plus, Sparkles, 
  RefreshCw, X, Radio, Layers, Search, ToggleLeft, ToggleRight, AlertTriangle, 
  DollarSign, Activity, Megaphone, FileText, Download, CheckCircle2, Cloud, 
  Settings, Server, ArrowUpRight, Ban, Play, HelpCircle, FileCode, CheckCircle
} from 'lucide-react';

export function SuperadminModule() {
  const { 
    getCompanies, saveCompany, deleteCompany,
    getSubscriptionPlans, saveSubscriptionPlan, deleteSubscriptionPlan,
    getGlobalAnnouncements, addGlobalAnnouncement, deleteGlobalAnnouncement,
    getGlobalBackups, addGlobalBackup, deleteGlobalBackup,
    getGlobalPermissions, saveGlobalPermissions,
    getAuditLogs, logAction, clearAuditLogs,
    getUsers, getSales
  } = useDb();

  // Active sub-tab under SuperAdmin panel
  const [activeTab, setActiveTab] = useState<'dashboard' | 'companies' | 'plans' | 'announcements' | 'logs' | 'backups' | 'permissions'>('dashboard');

  // Core Db States
  const companies = getCompanies();
  const plans = getSubscriptionPlans();
  const announcements = getGlobalAnnouncements();
  const backups = getGlobalBackups();
  const permissions = getGlobalPermissions();
  const auditLogs = getAuditLogs();
  const users = getUsers();
  const sales = getSales();

  // Search & Filter States
  const [companySearch, setCompanySearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState<'all' | 'active' | 'blocked' | 'cancelled'>('all');
  const [logSearch, setLogSearch] = useState('');

  // Modals States
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);

  const [showPlanModal, setShowPlanModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);

  const [showAnnModal, setShowAnnModal] = useState(false);

  // Form Field States - Company
  const [compName, setCompName] = useState('');
  const [compCnpj, setCompCnpj] = useState('');
  const [compEmail, setCompEmail] = useState('');
  const [compPhone, setCompPhone] = useState('');
  const [compPlan, setCompPlan] = useState('gold');
  const [compStatus, setCompStatus] = useState<'active' | 'blocked'>('active');
  const [compSubStatus, setCompSubStatus] = useState<'active' | 'inactive' | 'cancelled'>('active');
  const [compUsers, setCompUsers] = useState(3);
  const [compSales, setCompSales] = useState(45);
  const [compUsage, setCompUsage] = useState(25);

  // Form Field States - Plan
  const [planName, setPlanName] = useState('');
  const [planPrice, setPlanPrice] = useState(99.90);
  const [planInterval, setPlanInterval] = useState<'monthly' | 'yearly'>('monthly');
  const [planFeatures, setPlanFeatures] = useState('');
  const [planMaxUsers, setPlanMaxUsers] = useState(5);
  const [planMaxProducts, setPlanMaxProducts] = useState(500);
  const [planMaxSales, setPlanMaxSales] = useState(1000);

  // Form Field States - Announcement
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annAudience, setAnnAudience] = useState<'all' | 'admins' | 'operators'>('all');

  // Simulated Connection Test States (Supabase)
  const [testingSupabase, setTestingSupabase] = useState(false);
  const [supabaseLogs, setSupabaseLogs] = useState<string[]>([]);
  const [supabaseSuccess, setSupabaseSuccess] = useState<boolean | null>(null);

  // Simulated Backup Restore States
  const [restoringBackup, setRestoringBackup] = useState(false);
  const [restoringName, setRestoringName] = useState('');

  // Diagnostic states
  const [seedingInProgress, setSeedingInProgress] = useState(false);
  const [seededCount, setSeededCount] = useState(0);

  // --- DERIVED METRICS FOR SUPERADMIN DASHBOARD ---
  const activeCompaniesCount = companies.filter(c => c.status === 'active').length;
  const blockedCompaniesCount = companies.filter(c => c.status === 'blocked').length;
  const activeSubscriptionsCount = companies.filter(c => c.subscriptionStatus === 'active').length;
  
  // Monthly SaaS Revenue Calculation (Soma o preço correspondente ao plano de cada empresa ativa com assinatura ativa)
  const saasMonthlyRevenue = companies.reduce((total, company) => {
    if (company.status === 'active' && company.subscriptionStatus === 'active') {
      const plan = plans.find(p => p.id === company.planId);
      return total + (plan ? plan.price : 0);
    }
    return total;
  }, 0);

  const systemAlerts = [
    { id: 'alt1', type: 'warning', message: 'Uso de Banco de Dados está em 76% da cota contratada na empresa Farmácia DrogaMais.', time: 'Há 12 min' },
    { id: 'alt2', type: 'error', message: 'Empresa Boutique Fashion Style teve a assinatura cancelada por inadimplência recorrente.', time: 'Há 1 hora' },
    { id: 'alt3', type: 'info', message: 'Backup automático semanal do ERP integrado concluído com sucesso (14.8 MB).', time: 'Há 6 horas' },
    { id: 'alt4', type: 'warning', message: 'Pico de tráfego detectado no módulo PDV: 24 vendas efetuadas em menos de 5 minutos.', time: 'Há 18 horas' }
  ];

  // --- CRUD ACTIONS: COMPANIES ---
  const handleOpenCompanyModal = (company: Company | null = null) => {
    if (company) {
      setEditingCompany(company);
      setCompName(company.name);
      setCompCnpj(company.cnpj);
      setCompEmail(company.email);
      setCompPhone(company.phone);
      setCompPlan(company.planId);
      setCompStatus(company.status);
      setCompSubStatus(company.subscriptionStatus);
      setCompUsers(company.userCount);
      setCompSales(company.saleCount);
      setCompUsage(company.systemUsagePercent);
    } else {
      setEditingCompany(null);
      setCompName('');
      setCompCnpj('');
      setCompEmail('');
      setCompPhone('');
      setCompPlan('gold');
      setCompStatus('active');
      setCompSubStatus('active');
      setCompUsers(3);
      setCompSales(0);
      setCompUsage(5);
    }
    setShowCompanyModal(true);
  };

  const handleSaveCompanySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compName || !compCnpj || !compEmail) {
      alert('Por favor, preencha nome, CNPJ e e-mail.');
      return;
    }

    const companyData: Company = {
      id: editingCompany ? editingCompany.id : 'emp_' + Date.now(),
      name: compName,
      cnpj: compCnpj,
      email: compEmail,
      phone: compPhone,
      status: compStatus,
      subscriptionStatus: compSubStatus,
      planId: compPlan,
      userCount: Number(compUsers),
      saleCount: Number(compSales),
      systemUsagePercent: Number(compUsage),
      createdAt: editingCompany ? editingCompany.createdAt : new Date().toISOString()
    };

    saveCompany(companyData);
    setShowCompanyModal(false);
    logAction(
      editingCompany ? 'Alteração Empresa' : 'Criação Empresa',
      `${editingCompany ? 'Editada' : 'Criada'} empresa: ${compName} (${compCnpj}). Plano: ${compPlan}.`
    );
  };

  const handleToggleCompanyBlocked = (company: Company) => {
    const nextStatus: 'active' | 'blocked' = company.status === 'active' ? 'blocked' : 'active';
    const updated: Company = {
      ...company,
      status: nextStatus
    };
    saveCompany(updated);
    logAction(
      'SuperAdmin Config',
      `Status da empresa ${company.name} alterado para: ${nextStatus === 'active' ? 'Liberada/Ativa' : 'Bloqueada'}.`
    );
  };

  const handleToggleCompanySubscription = (company: Company) => {
    const nextSub: 'active' | 'inactive' | 'cancelled' = company.subscriptionStatus === 'active' ? 'cancelled' : 'active';
    const updated: Company = {
      ...company,
      subscriptionStatus: nextSub
    };
    saveCompany(updated);
    logAction(
      'SuperAdmin Config',
      `Assinatura da empresa ${company.name} alterada para: ${nextSub === 'active' ? 'Ativada' : 'Cancelada'}.`
    );
  };

  const handleDeleteCompanyClick = (company: Company) => {
    if (window.confirm(`ATENÇÃO! Tem certeza que deseja remover completamente a empresa "${company.name}" do Meu Gestor ERP? Essa operação é irreversível.`)) {
      deleteCompany(company.id);
      logAction('SuperAdmin Config', `Empresa deletada: ${company.name} (${company.cnpj}).`);
    }
  };

  // --- CRUD ACTIONS: PLANS ---
  const handleOpenPlanModal = (plan: SubscriptionPlan | null = null) => {
    if (plan) {
      setEditingPlan(plan);
      setPlanName(plan.name);
      setPlanPrice(plan.price);
      setPlanInterval(plan.interval);
      setPlanFeatures(plan.features.join(', '));
      setPlanMaxUsers(plan.maxUsers);
      setPlanMaxProducts(plan.maxProducts);
      setPlanMaxSales(plan.maxSalesMonth);
    } else {
      setEditingPlan(null);
      setPlanName('');
      setPlanPrice(99.90);
      setPlanInterval('monthly');
      setPlanFeatures('Emissão Fiscal, PDV Integrado, Suporte 24h');
      setPlanMaxUsers(5);
      setPlanMaxProducts(500);
      setPlanMaxSales(1000);
    }
    setShowPlanModal(true);
  };

  const handleSavePlanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planName || planPrice === undefined) {
      alert('Por favor, informe o nome e o preço do plano.');
      return;
    }

    const planData: SubscriptionPlan = {
      id: editingPlan ? editingPlan.id : 'plan_' + planName.toLowerCase().replace(/\s+/g, '_'),
      name: planName,
      price: Number(planPrice),
      interval: planInterval,
      features: planFeatures.split(',').map(f => f.trim()).filter(f => f.length > 0),
      maxUsers: Number(planMaxUsers),
      maxProducts: Number(planMaxProducts),
      maxSalesMonth: Number(planMaxSales),
      createdAt: editingPlan ? editingPlan.createdAt : new Date().toISOString()
    };

    saveSubscriptionPlan(planData);
    setShowPlanModal(false);
    logAction(
      editingPlan ? 'Alteração Plano SaaS' : 'Criação Plano SaaS',
      `${editingPlan ? 'Editado' : 'Criado'} plano: ${planName} - R$ ${planPrice.toFixed(2)}`
    );
  };

  const handleDeletePlanClick = (plan: SubscriptionPlan) => {
    const planInUse = companies.some(c => c.planId === plan.id);
    if (planInUse) {
      alert(`Não é possível excluir o plano "${plan.name}" porque existem empresas utilizando-o no momento. Altere o plano delas primeiro.`);
      return;
    }

    if (window.confirm(`Tem certeza que deseja remover o plano SaaS "${plan.name}"?`)) {
      deleteSubscriptionPlan(plan.id);
      logAction('SuperAdmin Config', `Plano SaaS removido: ${plan.name}.`);
    }
  };

  // --- CRUD ACTIONS: ANNOUNCEMENTS ---
  const handleOpenAnnModal = () => {
    setAnnTitle('');
    setAnnContent('');
    setAnnAudience('all');
    setShowAnnModal(true);
  };

  const handleSendAnnouncementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent) {
      alert('Preencha título e conteúdo do comunicado.');
      return;
    }

    const newAnn: GlobalAnnouncement = {
      id: 'ann_' + Date.now(),
      title: annTitle,
      content: annContent,
      targetAudience: annAudience,
      sentBy: 'Super Admin',
      createdAt: new Date().toISOString()
    };

    addGlobalAnnouncement(newAnn);
    setShowAnnModal(false);
    logAction('SuperAdmin Comunicado', `Comunicado "${annTitle}" emitido para: ${annAudience}.`);
    alert('Comunicado enviado com sucesso para todas as empresas selecionadas!');
  };

  const handleDeleteAnnClick = (id: string, title: string) => {
    if (window.confirm(`Deseja remover o comunicado "${title}"?`)) {
      deleteGlobalAnnouncement(id);
      logAction('SuperAdmin Comunicado', `Comunicado ID ${id} foi arquivado.`);
    }
  };

  // --- BACKUPS ENGINE ---
  const handleCreateManualBackup = () => {
    setSeedingInProgress(true);
    setTimeout(() => {
      const timestamp = new Date();
      const dateStr = timestamp.toISOString().split('T')[0].replace(/-/g, '');
      const timeStr = timestamp.toTimeString().split(' ')[0].replace(/:/g, '');
      const sizeNum = (12.5 + Math.random() * 5).toFixed(1);
      
      const newBackup: GlobalBackup = {
        id: 'bak_' + Date.now(),
        filename: `meugestor_db_manual_${dateStr}_${timeStr}.sql`,
        size: `${sizeNum} MB`,
        type: 'manual',
        status: 'success',
        createdAt: timestamp.toISOString()
      };

      addGlobalBackup(newBackup);
      setSeedingInProgress(false);
      logAction('Backup Manual', `Novo backup manual criado com sucesso: ${newBackup.filename}`);
      alert(`Backup manual "${newBackup.filename}" de ${newBackup.size} foi empacotado e salvo na nuvem com sucesso!`);
    }, 1200);
  };

  const handleRestoreBackupClick = (backup: GlobalBackup) => {
    if (window.confirm(`AVISO CRÍTICO! Você está prestes a restaurar a plataforma Meu Gestor ERP V2 para o estado do backup "${backup.filename}". Isso sobrescreverá as tabelas atuais. Deseja prosseguir?`)) {
      setRestoringName(backup.filename);
      setRestoringBackup(true);
      
      setTimeout(() => {
        setRestoringBackup(false);
        logAction('Backup Restaurar', `Restauração de sistema bem-sucedida usando o arquivo: ${backup.filename}`);
        alert(`O sistema Meu Gestor ERP V2 foi restaurado com sucesso para o estado de ${new Date(backup.createdAt).toLocaleString()}!`);
      }, 2500);
    }
  };

  const handleDeleteBackupClick = (id: string, name: string) => {
    if (window.confirm(`Tem certeza que deseja excluir o arquivo de backup "${name}"?`)) {
      deleteGlobalBackup(id);
      logAction('Backup Excluir', `Arquivo de backup excluído: ${name}`);
    }
  };

  // --- PERMISSIONS ENGINE ---
  const handleTogglePermission = (key: string) => {
    const updated = {
      ...permissions,
      [key]: !permissions[key]
    };
    saveGlobalPermissions(updated);
  };

  // --- SUPABASE INTEGRATION ENGINE (SIMULATOR & GENERATOR) ---
  const handleTestSupabaseConnection = () => {
    setTestingSupabase(true);
    setSupabaseSuccess(null);
    setSupabaseLogs([]);

    const steps = [
      { log: '🔍 Procurando credenciais Supabase nas variáveis de ambiente...', delay: 200 },
      { log: '🔌 Conectando ao cluster PostgreSQL hospedado na Supabase (aws-sa-east-1)...', delay: 600 },
      { log: '🔑 Autenticando com service_role token de segurança...', delay: 1000 },
      { log: '⚡ Executando ping nas tabelas da aplicação (companies, plans, logs)...', delay: 1400 },
      { log: '🔄 Resolvendo migrações pendentes do Drizzle ORM...', delay: 1800 },
    ];

    steps.forEach((step, idx) => {
      setTimeout(() => {
        setSupabaseLogs(prev => [...prev, step.log]);
        if (idx === steps.length - 1) {
          setTestingSupabase(false);
          setSupabaseSuccess(true);
          logAction('Supabase Teste', 'Teste de conectividade de banco na nuvem concluído com sucesso.');
        }
      }, step.delay);
    });
  };

  const mockSqlSchema = `-- 1. CRIAÇÃO DA TABELA DE EMPRESAS (SaaS multi-tenant)
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  cnpj VARCHAR(18) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  status VARCHAR(20) DEFAULT 'active', -- 'active' | 'blocked'
  subscription_status VARCHAR(20) DEFAULT 'active', -- 'active' | 'cancelled'
  plan_id VARCHAR(50) NOT NULL REFERENCES subscription_plans(id),
  user_count INT DEFAULT 1,
  sale_count INT DEFAULT 0,
  system_usage_percent INT DEFAULT 5,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. CRIAÇÃO DA TABELA DE PLANOS DE ASSINATURA
CREATE TABLE subscription_plans (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  interval VARCHAR(20) DEFAULT 'monthly',
  features TEXT[] NOT NULL,
  max_users INT DEFAULT 5,
  max_products INT DEFAULT 500,
  max_sales_month INT DEFAULT 1000,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. CRIAÇÃO DA TABELA DE COMUNICADOS GLOBAIS
CREATE TABLE global_announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  target_audience VARCHAR(50) DEFAULT 'all', -- 'all' | 'admins' | 'operators'
  sent_by VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. CRIAÇÃO DA TABELA DE BACKUPS DO SISTEMA
CREATE TABLE global_backups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename VARCHAR(255) NOT NULL,
  size VARCHAR(50) NOT NULL,
  type VARCHAR(20) DEFAULT 'auto', -- 'auto' | 'manual'
  status VARCHAR(20) DEFAULT 'success',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);`;

  // --- RECONCILE FILTERED COMPANIES ---
  const filteredCompanies = companies.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(companySearch.toLowerCase()) || 
                          c.cnpj.includes(companySearch) || 
                          c.email.toLowerCase().includes(companySearch.toLowerCase());
    
    if (companyFilter === 'all') return matchesSearch;
    if (companyFilter === 'active') return matchesSearch && c.status === 'active';
    if (companyFilter === 'blocked') return matchesSearch && c.status === 'blocked';
    if (companyFilter === 'cancelled') return matchesSearch && c.subscriptionStatus === 'cancelled';
    return matchesSearch;
  });

  // Filtered Logs
  const filteredLogs = auditLogs.filter(log => {
    return log.action.toLowerCase().includes(logSearch.toLowerCase()) || 
           log.details.toLowerCase().includes(logSearch.toLowerCase()) ||
           log.userName.toLowerCase().includes(logSearch.toLowerCase());
  });

  return (
    <div className="space-y-6 animate-fadeIn" id="superadmin-module-container">
      
      {/* 1. TOP HEADER BANNER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 rounded-[24px] border border-slate-700 shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-red-500/20 text-red-400 rounded-lg">
              <ShieldAlert className="w-5 h-5 animate-pulse" />
            </span>
            <h1 className="text-xl font-extrabold tracking-tight uppercase">Painel SuperAdmin</h1>
            <span className="text-[10px] bg-red-600/30 text-red-300 font-extrabold px-2 py-0.5 rounded-full border border-red-500/20 tracking-widest uppercase">
              Isolated V2
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium">
            Gerenciamento SaaS da plataforma, controle de tenants (empresas), planos de faturamento, comunicados, segurança de backups e auditorias globais.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button 
            onClick={() => handleOpenCompanyModal()}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black py-2.5 px-4 rounded-xl transition-all uppercase tracking-wider shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Criar Empresa
          </button>
          <button 
            onClick={handleOpenAnnModal}
            className="flex items-center gap-1.5 bg-indigo-650 hover:bg-indigo-700 text-white text-[10px] font-black py-2.5 px-4 rounded-xl transition-all uppercase tracking-wider shadow-sm"
          >
            <Megaphone className="w-3.5 h-3.5" /> Enviar Comunicado
          </button>
        </div>
      </div>

      {/* 2. TABBED SUB-NAVIGATION BAR */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200/60 shadow-xs flex flex-wrap gap-1.5 overflow-x-auto">
        {[
          { id: 'dashboard', name: 'Dashboard', icon: Activity },
          { id: 'companies', name: 'Empresas (Tenants)', icon: Users },
          { id: 'plans', name: 'Planos SaaS', icon: Layers },
          { id: 'announcements', name: 'Comunicados', icon: Megaphone },
          { id: 'logs', name: 'Logs & Auditoria', icon: FileText },
          { id: 'backups', name: 'Backups', icon: Database },
          { id: 'permissions', name: 'Ajustes & Supabase', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all uppercase tracking-wider whitespace-nowrap ${
                isActive 
                  ? 'bg-slate-900 text-white shadow-xs' 
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* 3. CONDITIONAL TAB RENDERING */}
      
      {/* 3.1 DASHBOARD VIEW */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Main SaaS Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-white p-5 rounded-[20px] border border-slate-200/60 shadow-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Empresas Ativas</span>
                <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-800">{activeCompaniesCount}</span>
                <span className="text-[9px] bg-emerald-50 text-emerald-700 font-extrabold px-1.5 py-0.5 rounded-md">
                  {companies.length > 0 ? `${Math.round((activeCompaniesCount/companies.length)*100)}%` : '0%'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-bold uppercase">De {companies.length} cadastradas no total</p>
            </div>

            <div className="bg-white p-5 rounded-[20px] border border-slate-200/60 shadow-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Empresas Bloqueadas</span>
                <span className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                  <Ban className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-800">{blockedCompaniesCount}</span>
                {blockedCompaniesCount > 0 ? (
                  <span className="text-[9px] bg-rose-50 text-rose-700 font-extrabold px-1.5 py-0.5 rounded-md">
                    Ação Requerida
                  </span>
                ) : (
                  <span className="text-[9px] bg-emerald-50 text-emerald-700 font-extrabold px-1.5 py-0.5 rounded-md">
                    Saudável
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-400 font-bold uppercase">Acesso desativado no painel</p>
            </div>

            <div className="bg-white p-5 rounded-[20px] border border-slate-200/60 shadow-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Assinaturas Ativas</span>
                <span className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <Layers className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-800">{activeSubscriptionsCount}</span>
                <span className="text-[9px] bg-blue-50 text-blue-700 font-extrabold px-1.5 py-0.5 rounded-md">
                  MRR Recorrente
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-bold uppercase">Planos Bronze, Ouro ou Platinum</p>
            </div>

            <div className="bg-white p-5 rounded-[20px] border border-slate-200/60 shadow-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Receita Mensal SaaS</span>
                <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <DollarSign className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-[11px] font-black text-indigo-600 uppercase">R$</span>
                <span className="text-2xl font-black text-slate-800">{saasMonthlyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <p className="text-[10px] text-slate-400 font-bold uppercase">Faturamento Mensal Estimado</p>
            </div>

          </div>

          {/* Dual Columns: Left (Activity & Signups), Right (Alerts & Health) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* New Signups & Usage Overview */}
            <div className="lg:col-span-2 bg-white rounded-[24px] border border-slate-200/60 shadow-xs p-6 space-y-5">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Novos Cadastros & Performance de Uso</h3>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">Visão geral instantânea da saúde operacional de cada tenant</p>
                </div>
                <button 
                  onClick={() => setActiveTab('companies')}
                  className="text-blue-600 hover:text-blue-700 text-xs font-bold uppercase flex items-center gap-1"
                >
                  Ver Todos <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-4">
                {companies.slice(0, 4).map((c) => {
                  const plan = plans.find(p => p.id === c.planId);
                  return (
                    <div key={c.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl hover:bg-slate-50 transition-colors border border-slate-100 gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-extrabold text-slate-800">{c.name}</p>
                          <span className={`px-2 py-0.5 rounded-md text-[8px] font-bold uppercase ${
                            c.planId === 'platinum' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                            c.planId === 'gold' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                            'bg-slate-100 text-slate-650'
                          }`}>
                            {plan ? plan.name : c.planId}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-[10px] text-slate-400 font-medium">
                          <span>CNPJ: {c.cnpj}</span>
                          <span>•</span>
                          <span>Criado em: {new Date(c.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4.5">
                        <div className="text-right">
                          <p className="text-xs font-extrabold text-slate-700">{c.userCount} Usuários</p>
                          <p className="text-[9px] text-slate-400 font-bold uppercase">{c.saleCount} Vendas Reg.</p>
                        </div>
                        <div className="w-20 space-y-1">
                          <div className="flex justify-between text-[8px] font-black text-slate-400 uppercase">
                            <span>RECURSOS</span>
                            <span>{c.systemUsagePercent}%</span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${
                                c.systemUsagePercent > 60 ? 'bg-rose-500' : 
                                c.systemUsagePercent > 35 ? 'bg-amber-500' : 'bg-emerald-500'
                              }`} 
                              style={{ width: `${c.systemUsagePercent}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Critical Alertas & System Safety */}
            <div className="bg-white rounded-[24px] border border-slate-200/60 shadow-xs p-6 space-y-4 flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-3 mb-4">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-500 animate-bounce" /> Alertas do Sistema
                  </h3>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">Diagnósticos e segurança em tempo real</p>
                </div>

                <div className="space-y-3.5">
                  {systemAlerts.map((alt) => (
                    <div key={alt.id} className="flex gap-2.5 items-start text-xs p-2.5 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/30">
                      <span className={`mt-0.5 p-1 rounded-md shrink-0 ${
                        alt.type === 'error' ? 'bg-rose-100 text-rose-600' :
                        alt.type === 'warning' ? 'bg-amber-100 text-amber-600' :
                        'bg-blue-100 text-blue-600'
                      }`}>
                        {alt.type === 'error' ? <Ban className="w-3.5 h-3.5" /> : 
                         alt.type === 'warning' ? <AlertTriangle className="w-3.5 h-3.5" /> : 
                         <CheckCircle className="w-3.5 h-3.5" />}
                      </span>
                      <div className="space-y-0.5 flex-1">
                        <p className="text-[11px] font-bold text-slate-700 leading-relaxed">{alt.message}</p>
                        <span className="text-[9px] text-slate-450 font-medium block">{alt.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex gap-2">
                <button 
                  onClick={() => setActiveTab('logs')}
                  className="flex-1 bg-slate-100 hover:bg-slate-250 text-slate-700 font-bold py-2.5 rounded-xl text-[10px] uppercase tracking-wider transition-colors"
                >
                  Auditar Logs
                </button>
                <button 
                  onClick={() => setActiveTab('backups')}
                  className="flex-1 bg-slate-900 hover:bg-slate-850 text-white font-bold py-2.5 rounded-xl text-[10px] uppercase tracking-wider transition-colors"
                >
                  Ver Backups
                </button>
              </div>

            </div>

          </div>

          {/* Quick Stats Panel for active developer */}
          <div className="bg-slate-900 text-white rounded-[24px] p-6 border border-slate-800 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold text-blue-400 uppercase tracking-widest block">Sandbox de Manutenção</span>
              <h4 className="text-sm font-bold uppercase tracking-wide">Precisa simular massa de testes para demonstrar os gráficos de venda?</h4>
              <p className="text-[10px] text-slate-400 font-medium">Você pode disparar o gerador de vendas randômico para popular o banco de dados local.</p>
            </div>
            <button 
              onClick={() => setActiveTab('permissions')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-5 rounded-xl text-[10px] uppercase tracking-widest flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <Server className="w-4 h-4" /> Centro de Desenvolvimento
            </button>
          </div>

        </div>
      )}

      {/* 3.2 COMPANIES (TENANTS) MANAGER */}
      {activeTab === 'companies' && (
        <div className="bg-white rounded-[24px] border border-slate-200/60 shadow-xs p-6 space-y-6">
          
          {/* Header & Controls */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-black text-slate-800 uppercase tracking-tight">Todas as Empresas Cadastradas</h2>
              <p className="text-xs text-slate-400 mt-1 font-semibold">Crie, bloqueie, libere e gerencie o faturamento das empresas parceiras do ecossistema Meu Gestor.</p>
            </div>
            <button 
              onClick={() => handleOpenCompanyModal()}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black py-2.5 px-4.5 rounded-xl transition-all uppercase tracking-wider"
            >
              <Plus className="w-4 h-4" /> Criar Nova Empresa
            </button>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-450 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                placeholder="Buscar por nome, CNPJ, e-mail da empresa..."
                value={companySearch}
                onChange={(e) => setCompanySearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
            </div>
            <div className="flex gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200">
              {[
                { id: 'all', name: 'Todas' },
                { id: 'active', name: 'Ativas' },
                { id: 'blocked', name: 'Bloqueadas' },
                { id: 'cancelled', name: 'Canceladas' }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setCompanyFilter(f.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                    companyFilter === f.id 
                      ? 'bg-slate-900 text-white shadow-xs' 
                      : 'text-slate-500 hover:text-slate-850'
                  }`}
                >
                  {f.name}
                </button>
              ))}
            </div>
          </div>

          {/* Companies Table */}
          <div className="border border-slate-200/60 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 font-bold uppercase border-b border-slate-200/60">
                    <th className="p-4 font-black">Empresa / CNPJ</th>
                    <th className="p-4 font-black">Contato</th>
                    <th className="p-4 font-black text-center">Plano Ativo</th>
                    <th className="p-4 font-black text-center">Recursos (Usuários/Vendas)</th>
                    <th className="p-4 font-black text-center">Uso do Sistema</th>
                    <th className="p-4 font-black text-center">Assinatura</th>
                    <th className="p-4 font-black text-center">Status Acesso</th>
                    <th className="p-4 font-black text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCompanies.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-400 font-bold">
                        Nenhuma empresa cadastrada corresponde aos filtros de pesquisa aplicados.
                      </td>
                    </tr>
                  ) : (
                    filteredCompanies.map((c) => {
                      const plan = plans.find(p => p.id === c.planId);
                      const isBlocked = c.status === 'blocked';
                      const isSubCancelled = c.subscriptionStatus === 'cancelled';

                      return (
                        <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-4">
                            <div className="space-y-0.5">
                              <p className="font-extrabold text-slate-800">{c.name}</p>
                              <p className="text-[10px] text-slate-400 font-bold">CNPJ: {c.cnpj}</p>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="space-y-0.5">
                              <p className="font-semibold text-slate-700">{c.email}</p>
                              <p className="text-[10px] text-slate-400 font-medium">{c.phone || 'Sem telefone'}</p>
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <span className={`inline-block px-2.5 py-1 rounded-lg text-[9px] font-extrabold uppercase tracking-wider ${
                              c.planId === 'platinum' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                              c.planId === 'gold' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                              'bg-slate-100 text-slate-650'
                            }`}>
                              {plan ? plan.name : c.planId.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-4 text-center font-medium text-slate-600">
                            <div className="space-y-0.5">
                              <p className="font-bold">{c.userCount} usuários</p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase">{c.saleCount} vendas efetuadas</p>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="max-w-[120px] mx-auto space-y-1">
                              <div className="flex justify-between text-[8px] font-black text-slate-400">
                                <span>DISCO</span>
                                <span>{c.systemUsagePercent}%</span>
                              </div>
                              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full ${
                                    c.systemUsagePercent > 60 ? 'bg-rose-500' : 
                                    c.systemUsagePercent > 35 ? 'bg-amber-500' : 'bg-emerald-500'
                                  }`} 
                                  style={{ width: `${c.systemUsagePercent}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                              c.subscriptionStatus === 'active' 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                : 'bg-rose-50 text-rose-700 border border-rose-100'
                            }`}>
                              {c.subscriptionStatus === 'active' ? 'Ativa' : 'Cancelada'}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                              c.status === 'active' 
                                ? 'bg-emerald-500 text-white' 
                                : 'bg-red-500 text-white'
                            }`}>
                              {c.status === 'active' ? 'Liberada' : 'Bloqueada'}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex justify-end gap-1.5">
                              <button
                                onClick={() => handleToggleCompanyBlocked(c)}
                                title={isBlocked ? 'Liberar Empresa' : 'Bloquear Empresa'}
                                className={`p-1.5 rounded-lg border transition-colors ${
                                  isBlocked 
                                    ? 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100' 
                                    : 'bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-100'
                                }`}
                              >
                                {isBlocked ? <CheckCircle className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                              </button>
                              <button
                                onClick={() => handleToggleCompanySubscription(c)}
                                title={isSubCancelled ? 'Ativar Assinatura' : 'Cancelar Assinatura'}
                                className={`p-1.5 rounded-lg border transition-colors ${
                                  isSubCancelled 
                                    ? 'bg-indigo-50 text-indigo-600 border-indigo-100 hover:bg-indigo-100' 
                                    : 'bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-100'
                                }`}
                              >
                                <DollarSign className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleOpenCompanyModal(c)}
                                className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg border border-slate-200 transition-colors"
                                title="Editar Cadastro"
                              >
                                <Settings className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteCompanyClick(c)}
                                className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg border border-rose-100 transition-colors"
                                title="Remover Empresa"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* 3.3 SAAS SUBSCRIPTION PLANS */}
      {activeTab === 'plans' && (
        <div className="space-y-6">
          
          <div className="bg-white rounded-[24px] border border-slate-200/60 shadow-xs p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-black text-slate-800 uppercase tracking-tight">Gerenciamento de Planos de Faturamento</h2>
                <p className="text-xs text-slate-400 mt-1 font-semibold">Defina o preço, intervalo (recorrência mensal) e os limites rígidos de cada plano oferecido para os tenants.</p>
              </div>
              <button 
                onClick={() => handleOpenPlanModal()}
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black py-2.5 px-4 rounded-xl transition-all uppercase tracking-wider"
              >
                <Plus className="w-3.5 h-3.5" /> Criar Novo Plano
              </button>
            </div>

            {/* Plans Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plans.map((p) => {
                const countOfCompanies = companies.filter(c => c.planId === p.id).length;
                return (
                  <div key={p.id} className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden">
                    
                    {/* Visual Decorator for Premium Plan */}
                    {p.id === 'platinum' && (
                      <div className="absolute right-0 top-0 bg-blue-600 text-white text-[8px] font-black py-1 px-3 rounded-bl-xl uppercase tracking-widest">
                        Recomendado
                      </div>
                    )}

                    <div className="space-y-4">
                      <div className="space-y-1">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">PLANO ERP SaaS</span>
                        <h3 className="text-base font-black text-slate-850 uppercase">{p.name}</h3>
                        <p className="text-[10px] bg-slate-100 text-slate-600 font-extrabold inline-block px-2 py-0.5 rounded-md uppercase">
                          {countOfCompanies} {countOfCompanies === 1 ? 'empresa ativa' : 'empresas ativas'}
                        </p>
                      </div>

                      {/* Pricing block */}
                      <div className="flex items-baseline gap-1 pt-1">
                        <span className="text-xs font-black text-slate-400">R$</span>
                        <span className="text-3xl font-black text-slate-800">{p.price.toFixed(2)}</span>
                        <span className="text-xs font-bold text-slate-400">/ {p.interval === 'monthly' ? 'mensal' : 'anual'}</span>
                      </div>

                      {/* Resource Limits List */}
                      <div className="space-y-2 border-t border-b border-slate-100 py-3 text-[11px]">
                        <div className="flex justify-between font-semibold text-slate-600">
                          <span>Limite de Usuários:</span>
                          <span className="font-extrabold text-slate-800">{p.maxUsers === 999 ? 'Ilimitado' : `${p.maxUsers} operadores`}</span>
                        </div>
                        <div className="flex justify-between font-semibold text-slate-600">
                          <span>Limite de Produtos:</span>
                          <span className="font-extrabold text-slate-800">{p.maxProducts === 9999 ? 'Ilimitado' : `${p.maxProducts} itens`}</span>
                        </div>
                        <div className="flex justify-between font-semibold text-slate-600">
                          <span>Vendas / Mês Máx:</span>
                          <span className="font-extrabold text-slate-800">{p.maxSalesMonth === 99999 ? 'Ilimitado' : `${p.maxSalesMonth} Transações`}</span>
                        </div>
                      </div>

                      {/* Features List */}
                      <div className="space-y-2">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Recursos Inclusos</p>
                        <div className="space-y-1.5">
                          {p.features.map((feat, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-xs font-medium text-slate-600">
                              <Check className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                              <span>{feat}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-5 mt-5 border-t border-slate-100 flex gap-2">
                      <button
                        onClick={() => handleOpenPlanModal(p)}
                        className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 font-extrabold py-2 rounded-xl text-[10px] uppercase tracking-wider border border-slate-200 transition-all"
                      >
                        Editar Plano
                      </button>
                      <button
                        onClick={() => handleDeletePlanClick(p)}
                        disabled={p.id === 'bronze' || p.id === 'gold' || p.id === 'platinum'}
                        className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl border border-rose-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        title="Remover Plano (Somente planos personalizados)"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* 3.4 ANNOUNCEMENTS (COMUNICADOS GLOBAIS) */}
      {activeTab === 'announcements' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* List of Sent Announcements */}
          <div className="lg:col-span-2 bg-white rounded-[24px] border border-slate-200/60 shadow-xs p-6 space-y-6">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-black text-slate-800 uppercase tracking-tight">Histórico de Comunicados Emitidos</h2>
              <p className="text-xs text-slate-400 mt-1 font-semibold">Estes comunicados são exibidos instantaneamente na tela principal de cada empresa cliente conectada.</p>
            </div>

            <div className="space-y-4">
              {announcements.length === 0 ? (
                <p className="p-8 text-center text-slate-400 font-bold">Nenhum comunicado enviado até o momento.</p>
              ) : (
                announcements.map((ann) => (
                  <div key={ann.id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/20 hover:bg-slate-50 transition-colors space-y-3 relative">
                    <button
                      onClick={() => handleDeleteAnnClick(ann.id, ann.title)}
                      className="absolute right-4 top-4 p-1 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                      title="Excluir comunicado"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="p-1 bg-indigo-50 text-indigo-600 rounded-md">
                          <Megaphone className="w-3.5 h-3.5" />
                        </span>
                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide">{ann.title}</h4>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-slate-400 font-bold uppercase">
                        <span>Público-alvo: {
                          ann.targetAudience === 'all' ? 'Todos os Usuários' :
                          ann.targetAudience === 'admins' ? 'Apenas Administradores' : 'Apenas Operadores'
                        }</span>
                        <span>•</span>
                        <span>Enviado por: {ann.sentBy}</span>
                        <span>•</span>
                        <span>{new Date(ann.createdAt).toLocaleString()}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 font-medium leading-relaxed whitespace-pre-wrap bg-white p-3 rounded-xl border border-slate-150">
                      {ann.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Creator Column */}
          <div className="bg-white rounded-[24px] border border-slate-200/60 shadow-xs p-6 space-y-4 h-fit">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Novo Comunicado Global</h3>
              <p className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">Emita avisos críticos instantâneos</p>
            </div>

            <form onSubmit={handleSendAnnouncementSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Título do Comunicado *</label>
                <input 
                  type="text" 
                  required
                  placeholder="Ex: Instabilidade de Servidor Resolvida"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Público de Destino</label>
                <select 
                  value={annAudience}
                  onChange={(e) => setAnnAudience(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                >
                  <option value="all">Todos os Operadores & Administradores</option>
                  <option value="admins">Apenas Administradores (Donos)</option>
                  <option value="operators">Apenas Operadores de Frente de Caixa</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Mensagem / Conteúdo *</label>
                <textarea 
                  required
                  rows={5}
                  placeholder="Escreva as instruções ou avisos aqui..."
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 rounded-xl text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors shadow-xs"
              >
                <Megaphone className="w-4 h-4" /> Disparar Comunicado
              </button>
            </form>
          </div>

        </div>
      )}

      {/* 3.5 AUDIT LOGS VIEW */}
      {activeTab === 'logs' && (
        <div className="bg-white rounded-[24px] border border-slate-200/60 shadow-xs p-6 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-black text-slate-800 uppercase tracking-tight">Logs Globais de Auditoria & Atividades</h2>
              <p className="text-xs text-slate-400 mt-1 font-semibold">Rastreamento inalterável de todas as ações administrativas, faturamentos, logins e falhas de segurança no ERP.</p>
            </div>
            <button 
              onClick={() => {
                if (window.confirm('Tem certeza que deseja apagar permanentemente o histórico de logs local para fins de performance?')) {
                  clearAuditLogs();
                }
              }}
              className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-extrabold py-2 px-4 rounded-xl text-[10px] uppercase tracking-wider border border-rose-100 transition-colors"
            >
              Limpar Todos os Logs
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-450 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Buscar por operador, ação (ex: Login, SuperAdmin), detalhes do registro..."
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
            />
          </div>

          {/* Logs Terminal Visual */}
          <div className="bg-slate-950 text-slate-350 p-4.5 rounded-2xl border border-slate-800 font-mono text-[10.5px] shadow-inner space-y-2 max-h-[450px] overflow-y-auto">
            <div className="text-slate-500 text-[10px] border-b border-slate-800 pb-2 mb-3 uppercase font-extrabold tracking-widest flex justify-between">
              <span>Mecanismo de Auditoria ERP V2</span>
              <span>{filteredLogs.length} Entradas Encontradas</span>
            </div>

            {filteredLogs.length === 0 ? (
              <p className="text-center text-slate-650 py-10 font-bold">Sem registros de logs correspondentes à busca.</p>
            ) : (
              filteredLogs.map((log) => {
                const date = new Date(log.createdAt).toLocaleTimeString();
                const fullDate = new Date(log.createdAt).toLocaleDateString();
                
                let actionColor = 'text-blue-400';
                if (log.action.toLowerCase().includes('exclus') || log.action.toLowerCase().includes('bloqu') || log.action.toLowerCase().includes('remov')) {
                  actionColor = 'text-red-400';
                } else if (log.action.toLowerCase().includes('super') || log.action.toLowerCase().includes('config')) {
                  actionColor = 'text-indigo-400';
                } else if (log.action.toLowerCase().includes('login') || log.action.toLowerCase().includes('caixa')) {
                  actionColor = 'text-emerald-400';
                }

                return (
                  <div key={log.id} className="hover:bg-slate-900 py-1 px-1.5 rounded transition-all flex gap-3.5 items-start">
                    <span className="text-slate-550 shrink-0 text-[10px]">{fullDate} {date}</span>
                    <span className="text-slate-600 shrink-0">|</span>
                    <span className="text-slate-450 font-bold shrink-0 uppercase tracking-wide text-[9.5px] w-20 truncate">{log.userName}</span>
                    <span className="text-slate-600 shrink-0">|</span>
                    <span className={`${actionColor} font-bold shrink-0 uppercase text-[9.5px] w-28 truncate`}>[{log.action}]</span>
                    <span className="text-slate-600 shrink-0">|</span>
                    <span className="text-slate-300 flex-1 leading-relaxed">{log.details}</span>
                  </div>
                );
              })
            )}
          </div>

        </div>
      )}

      {/* 3.6 BACKUPS PANEL */}
      {activeTab === 'backups' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          
          {/* Backups List */}
          <div className="lg:col-span-2 bg-white rounded-[24px] border border-slate-200/60 shadow-xs p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-black text-slate-800 uppercase tracking-tight">Gerenciador de Backups do Banco de Dados</h2>
                <p className="text-xs text-slate-400 mt-1 font-semibold">Os backups locais e de tenants ocorrem diariamente por padrão de forma automática. Você pode acionar downloads ou restaurações manuais.</p>
              </div>
              <button 
                onClick={handleCreateManualBackup}
                disabled={seedingInProgress}
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black py-2.5 px-4.5 rounded-xl transition-all uppercase tracking-wider"
              >
                {seedingInProgress ? 'Salvando...' : 'Criar Backup Manual'}
              </button>
            </div>

            {/* Restoring simulated overlay */}
            {restoringBackup && (
              <div className="p-8 bg-blue-50/50 border border-blue-250 rounded-2xl flex flex-col items-center justify-center text-center space-y-3 animate-pulse">
                <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
                <h4 className="text-sm font-extrabold text-blue-800 uppercase tracking-wide">Restauração em Andamento</h4>
                <p className="text-xs text-blue-600 font-semibold leading-relaxed">
                  Restaurando dados para o arquivo <code className="font-mono text-slate-800 bg-white px-2 py-0.5 rounded border">{restoringName}</code>.<br />
                  Sobrescrevendo tabelas, limpando cache obsoleto e restabelecendo persistência no LocalStorage...
                </p>
              </div>
            )}

            <div className="space-y-3.5">
              {backups.map((b) => (
                <div key={b.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50/20 hover:bg-slate-50 transition-all gap-4">
                  <div className="flex items-start gap-3">
                    <span className="p-2 bg-blue-50 text-blue-600 rounded-xl shrink-0">
                      <Database className="w-5 h-5" />
                    </span>
                    <div className="space-y-1">
                      <p className="text-xs font-mono font-extrabold text-slate-800">{b.filename}</p>
                      <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400 font-bold uppercase">
                        <span className="flex items-center gap-1">
                          <Activity className="w-3 h-3 text-slate-400" /> Tamanho: {b.size}
                        </span>
                        <span>•</span>
                        <span>Tipo: {b.type === 'auto' ? 'Automático' : 'Manual'}</span>
                        <span>•</span>
                        <span>{new Date(b.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <span className="inline-block px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-100 mr-2">
                      Sucesso
                    </span>
                    <button
                      onClick={() => handleRestoreBackupClick(b)}
                      className="bg-slate-900 hover:bg-slate-850 text-white font-bold py-2 px-3.5 rounded-lg text-[10px] uppercase tracking-wider transition-colors"
                      title="Restaurar backup"
                    >
                      Restaurar
                    </button>
                    <button
                      onClick={() => handleDeleteBackupClick(b.id, b.filename)}
                      className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg border border-rose-100 transition-colors"
                      title="Excluir arquivo de backup"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </div>

          {/* Backup Storage Diagnostics */}
          <div className="bg-white rounded-[24px] border border-slate-200/60 shadow-xs p-6 space-y-5 h-fit">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Status do Storage do ERP</h3>
              <p className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">Métricas de persistência SaaS</p>
            </div>

            <div className="space-y-4 text-xs font-semibold">
              <div className="space-y-1.5">
                <div className="flex justify-between text-slate-600 text-[11px]">
                  <span>Total Alocado Cloud Storage:</span>
                  <span className="font-extrabold text-slate-800">43.5 MB / 100 MB</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: '43.5%' }} />
                </div>
              </div>

              <div className="space-y-2.5 pt-2 text-[11px] text-slate-600 border-t border-slate-100">
                <div className="flex justify-between">
                  <span>Backups Ativos:</span>
                  <span className="font-bold text-slate-800">{backups.length} arquivos</span>
                </div>
                <div className="flex justify-between">
                  <span>Próximo Backup Automático:</span>
                  <span className="font-bold text-slate-800">Hoje às 03:00 AM</span>
                </div>
                <div className="flex justify-between">
                  <span>Tipo de Compressão:</span>
                  <span className="font-mono text-indigo-600 font-bold bg-indigo-50 px-1.5 py-0.2 rounded">GZIP .SQL</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* 3.7 GLOBAL SETTINGS & SUPABASE MIGRATION HUB */}
      {activeTab === 'permissions' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          
          {/* Global Platform Toggles */}
          <div className="lg:col-span-2 bg-white rounded-[24px] border border-slate-200/60 shadow-xs p-6 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-base font-black text-slate-800 uppercase tracking-tight">Recursos Globais da Plataforma (Feature Flags)</h2>
              <p className="text-xs text-slate-400 mt-1 font-semibold">Ligue ou desligue módulos completos instantaneamente para fins de manutenção, atualizações ou precificação de bônus.</p>
            </div>

            <div className="divide-y divide-slate-100">
              
              <div className="py-4.5 flex justify-between items-center gap-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest block">Inteligência Artificial (Gemini)</span>
                  <p className="text-xs font-extrabold text-slate-800">Habilitar Assistente Inteligente de Relatórios</p>
                  <p className="text-[10px] text-slate-400 leading-normal font-medium max-w-md">
                    Se ativo, os administradores de empresas poderão usufruir de resumos automáticos gerados por IA baseados nas vendas locais.
                  </p>
                </div>
                <button 
                  onClick={() => handleTogglePermission('enable_ai_assist')}
                  className="text-slate-400 hover:text-slate-700 transition-colors"
                >
                  {permissions.enable_ai_assist ? (
                    <ToggleRight className="w-11 h-11 text-blue-600" />
                  ) : (
                    <ToggleLeft className="w-11 h-11 text-slate-300" />
                  )}
                </button>
              </div>

              <div className="py-4.5 flex justify-between items-center gap-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest block">PDV FRENTE DE CAIXA</span>
                  <p className="text-xs font-extrabold text-slate-800">Permitir Operação em Modo Offline</p>
                  <p className="text-[10px] text-slate-400 leading-normal font-medium max-w-md">
                    Se ativo, as empresas podem abrir o PDV e realizar vendas mesmo com falhas de sinal. O sistema sincronizará ao restabelecer a conexão.
                  </p>
                </div>
                <button 
                  onClick={() => handleTogglePermission('allow_offline_pos')}
                  className="text-slate-400 hover:text-slate-700 transition-colors"
                >
                  {permissions.allow_offline_pos ? (
                    <ToggleRight className="w-11 h-11 text-blue-600" />
                  ) : (
                    <ToggleLeft className="w-11 h-11 text-slate-300" />
                  )}
                </button>
              </div>

              <div className="py-4.5 flex justify-between items-center gap-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest block">SEGURANÇA EXTREMA</span>
                  <p className="text-xs font-extrabold text-slate-800">Exigir Autenticação Multifator (2FA) para SuperAdmins</p>
                  <p className="text-[10px] text-slate-400 leading-normal font-medium max-w-md">
                    Obriga o uso de aplicativo autenticador externo (como Google Authenticator) ao fazer login como SuperAdmin da plataforma.
                  </p>
                </div>
                <button 
                  onClick={() => handleTogglePermission('force_2fa_superadmin')}
                  className="text-slate-400 hover:text-slate-700 transition-colors"
                >
                  {permissions.force_2fa_superadmin ? (
                    <ToggleRight className="w-11 h-11 text-blue-600" />
                  ) : (
                    <ToggleLeft className="w-11 h-11 text-slate-300" />
                  )}
                </button>
              </div>

              <div className="py-4.5 flex justify-between items-center gap-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest block">MANUTENÇÃO GERAL</span>
                  <p className="text-xs font-extrabold text-slate-800">Bloquear Acesso para Manutenção da Infraestrutura</p>
                  <p className="text-[10px] text-slate-400 leading-normal font-medium max-w-md">
                    Coloca o portal de tenants em tela de manutenção preventiva. Usuários comuns serão impedidos de efetuar login temporariamente.
                  </p>
                </div>
                <button 
                  onClick={() => handleTogglePermission('maintenance_mode')}
                  className="text-slate-400 hover:text-slate-700 transition-colors"
                >
                  {permissions.maintenance_mode ? (
                    <ToggleRight className="w-11 h-11 text-rose-600" />
                  ) : (
                    <ToggleLeft className="w-11 h-11 text-slate-300" />
                  )}
                </button>
              </div>

              <div className="py-4.5 flex justify-between items-center gap-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block">CRESCIMENTO PLANILHA</span>
                  <p className="text-xs font-extrabold text-slate-800">Permitir Auto-Cadastro (Self-Signup) de Novas Empresas</p>
                  <p className="text-[10px] text-slate-400 leading-normal font-medium max-w-md">
                    Se habilitado, novos visitantes do site institucional podem criar suas próprias contas e configurar o ERP de forma automática (checkout rápido).
                  </p>
                </div>
                <button 
                  onClick={() => handleTogglePermission('allow_self_signup')}
                  className="text-slate-400 hover:text-slate-700 transition-colors"
                >
                  {permissions.allow_self_signup ? (
                    <ToggleRight className="w-11 h-11 text-blue-600" />
                  ) : (
                    <ToggleLeft className="w-11 h-11 text-slate-300" />
                  )}
                </button>
              </div>

            </div>
          </div>

          <div className="space-y-6">
            {/* Export Code Bundle Card */}
            <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white rounded-[24px] border border-indigo-950 shadow-md p-6 space-y-5 h-fit">
              <div className="border-b border-indigo-800 pb-3">
                <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-blue-400 animate-bounce" /> Exportador de Projeto
                </h3>
                <p className="text-[10px] text-indigo-200 font-semibold uppercase mt-0.5">Baixar Código Fonte Completo</p>
              </div>

              <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
                Sua solicitação de exportação completa foi processada! Geramos um pacote compactado contendo toda a estrutura de pastas do **Meu Gestor ERP V2** pronta para produção ou desenvolvimento local.
              </p>

              <div className="space-y-2 text-[10px] text-slate-300 bg-black/30 p-3 rounded-xl border border-white/5 font-medium leading-normal">
                <div className="flex gap-2 items-center text-white">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span><strong>Setup Standalone</strong>: React 19 + Vite + Tailwind CSS V4</span>
                </div>
                <div className="flex gap-2 items-center text-white">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span><strong>Totalmente Funcional</strong>: Sem dependências ou arquivos faltando</span>
                </div>
                <div className="flex gap-2 items-center text-white">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span><strong>Comandos</strong>: `npm install` depois `npm run dev`</span>
                </div>
              </div>

              <a 
                href="/projeto-completo.tar.gz" 
                download="meu-gestor-erp-completo.tar.gz"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-3 rounded-xl text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-md transform hover:-translate-y-0.5 active:translate-y-0 text-center cursor-pointer"
              >
                <Download className="w-4 h-4" /> Baixar Código (.tar.gz)
              </a>

              <p className="text-[9px] text-indigo-200/70 text-center font-medium">
                Compatível nativamente com Windows, macOS e Linux.
              </p>
            </div>

            {/* Supabase Migration Hub Column */}
            <div className="bg-white rounded-[24px] border border-slate-200/60 shadow-xs p-6 space-y-5 h-fit">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Server className="w-4 h-4 text-indigo-500" /> Hub de Integração Supabase
                </h3>
                <p className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">Preparado para sincronização de tabelas</p>
              </div>

              <p className="text-[10.5px] text-slate-500 leading-relaxed font-semibold">
                Esta infraestrutura do SuperAdmin foi projetada de forma modular e modularizada para rodar com persistência no PostgreSQL usando as tabelas multi-tenant da Supabase.
              </p>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-[9px] text-emerald-400 max-h-[140px] overflow-y-auto">
                {mockSqlSchema.split('\n').slice(0, 15).join('\n')}
                <p className="text-slate-500 mt-2">... (Esquema completo SQL copiado abaixo)</p>
              </div>

              {/* Simulated test runner */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <button 
                  onClick={handleTestSupabaseConnection}
                  disabled={testingSupabase}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-2.5 rounded-xl text-[10px] uppercase tracking-widest flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                >
                  {testingSupabase ? 'Testando...' : 'Testar Conexão Supabase'}
                </button>

                {supabaseLogs.length > 0 && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 text-[9.5px] font-medium font-mono text-slate-650 max-h-[140px] overflow-y-auto">
                    {supabaseLogs.map((log, idx) => (
                      <p key={idx}>{log}</p>
                    ))}
                    {supabaseSuccess && (
                      <p className="text-emerald-600 font-bold flex items-center gap-1 mt-1">
                        <CheckCircle className="w-3 h-3 text-emerald-500" /> CONEXÃO ESTABELECIDA COM SUCESSO!
                      </p>
                    )}
                  </div>
                )}
              </div>

              <button 
                onClick={() => {
                  navigator.clipboard.writeText(mockSqlSchema);
                  alert('Tabelas SQL copiadas para a área de transferência!');
                }}
                className="w-full bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 font-bold py-2 rounded-xl text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
              >
                <FileCode className="w-4 h-4 text-slate-500" /> Copiar SQL Migrations
              </button>
            </div>
          </div>

        </div>
      )}

      {/* --- 4. MODALS FOR ENTITY ACTIONS --- */}

      {/* 4.1 COMPANY CREATION / EDIT MODAL */}
      {showCompanyModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-[24px] max-w-md w-full border border-slate-250 shadow-2xl p-6 relative">
            <button 
              onClick={() => setShowCompanyModal(false)}
              className="absolute right-5 top-5 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-black text-slate-800 uppercase tracking-tight">
              {editingCompany ? 'Editar Registro da Empresa' : 'Cadastrar Nova Empresa (Tenant)'}
            </h3>
            <p className="text-xs text-slate-400 font-semibold mt-1 mb-5 uppercase">Configuração das credenciais e plano do cliente</p>

            <form onSubmit={handleSaveCompanySubmit} className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
              
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Razão Social / Nome Fantasia *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Ex: Supermercado Pão de Ouro Ltda"
                    value={compName}
                    onChange={(e) => setCompName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>
                
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">CNPJ *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Ex: 12.345.678/0001-90"
                    value={compCnpj}
                    onChange={(e) => setCompCnpj(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Telefone Contato</label>
                  <input 
                    type="text" 
                    placeholder="Ex: (11) 98765-4321"
                    value={compPhone}
                    onChange={(e) => setCompPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">E-mail Administrativo *</label>
                <input 
                  type="email" 
                  required
                  placeholder="Ex: financeiro@empresa.com"
                  value={compEmail}
                  onChange={(e) => setCompEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Plano Contratado</label>
                  <select 
                    value={compPlan}
                    onChange={(e) => setCompPlan(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  >
                    {plans.map(p => (
                      <option key={p.id} value={p.id}>{p.name} - R$ {p.price.toFixed(2)}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Uso de Armazenamento (%)</label>
                  <input 
                    type="number" 
                    min={0}
                    max={100}
                    required
                    value={compUsage}
                    onChange={(e) => setCompUsage(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-850 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Licença Assinatura</label>
                  <select 
                    value={compSubStatus}
                    onChange={(e) => setCompSubStatus(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  >
                    <option value="active">Recorrente Ativa</option>
                    <option value="inactive">Temporariamente Inativa</option>
                    <option value="cancelled">Bloqueio / Cancelada</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Acesso ao Painel</label>
                  <select 
                    value={compStatus}
                    onChange={(e) => setCompStatus(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  >
                    <option value="active">Liberado</option>
                    <option value="blocked">Bloqueado</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Qtd Operadores cadastrados</label>
                  <input 
                    type="number" 
                    min={1}
                    required
                    value={compUsers}
                    onChange={(e) => setCompUsers(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-850 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Vendas Registradas</label>
                  <input 
                    type="number" 
                    min={0}
                    required
                    value={compSales}
                    onChange={(e) => setCompSales(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-850 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3.5">
                <button
                  type="button"
                  onClick={() => setShowCompanyModal(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-5 rounded-xl text-[10px] uppercase tracking-wider transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl text-[10px] uppercase tracking-wider transition-colors shadow-sm"
                >
                  Confirmar Cadastro
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* 4.2 PLAN CREATION / EDIT MODAL */}
      {showPlanModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-[24px] max-w-sm w-full border border-slate-250 shadow-2xl p-6 relative">
            <button 
              onClick={() => setShowPlanModal(false)}
              className="absolute right-5 top-5 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-black text-slate-800 uppercase tracking-tight">
              {editingPlan ? 'Editar Plano SaaS' : 'Criar Plano SaaS Customizado'}
            </h3>
            <p className="text-xs text-slate-400 font-semibold mt-1 mb-5 uppercase">Definição do modelo de precificação do ERP</p>

            <form onSubmit={handleSavePlanSubmit} className="space-y-4">
              
              <div>
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Nome do Plano *</label>
                <input 
                  type="text" 
                  required
                  placeholder="Ex: Plano Intermediário"
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Preço Mensal (BRL) *</label>
                  <input 
                    type="number" 
                    step="0.01"
                    min="0"
                    required
                    value={planPrice}
                    onChange={(e) => setPlanPrice(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-850 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Recorrência</label>
                  <select 
                    value={planInterval}
                    onChange={(e) => setPlanInterval(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  >
                    <option value="monthly">Mensal</option>
                    <option value="yearly">Anual</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-b border-slate-100 py-3">
                <div>
                  <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Máx Usuários</label>
                  <input 
                    type="number" 
                    min={1}
                    required
                    value={planMaxUsers}
                    onChange={(e) => setPlanMaxUsers(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs text-slate-850 font-semibold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Máx Itens</label>
                  <input 
                    type="number" 
                    min={1}
                    required
                    value={planMaxProducts}
                    onChange={(e) => setPlanMaxProducts(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs text-slate-850 font-semibold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Vendas/Mês</label>
                  <input 
                    type="number" 
                    min={1}
                    required
                    value={planMaxSales}
                    onChange={(e) => setPlanMaxSales(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs text-slate-850 font-semibold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Recursos Inclusos (Separados por vírgula)</label>
                <input 
                  type="text" 
                  placeholder="Ex: Multi-lojas, NFC-e ilimitada, Conciliação Bancária"
                  value={planFeatures}
                  onChange={(e) => setPlanFeatures(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowPlanModal(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 px-4 rounded-xl text-[10px] uppercase tracking-wider transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-5 rounded-xl text-[10px] uppercase tracking-wider transition-colors shadow-sm"
                >
                  Salvar Plano
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
