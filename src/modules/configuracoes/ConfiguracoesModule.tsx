/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useDb } from '../../hooks/useDb';
import { useTema } from '../../contexts/AppContexts';
import { SystemSettings, UserProfile } from '../../types';
import { 
  Building, Key, Users, Check, Save, Database, 
  Printer, Coins, Lock, Monitor, Smartphone, Laptop, 
  Globe, Clock, Trash2, Plus, Volume2, Download, 
  CreditCard, Upload, Shield, Activity, HelpCircle
} from 'lucide-react';

export function ConfiguracoesModule() {
  const { 
    getSettings, saveSettings, getCurrentUser, setCurrentUser, getUsers, saveUser 
  } = useDb();
  
  const { theme, setThemeState } = useTema();

  const currentSettings = getSettings();
  const currentUser = getCurrentUser();
  const users = getUsers();

  // Active tab state
  const [activeTab, setActiveTab] = useState<'empresa' | 'sistema' | 'pdv' | 'financeiro' | 'usuarios'>('empresa');

  // Success message notification state
  const [successMsg, setSuccessMsg] = useState('');

  // -------------------------------------------------------------
  // TAB 1: EMPRESA FIELDS
  // -------------------------------------------------------------
  const [companyName, setCompanyName] = useState(currentSettings.companyName);
  const [tradeName, setTradeName] = useState(currentSettings.tradeName || 'Meu Gestor ERP V2');
  const [cnpj, setCnpj] = useState(currentSettings.cnpj);
  const [ie, setIe] = useState(currentSettings.ie || '110.220.330.111');
  const [address, setAddress] = useState(currentSettings.address);
  const [city, setCity] = useState(currentSettings.city || 'São Paulo');
  const [state, setState] = useState(currentSettings.state || 'SP');
  const [cep, setCep] = useState(currentSettings.cep || '04660-002');
  const [phone, setPhone] = useState(currentSettings.phone);
  const [whatsApp, setWhatsApp] = useState(currentSettings.whatsApp || '(11) 98888-1111');
  const [email, setEmail] = useState(currentSettings.email || 'contato@meugestor.com');
  const [logo, setLogo] = useState(currentSettings.logo || 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&h=150&fit=crop');

  // Supabase Connection (stored inside localStorage)
  const [supabaseUrl, setSupabaseUrl] = useState(localStorage.getItem('mg_custom_supabase_url') || '');
  const [supabaseKey, setSupabaseKey] = useState(localStorage.getItem('mg_custom_supabase_key') || '');
  const [supabaseConnected, setSupabaseConnected] = useState(!!localStorage.getItem('mg_custom_supabase_url'));

  // Preset logo options for easy simulated changes
  const logoPresets = [
    { name: 'Corporativo Clássico', url: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&h=150&fit=crop' },
    { name: 'Varejo Dinâmico', url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=150&h=150&fit=crop' },
    { name: 'Tecnologia Minimalista', url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=150&h=150&fit=crop' },
    { name: 'Mercado Natural', url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=150&h=150&fit=crop' }
  ];

  // -------------------------------------------------------------
  // TAB 2: SISTEMA FIELDS
  // -------------------------------------------------------------
  const [sysTheme, setSysTheme] = useState<'light' | 'dark'>(currentSettings.theme || 'light');
  const [language, setLanguage] = useState(currentSettings.language || 'pt_BR');
  const [timezone, setTimezone] = useState(currentSettings.timezone || 'GMT-03:00');
  const [currency, setCurrency] = useState(currentSettings.currency || 'BRL');
  const [backupInterval, setBackupInterval] = useState(currentSettings.backupInterval || 'daily');

  // Sync state with global theme changes
  useEffect(() => {
    setSysTheme(theme);
  }, [theme]);

  // -------------------------------------------------------------
  // TAB 3: PDV FIELDS
  // -------------------------------------------------------------
  const [posPrinter, setPosPrinter] = useState(currentSettings.posPrinter || 'thermal_80');
  const [posOpenDrawerOnSale, setPosOpenDrawerOnSale] = useState(
    currentSettings.posOpenDrawerOnSale !== undefined ? currentSettings.posOpenDrawerOnSale : true
  );
  const [posAutoOpenRegister, setPosAutoOpenRegister] = useState(
    currentSettings.posAutoOpenRegister !== undefined ? currentSettings.posAutoOpenRegister : true
  );
  const [shortcuts, setShortcuts] = useState<Record<string, string>>(
    currentSettings.posKeyboardShortcuts || {
      f1: 'Busca de Produtos',
      f2: 'Desconto Geral',
      f3: 'Identificar Cliente',
      f4: 'Método Pagamento',
      f5: 'Finalizar e Imprimir',
    }
  );
  
  const [simulatingDrawer, setSimulatingDrawer] = useState(false);

  // -------------------------------------------------------------
  // TAB 4: FINANCEIRO FIELDS
  // -------------------------------------------------------------
  const [taxRate, setTaxRate] = useState(String(currentSettings.taxRate));
  const [finPixRate, setFinPixRate] = useState(String(currentSettings.finPixRate || '0.00'));
  const [finDebitRate, setFinDebitRate] = useState(String(currentSettings.finDebitRate || '1.25'));
  const [finCreditRate, setFinCreditRate] = useState(String(currentSettings.finCreditRate || '2.99'));
  const [finCreditInstallmentRate, setFinCreditInstallmentRate] = useState(
    String(currentSettings.finCreditInstallmentRate || '1.49')
  );
  const [activePaymentMethods, setActivePaymentMethods] = useState<string[]>(
    currentSettings.finPaymentMethods || ['money', 'pix', 'credit_card', 'debit_card']
  );

  const [banks, setBanks] = useState<any[]>(
    currentSettings.finBanks || [
      { id: 'b1', name: 'Banco Itaú S.A.', code: '341', agency: '1234', account: '56789-0', balance: 14500.00 },
      { id: 'b2', name: 'Banco Inter S.A.', code: '077', agency: '0001', account: '987654-3', balance: 3200.50 }
    ]
  );

  // Add Bank state
  const [showAddBank, setShowAddBank] = useState(false);
  const [newBankName, setNewBankName] = useState('');
  const [newBankCode, setNewBankCode] = useState('');
  const [newBankAgency, setNewBankAgency] = useState('');
  const [newBankAccount, setNewBankAccount] = useState('');
  const [newBankBalance, setNewBankBalance] = useState('');

  // -------------------------------------------------------------
  // TAB 5: USUÁRIOS FIELDS
  // -------------------------------------------------------------
  // Change Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Active user photo avatar simulation
  const [userPhoto, setUserPhoto] = useState(currentUser?.photo || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop');

  const avatarPresets = [
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face'
  ];

  // Active sessions mock list
  const [sessions, setSessions] = useState([
    { id: 's_1', ip: '189.120.32.45', location: 'São Paulo, Brasil', device: 'Google Chrome / Windows 11', isCurrent: true, date: 'Ativo agora' },
    { id: 's_2', ip: '177.42.110.15', location: 'São Paulo, Brasil', device: 'Safari / Apple iPhone', isCurrent: false, date: 'Último acesso: há 2 horas' },
    { id: 's_3', ip: '201.89.20.104', location: 'Belo Horizonte, Brasil', device: 'Mozilla Firefox / Linux', isCurrent: false, date: 'Último acesso: há 2 dias' },
  ]);

  // Trigger Success Alert
  const triggerSuccess = (msg: string) => {
    setSuccessMsg(msg);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => setSuccessMsg(''), 4500);
  };

  // -------------------------------------------------------------
  // PERSISTENCE SAVE ENGINE
  // -------------------------------------------------------------
  const handleSaveAllSettings = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    const updated: SystemSettings = {
      ...currentSettings,
      companyName,
      tradeName,
      cnpj,
      ie,
      address,
      city,
      state,
      cep,
      phone,
      whatsApp,
      email,
      logo,
      theme: sysTheme,
      language,
      timezone,
      currency,
      backupInterval,
      posPrinter,
      posOpenDrawerOnSale,
      posAutoOpenRegister,
      posKeyboardShortcuts: shortcuts,
      taxRate: parseFloat(taxRate) || 0,
      finPixRate: parseFloat(finPixRate) || 0,
      finDebitRate: parseFloat(finDebitRate) || 0,
      finCreditRate: parseFloat(finCreditRate) || 0,
      finCreditInstallmentRate: parseFloat(finCreditInstallmentRate) || 0,
      finPaymentMethods: activePaymentMethods,
      finBanks: banks
    };

    saveSettings(updated);
    
    // Propagate theme globally
    setThemeState(sysTheme);

    triggerSuccess('Todas as configurações foram sincronizadas e salvas com sucesso!');
  };

  // -------------------------------------------------------------
  // ACTION HANDLERS
  // -------------------------------------------------------------
  const handleSaveSupabase = (e: React.FormEvent) => {
    e.preventDefault();
    if (supabaseUrl && supabaseKey) {
      localStorage.setItem('mg_custom_supabase_url', supabaseUrl);
      localStorage.setItem('mg_custom_supabase_key', supabaseKey);
      setSupabaseConnected(true);
      triggerSuccess('Banco de dados Supabase vinculado e pronto para sincronização!');
    } else {
      localStorage.removeItem('mg_custom_supabase_url');
      localStorage.removeItem('mg_custom_supabase_key');
      setSupabaseConnected(false);
      triggerSuccess('Chaves removidas. Retornando ao Modo de Banco de Dados Local.');
    }
  };

  const handleTestDrawer = () => {
    setSimulatingDrawer(true);
    // Play cash register sound
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2017/2017-84.wav');
      audio.volume = 0.35;
      audio.play();
    } catch (err) {
      // Audio autoplay restrictions bypass silently
    }
    setTimeout(() => {
      setSimulatingDrawer(false);
      triggerSuccess('Sinal enviado! Gaveta de dinheiro física aberta com sucesso.');
    }, 1200);
  };

  const handleExportBackup = () => {
    try {
      const backupData: Record<string, any> = {};
      const keysToBackup = [
        'mg_products', 'mg_clients', 'mg_sales', 'mg_financials', 
        'mg_purchases', 'mg_settings', 'mg_users', 'mg_audits', 
        'mg_stock_movements', 'mg_caixa_aberto'
      ];
      
      keysToBackup.forEach(k => {
        const item = localStorage.getItem(k);
        if (item) backupData[k] = JSON.parse(item);
      });

      const jsonStr = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      const dateStr = new Date().toISOString().substring(0, 10);
      link.download = `backup_meu_gestor_${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      triggerSuccess('Backup gerado e baixado no formato JSON! Mantenha esse arquivo seguro.');
    } catch (err) {
      alert('Erro ao exportar backup.');
    }
  };

  const handleAddBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBankName || !newBankBalance) return;

    const newBank = {
      id: 'b_' + Date.now(),
      name: newBankName,
      code: newBankCode || '000',
      agency: newBankAgency || '0001',
      account: newBankAccount || '12345-6',
      balance: parseFloat(newBankBalance) || 0
    };

    const updatedBanks = [...banks, newBank];
    setBanks(updatedBanks);
    
    // Reset form
    setNewBankName('');
    setNewBankCode('');
    setNewBankAgency('');
    setNewBankAccount('');
    setNewBankBalance('');
    setShowAddBank(false);

    // Save
    const updated: SystemSettings = {
      ...currentSettings,
      finBanks: updatedBanks
    };
    saveSettings(updated);

    triggerSuccess(`Conta bancária do ${newBank.name} registrada com sucesso!`);
  };

  const handleDeleteBank = (id: string) => {
    const updatedBanks = banks.filter(b => b.id !== id);
    setBanks(updatedBanks);

    const updated: SystemSettings = {
      ...currentSettings,
      finBanks: updatedBanks
    };
    saveSettings(updated);
    triggerSuccess('Conta bancária removida.');
  };

  const handleTogglePaymentMethod = (method: string) => {
    let updatedMethods = [...activePaymentMethods];
    if (updatedMethods.includes(method)) {
      if (updatedMethods.length === 1) {
        alert('É necessário ter ao menos 1 método de pagamento ativo!');
        return;
      }
      updatedMethods = updatedMethods.filter(m => m !== method);
    } else {
      updatedMethods.push(method);
    }
    setActivePaymentMethods(updatedMethods);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert('Preencha todos os campos!');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('A nova senha e a confirmação não conferem!');
      return;
    }
    
    // Simulate successful password change
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    triggerSuccess('Senha de segurança atualizada com sucesso!');
  };

  const handleChangeAvatar = (url: string) => {
    setUserPhoto(url);
    if (currentUser) {
      const updatedUser: UserProfile = {
        ...currentUser,
        photo: url
      };
      saveUser(updatedUser);
      setCurrentUser(updatedUser);
      triggerSuccess('Foto de perfil do operador atualizada!');
    }
  };

  const handleSwitchOperatorSim = (user: UserProfile) => {
    setCurrentUser(user);
    setUserPhoto(user.photo || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop');
    triggerSuccess(`Simulador: Você agora está operando como: ${user.name} (${user.role.toUpperCase()})`);
  };

  const handleDropSession = (id: string) => {
    setSessions(sessions.filter(s => s.id !== id));
    triggerSuccess('Conexão encerrada. Dispositivo deslogado e sessão terminada.');
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12" id="configuracoes-module">
      
      {/* 1. Header Hero section */}
      <div className="bg-white p-8 rounded-[32px] border border-slate-200/60 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] bg-blue-50 text-blue-600 font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider">
            Painel Central de Gestão
          </span>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight mt-2.5">Configurações Gerais</h1>
          <p className="text-xs text-slate-400 font-semibold mt-1">
            Controle os dados da empresa, impostos, regras do PDV, bancos de conciliação e segurança de operadores.
          </p>
        </div>
        <button 
          onClick={() => handleSaveAllSettings()}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3.5 rounded-2xl text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-600/10 hover:shadow-lg"
        >
          <Save className="w-4 h-4" /> Salvar Tudo
        </button>
      </div>

      {/* 2. Feedback Alert Banner */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-150 p-4.5 rounded-2xl flex items-center gap-3 text-xs text-emerald-800 font-extrabold animate-fadeIn">
          <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center shrink-0">
            <Check className="w-4.5 h-4.5 text-emerald-600" />
          </div>
          <span>{successMsg}</span>
        </div>
      )}

      {/* 3. Central Tabs Navigation */}
      <div className="bg-white p-1.5 rounded-2xl border border-slate-200/50 flex flex-wrap gap-1 shadow-xs">
        <button
          onClick={() => setActiveTab('empresa')}
          className={`flex-1 min-w-[120px] py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            activeTab === 'empresa'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-850 hover:bg-slate-50'
          }`}
        >
          <Building className="w-4 h-4" />
          Empresa
        </button>
        <button
          onClick={() => setActiveTab('sistema')}
          className={`flex-1 min-w-[120px] py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            activeTab === 'sistema'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-850 hover:bg-slate-50'
          }`}
        >
          <Monitor className="w-4 h-4" />
          Sistema
        </button>
        <button
          onClick={() => setActiveTab('pdv')}
          className={`flex-1 min-w-[120px] py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            activeTab === 'pdv'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-850 hover:bg-slate-50'
          }`}
        >
          <Printer className="w-4 h-4" />
          PDV
        </button>
        <button
          onClick={() => setActiveTab('financeiro')}
          className={`flex-1 min-w-[120px] py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            activeTab === 'financeiro'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-850 hover:bg-slate-50'
          }`}
        >
          <Coins className="w-4 h-4" />
          Financeiro
        </button>
        <button
          onClick={() => setActiveTab('usuarios')}
          className={`flex-1 min-w-[120px] py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
            activeTab === 'usuarios'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-850 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4" />
          Usuários
        </button>
      </div>

      {/* 4. Tab Contents */}
      <div className="grid grid-cols-1 gap-6">

        {/* ========================================================= */}
        {/* TAB 1: EMPRESA */}
        {/* ========================================================= */}
        {activeTab === 'empresa' && (
          <div className="space-y-6">
            <div className="bg-white p-7.5 rounded-[32px] border border-slate-200/60 shadow-xs space-y-6">
              <div>
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-widest text-[11px] text-slate-400 flex items-center gap-2 pb-2 border-b border-slate-100">
                  <Building className="w-4.5 h-4.5 text-blue-500" /> Identidade & Informações Fiscais da Empresa
                </h2>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  Estes dados serão utilizados para faturamento no caixa, cabeçalho de notas emitidas e relatórios gerenciais profissionais.
                </p>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleSaveAllSettings(); }} className="space-y-6">
                
                {/* Logo Customizer */}
                <div className="flex flex-col lg:flex-row gap-6 items-center p-5 rounded-2xl bg-slate-50 border border-slate-200/60">
                  <div className="w-24 h-24 rounded-2xl bg-white border border-slate-200 flex items-center justify-center p-2 shadow-xs shrink-0 overflow-hidden">
                    {logo ? (
                      <img src={logo} alt="Logo Empresa" className="max-w-full max-h-full object-contain" referrerPolicy="no-referrer" />
                    ) : (
                      <Building className="w-10 h-10 text-slate-350" />
                    )}
                  </div>
                  <div className="flex-1 space-y-3 w-full">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Logotipo da Empresa (Selecione um preset ou insira uma URL)</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {logoPresets.map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => setLogo(preset.url)}
                          className={`px-2.5 py-1.5 rounded-xl text-[9px] font-bold border transition-all text-center leading-tight truncate ${
                            logo === preset.url
                              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {preset.name}
                        </button>
                      ))}
                    </div>
                    <div>
                      <input
                        type="text"
                        placeholder="Insira a URL de um logotipo personalizado"
                        value={logo}
                        onChange={(e) => setLogo(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Form Fields Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Razão Social *</label>
                    <input 
                      type="text" 
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Nome Fantasia *</label>
                    <input 
                      type="text" 
                      required
                      value={tradeName}
                      onChange={(e) => setTradeName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">CNPJ *</label>
                    <input 
                      type="text" 
                      required
                      value={cnpj}
                      onChange={(e) => setCnpj(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Inscrição Estadual (IE)</label>
                    <input 
                      type="text" 
                      value={ie}
                      onChange={(e) => setIe(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Endereço Comercial *</label>
                    <input 
                      type="text" 
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Cidade *</label>
                    <input 
                      type="text" 
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Estado (UF) *</label>
                    <input 
                      type="text" 
                      required
                      maxLength={2}
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-center uppercase"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">CEP *</label>
                    <input 
                      type="text" 
                      required
                      value={cep}
                      onChange={(e) => setCep(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Telefone Fixo</label>
                    <input 
                      type="text" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">WhatsApp Empresarial *</label>
                    <input 
                      type="text" 
                      required
                      value={whatsApp}
                      onChange={(e) => setWhatsApp(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">E-mail para Contato *</label>
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-3">
                  <button 
                    type="submit"
                    className="w-full sm:w-auto bg-slate-900 hover:bg-slate-850 text-white font-bold px-8 py-3.5 rounded-2xl text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md"
                  >
                    <Save className="w-4 h-4" /> Salvar Empresa
                  </button>
                </div>
              </form>
            </div>

            {/* Sincronização Supabase Integration included inside Empresa tab representing persistent cloud DB integration */}
            <div className="bg-white p-7.5 rounded-[32px] border border-slate-200/60 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-widest text-[11px] text-slate-400 flex items-center gap-2 pb-2 border-b border-slate-100">
                <Database className="w-4.5 h-4.5 text-blue-500" /> Sincronização de Banco de Dados & Supabase
              </h2>
              
              <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-slate-600">Provedor Cloud:</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider ${supabaseConnected ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' : 'bg-slate-200 text-slate-600'}`}>
                    {supabaseConnected ? 'Sincronizado Supabase' : 'Offline / Somente Navegador'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-bold uppercase leading-relaxed">
                  Para habilitar sincronização em tempo real multi-dispositivo e evitar perda de dados quando limpar o histórico do navegador, insira as chaves do seu projeto Supabase abaixo.
                </p>
              </div>

              <form onSubmit={handleSaveSupabase} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Supabase Project URL</label>
                    <input 
                      type="text" 
                      placeholder="Ex: https://abcde1234.supabase.co"
                      value={supabaseUrl}
                      onChange={(e) => setSupabaseUrl(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Supabase Anon Public API Key</label>
                    <input 
                      type="password" 
                      placeholder="Cole a chave pública anônima do painel Supabase"
                      value={supabaseKey}
                      onChange={(e) => setSupabaseKey(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2.5">
                  {supabaseConnected && (
                    <button 
                      type="button"
                      onClick={() => {
                        setSupabaseUrl('');
                        setSupabaseKey('');
                        localStorage.removeItem('mg_custom_supabase_url');
                        localStorage.removeItem('mg_custom_supabase_key');
                        setSupabaseConnected(false);
                        triggerSuccess('Banco de dados revertido ao modo local!');
                      }}
                      className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold px-6 py-3 rounded-2xl text-[11px] uppercase tracking-wider transition-colors"
                    >
                      Limpar Conexão
                    </button>
                  )}
                  <button 
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-2xl text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md shadow-blue-600/10"
                  >
                    Vincular Supabase Cloud
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: SISTEMA */}
        {/* ========================================================= */}
        {activeTab === 'sistema' && (
          <div className="bg-white p-7.5 rounded-[32px] border border-slate-200/60 shadow-xs space-y-6">
            <div>
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-widest text-[11px] text-slate-400 flex items-center gap-2 pb-2 border-b border-slate-100">
                <Monitor className="w-4.5 h-4.5 text-blue-500" /> Configurações de Interface & Funcionamento
              </h2>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Configure os comportamentos do sistema operacional do ERP, idioma de localização e controle preventivo de dados.
              </p>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleSaveAllSettings(); }} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Visual Theme Selector */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-3.5">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Esquema de Cores do Sistema (Tema)</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setSysTheme('light')}
                      className={`py-4 rounded-xl text-xs font-bold uppercase transition-all flex flex-col items-center gap-2 border ${
                        sysTheme === 'light'
                          ? 'bg-white border-blue-600 text-blue-600 shadow-sm'
                          : 'bg-slate-100 text-slate-500 border-transparent hover:bg-slate-200'
                      }`}
                    >
                      <div className="w-8 h-4 rounded bg-slate-100 border border-slate-300" />
                      Tema Claro
                    </button>
                    <button
                      type="button"
                      onClick={() => setSysTheme('dark')}
                      className={`py-4 rounded-xl text-xs font-bold uppercase transition-all flex flex-col items-center gap-2 border ${
                        sysTheme === 'dark'
                          ? 'bg-slate-900 border-slate-700 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-500 border-transparent hover:bg-slate-200'
                      }`}
                    >
                      <div className="w-8 h-4 rounded bg-slate-800" />
                      Tema Escuro
                    </button>
                  </div>
                </div>

                {/* Localization Options */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-4">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Localização & Idioma</p>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Idioma Operacional</label>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-semibold focus:outline-none"
                      >
                        <option value="pt_BR">Português (Brasil)</option>
                        <option value="en_US">English (United States)</option>
                        <option value="es_ES">Español (España)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Fuso Horário Padrão</label>
                      <select
                        value={timezone}
                        onChange={(e) => setTimezone(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-semibold focus:outline-none"
                      >
                        <option value="GMT-03:00">Brasília (GMT -03:00)</option>
                        <option value="GMT-04:00">Manaus (GMT -04:00)</option>
                        <option value="GMT-05:00">Acre (GMT -05:00)</option>
                        <option value="GMT+00:00">Londres (GMT +00:00)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Formato de Moeda</label>
                      <select
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-semibold focus:outline-none"
                      >
                        <option value="BRL">R$ (BRL - Real Brasileiro)</option>
                        <option value="USD">US$ (USD - Dólar Americano)</option>
                        <option value="EUR">€ (EUR - Euro)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Backup Configuration */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-4 md:col-span-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Backup de Salvaguarda de Dados</p>
                      <p className="text-xs text-slate-400 font-semibold">Defina o comportamento do backup de redundância automático.</p>
                    </div>
                    <select
                      value={backupInterval}
                      onChange={(e) => setBackupInterval(e.target.value)}
                      className="bg-white border border-slate-200 rounded-xl py-2 px-4 text-xs text-slate-800 font-bold focus:outline-none shrink-0"
                    >
                      <option value="disabled">Desativado</option>
                      <option value="daily">Backup Diário</option>
                      <option value="weekly">Backup Semanal</option>
                      <option value="monthly">Backup Mensal</option>
                    </select>
                  </div>

                  <div className="border-t border-slate-200 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-[10px] text-slate-400 font-bold uppercase leading-relaxed">
                      Precisa garantir que seu histórico de vendas, clientes e produtos não sejam perdidos? Baixe um arquivo de backup manualmente.
                    </p>
                    <button
                      type="button"
                      onClick={handleExportBackup}
                      className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-4 rounded-xl text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition-colors shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" /> Exportar Backup JSON
                    </button>
                  </div>
                </div>

              </div>

              <div className="flex justify-end pt-3">
                <button 
                  type="submit"
                  className="w-full sm:w-auto bg-slate-900 hover:bg-slate-850 text-white font-bold px-8 py-3.5 rounded-2xl text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md"
                >
                  <Save className="w-4 h-4" /> Salvar Sistema
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: PDV */}
        {/* ========================================================= */}
        {activeTab === 'pdv' && (
          <div className="bg-white p-7.5 rounded-[32px] border border-slate-200/60 shadow-xs space-y-6">
            <div>
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-widest text-[11px] text-slate-400 flex items-center gap-2 pb-2 border-b border-slate-100">
                <Printer className="w-4.5 h-4.5 text-blue-500" /> Preferências do Caixa & Impressão do PDV
              </h2>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Personalize os periféricos conectados, comportamento de cupom fiscal e automatização de fluxo do operador de caixa.
              </p>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleSaveAllSettings(); }} className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* General POS behavior configs */}
                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-3.5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Hardware & Periféricos</p>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Modelo de Impressora de Cupom</label>
                        <select
                          value={posPrinter}
                          onChange={(e) => setPosPrinter(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-semibold focus:outline-none"
                        >
                          <option value="thermal_80">Térmica 80mm (Bobina Larga Padrão)</option>
                          <option value="thermal_58">Térmica 58mm (Bobina Estreita)</option>
                          <option value="a4_pdf">Impressão A4 (Relatório/Nota Fiscal PDF)</option>
                          <option value="none">Nenhuma (Apenas cupom digital na tela)</option>
                        </select>
                      </div>

                      {/* Open drawer toggle */}
                      <div className="flex items-center justify-between py-2 border-t border-slate-200/50">
                        <div>
                          <p className="text-xs font-bold text-slate-700">Abrir gaveta de dinheiro automaticamente</p>
                          <p className="text-[10px] text-slate-400">Envia sinal de pulso para abrir a gaveta ao concluir venda.</p>
                        </div>
                        <input 
                          type="checkbox"
                          checked={posOpenDrawerOnSale}
                          onChange={(e) => setPosOpenDrawerOnSale(e.target.checked)}
                          className="w-4 h-4 text-blue-600 border-slate-300 rounded"
                        />
                      </div>

                      {/* Auto Open Shift Toggle */}
                      <div className="flex items-center justify-between py-2 border-t border-slate-200/50">
                        <div>
                          <p className="text-xs font-bold text-slate-700">Abrir caixa automaticamente ao entrar no PDV</p>
                          <p className="text-[10px] text-slate-400">Se desativado, exige lançar o saldo de abertura antes.</p>
                        </div>
                        <input 
                          type="checkbox"
                          checked={posAutoOpenRegister}
                          onChange={(e) => setPosAutoOpenRegister(e.target.checked)}
                          className="w-4 h-4 text-blue-600 border-slate-300 rounded"
                        />
                      </div>

                      {/* Test Hardware Drawer Trigger Button */}
                      <div className="border-t border-slate-200/50 pt-3 flex justify-end">
                        <button
                          type="button"
                          onClick={handleTestDrawer}
                          disabled={simulatingDrawer}
                          className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-extrabold py-2 px-4 rounded-xl text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition-colors disabled:opacity-50"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          {simulatingDrawer ? 'Abrindo Gaveta...' : 'Testar Abertura de Gaveta'}
                        </button>
                      </div>

                    </div>
                  </div>
                </div>

                {/* Shortcut Hotkeys Configuration Table */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-3.5">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Atalhos Rápidos de Teclado no PDV</p>
                  <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">Mapeie as teclas de atalho físicas para ações rápidas no PDV.</p>

                  <div className="space-y-2 pt-1">
                    {Object.entries(shortcuts).map(([key, action]) => (
                      <div key={key} className="flex items-center justify-between gap-3 bg-white p-2 rounded-xl border border-slate-150">
                        <span className="text-[10px] font-black uppercase bg-slate-900 text-white px-2.5 py-1 rounded-lg shadow-xs shrink-0">{key.toUpperCase()}</span>
                        <input
                          type="text"
                          value={action}
                          onChange={(e) => setShortcuts({ ...shortcuts, [key]: e.target.value })}
                          className="text-right text-xs text-slate-700 font-bold focus:outline-none flex-1 max-w-[150px]"
                        />
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              <div className="flex justify-end pt-3">
                <button 
                  type="submit"
                  className="w-full sm:w-auto bg-slate-900 hover:bg-slate-850 text-white font-bold px-8 py-3.5 rounded-2xl text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md"
                >
                  <Save className="w-4 h-4" /> Salvar Atalhos & PDV
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: FINANCEIRO */}
        {/* ========================================================= */}
        {activeTab === 'financeiro' && (
          <div className="space-y-6">
            <div className="bg-white p-7.5 rounded-[32px] border border-slate-200/60 shadow-xs space-y-6">
              <div>
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-widest text-[11px] text-slate-400 flex items-center gap-2 pb-2 border-b border-slate-100">
                  <Coins className="w-4.5 h-4.5 text-blue-500" /> Alíquotas de Impostos, Taxas de Cartão & Formas Ativas
                </h2>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  Defina as taxas retidas pelas adquirentes de cartão e impostos para que o cálculo de faturamento líquido de lucros seja real nos relatórios.
                </p>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleSaveAllSettings(); }} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  
                  {/* Tax Rates Panel */}
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-4">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Impostos & Deduções</p>
                    
                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Alíquota de Tributos Padrão (%)</label>
                      <input 
                        type="number" 
                        step="0.01"
                        value={taxRate}
                        onChange={(e) => setTaxRate(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-bold focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Payment terminal rates */}
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-3.5 md:col-span-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Taxas do Provedor de Pagamento (Cartões & PIX)</p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Taxa do PIX (%)</label>
                        <input 
                          type="number" 
                          step="0.01"
                          value={finPixRate}
                          onChange={(e) => setFinPixRate(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-bold focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Taxa de Cartão Débito (%)</label>
                        <input 
                          type="number" 
                          step="0.01"
                          value={finDebitRate}
                          onChange={(e) => setFinDebitRate(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-bold focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Taxa de Cartão Crédito à Vista (%)</label>
                        <input 
                          type="number" 
                          step="0.01"
                          value={finCreditRate}
                          onChange={(e) => setFinCreditRate(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-bold focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Taxa de Crédito Parcelado (Adicional por parcela) (%)</label>
                        <input 
                          type="number" 
                          step="0.01"
                          value={finCreditInstallmentRate}
                          onChange={(e) => setFinCreditInstallmentRate(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-bold focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Payment methods list to enable/disable */}
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-3 lg:col-span-3">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Métodos de Pagamento Disponíveis no Caixa (PDV)</p>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-2">
                      {[
                        { id: 'money', label: 'Dinheiro físico', icon: Coins },
                        { id: 'pix', label: 'PIX Sincronizado', icon: Activity },
                        { id: 'credit_card', label: 'Cartão de Crédito', icon: CreditCard },
                        { id: 'debit_card', label: 'Cartão de Débito', icon: CreditCard },
                        { id: 'payment_slip', label: 'Boleto / Crediário', icon: Building },
                        { id: 'meal_voucher', label: 'Vale Refeição', icon: Coins }
                      ].map((item) => {
                        const isEnabled = activePaymentMethods.includes(item.id);
                        const IconComponent = item.icon;

                        return (
                          <div 
                            key={item.id}
                            onClick={() => handleTogglePaymentMethod(item.id)}
                            className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between gap-3 ${
                              isEnabled 
                                ? 'bg-white border-blue-500 shadow-xs' 
                                : 'bg-slate-100 border-slate-200 opacity-60 hover:opacity-90'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className={`p-1.5 rounded-lg ${isEnabled ? 'bg-blue-50 text-blue-600' : 'bg-slate-200 text-slate-500'}`}>
                                <IconComponent className="w-4 h-4" />
                              </div>
                              <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[8px] font-black ${isEnabled ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-350 bg-white'}`}>
                                {isEnabled && '✓'}
                              </span>
                            </div>
                            <div>
                              <p className="text-[11px] font-extrabold text-slate-800 leading-tight">{item.label}</p>
                              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">
                                {isEnabled ? 'Ativo no PDV' : 'Inativo'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

                <div className="flex justify-end pt-3">
                  <button 
                    type="submit"
                    className="w-full sm:w-auto bg-slate-900 hover:bg-slate-850 text-white font-bold px-8 py-3.5 rounded-2xl text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md"
                  >
                    <Save className="w-4 h-4" /> Salvar Configurações Financeiras
                  </button>
                </div>
              </form>
            </div>

            {/* Simulated Banks List and Add Bank Account form */}
            <div className="bg-white p-7.5 rounded-[32px] border border-slate-200/60 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-800 uppercase tracking-widest text-[11px] text-slate-400 flex items-center gap-2 pb-1 border-b border-slate-100">
                    <Building className="w-4.5 h-4.5 text-blue-500" /> Bancos de Conciliação de Caixa
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Bancos cadastrados para receber transferências de PIX, depósitos ou liquidação de cartões.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddBank(!showAddBank)}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2.5 rounded-xl text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition-colors self-start sm:self-auto shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" /> {showAddBank ? 'Fechar Cadastro' : 'Cadastrar Conta Bancária'}
                </button>
              </div>

              {/* Add Bank Form */}
              {showAddBank && (
                <form onSubmit={handleAddBank} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4 animate-slideDown">
                  <p className="text-[10px] font-bold text-slate-800 uppercase tracking-widest">Nova Conta Bancária</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                    <div className="sm:col-span-2">
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Nome do Banco *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Ex: Banco Itaú"
                        value={newBankName}
                        onChange={(e) => setNewBankName(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-bold focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Código Banco (COMPE)</label>
                      <input 
                        type="text" 
                        placeholder="Ex: 341"
                        value={newBankCode}
                        onChange={(e) => setNewBankCode(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-bold focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Agência</label>
                      <input 
                        type="text" 
                        placeholder="Ex: 1234"
                        value={newBankAgency}
                        onChange={(e) => setNewBankAgency(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-bold focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Conta Corrente</label>
                      <input 
                        type="text" 
                        placeholder="Ex: 56789-0"
                        value={newBankAccount}
                        onChange={(e) => setNewBankAccount(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-bold focus:outline-none"
                      />
                    </div>

                    <div className="lg:col-span-2">
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-1">Saldo de Abertura (R$) *</label>
                      <input 
                        type="number" 
                        required
                        step="0.01"
                        placeholder="Ex: 5000.00"
                        value={newBankBalance}
                        onChange={(e) => setNewBankBalance(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-bold focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button 
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2.5 rounded-xl text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Save className="w-3.5 h-3.5" /> Adicionar Banco
                    </button>
                  </div>
                </form>
              )}

              {/* Banks List Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {banks.map((bank) => (
                  <div key={bank.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 flex flex-col justify-between gap-4 shadow-2xs">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black uppercase tracking-wider bg-slate-200 text-slate-600 px-2 py-0.5 rounded-lg">
                          Código: {bank.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteBank(bank.id)}
                          className="text-slate-400 hover:text-rose-600 transition-colors"
                          title="Remover conta bancária"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <h4 className="font-extrabold text-xs text-slate-800">{bank.name}</h4>
                      <p className="text-[10px] text-slate-400 font-semibold uppercase leading-tight">
                        Agência: {bank.agency} | CC: {bank.account}
                      </p>
                    </div>

                    <div className="border-t border-slate-250/50 pt-3 flex justify-between items-center">
                      <span className="text-[9px] font-black text-slate-450 uppercase tracking-widest">Saldo Sincronizado</span>
                      <span className="text-xs font-black text-slate-800">
                        {parseFloat(bank.balance).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: USUÁRIOS */}
        {/* ========================================================= */}
        {activeTab === 'usuarios' && (
          <div className="space-y-6">
            
            {/* Alterar Senha & Avatar */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Profile Photo selector */}
              <div className="bg-white p-7.5 rounded-[32px] border border-slate-200/60 shadow-xs space-y-5 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest text-[11px] text-slate-400 flex items-center gap-2 pb-2 border-b border-slate-100">
                    <Users className="w-4.5 h-4.5 text-blue-500" /> Foto do Perfil do Usuário
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Escolha um dos avatares corporativos padrão ou insira um link direto.
                  </p>
                </div>

                <div className="flex flex-col items-center gap-4.5">
                  <div className="w-24 h-24 rounded-full border-2 border-blue-600 p-0.5 shadow-md overflow-hidden relative shrink-0">
                    <img src={userPhoto} alt="Foto Operador" className="w-full h-full rounded-full object-cover" referrerPolicy="no-referrer" />
                  </div>

                  <div className="space-y-3 w-full">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider text-center">Presets Disponíveis</p>
                    <div className="grid grid-cols-6 gap-2">
                      {avatarPresets.map((av, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => handleChangeAvatar(av)}
                          className={`w-8 h-8 rounded-full overflow-hidden border-2 transition-all ${
                            userPhoto === av ? 'border-blue-600 scale-110 shadow-xs' : 'border-transparent hover:border-slate-300'
                          }`}
                        >
                          <img src={av} alt="Preset Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="w-full">
                    <input 
                      type="text"
                      placeholder="Link direto de imagem (.jpg, .png)"
                      value={userPhoto}
                      onChange={(e) => handleChangeAvatar(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-850 font-semibold focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Change Password Form */}
              <div className="bg-white p-7.5 rounded-[32px] border border-slate-200/60 shadow-xs lg:col-span-2 space-y-4">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest text-[11px] text-slate-400 flex items-center gap-2 pb-2 border-b border-slate-100">
                  <Lock className="w-4.5 h-4.5 text-blue-500" /> Alterar Senha de Acesso
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-3">
                  Garanta a integridade operacional trocando sua senha pessoal de acesso periodicamente.
                </p>

                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Senha Atual *</label>
                      <input 
                        type="password" 
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-850 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Nova Senha *</label>
                      <input 
                        type="password" 
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-850 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Confirmar Nova Senha *</label>
                      <input 
                        type="password" 
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-850 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button 
                      type="submit"
                      className="bg-slate-900 hover:bg-slate-850 text-white font-bold px-6 py-3.5 rounded-2xl text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md"
                    >
                      <Lock className="w-4 h-4" /> Alterar Senha Operacional
                    </button>
                  </div>
                </form>
              </div>

            </div>

            {/* Active Sessions List */}
            <div className="bg-white p-7.5 rounded-[32px] border border-slate-200/60 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest text-[11px] text-slate-400 flex items-center gap-2 pb-2 border-b border-slate-100">
                <Shield className="w-4.5 h-4.5 text-blue-500" /> Sessões Ativas do Usuário
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Dispositivos e navegadores com logins autorizados ativos na sua conta da empresa no momento.
              </p>

              <div className="space-y-3.5 pt-1">
                {sessions.map((sess) => (
                  <div key={sess.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4.5 rounded-2xl bg-slate-50 border border-slate-250/40">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-500 shrink-0">
                        {sess.device.includes('iPhone') ? <Smartphone className="w-5 h-5 text-blue-500" /> : <Laptop className="w-5 h-5 text-slate-600" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-slate-800">{sess.device}</span>
                          {sess.isCurrent && (
                            <span className="bg-emerald-50 text-emerald-700 text-[8px] font-black uppercase px-2 py-0.5 rounded-md border border-emerald-150">Sessão Atual</span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">IP: {sess.ip} • {sess.location} • {sess.date}</p>
                      </div>
                    </div>

                    {!sess.isCurrent && (
                      <button
                        type="button"
                        onClick={() => handleDropSession(sess.id)}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-extrabold py-2 px-4 rounded-xl text-[10px] uppercase tracking-wider transition-colors self-start sm:self-auto"
                      >
                        Encerrar Sessão
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Quick simulator switching */}
            <div className="bg-white p-7.5 rounded-[32px] border border-slate-200/60 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest text-[11px] text-slate-400 flex items-center gap-2 pb-2 border-b border-slate-100">
                <Users className="w-4.5 h-4.5 text-blue-500" /> Simulador de Cargo do Operador ERP
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Troque instantaneamente o operador e o cargo para auditar permissões de acesso ao PDV, Estoque, Financeiro e mais.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4.5 pt-2">
                {users.map((usr) => {
                  const isCurrentActive = currentUser?.id === usr.id;
                  
                  return (
                    <div 
                      key={usr.id}
                      className={`p-4 rounded-2xl border flex flex-col justify-between gap-4 transition-all ${
                        isCurrentActive ? 'border-blue-600 bg-blue-50/10 shadow-xs' : 'border-slate-200/60 hover:bg-slate-50'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 bg-slate-200 border border-slate-300">
                            <img src={usr.photo || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop'} alt={usr.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                          <span className="text-[8px] font-black uppercase bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded-md truncate max-w-[70px]">
                            {usr.role}
                          </span>
                        </div>
                        <h4 className="text-[11px] font-black text-slate-800 leading-tight truncate">{usr.name}</h4>
                        <p className="text-[9px] text-slate-400 font-bold uppercase truncate">{usr.email}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSwitchOperatorSim(usr)}
                        disabled={isCurrentActive}
                        className={`w-full py-2 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all ${
                          isCurrentActive 
                            ? 'bg-blue-600 text-white cursor-default shadow-sm' 
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {isCurrentActive ? 'Ativo' : 'Simular'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
