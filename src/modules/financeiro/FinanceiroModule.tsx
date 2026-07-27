/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useDb } from '../../hooks/useDb';
import { FinancialRecord } from '../../types';
import { 
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend 
} from 'recharts';
import { 
  ArrowUpRight, ArrowDownRight, Plus, Trash2, Calendar, 
  Tag, CreditCard, DollarSign, Check, X, Filter, AlertCircle,
  TrendingUp, Download, Printer, User, Search, CheckCircle, 
  XCircle, ArrowLeftRight, UserCheck, BarChart3, Receipt
} from 'lucide-react';

export function FinanceiroModule() {
  const { 
    getFinancialRecords, addFinancialRecord, saveFinancialRecord, 
    deleteFinancialRecord, getUsers, getCurrentUser, logAction 
  } = useDb();

  const financials = getFinancialRecords();
  const users = getUsers() || [];
  const currentUser = getCurrentUser() || { name: 'Admin Principal', id: 'admin1' };

  // Tab State
  const [activeTab, setActiveTab] = useState<'overview' | 'ledger' | 'receivables' | 'payables'>('overview');

  // Ledger Filter states
  const [periodFilter, setPeriodFilter] = useState<'all' | 'today' | '7days' | '30days' | 'month' | 'custom'>('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending'>('all');
  const [userFilter, setUserFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  // Modals visibility states
  const [showGeneralForm, setShowGeneralForm] = useState(false);
  const [showReceivableForm, setShowReceivableForm] = useState(false);
  const [showPayableForm, setShowPayableForm] = useState(false);
  const [liquidationRecord, setLiquidationRecord] = useState<FinancialRecord | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);

  // Form States - General Transaction
  const [formType, setFormType] = useState<'income' | 'expense'>('expense');
  const [formCategory, setFormCategory] = useState('Despesas Gerais');
  const [formDescription, setFormDescription] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().substring(0, 10));
  const [formStatus, setFormStatus] = useState<'paid' | 'pending'>('paid');
  const [formPaymentMethod, setFormPaymentMethod] = useState('Pix');
  const [formResponsible, setFormResponsible] = useState(currentUser.name || '');

  // Form States - Manual Account Receivable
  const [recClientName, setRecClientName] = useState('');
  const [recAmount, setRecAmount] = useState('');
  const [recDueDate, setRecDueDate] = useState(new Date().toISOString().substring(0, 10));
  const [recDescription, setRecDescription] = useState('');
  const [recCategory, setRecCategory] = useState('Vendas Extras');

  // Form States - Manual Account Payable
  const [paySupplierName, setPaySupplierName] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payDueDate, setPayDueDate] = useState(new Date().toISOString().substring(0, 10));
  const [payDescription, setPayDescription] = useState('');
  const [payCategory, setPayCategory] = useState('Fornecedores');

  // Form States - Liquidation Form
  const [liqPaymentMethod, setLiqPaymentMethod] = useState('Pix');
  const [liqDate, setLiqDate] = useState(new Date().toISOString().substring(0, 10));

  // --- KPI CALCULATIONS ---
  const todayStr = new Date().toISOString().substring(0, 10);
  const currentMonthStr = new Date().toISOString().substring(0, 7); // "YYYY-MM"

  // 1. Saldo Geral Atual (All paid income - all paid expense)
  const totalPaidIncome = financials
    .filter(f => f.type === 'income' && f.status === 'paid')
    .reduce((sum, f) => sum + f.amount, 0);

  const totalPaidExpense = financials
    .filter(f => f.type === 'expense' && f.status === 'paid')
    .reduce((sum, f) => sum + f.amount, 0);

  const currentBalance = totalPaidIncome - totalPaidExpense;

  // 2. Today calculations
  const incomeToday = financials
    .filter(f => f.type === 'income' && f.status === 'paid' && f.date === todayStr)
    .reduce((sum, f) => sum + f.amount, 0);

  const expenseToday = financials
    .filter(f => f.type === 'expense' && f.status === 'paid' && f.date === todayStr)
    .reduce((sum, f) => sum + f.amount, 0);

  const profitToday = incomeToday - expenseToday;

  // 3. Monthly calculations
  const incomeMonth = financials
    .filter(f => f.type === 'income' && f.status === 'paid' && f.date.startsWith(currentMonthStr))
    .reduce((sum, f) => sum + f.amount, 0);

  const expenseMonth = financials
    .filter(f => f.type === 'expense' && f.status === 'paid' && f.date.startsWith(currentMonthStr))
    .reduce((sum, f) => sum + f.amount, 0);

  const profitMonth = incomeMonth - expenseMonth;

  // 4. Pending totals (Accounts receivable & payable pending)
  const pendingReceivablesAmount = financials
    .filter(f => f.type === 'income' && f.status === 'pending')
    .reduce((sum, f) => sum + f.amount, 0);

  const pendingPayablesAmount = financials
    .filter(f => f.type === 'expense' && f.status === 'pending')
    .reduce((sum, f) => sum + f.amount, 0);


  // --- FILTER EXECUTION ---
  const applyPeriodFilter = (records: FinancialRecord[]) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return records.filter(r => {
      if (periodFilter === 'today') {
        return r.date === todayStr;
      }
      if (periodFilter === '7days') {
        const recDate = new Date(r.date + 'T12:00:00');
        const diffTime = today.getTime() - recDate.getTime();
        const diffDays = diffTime / (1000 * 60 * 60 * 24);
        return diffDays >= 0 && diffDays <= 7;
      }
      if (periodFilter === '30days') {
        const recDate = new Date(r.date + 'T12:00:00');
        const diffTime = today.getTime() - recDate.getTime();
        const diffDays = diffTime / (1000 * 60 * 60 * 24);
        return diffDays >= 0 && diffDays <= 30;
      }
      if (periodFilter === 'month') {
        return r.date.startsWith(currentMonthStr);
      }
      if (periodFilter === 'custom') {
        if (customStartDate && customEndDate) {
          return r.date >= customStartDate && r.date <= customEndDate;
        }
      }
      return true; // "all"
    });
  };

  const getFilteredRecords = () => {
    let result = [...financials];

    // Search filter (description, category, client, supplier)
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(r => 
        r.description.toLowerCase().includes(q) || 
        r.category.toLowerCase().includes(q) ||
        (r.clientName && r.clientName.toLowerCase().includes(q)) ||
        (r.supplierName && r.supplierName.toLowerCase().includes(q))
      );
    }

    // Period filter
    result = applyPeriodFilter(result);

    // Type filter
    if (typeFilter !== 'all') {
      result = result.filter(r => r.type === typeFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(r => r.status === statusFilter);
    }

    // User filter
    if (userFilter !== 'all') {
      result = result.filter(r => r.userName === userFilter);
    }

    return result;
  };

  const filteredRecords = getFilteredRecords();

  // Dynamic filter lists for Receivables & Payables tabs specifically
  const receivablesList = financials.filter(f => f.type === 'income' && (f.clientName || f.category === 'Contas a Receber' || f.status === 'pending'));
  const payablesList = financials.filter(f => f.type === 'expense' && (f.supplierName || f.category === 'Fornecedores' || f.status === 'pending'));


  // --- TRANSACTION SAVING HANDLERS ---
  const handleSaveGeneralRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDescription || !formAmount) {
      alert('Por favor, preencha a descrição e o valor.');
      return;
    }

    const record: FinancialRecord = {
      id: 'f_' + Date.now(),
      type: formType,
      category: formCategory,
      description: formDescription,
      amount: parseFloat(formAmount) || 0,
      date: formDate,
      status: formStatus,
      paymentMethod: formStatus === 'paid' ? formPaymentMethod : undefined,
      userName: formResponsible || currentUser.name,
      createdAt: new Date().toISOString()
    };

    addFinancialRecord(record);
    setShowGeneralForm(false);
    
    // reset
    setFormDescription('');
    setFormAmount('');
    setFormStatus('paid');
  };

  const handleSaveReceivable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recClientName || !recAmount) {
      alert('Por favor, preencha o cliente e o valor.');
      return;
    }

    const record: FinancialRecord = {
      id: 'f_rec_' + Date.now(),
      type: 'income',
      category: recCategory,
      description: recDescription || `Conta a Receber - Cliente ${recClientName}`,
      amount: parseFloat(recAmount) || 0,
      date: recDueDate,
      dueDate: recDueDate,
      status: 'pending',
      clientName: recClientName,
      userName: currentUser.name,
      createdAt: new Date().toISOString()
    };

    addFinancialRecord(record);
    setShowReceivableForm(false);

    // reset
    setRecClientName('');
    setRecAmount('');
    setRecDescription('');
  };

  const handleSavePayable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paySupplierName || !payAmount) {
      alert('Por favor, preencha o fornecedor e o valor.');
      return;
    }

    const record: FinancialRecord = {
      id: 'f_pay_' + Date.now(),
      type: 'expense',
      category: payCategory,
      description: payDescription || `Conta a Pagar - Fornecedor ${paySupplierName}`,
      amount: parseFloat(payAmount) || 0,
      date: payDueDate,
      dueDate: payDueDate,
      status: 'pending',
      supplierName: paySupplierName,
      userName: currentUser.name,
      createdAt: new Date().toISOString()
    };

    addFinancialRecord(record);
    setShowPayableForm(false);

    // reset
    setPaySupplierName('');
    setPayAmount('');
    setPayDescription('');
  };


  // --- LIQUIDATION (REVERSED/PAID LIFE CYCLE) ---
  const handleOpenLiquidation = (rec: FinancialRecord) => {
    setLiquidationRecord(rec);
    setLiqDate(new Date().toISOString().substring(0, 10));
    setLiqPaymentMethod('Pix');
  };

  const handleConfirmLiquidation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liquidationRecord) return;

    const updated: FinancialRecord = {
      ...liquidationRecord,
      status: 'paid',
      paymentMethod: liqPaymentMethod,
      date: liqDate, // Update date to date of liquidation
      userName: currentUser.name // operator that settled the account
    };

    saveFinancialRecord(updated);
    setLiquidationRecord(null);

    // Log this important financial event
    const logMsg = liquidationRecord.type === 'income' 
      ? `Conta a Receber de ${liquidationRecord.clientName} no valor de R$ ${liquidationRecord.amount.toFixed(2)} liquidada via ${liqPaymentMethod}.`
      : `Conta a Pagar para ${liquidationRecord.supplierName} no valor de R$ ${liquidationRecord.amount.toFixed(2)} liquidada via ${liqPaymentMethod}.`;
    logAction('Liquidação de Conta', logMsg);
  };

  const handleToggleStatus = (record: FinancialRecord) => {
    const updated: FinancialRecord = {
      ...record,
      status: record.status === 'paid' ? 'pending' : 'paid',
      paymentMethod: record.status === 'pending' ? 'Pix' : undefined,
      userName: currentUser.name
    };
    saveFinancialRecord(updated);
    logAction('Status Alterado', `Transação ${record.description} alterada para ${updated.status === 'paid' ? 'Liquidado' : 'Pendente'}.`);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza de que deseja excluir este lançamento financeiro permanentemente?')) {
      deleteFinancialRecord(id);
      logAction('Exclusão de Lançamento', `Transação com ID ${id} excluída do sistema.`);
    }
  };


  // --- EXPORT ENGINES ---
  // Excel Export (.CSV formatted beautifully)
  const handleExportExcel = () => {
    const headers = [
      'Data',
      'Tipo',
      'Categoria',
      'Descrição',
      'Cliente/Fornecedor',
      'Responsável',
      'Valor (R$)',
      'Situação',
      'Forma de Pagamento'
    ];

    const rows = filteredRecords.map(r => [
      new Date(r.date + 'T12:00:00').toLocaleDateString('pt-BR'),
      r.type === 'income' ? 'Entrada' : 'Saída',
      r.category,
      r.description,
      r.type === 'income' ? (r.clientName || '-') : (r.supplierName || '-'),
      r.userName || 'Admin Principal',
      r.amount.toFixed(2),
      r.status === 'paid' ? 'Liquidado' : 'Pendente',
      r.paymentMethod || '-'
    ]);

    const csvContent = [
      headers.join(';'),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
    ].join('\r\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Fluxo_Caixa_Meu_Gestor_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  // --- CHART DATA GENERATION ---
  // Group financials by date for the last 30 days
  const last30DaysData = Array.from({ length: 30 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().substring(0, 10);
    
    const incomes = financials
      .filter(f => f.type === 'income' && f.status === 'paid' && f.date === dateStr)
      .reduce((sum, f) => sum + f.amount, 0);

    const expenses = financials
      .filter(f => f.type === 'expense' && f.status === 'paid' && f.date === dateStr)
      .reduce((sum, f) => sum + f.amount, 0);

    return {
      date: dateStr,
      label: d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      Entradas: incomes,
      Saídas: expenses,
    };
  }).reverse();

  // Group financials by month for the past 6 months
  const last6MonthsData = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const monthStr = d.toISOString().substring(0, 7); // "YYYY-MM"
    
    const incomes = financials
      .filter(f => f.type === 'income' && f.status === 'paid' && f.date.startsWith(monthStr))
      .reduce((sum, f) => sum + f.amount, 0);

    const expenses = financials
      .filter(f => f.type === 'expense' && f.status === 'paid' && f.date.startsWith(monthStr))
      .reduce((sum, f) => sum + f.amount, 0);

    return {
      month: monthStr,
      label: d.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }),
      Lucro: incomes - expenses,
      Entradas: incomes,
      Saídas: expenses,
    };
  }).reverse();

  return (
    <div className="space-y-6 animate-fadeIn pb-12" id="financeiro-module">
      
      {/* Header with quick launch buttons */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Gestão Financeira & Caixa</h1>
          <p className="text-xs text-slate-400 font-semibold mt-1">
            Controle integral do fluxo de caixa, conciliações bancárias, contas a pagar e a receber do Meu Gestor ERP V2.
          </p>
        </div>

        {/* Action Buttons Group */}
        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={() => setShowGeneralForm(true)}
            className="flex items-center gap-1 bg-slate-800 hover:bg-slate-900 text-white text-[10px] font-bold py-3 px-4.5 rounded-xl uppercase tracking-wider transition-all shadow-sm active:scale-[0.98]"
            id="btn-add-general"
          >
            <Plus className="w-3.5 h-3.5" /> Lançamento Geral
          </button>
          
          <button 
            onClick={() => setShowReceivableForm(true)}
            className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold py-3 px-4.5 rounded-xl uppercase tracking-wider transition-all shadow-sm active:scale-[0.98]"
            id="btn-add-receivable"
          >
            <ArrowUpRight className="w-3.5 h-3.5" /> Nova Receita (A Receber)
          </button>

          <button 
            onClick={() => setShowPayableForm(true)}
            className="flex items-center gap-1 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold py-3 px-4.5 rounded-xl uppercase tracking-wider transition-all shadow-sm active:scale-[0.98]"
            id="btn-add-payable"
          >
            <ArrowDownRight className="w-3.5 h-3.5" /> Nova Despesa (A Pagar)
          </button>
        </div>
      </div>

      {/* TABS SELECTOR */}
      <div className="flex border-b border-slate-200 bg-white p-1 rounded-2xl max-w-xl shadow-xs">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl text-xs font-extrabold transition-all ${activeTab === 'overview' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-450 hover:text-slate-700'}`}
        >
          <BarChart3 className="w-4 h-4" /> Resumo & Gráficos
        </button>
        <button
          onClick={() => setActiveTab('ledger')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl text-xs font-extrabold transition-all ${activeTab === 'ledger' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-450 hover:text-slate-700'}`}
        >
          <Receipt className="w-4 h-4" /> Fluxo de Caixa
        </button>
        <button
          onClick={() => setActiveTab('receivables')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl text-xs font-extrabold transition-all ${activeTab === 'receivables' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-450 hover:text-slate-700'}`}
        >
          <ArrowUpRight className="w-4 h-4" /> Contas a Receber
          {pendingReceivablesAmount > 0 && (
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('payables')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl text-xs font-extrabold transition-all ${activeTab === 'payables' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-450 hover:text-slate-700'}`}
        >
          <ArrowDownRight className="w-4 h-4" /> Contas a Pagar
          {pendingPayablesAmount > 0 && (
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
          )}
        </button>
      </div>

      {/* --- TAB CONTENT: OVERVIEW (RESUMO FINANCEIRO & GRÁFICOS) --- */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* Master Bento Grid Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            
            {/* Master Card: Saldo Atual */}
            <div className="bg-slate-900 text-white p-6 rounded-[28px] shadow-lg flex flex-col justify-between min-h-[160px]">
              <div className="flex justify-between items-start">
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Saldo Líquido em Caixa</span>
                <div className="p-2.5 bg-slate-800 rounded-xl text-emerald-400">
                  <DollarSign className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4">
                <span className="block text-2xl font-black tracking-tight">
                  R$ {currentBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] text-slate-400 font-semibold mt-1 block">Receitas pagas (-) despesas pagas</span>
              </div>
            </div>

            {/* Daily Summary: Entradas/Saídas/Lucro do Dia */}
            <div className="bg-white p-6 rounded-[28px] border border-slate-200/60 shadow-xs flex flex-col justify-between min-h-[160px]">
              <div className="flex justify-between items-start">
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Movimentação do Dia ({new Date().toLocaleDateString('pt-BR')})</span>
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <Calendar className="w-4 h-4" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4 pt-1">
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">Entradas</span>
                  <span className="text-xs font-extrabold text-emerald-600">R$ {incomeToday.toFixed(2)}</span>
                </div>
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">Saídas</span>
                  <span className="text-xs font-extrabold text-rose-600">R$ {expenseToday.toFixed(2)}</span>
                </div>
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">Lucro</span>
                  <span className={`text-xs font-black ${profitToday >= 0 ? 'text-blue-600' : 'text-rose-600'}`}>R$ {profitToday.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Monthly Summary: Entradas/Saídas/Lucro do Mês */}
            <div className="bg-white p-6 rounded-[28px] border border-slate-200/60 shadow-xs flex flex-col justify-between min-h-[160px]">
              <div className="flex justify-between items-start">
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Balancete Mensal ({new Date().toLocaleDateString('pt-BR', { month: 'long' })})</span>
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4 pt-1">
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">Entradas</span>
                  <span className="text-xs font-extrabold text-emerald-600">R$ {incomeMonth.toFixed(2)}</span>
                </div>
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">Saídas</span>
                  <span className="text-xs font-extrabold text-rose-600">R$ {expenseMonth.toFixed(2)}</span>
                </div>
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">Lucro Líquido</span>
                  <span className={`text-xs font-black ${profitMonth >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>R$ {profitMonth.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Pendencies Card */}
            <div className="bg-amber-50/10 p-6 rounded-[28px] border border-amber-200/60 shadow-xs flex flex-col justify-between min-h-[160px]">
              <div className="flex justify-between items-start">
                <span className="text-[9px] font-black uppercase tracking-widest text-amber-850">Previsões Financeiras (Aberto)</span>
                <div className="p-2.5 bg-amber-50 text-amber-700 rounded-xl">
                  <AlertCircle className="w-4 h-4" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4 pt-1">
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">A Receber</span>
                  <span className="text-xs font-extrabold text-emerald-600">R$ {pendingReceivablesAmount.toFixed(2)}</span>
                </div>
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">A Pagar</span>
                  <span className="text-xs font-extrabold text-rose-600">R$ {pendingPayablesAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>

          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            
            {/* Chart 1: Entradas x Saídas (Últimos 30 Dias) */}
            <div className="bg-white p-6 rounded-[32px] border border-slate-200/60 shadow-xs">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Entradas x Saídas</h3>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Visão consolidada do fluxo diário de entradas e saídas pagas nos últimos 30 dias.</p>
                </div>
              </div>

              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={last30DaysData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorEntradas" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorSaidas" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="label" stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <Tooltip formatter={(value: any) => [`R$ ${parseFloat(value).toFixed(2)}`]} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                    <Area type="monotone" dataKey="Entradas" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorEntradas)" />
                    <Area type="monotone" dataKey="Saídas" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorSaidas)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Evolução do Lucro Mensal (Últimos 6 Meses) */}
            <div className="bg-white p-6 rounded-[32px] border border-slate-200/60 shadow-xs">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Evolução do Lucro Líquido</h3>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Histórico comparativo do lucro real mensal auferido nos últimos 6 meses de faturamento.</p>
                </div>
              </div>

              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={last6MonthsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="label" stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <Tooltip formatter={(value: any) => [`R$ ${parseFloat(value).toFixed(2)}`]} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                    <Bar dataKey="Lucro" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={45} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* --- TAB CONTENT: LEDGER (FLUXO DE CAIXA) --- */}
      {activeTab === 'ledger' && (
        <div className="bg-white rounded-[32px] border border-slate-200/60 shadow-xs overflow-hidden animate-fadeIn">
          
          {/* Controls & Advanced Filters Grid */}
          <div className="p-5 border-b border-slate-200/60 bg-slate-50/40">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div className="flex items-center gap-1.5 text-slate-700 font-bold text-xs">
                <Filter className="w-4 h-4 text-slate-400" />
                <span>Painel de Filtros Avançados</span>
              </div>
              
              {/* Report Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowReportModal(true)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 px-3.5 rounded-xl text-[10px] uppercase tracking-wider flex items-center gap-1 shadow-xs transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" /> Relatório PDF
                </button>
                <button
                  onClick={handleExportExcel}
                  className="bg-emerald-50 hover:bg-emerald-100/60 text-emerald-700 border border-emerald-200/60 font-bold py-2 px-3.5 rounded-xl text-[10px] uppercase tracking-wider flex items-center gap-1 shadow-xs transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> Planilha Excel
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              
              {/* Filter 1: Period selector */}
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Período de Análise</label>
                <select 
                  value={periodFilter}
                  onChange={(e) => setPeriodFilter(e.target.value as any)}
                  className="w-full bg-white border border-slate-200 text-xs font-bold text-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                >
                  <option value="all">Todo Histórico</option>
                  <option value="today">Hoje</option>
                  <option value="7days">Últimos 7 dias</option>
                  <option value="30days">Últimos 30 dias</option>
                  <option value="month">Este Mês</option>
                  <option value="custom">Período Customizado</option>
                </select>
              </div>

              {/* Filter 2: Type Filter */}
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Tipo de Operação</label>
                <select 
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as any)}
                  className="w-full bg-white border border-slate-200 text-xs font-bold text-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                >
                  <option value="all">Todas as Transações</option>
                  <option value="income">Apenas Entradas (Receitas)</option>
                  <option value="expense">Apenas Saídas (Despesas)</option>
                </select>
              </div>

              {/* Filter 3: Responsible Operator Filter */}
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Usuário Responsável</label>
                <select 
                  value={userFilter}
                  onChange={(e) => setUserFilter(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-xs font-bold text-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                >
                  <option value="all">Todos os Usuários</option>
                  {users.map(u => (
                    <option key={u.id} value={u.name}>{u.name}</option>
                  ))}
                  {!users.some(u => u.name === 'Admin Principal') && (
                    <option value="Admin Principal">Admin Principal</option>
                  )}
                </select>
              </div>

              {/* Filter 4: Text Search */}
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Busca Textual</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
                  <input 
                    type="text" 
                    placeholder="Descrição, cliente, fornecedor..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-9 pr-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-850"
                  />
                </div>
              </div>

            </div>

            {/* Custom Dates Fields Row */}
            {periodFilter === 'custom' && (
              <div className="mt-4 p-4 bg-slate-100/50 rounded-2xl border border-slate-200 grid grid-cols-2 gap-4 animate-fadeIn">
                <div>
                  <label className="block text-[8px] font-bold text-slate-500 uppercase tracking-wider mb-1">Data Inicial</label>
                  <input 
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-xs font-bold py-2 px-3 rounded-lg focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[8px] font-bold text-slate-500 uppercase tracking-wider mb-1">Data Final</label>
                  <input 
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-xs font-bold py-2 px-3 rounded-lg focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Ledger Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" id="cash-flow-table">
              <thead>
                <tr className="bg-slate-50/70 text-slate-400 text-[10px] font-bold uppercase tracking-widest border-b border-slate-200/60 select-none">
                  <th className="py-4.5 px-6">Data</th>
                  <th className="py-4.5 px-6">Tipo</th>
                  <th className="py-4.5 px-6">Categoria</th>
                  <th className="py-4.5 px-6">Descrição</th>
                  <th className="py-4.5 px-6">Responsável</th>
                  <th className="py-4.5 px-6">Cliente/Fornecedor</th>
                  <th className="py-4.5 px-6 text-right">Valor</th>
                  <th className="py-4.5 px-6 text-center">Status</th>
                  <th className="py-4.5 px-6 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredRecords.map((rec) => {
                  const isIncome = rec.type === 'income';
                  const isPaid = rec.status === 'paid';

                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/15 transition-colors">
                      {/* Data */}
                      <td className="py-4 px-6 text-slate-400 font-bold whitespace-nowrap">
                        {new Date(rec.date + 'T12:00:00').toLocaleDateString('pt-BR')}
                      </td>
                      
                      {/* Tipo */}
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase ${
                          isIncome ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
                        }`}>
                          {isIncome ? 'Entrada' : 'Saída'}
                        </span>
                      </td>

                      {/* Categoria */}
                      <td className="py-4 px-6 font-bold text-slate-700 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5 text-slate-400" />
                          {rec.category}
                        </div>
                      </td>

                      {/* Descrição */}
                      <td className="py-4 px-6 font-semibold text-slate-650 max-w-[200px] truncate" title={rec.description}>
                        {rec.description}
                      </td>

                      {/* Usuário Responsável */}
                      <td className="py-4 px-6 font-semibold text-slate-500 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          {rec.userName || 'Admin Principal'}
                        </div>
                      </td>

                      {/* Cliente/Fornecedor */}
                      <td className="py-4 px-6 font-bold text-slate-850">
                        {rec.type === 'income' ? (rec.clientName || '-') : (rec.supplierName || '-')}
                      </td>

                      {/* Valor */}
                      <td className={`py-4 px-6 text-right font-extrabold text-sm whitespace-nowrap ${
                        isIncome ? 'text-emerald-600' : 'text-slate-800'
                      }`}>
                        {isIncome ? '+' : '-'} R$ {rec.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-6 text-center whitespace-nowrap">
                        <button
                          onClick={() => handleToggleStatus(rec)}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                            isPaid 
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100/50 border border-emerald-150' 
                              : 'bg-amber-50 text-amber-700 hover:bg-amber-100/50 border border-amber-150'
                          }`}
                          title="Clique para alternar situação"
                        >
                          {isPaid ? <Check className="w-3.5 h-3.5 shrink-0" /> : <X className="w-3.5 h-3.5 shrink-0" />}
                          {isPaid ? 'Liquidado' : 'Pendente'}
                        </button>
                      </td>

                      {/* Ações */}
                      <td className="py-4 px-6 text-center whitespace-nowrap">
                        <button 
                          onClick={() => handleDelete(rec.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                          title="Excluir Lançamento"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400 font-bold">
                      Nenhum lançamento encontrado para os filtros selecionados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Sum footer bar */}
          <div className="bg-slate-50/70 p-5 border-t border-slate-200/60 flex justify-between items-center text-xs font-bold text-slate-600">
            <span>Resultados Filtrados: {filteredRecords.length} lançamentos</span>
            <div className="flex gap-4">
              <span>Soma Entradas: <span className="text-emerald-600">R$ {filteredRecords.filter(f => f.type === 'income' && f.status === 'paid').reduce((sum, f) => sum + f.amount, 0).toFixed(2)}</span></span>
              <span>Soma Saídas: <span className="text-rose-600">R$ {filteredRecords.filter(f => f.type === 'expense' && f.status === 'paid').reduce((sum, f) => sum + f.amount, 0).toFixed(2)}</span></span>
            </div>
          </div>

        </div>
      )}

      {/* --- TAB CONTENT: CONTAS A RECEBER --- */}
      {activeTab === 'receivables' && (
        <div className="bg-white rounded-[32px] border border-slate-200/60 shadow-xs overflow-hidden animate-fadeIn">
          
          <div className="p-5 border-b border-slate-200/60 bg-slate-50/40 flex justify-between items-center flex-wrap gap-4">
            <div>
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Contas a Receber</h3>
              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Listagem de recebimentos, faturamentos e crediários pendentes ou liquidados de clientes.</p>
            </div>
            <button 
              onClick={() => setShowReceivableForm(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl text-[10px] uppercase tracking-wider flex items-center gap-1 transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" /> Nova Conta a Receber
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" id="receivables-table">
              <thead>
                <tr className="bg-slate-50/50 text-slate-400 text-[10px] font-bold uppercase tracking-widest border-b border-slate-200/60">
                  <th className="py-4.5 px-6">Vencimento</th>
                  <th className="py-4.5 px-6">Cliente</th>
                  <th className="py-4.5 px-6">Descrição / Motivo</th>
                  <th className="py-4.5 px-6 text-right">Valor do Título</th>
                  <th className="py-4.5 px-6 text-center">Situação</th>
                  <th className="py-4.5 px-6 text-center">Operações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {receivablesList.map((rec) => {
                  const isPending = rec.status === 'pending';
                  
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/10 transition-colors">
                      {/* Vencimento */}
                      <td className="py-4 px-6 font-bold text-slate-400 whitespace-nowrap">
                        {new Date(rec.date + 'T12:00:00').toLocaleDateString('pt-BR')}
                      </td>

                      {/* Cliente */}
                      <td className="py-4 px-6 font-black text-slate-800">
                        {rec.clientName || 'Cliente Geral / Consumidor'}
                      </td>

                      {/* Descrição */}
                      <td className="py-4 px-6 text-slate-500 font-semibold">
                        {rec.description}
                      </td>

                      {/* Valor */}
                      <td className="py-4 px-6 text-right font-extrabold text-slate-850 text-sm whitespace-nowrap">
                        R$ {rec.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </td>

                      {/* Situação */}
                      <td className="py-4 px-6 text-center whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold ${
                          isPending 
                            ? 'bg-amber-50 text-amber-700 border border-amber-100 animate-pulse' 
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                        }`}>
                          {isPending ? 'Em Aberto / Pendente' : 'Recebido / Liquidado'}
                        </span>
                      </td>

                      {/* Operações */}
                      <td className="py-4 px-6 text-center whitespace-nowrap">
                        <div className="flex justify-center items-center gap-2">
                          {isPending ? (
                            <button
                              onClick={() => handleOpenLiquidation(rec)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded-lg text-[10px] uppercase tracking-wider flex items-center gap-1 shadow-xs transition-colors"
                            >
                              <CheckCircle className="w-3.5 h-3.5" /> Receber Título
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1 py-1 px-2 bg-slate-50 border border-slate-100 rounded-lg">
                              <Check className="w-3 h-3 text-emerald-500" /> Recebido em {rec.paymentMethod || 'Pix'}
                            </span>
                          )}
                          <button 
                            onClick={() => handleDelete(rec.id)}
                            className="p-1.5 text-slate-450 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Deletar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {receivablesList.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400 font-bold">
                      Nenhuma conta a receber cadastrada no sistema.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* --- TAB CONTENT: CONTAS A PAGAR --- */}
      {activeTab === 'payables' && (
        <div className="bg-white rounded-[32px] border border-slate-200/60 shadow-xs overflow-hidden animate-fadeIn">
          
          <div className="p-5 border-b border-slate-200/60 bg-slate-50/40 flex justify-between items-center flex-wrap gap-4">
            <div>
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider">Contas a Pagar</h3>
              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Acompanhamento e quitação de compromissos com fornecedores, faturamentos de suprimentos e custos fixos.</p>
            </div>
            <button 
              onClick={() => setShowPayableForm(true)}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 px-4 rounded-xl text-[10px] uppercase tracking-wider flex items-center gap-1 transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" /> Nova Conta a Pagar
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" id="payables-table">
              <thead>
                <tr className="bg-slate-50/50 text-slate-400 text-[10px] font-bold uppercase tracking-widest border-b border-slate-200/60">
                  <th className="py-4.5 px-6">Vencimento</th>
                  <th className="py-4.5 px-6">Fornecedor</th>
                  <th className="py-4.5 px-6">Descrição / Motivo</th>
                  <th className="py-4.5 px-6 text-right">Valor do Título</th>
                  <th className="py-4.5 px-6 text-center">Situação</th>
                  <th className="py-4.5 px-6 text-center">Operações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {payablesList.map((rec) => {
                  const isPending = rec.status === 'pending';
                  
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/10 transition-colors">
                      {/* Vencimento */}
                      <td className="py-4 px-6 font-bold text-slate-400 whitespace-nowrap">
                        {new Date(rec.date + 'T12:00:00').toLocaleDateString('pt-BR')}
                      </td>

                      {/* Fornecedor */}
                      <td className="py-4 px-6 font-black text-slate-800">
                        {rec.supplierName || 'Fornecedor Geral / Prestador'}
                      </td>

                      {/* Descrição */}
                      <td className="py-4 px-6 text-slate-500 font-semibold">
                        {rec.description}
                      </td>

                      {/* Valor */}
                      <td className="py-4 px-6 text-right font-extrabold text-slate-850 text-sm whitespace-nowrap">
                        R$ {rec.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </td>

                      {/* Situação */}
                      <td className="py-4 px-6 text-center whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold ${
                          isPending 
                            ? 'bg-rose-50 text-rose-750 border border-rose-100 animate-pulse' 
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                        }`}>
                          {isPending ? 'Pendente / Aberto' : 'Pago / Liquidado'}
                        </span>
                      </td>

                      {/* Operações */}
                      <td className="py-4 px-6 text-center whitespace-nowrap">
                        <div className="flex justify-center items-center gap-2">
                          {isPending ? (
                            <button
                              onClick={() => handleOpenLiquidation(rec)}
                              className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-1.5 px-3 rounded-lg text-[10px] uppercase tracking-wider flex items-center gap-1 shadow-xs transition-colors"
                            >
                              <CheckCircle className="w-3.5 h-3.5" /> Pagar Conta
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1 py-1 px-2 bg-slate-50 border border-slate-100 rounded-lg">
                              <Check className="w-3 h-3 text-emerald-500" /> Pago via {rec.paymentMethod || 'Pix'}
                            </span>
                          )}
                          <button 
                            onClick={() => handleDelete(rec.id)}
                            className="p-1.5 text-slate-450 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Deletar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {payablesList.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400 font-bold">
                      Nenhuma conta a pagar cadastrada no sistema.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}


      {/* --- MODAL 1: LANÇAR TRANSAÇÃO GERAL --- */}
      {showGeneralForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="general-txn-modal">
          <div className="bg-white rounded-[32px] max-w-md w-full border border-slate-200/60 shadow-2xl p-7 relative">
            <button 
              onClick={() => setShowGeneralForm(false)}
              className="absolute right-5 top-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-black text-slate-800 tracking-tight">Lançar Transação Manual</h2>
            <p className="text-xs text-slate-400 font-semibold mt-1.5 mb-6">Registre receitas ou despesas gerais avulsas diretamente no livro caixa.</p>

            <form onSubmit={handleSaveGeneralRecord} className="space-y-4">
              
              {/* Type Switcher */}
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-2xl text-[10px] font-bold uppercase tracking-wider">
                <button
                  type="button"
                  onClick={() => {
                    setFormType('expense');
                    setFormCategory('Despesas Gerais');
                  }}
                  className={`py-2.5 px-3 rounded-xl text-center transition-colors ${formType === 'expense' ? 'bg-rose-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  Saída (Despesa)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormType('income');
                    setFormCategory('Serviços');
                  }}
                  className={`py-2.5 px-3 rounded-xl text-center transition-colors ${formType === 'income' ? 'bg-emerald-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  Entrada (Receita)
                </button>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Descrição / Identificação *</label>
                <input 
                  type="text" 
                  required
                  placeholder="Ex: Assinatura software fiscal"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Categoria / Centro de Custo</label>
                {formType === 'expense' ? (
                  <select 
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  >
                    <option value="Despesas Gerais">Despesas Gerais</option>
                    <option value="Aluguel">Aluguel</option>
                    <option value="Luz/Energia">Luz/Energia</option>
                    <option value="Fornecedores">Fornecedores</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Impostos">Impostos</option>
                    <option value="Pessoal / Salários">Pessoal / Salários</option>
                  </select>
                ) : (
                  <select 
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  >
                    <option value="Serviços">Serviços</option>
                    <option value="Vendas Extras">Vendas Extras</option>
                    <option value="Outras Receitas">Outras Receitas</option>
                  </select>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Amount */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Valor (R$) *</label>
                  <input 
                    type="number" 
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>

                {/* Date */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Data Lançamento</label>
                  <input 
                    type="date" 
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* Status Paid/Pending */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60 space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500">Transação já liquidada / paga?</span>
                  <input 
                    type="checkbox" 
                    checked={formStatus === 'paid'}
                    onChange={(e) => setFormStatus(e.target.checked ? 'paid' : 'pending')}
                    className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500 cursor-pointer"
                  />
                </div>

                {formStatus === 'paid' && (
                  <div className="space-y-1.5 animate-fadeIn">
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Meio de Pagamento</label>
                    <select 
                      value={formPaymentMethod}
                      onChange={(e) => setFormPaymentMethod(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-2.5 text-xs text-slate-750 font-semibold focus:outline-none"
                    >
                      <option value="Pix">Pix</option>
                      <option value="Dinheiro">Dinheiro</option>
                      <option value="Cartão de Crédito">Cartão de Crédito</option>
                      <option value="Cartão de Débito">Cartão de Débito</option>
                      <option value="Transferência">Transferência Bancária</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Form Actions */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowGeneralForm(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-5 rounded-xl text-[11px] uppercase tracking-wider transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl text-[11px] uppercase tracking-wider transition-colors shadow-md"
                >
                  Confirmar Lançamento
                </button>
              </div>

            </form>
          </div>
        </div>
      )}


      {/* --- MODAL 2: NOVA CONTA A RECEBER --- */}
      {showReceivableForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="receivable-modal">
          <div className="bg-white rounded-[32px] max-w-md w-full border border-slate-200/60 shadow-2xl p-7 relative">
            <button 
              onClick={() => setShowReceivableForm(false)}
              className="absolute right-5 top-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-black text-slate-800 tracking-tight">Nova Conta a Receber</h2>
            <p className="text-xs text-slate-400 font-semibold mt-1.5 mb-6">Registre um faturamento pendente ou crediário concedido para controle de entrada futura.</p>

            <form onSubmit={handleSaveReceivable} className="space-y-4">
              
              {/* Client Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Cliente Titular *</label>
                <input 
                  type="text" 
                  required
                  placeholder="Nome do cliente (ex: João de Souza)"
                  value={recClientName}
                  onChange={(e) => setRecClientName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>

              {/* Amount & Due Date */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Valor do Título (R$) *</label>
                  <input 
                    type="number" 
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={recAmount}
                    onChange={(e) => setRecAmount(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-semibold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Data de Vencimento *</label>
                  <input 
                    type="date" 
                    required
                    value={recDueDate}
                    onChange={(e) => setRecDueDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-800 font-semibold focus:outline-none"
                  />
                </div>
              </div>

              {/* Category select */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Categoria</label>
                <select 
                  value={recCategory}
                  onChange={(e) => setRecCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2"
                >
                  <option value="Contas a Receber">Contas a Receber</option>
                  <option value="Vendas Extras">Vendas Extras</option>
                  <option value="Outras Receitas">Outras Receitas</option>
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Descrição / Justificativa</label>
                <textarea 
                  placeholder="Ex: Faturamento referente a entrega especial"
                  value={recDescription}
                  onChange={(e) => setRecDescription(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2"
                />
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowReceivableForm(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-5 rounded-xl text-[11px] uppercase tracking-wider"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-6 rounded-xl text-[11px] uppercase tracking-wider shadow-md"
                >
                  Gerar Conta a Receber
                </button>
              </div>

            </form>
          </div>
        </div>
      )}


      {/* --- MODAL 3: NOVA CONTA A PAGAR --- */}
      {showPayableForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="payable-modal">
          <div className="bg-white rounded-[32px] max-w-md w-full border border-slate-200/60 shadow-2xl p-7 relative">
            <button 
              onClick={() => setShowPayableForm(false)}
              className="absolute right-5 top-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-black text-slate-800 tracking-tight">Nova Conta a Pagar</h2>
            <p className="text-xs text-slate-400 font-semibold mt-1.5 mb-6">Registre um boleto, compra a prazo com fornecedores ou tributo fiscal a ser liquidado.</p>

            <form onSubmit={handleSavePayable} className="space-y-4">
              
              {/* Supplier Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Fornecedor Credor *</label>
                <input 
                  type="text" 
                  required
                  placeholder="Nome do fornecedor (ex: Ambev S.A.)"
                  value={paySupplierName}
                  onChange={(e) => setPaySupplierName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2"
                />
              </div>

              {/* Amount & Due Date */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Valor do Título (R$) *</label>
                  <input 
                    type="number" 
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-semibold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Data de Vencimento *</label>
                  <input 
                    type="date" 
                    required
                    value={payDueDate}
                    onChange={(e) => setPayDueDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-800 font-semibold focus:outline-none"
                  />
                </div>
              </div>

              {/* Category select */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Categoria</label>
                <select 
                  value={payCategory}
                  onChange={(e) => setPayCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2"
                >
                  <option value="Fornecedores">Fornecedores</option>
                  <option value="Despesas Gerais">Despesas Gerais</option>
                  <option value="Impostos">Impostos</option>
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Descrição / Justificativa</label>
                <textarea 
                  placeholder="Ex: Fatura referente a compra de fardo de bebidas"
                  value={payDescription}
                  onChange={(e) => setPayDescription(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-semibold focus:outline-none"
                />
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowPayableForm(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-5 rounded-xl text-[11px] uppercase tracking-wider"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 px-6 rounded-xl text-[11px] uppercase tracking-wider shadow-md"
                >
                  Gerar Conta a Pagar
                </button>
              </div>

            </form>
          </div>
        </div>
      )}


      {/* --- MODAL 4: LIQUIDAR / CONFIRMAR LIQUIDAÇÃO DE CONTA --- */}
      {liquidationRecord && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="liquidation-modal">
          <div className="bg-white rounded-[32px] max-w-sm w-full border border-slate-200/60 shadow-2xl p-7 relative">
            <button 
              onClick={() => setLiquidationRecord(null)}
              className="absolute right-5 top-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-base font-black text-slate-800 tracking-tight">Confirmar Liquidação / Baixa</h2>
            <p className="text-xs text-slate-400 font-semibold mt-1 mb-4">
              Confirme o recebimento ou pagamento referente à transação:
            </p>

            <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200 mb-4 space-y-2">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Detalhamento do Título</p>
              <p className="text-xs text-slate-700 font-black">{liquidationRecord.description}</p>
              <p className="text-base font-extrabold text-slate-850">
                R$ {liquidationRecord.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
              <p className="text-[10px] text-slate-450 font-semibold">
                Credor/Devedor: <strong className="text-slate-700">{liquidationRecord.type === 'income' ? liquidationRecord.clientName : liquidationRecord.supplierName}</strong>
              </p>
            </div>

            <form onSubmit={handleConfirmLiquidation} className="space-y-4">
              
              {/* Liquidation Payment Method */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Meio de Pagamento utilizado *</label>
                <select 
                  value={liqPaymentMethod}
                  onChange={(e) => setLiqPaymentMethod(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-800 font-bold focus:outline-none"
                >
                  <option value="Pix">Pix</option>
                  <option value="Dinheiro">Dinheiro</option>
                  <option value="Cartão de Crédito">Cartão de Crédito</option>
                  <option value="Cartão de Débito">Cartão de Débito</option>
                  <option value="Transferência">Transferência Bancária</option>
                  <option value="Boleto">Boleto Bancário</option>
                </select>
              </div>

              {/* Liquidation Date */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Data da Baixa / Liquidação *</label>
                <input 
                  type="date" 
                  required
                  value={liqDate}
                  onChange={(e) => setLiqDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-800 font-semibold focus:outline-none"
                />
              </div>

              {/* Actions */}
              <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setLiquidationRecord(null)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 px-4 rounded-xl text-[10px] uppercase tracking-wider"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={`font-bold py-2 px-5 rounded-xl text-[10px] uppercase tracking-wider text-white ${
                    liquidationRecord.type === 'income' 
                      ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/10' 
                      : 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/10'
                  } transition-all shadow-md`}
                >
                  {liquidationRecord.type === 'income' ? 'Confirmar Recebimento' : 'Confirmar Pagamento'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}


      {/* --- MODAL 5: RELATÓRIO PDF EM FORMATO DE IMPRESSÃO --- */}
      {showReportModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto" id="report-modal">
          <div className="bg-white rounded-[32px] max-w-4xl w-full border border-slate-200/60 shadow-2xl p-8 relative my-8 flex flex-col">
            
            {/* Close */}
            <button 
              onClick={() => setShowReportModal(false)}
              className="absolute right-6 top-6 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all print:hidden"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Print trigger */}
            <div className="mb-6 flex justify-end gap-2 print:hidden">
              <button
                onClick={() => window.print()}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl text-[11px] uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-blue-600/10"
              >
                <Printer className="w-4 h-4" /> Disparar Impressão PDF
              </button>
            </div>

            {/* Printable Area Wrapper */}
            <div id="print-report-container" className="space-y-6 text-slate-800 p-4">
              
              {/* Header */}
              <div className="flex justify-between items-start border-b-2 border-slate-200 pb-5">
                <div>
                  <h1 className="text-xl font-black text-slate-900 tracking-tight">Meu Gestor ERP V2</h1>
                  <p className="text-xs text-slate-400 font-bold mt-0.5 uppercase tracking-widest">Relatório Analítico de Fluxo Financeiro</p>
                  <p className="text-[10px] text-slate-400 font-semibold mt-1">Data de Emissão: {new Date().toLocaleString('pt-BR')}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] bg-slate-100 border border-slate-250 py-1.5 px-3 rounded-lg font-bold text-slate-600 uppercase tracking-wider">
                    CONFIDENCIAL
                  </span>
                </div>
              </div>

              {/* Filters Details */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-4 gap-4 text-xs font-semibold text-slate-600">
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Período de Análise</span>
                  <span>{periodFilter === 'all' ? 'Completo' : periodFilter === 'today' ? 'Hoje' : periodFilter === '7days' ? 'Últimos 7 dias' : periodFilter === '30days' ? 'Últimos 30 dias' : periodFilter === 'month' ? 'Este Mês' : 'Personalizado'}</span>
                </div>
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Tipo</span>
                  <span className="capitalize">{typeFilter === 'all' ? 'Entradas e Saídas' : typeFilter}</span>
                </div>
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Responsável</span>
                  <span>{userFilter === 'all' ? 'Todos os Usuários' : userFilter}</span>
                </div>
                <div>
                  <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Meio de Emissão</span>
                  <span>Lançamento ERP</span>
                </div>
              </div>

              {/* Mini KPIs Block */}
              <div className="grid grid-cols-3 gap-4">
                <div className="border border-slate-200 p-4 rounded-xl text-center">
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total de Entradas</span>
                  <span className="text-base font-black text-emerald-600">
                    R$ {filteredRecords.filter(f => f.type === 'income' && f.status === 'paid').reduce((sum, f) => sum + f.amount, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="border border-slate-200 p-4 rounded-xl text-center">
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total de Saídas</span>
                  <span className="text-base font-black text-rose-600">
                    R$ {filteredRecords.filter(f => f.type === 'expense' && f.status === 'paid').reduce((sum, f) => sum + f.amount, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="border border-slate-200 p-4 rounded-xl text-slate-900 bg-slate-50 text-center">
                  <span className="block text-[9px] font-bold text-slate-450 uppercase tracking-wider mb-1">Resultado Líquido</span>
                  <span className={`text-base font-black ${
                    filteredRecords.filter(f => f.type === 'income' && f.status === 'paid').reduce((sum, f) => sum + f.amount, 0) - 
                    filteredRecords.filter(f => f.type === 'expense' && f.status === 'paid').reduce((sum, f) => sum + f.amount, 0) >= 0 
                      ? 'text-blue-600' : 'text-rose-600'
                  }`}>
                    R$ {(
                      filteredRecords.filter(f => f.type === 'income' && f.status === 'paid').reduce((sum, f) => sum + f.amount, 0) - 
                      filteredRecords.filter(f => f.type === 'expense' && f.status === 'paid').reduce((sum, f) => sum + f.amount, 0)
                    ).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Records List Table */}
              <table className="w-full text-left border-collapse border border-slate-200 text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 font-extrabold uppercase text-[9px] tracking-wider border-b border-slate-200">
                    <th className="p-3">Data</th>
                    <th className="p-3">Tipo</th>
                    <th className="p-3">Categoria</th>
                    <th className="p-3">Descrição</th>
                    <th className="p-3">Responsável</th>
                    <th className="p-3 text-right">Valor</th>
                    <th className="p-3 text-center">Situação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-750">
                  {filteredRecords.map(r => (
                    <tr key={r.id}>
                      <td className="p-3 whitespace-nowrap">{new Date(r.date + 'T12:00:00').toLocaleDateString('pt-BR')}</td>
                      <td className="p-3 whitespace-nowrap font-bold uppercase">{r.type === 'income' ? 'Entrada' : 'Saída'}</td>
                      <td className="p-3 font-semibold">{r.category}</td>
                      <td className="p-3">{r.description}</td>
                      <td className="p-3 font-semibold">{r.userName || 'Admin'}</td>
                      <td className="p-3 text-right font-bold whitespace-nowrap">R$ {r.amount.toFixed(2)}</td>
                      <td className="p-3 text-center whitespace-nowrap font-bold">{r.status === 'paid' ? 'Liquidado' : 'Pendente'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Signature lines for auditing */}
              <div className="pt-12 grid grid-cols-2 gap-12 text-center text-xs text-slate-500 font-semibold">
                <div className="border-t border-slate-300 pt-3">
                  <p>Responsável Emissor</p>
                  <p className="font-bold text-slate-700 mt-1">{currentUser.name || 'Admin Principal'}</p>
                </div>
                <div className="border-t border-slate-300 pt-3">
                  <p>Assinatura Auditoria / Supervisão</p>
                  <p className="italic text-slate-400 mt-1">Conforme vistoria interna</p>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
