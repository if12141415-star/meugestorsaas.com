/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useDb } from '../../hooks/useDb';
import { Client, Sale } from '../../types';
import { 
  User, Search, Plus, Edit, Trash2, Mail, Phone, 
  MapPin, ShoppingBag, Calendar, Check, X, CreditCard,
  Star, MessageSquare, AlertCircle, TrendingUp, Clock, FileText, ChevronRight
} from 'lucide-react';

export function ClientesModule() {
  const { getClients, saveClient, deleteClient, getSales } = useDb();
  const clients = getClients();
  const allSales = getSales();

  // Search filter
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [vipFilter, setVipFilter] = useState<'all' | 'vip' | 'regular'>('all');

  // Form Modal state
  const [showForm, setShowForm] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  // History Drawer state
  const [selectedHistoryClient, setSelectedHistoryClient] = useState<Client | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [document, setDocument] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsApp, setWhatsApp] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [cep, setCep] = useState('');
  const [observations, setObservations] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [isVip, setIsVip] = useState(false);

  // Form errors
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  const handleOpenNew = () => {
    setEditingClient(null);
    setName('');
    setDocument('');
    setEmail('');
    setPhone('');
    setWhatsApp('');
    setAddress('');
    setCity('');
    setState('');
    setCep('');
    setObservations('');
    setStatus('active');
    setIsVip(false);
    setFormErrors({});
    setShowForm(true);
  };

  const handleOpenEdit = (client: Client, e?: React.MouseEvent) => {
    if (e) e.stopPropagation(); // prevent opening details drawer
    setEditingClient(client);
    setName(client.name || '');
    setDocument(client.document || '');
    setEmail(client.email || '');
    setPhone(client.phone || '');
    setWhatsApp(client.whatsApp || '');
    setAddress(client.address || '');
    setCity(client.city || '');
    setState(client.state || '');
    setCep(client.cep || '');
    setObservations(client.observations || '');
    setStatus(client.status || 'active');
    setIsVip(client.isVip || false);
    setFormErrors({});
    setShowForm(true);
  };

  // CPF/CNPJ mask and validation simple helper
  const validateForm = () => {
    const errors: { [key: string]: string } = {};
    if (!name.trim()) errors.name = 'Nome completo é obrigatório';
    if (!document.trim()) errors.document = 'CPF ou CNPJ é obrigatório';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const client: Client = {
      id: editingClient ? editingClient.id : 'c_' + Date.now(),
      name: name.trim(),
      document: document.trim(),
      email: email.trim(),
      phone: phone.trim(),
      whatsApp: whatsApp.trim(),
      address: address.trim(),
      city: city.trim(),
      state,
      cep: cep.trim(),
      observations: observations.trim(),
      status,
      isVip,
      totalSpent: editingClient ? editingClient.totalSpent : 0,
      lastPurchaseDate: editingClient ? editingClient.lastPurchaseDate : undefined,
      createdAt: editingClient ? editingClient.createdAt : new Date().toISOString()
    };

    saveClient(client);
    setShowForm(false);
  };

  const handleDelete = (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent opening details drawer
    if (window.confirm(`Deseja realmente excluir permanentemente o cliente "${name}"? Esta ação não poderá ser desfeita.`)) {
      deleteClient(id);
      if (selectedHistoryClient?.id === id) {
        setSelectedHistoryClient(null);
      }
    }
  };

  const handleOpenHistory = (client: Client, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedHistoryClient(client);
  };

  // Filter application (Searches by Name, Document, Phone or WhatsApp)
  const filteredList = clients.filter(c => {
    const matchesSearch = 
      c.name.toLowerCase().includes(search.toLowerCase()) || 
      (c.document && c.document.includes(search)) ||
      (c.phone && c.phone.includes(search)) ||
      (c.whatsApp && c.whatsApp.includes(search)) ||
      (c.email && c.email.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'active' && (c.status === 'active' || c.status === undefined)) ||
      (statusFilter === 'inactive' && c.status === 'inactive');

    const matchesVip = 
      vipFilter === 'all' || 
      (vipFilter === 'vip' && c.isVip === true) ||
      (vipFilter === 'regular' && !c.isVip);

    return matchesSearch && matchesStatus && matchesVip;
  });

  // Calculate high-level stats
  const totalClients = clients.length;
  const activeClients = clients.filter(c => c.status === 'active' || c.status === undefined).length;
  const inactiveClients = totalClients - activeClients;
  const vipClients = clients.filter(c => c.isVip).length;
  
  // Total purchases by clients
  const totalSpentAll = clients.reduce((sum, c) => sum + (c.totalSpent || 0), 0);
  const clientsWithPurchases = clients.filter(c => (c.totalSpent || 0) > 0).length;
  const averageTicket = clientsWithPurchases > 0 ? totalSpentAll / clientsWithPurchases : 0;

  // Find sales for selected history client
  const clientSales = selectedHistoryClient 
    ? allSales.filter(s => s.clientId === selectedHistoryClient.id)
    : [];

  // Helper for BR states dropdown
  const brazilianStates = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 
    'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
  ];

  return (
    <div className="space-y-6 animate-fadeIn" id="clientes-module">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <User className="w-6 h-6 text-blue-600" />
            Gestão de Clientes
          </h1>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Cadastre clientes, filtre por situação, analise o histórico de vendas do PDV e identifique clientes VIP.
          </p>
        </div>
        <button 
          onClick={handleOpenNew}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold py-3 px-5 rounded-2xl shadow-md shadow-blue-600/10 hover:shadow-lg hover:shadow-blue-600/15 transition-all active:scale-[0.98] uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" /> Cadastrar Cliente
        </button>
      </div>

      {/* Stats Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Total Clientes */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/60 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
            <User className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Total de Clientes</span>
            <span className="text-xl font-extrabold text-slate-800 mt-0.5 block truncate">
              {totalClients} cadastrados
            </span>
            <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">
              {activeClients} ativos • {inactiveClients} inativos
            </span>
          </div>
        </div>

        {/* Clientes VIP */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/60 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-500 rounded-2xl">
            <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Fidelidade VIP</span>
            <span className="text-xl font-extrabold text-slate-800 mt-0.5 block truncate">
              {vipClients} Clientes VIP
            </span>
            <span className="text-[9px] text-amber-600 font-bold block mt-0.5">
              ★ Tratamento especial ativo
            </span>
          </div>
        </div>

        {/* Total Faturamento */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/60 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Consumo Acumulado</span>
            <span className="text-xl font-extrabold text-slate-800 mt-0.5 block truncate">
              R$ {totalSpentAll.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">
              {clientsWithPurchases} clientes com compras
            </span>
          </div>
        </div>

        {/* Ticket Médio */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/60 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <CreditCard className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Ticket Médio p/ Cliente</span>
            <span className="text-xl font-extrabold text-slate-800 mt-0.5 block truncate">
              R$ {averageTicket.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">
              Calculado sobre compradores
            </span>
          </div>
        </div>

      </div>

      {/* Directory Section */}
      <div className="bg-white rounded-[24px] border border-slate-200/60 shadow-xs overflow-hidden">
        
        {/* Search & Filter Bar */}
        <div className="p-5 border-b border-slate-100 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between bg-slate-50/40">
          
          {/* Search Input */}
          <div className="relative max-w-md w-full shrink-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Pesquisar por nome, CPF/CNPJ ou telefone..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl py-2.5 pl-10 pr-4 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
            {search && (
              <button 
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 font-bold text-xs"
              >
                Limpar
              </button>
            )}
          </div>

          {/* Filter Badges / Dropdowns */}
          <div className="flex flex-wrap items-center gap-3">
            
            {/* VIP Filter */}
            <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1">
              <button
                onClick={() => setVipFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${vipFilter === 'all' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                Todos
              </button>
              <button
                onClick={() => setVipFilter('vip')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1 ${vipFilter === 'vip' ? 'bg-amber-500 text-white' : 'text-amber-600 hover:bg-amber-50'}`}
              >
                <Star className="w-3 h-3 fill-current" /> VIP
              </button>
              <button
                onClick={() => setVipFilter('regular')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${vipFilter === 'regular' ? 'bg-slate-950 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                Padrão
              </button>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${statusFilter === 'all' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                Situação: Todos
              </button>
              <button
                onClick={() => setStatusFilter('active')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${statusFilter === 'active' ? 'bg-emerald-600 text-white' : 'text-emerald-600 hover:bg-emerald-50'}`}
              >
                Ativos
              </button>
              <button
                onClick={() => setStatusFilter('inactive')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${statusFilter === 'inactive' ? 'bg-rose-600 text-white' : 'text-rose-600 hover:bg-rose-50'}`}
              >
                Inativos
              </button>
            </div>

          </div>
        </div>

        {/* Client Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-[10px] font-bold uppercase tracking-widest border-b border-slate-200/60">
                <th className="py-4.5 px-6">Cliente / CPF / CNPJ</th>
                <th className="py-4.5 px-6">Contato</th>
                <th className="py-4.5 px-6">Localidade</th>
                <th className="py-4.5 px-6 text-right">Total Comprado</th>
                <th className="py-4.5 px-6 text-center">Última Compra</th>
                <th className="py-4.5 px-6 text-center">Situação</th>
                <th className="py-4.5 px-6 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredList.map((cli) => {
                const isClientActive = cli.status !== 'inactive';
                const hasSpent = (cli.totalSpent || 0) > 0;
                
                return (
                  <tr 
                    key={cli.id} 
                    onClick={() => setSelectedHistoryClient(cli)}
                    className="hover:bg-slate-50/50 transition-colors cursor-pointer group"
                  >
                    {/* Name and Document */}
                    <td className="py-4.5 px-6">
                      <div className="flex items-center gap-2">
                        <div className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors flex items-center gap-1.5">
                          {cli.name}
                          {cli.isVip && (
                            <span className="inline-flex items-center gap-0.5 bg-amber-100 text-amber-800 text-[9px] font-extrabold px-1.5 py-0.5 rounded-md uppercase tracking-wider" title="Cliente VIP">
                              <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" /> VIP
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="text-[9px] text-slate-400 font-bold block mt-1">
                        DOC: <span className="font-mono text-slate-500">{cli.document}</span>
                      </span>
                    </td>

                    {/* Contact Badges */}
                    <td className="py-4.5 px-6 space-y-1.5" onClick={(e) => e.stopPropagation()}>
                      {cli.email && (
                        <div className="flex items-center gap-1.5 text-slate-500 font-semibold" title={cli.email}>
                          <Mail className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                          <span className="max-w-[150px] truncate">{cli.email}</span>
                        </div>
                      )}
                      {(cli.phone || cli.whatsApp) && (
                        <div className="flex items-center gap-3">
                          {cli.phone && (
                            <div className="flex items-center gap-1 text-slate-500 font-semibold">
                              <Phone className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                              <span>{cli.phone}</span>
                            </div>
                          )}
                          {cli.whatsApp && (
                            <a 
                              href={`https://wa.me/${cli.whatsApp.replace(/\D/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-bold bg-emerald-50 hover:bg-emerald-100/70 px-1.5 py-0.5 rounded-md transition-colors"
                              title="Chamar no WhatsApp"
                            >
                              <MessageSquare className="w-3 h-3 fill-emerald-600/10" /> WhatsApp
                            </a>
                          )}
                        </div>
                      )}
                      {!cli.email && !cli.phone && !cli.whatsApp && (
                        <span className="text-slate-300 font-medium italic">Sem contatos</span>
                      )}
                    </td>

                    {/* Location */}
                    <td className="py-4.5 px-6">
                      {cli.city || cli.state ? (
                        <div>
                          <div className="flex items-center gap-1 text-slate-600 font-bold">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{cli.city || 'Cidade N/D'}{cli.state ? `, ${cli.state}` : ''}</span>
                          </div>
                          {cli.cep && (
                            <span className="text-[9px] text-slate-400 font-semibold block mt-0.5 ml-5">
                              CEP: {cli.cep}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-300 font-medium">N/D</span>
                      )}
                    </td>

                    {/* Total Purchased */}
                    <td className="py-4.5 px-6 text-right font-extrabold text-slate-800">
                      R$ {(cli.totalSpent || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>

                    {/* Last Purchase Date */}
                    <td className="py-4.5 px-6 text-center">
                      {cli.lastPurchaseDate ? (
                        <div className="inline-flex items-center gap-1.5 text-slate-600 font-bold">
                          <Calendar className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span>{new Date(cli.lastPurchaseDate).toLocaleDateString('pt-BR')}</span>
                        </div>
                      ) : (
                        <span className="text-slate-300 font-medium">Nenhuma compra</span>
                      )}
                    </td>

                    {/* Active/Inactive status */}
                    <td className="py-4.5 px-6 text-center">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                        isClientActive 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100/50' 
                          : 'bg-rose-50 text-rose-700 border border-rose-100/50'
                      }`}>
                        {isClientActive ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>

                    {/* Action buttons */}
                    <td className="py-4.5 px-6 text-center" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-center gap-1">
                        <button 
                          onClick={(e) => handleOpenHistory(cli, e)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                          title="Histórico de Compras"
                        >
                          <ShoppingBag className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={(e) => handleOpenEdit(cli, e)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                          title="Editar Cadastro"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={(e) => handleDelete(cli.id, cli.name, e)}
                          className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                          title="Excluir Cliente"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              
              {filteredList.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-400 font-bold bg-slate-50/20">
                    <div className="max-w-md mx-auto flex flex-col items-center justify-center p-6">
                      <AlertCircle className="w-8 h-8 text-slate-300 mb-2" />
                      <p className="text-sm text-slate-500">Nenhum cliente correspondente encontrado</p>
                      <p className="text-xs text-slate-400 font-medium mt-1">Experimente alterar os filtros de VIP, Situação ou limpar sua busca.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* NEW/EDIT CLIENT MODAL */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="client-form-modal">
          <div className="bg-white rounded-[24px] max-w-2xl w-full border border-slate-200/60 shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            
            {/* Close Button */}
            <button 
              onClick={() => setShowForm(false)}
              className="absolute right-5 top-5 p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Title */}
            <div className="mb-6">
              <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">
                {editingClient ? 'Módulo Clientes • Edição' : 'Módulo Clientes • Novo Cadastro'}
              </span>
              <h2 className="text-lg font-black text-slate-800 tracking-tight mt-1">
                {editingClient ? 'Atualizar Dados do Cliente' : 'Cadastrar Novo Cliente'}
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-1">
                Forneça as informações necessárias para manter o cadastro em conformidade com o PDV e os relatórios.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveClient} className="space-y-5">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Full Name */}
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Nome Completo *</label>
                  <input 
                    type="text" 
                    placeholder="Ex: João da Silva Santos"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`w-full bg-slate-50 border ${formErrors.name ? 'border-rose-300 focus:ring-rose-200' : 'border-slate-200 focus:ring-blue-200'} rounded-2xl py-2.5 px-4 text-xs text-slate-800 font-bold focus:outline-none focus:ring-4 focus:bg-white transition-all`}
                  />
                  {formErrors.name && (
                    <span className="text-rose-500 text-[10px] font-semibold mt-1 block">{formErrors.name}</span>
                  )}
                </div>

                {/* CPF or CNPJ */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">CPF ou CNPJ *</label>
                  <input 
                    type="text" 
                    placeholder="Ex: 123.456.789-00 ou 12.345.678/0001-90"
                    value={document}
                    onChange={(e) => setDocument(e.target.value)}
                    className={`w-full bg-slate-50 border ${formErrors.document ? 'border-rose-300 focus:ring-rose-200' : 'border-slate-200 focus:ring-blue-200'} rounded-2xl py-2.5 px-4 text-xs text-slate-800 font-bold focus:outline-none focus:ring-4 focus:bg-white transition-all`}
                  />
                  {formErrors.document && (
                    <span className="text-rose-500 text-[10px] font-semibold mt-1 block">{formErrors.document}</span>
                  )}
                </div>

                {/* E-mail */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">E-mail</label>
                  <input 
                    type="email" 
                    placeholder="Ex: joao@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-4 text-xs text-slate-800 font-bold focus:outline-none focus:ring-4 focus:ring-blue-200 focus:bg-white transition-all"
                  />
                </div>

                {/* Telephone */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Telefone Comercial/Residencial</label>
                  <input 
                    type="text" 
                    placeholder="Ex: (11) 98765-4321"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-4 text-xs text-slate-800 font-bold focus:outline-none focus:ring-4 focus:ring-blue-200 focus:bg-white transition-all"
                  />
                </div>

                {/* WhatsApp */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">WhatsApp</label>
                    {phone && !whatsApp && (
                      <button 
                        type="button" 
                        onClick={() => setWhatsApp(phone)}
                        className="text-[9px] font-bold text-blue-600 hover:text-blue-700 hover:underline"
                      >
                        Copiar do Telefone
                      </button>
                    )}
                  </div>
                  <input 
                    type="text" 
                    placeholder="Ex: (11) 98765-4321"
                    value={whatsApp}
                    onChange={(e) => setWhatsApp(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-4 text-xs text-slate-800 font-bold focus:outline-none focus:ring-4 focus:ring-blue-200 focus:bg-white transition-all"
                  />
                </div>

                {/* CEP */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">CEP</label>
                  <input 
                    type="text" 
                    placeholder="Ex: 01311-300"
                    value={cep}
                    onChange={(e) => setCep(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-4 text-xs text-slate-800 font-bold focus:outline-none focus:ring-4 focus:ring-blue-200 focus:bg-white transition-all"
                  />
                </div>

                {/* Address */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Endereço Residencial (Rua, Nº, Bairro)</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Av. Paulista, 2000 - Ap 42"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-4 text-xs text-slate-800 font-bold focus:outline-none focus:ring-4 focus:ring-blue-200 focus:bg-white transition-all"
                  />
                </div>

                {/* City */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Cidade</label>
                  <input 
                    type="text" 
                    placeholder="Ex: São Paulo"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-4 text-xs text-slate-800 font-bold focus:outline-none focus:ring-4 focus:ring-blue-200 focus:bg-white transition-all"
                  />
                </div>

                {/* State */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Estado (UF)</label>
                  <select 
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-4 text-xs text-slate-800 font-bold focus:outline-none focus:ring-4 focus:ring-blue-200 focus:bg-white transition-all"
                  >
                    <option value="">Selecione...</option>
                    {brazilianStates.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                {/* VIP / Active Config */}
                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 mt-2">
                  {/* Status Situation */}
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Situação Cadastral</span>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                        <input 
                          type="radio" 
                          name="status" 
                          value="active" 
                          checked={status === 'active'}
                          onChange={() => setStatus('active')}
                          className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                        />
                        Ativo
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                        <input 
                          type="radio" 
                          name="status" 
                          value="inactive" 
                          checked={status === 'inactive'}
                          onChange={() => setStatus('inactive')}
                          className="w-4 h-4 text-rose-600 focus:ring-rose-500"
                        />
                        Inativo
                      </label>
                    </div>
                  </div>

                  {/* VIP Toggle */}
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Fidelização ERP</span>
                    <label className="flex items-center gap-2.5 cursor-pointer text-xs font-extrabold text-slate-800 bg-white border border-slate-200 hover:border-amber-400 p-2 rounded-xl transition-all select-none">
                      <input 
                        type="checkbox" 
                        checked={isVip}
                        onChange={(e) => setIsVip(e.target.checked)}
                        className="w-4 h-4 text-amber-500 focus:ring-amber-400 rounded-sm"
                      />
                      <span className="flex items-center gap-1 text-amber-700">
                        <Star className={`w-3.5 h-3.5 ${isVip ? 'fill-amber-400 text-amber-500' : 'text-slate-400'}`} />
                        Cliente VIP (Destaque & Campanhas)
                      </span>
                    </label>
                  </div>
                </div>

                {/* Observations */}
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Observações Internas</label>
                  <textarea 
                    placeholder="Insira detalhes como preferências de compra, restrições cadastrais, termos negociados..."
                    value={observations}
                    onChange={(e) => setObservations(e.target.value)}
                    rows={3}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-4 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-4 focus:ring-blue-200 focus:bg-white transition-all resize-none"
                  />
                </div>

              </div>

              {/* Form Buttons */}
              <div className="pt-5 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-5 rounded-2xl text-[11px] uppercase tracking-wider transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-2xl text-[11px] uppercase tracking-wider transition-colors shadow-md shadow-blue-600/10"
                >
                  {editingClient ? 'Salvar Alterações' : 'Confirmar Cadastro'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* CLIENT DETAILS & TIMELINE DRAWER */}
      {selectedHistoryClient && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex justify-end z-50 animate-fadeIn" id="client-history-drawer" onClick={() => setSelectedHistoryClient(null)}>
          <div 
            className="bg-white max-w-lg w-full h-full shadow-2xl flex flex-col relative animate-slideLeft border-l border-slate-200/60" 
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="p-6 border-b border-slate-150 flex items-center justify-between bg-slate-50/50">
              <div>
                <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest">Visualização Geral</span>
                <h2 className="text-base font-black text-slate-800 tracking-tight mt-0.5">Perfil & Histórico de Compras</h2>
              </div>
              <button 
                onClick={() => setSelectedHistoryClient(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Profile Card Summary */}
              <div className="bg-slate-50 border border-slate-150 p-5 rounded-[20px] space-y-4">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-black text-slate-800">{selectedHistoryClient.name}</h3>
                      {selectedHistoryClient.isVip && (
                        <span className="bg-amber-100 text-amber-800 text-[8px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-wider flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" /> VIP
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                      CPF/CNPJ: <span className="font-mono text-slate-700">{selectedHistoryClient.document}</span>
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                    selectedHistoryClient.status !== 'inactive' 
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200/30' 
                      : 'bg-rose-100 text-rose-800 border border-rose-200/30'
                  }`}>
                    {selectedHistoryClient.status !== 'inactive' ? 'Ativo' : 'Inativo'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs pt-3 border-t border-slate-200/60">
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Contatos</span>
                    <span className="text-slate-700 font-bold block mt-0.5 truncate">{selectedHistoryClient.phone || selectedHistoryClient.whatsApp || 'Sem número'}</span>
                    <span className="text-slate-500 font-medium block text-[10px] truncate">{selectedHistoryClient.email || 'Sem e-mail'}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Localidade</span>
                    <span className="text-slate-700 font-bold block mt-0.5 truncate">
                      {selectedHistoryClient.city ? `${selectedHistoryClient.city}/${selectedHistoryClient.state || 'BR'}` : 'Não cadastrada'}
                    </span>
                    {selectedHistoryClient.cep && (
                      <span className="text-slate-500 font-semibold text-[10px] block">CEP: {selectedHistoryClient.cep}</span>
                    )}
                  </div>
                </div>

                {selectedHistoryClient.address && (
                  <div className="pt-3 border-t border-slate-200/60 text-xs">
                    <span className="text-[9px] text-slate-400 font-bold block uppercase tracking-wider">Endereço Completo</span>
                    <span className="text-slate-700 font-semibold block mt-0.5">{selectedHistoryClient.address}</span>
                  </div>
                )}

                {selectedHistoryClient.observations && (
                  <div className="pt-3 border-t border-slate-200/60 text-xs bg-amber-50/50 p-2.5 rounded-lg border border-amber-100/30">
                    <span className="text-[9px] text-amber-800 font-black block uppercase tracking-widest">Observações ERP</span>
                    <p className="text-slate-600 font-medium text-[11px] mt-1 leading-relaxed">{selectedHistoryClient.observations}</p>
                  </div>
                )}

                <div className="pt-2 text-[10px] text-slate-400 font-bold">
                  Cadastrado em: {new Date(selectedHistoryClient.createdAt).toLocaleDateString('pt-BR')} às {new Date(selectedHistoryClient.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>

              {/* Purchase Statistics */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-blue-600" /> Indicadores de Consumo
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/40 text-center">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Total Comprado</span>
                    <span className="text-sm font-extrabold text-emerald-600 block mt-1">
                      R$ {(selectedHistoryClient.totalSpent || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/40 text-center">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Vendas no PDV</span>
                    <span className="text-sm font-extrabold text-slate-800 block mt-1">
                      {clientSales.length} {clientSales.length === 1 ? 'venda' : 'vendas'}
                    </span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/40 text-center">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Ticket Médio</span>
                    <span className="text-sm font-extrabold text-indigo-600 block mt-1">
                      R$ {clientSales.length > 0 
                        ? ((selectedHistoryClient.totalSpent || 0) / clientSales.length).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                        : '0,00'
                      }
                    </span>
                  </div>
                </div>
              </div>

              {/* Sales Timeline */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-blue-600" /> Timeline de Compras
                </h4>

                {clientSales.length === 0 ? (
                  <div className="text-center py-10 bg-slate-50 rounded-[20px] border border-dashed border-slate-200">
                    <ShoppingBag className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 font-bold">Nenhum cupom emitido para este cliente</p>
                    <p className="text-[10px] text-slate-400 font-medium max-w-[250px] mx-auto mt-1">
                      Abra o PDV, adicione itens à cesta e selecione este cliente antes de finalizar a venda para registrar no histórico.
                    </p>
                  </div>
                ) : (
                  <div className="relative border-l-2 border-slate-100 pl-4.5 ml-2.5 space-y-6">
                    {clientSales.map((sale) => (
                      <div key={sale.id} className="relative">
                        
                        {/* Timeline dot */}
                        <div className="absolute -left-[25px] top-1 bg-blue-600 border-4 border-white w-4.5 h-4.5 rounded-full shadow-xs"></div>
                        
                        {/* Sale Card */}
                        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 space-y-2.5 hover:shadow-md transition-shadow">
                          
                          {/* Sale Metadata */}
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <span className="text-[10px] font-extrabold text-blue-600 uppercase bg-blue-50 px-2 py-0.5 rounded">
                                {sale.saleNumber || 'VENDA'}
                              </span>
                              <span className="text-[10px] text-slate-400 font-bold block mt-1">
                                {new Date(sale.createdAt).toLocaleDateString('pt-BR')} às {new Date(sale.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-xs font-black text-slate-800 block">
                                R$ {sale.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </span>
                              <span className="text-[9px] text-slate-400 font-extrabold uppercase mt-0.5 block">
                                {sale.paymentMethod === 'pix' ? 'Pix' : 
                                 sale.paymentMethod === 'credit_card' ? 'Cartão Crédito' :
                                 sale.paymentMethod === 'debit_card' ? 'Cartão Débito' :
                                 sale.paymentMethod === 'money' ? 'Dinheiro' : 'Outro'}
                              </span>
                            </div>
                          </div>

                          {/* Items Purchased */}
                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[11px] space-y-1.5">
                            <span className="text-[9px] text-slate-400 font-black block uppercase tracking-wider">Itens do Cupom</span>
                            {sale.items.map((item, idx) => (
                              <div key={idx} className="flex justify-between text-slate-600 font-semibold gap-2">
                                <span className="truncate">{item.quantity}x {item.name}</span>
                                <span className="shrink-0 text-slate-700 font-bold">R$ {(item.price * item.quantity).toFixed(2)}</span>
                              </div>
                            ))}
                          </div>

                          {/* Cashier operator */}
                          <div className="text-[9px] text-slate-400 font-semibold flex justify-between items-center">
                            <span>Operador: <strong>{sale.operatorName || 'Carlos Operador'}</strong></span>
                            {sale.discount > 0 && (
                              <span className="text-rose-500">Desconto: -R$ {sale.discount.toFixed(2)}</span>
                            )}
                          </div>

                        </div>
                      </div>
                    ))}
                  </div>
                )}

              </div>

            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-slate-200/65 bg-slate-50/50 flex justify-between items-center">
              <button
                onClick={() => {
                  const clientToEdit = selectedHistoryClient;
                  setSelectedHistoryClient(null);
                  handleOpenEdit(clientToEdit);
                }}
                className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 text-xs font-bold py-2 px-3 rounded-lg hover:bg-blue-50 transition-colors"
              >
                <Edit className="w-3.5 h-3.5" /> Editar Cadastro
              </button>
              <button
                onClick={() => setSelectedHistoryClient(null)}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-[10px] font-black uppercase tracking-wider py-2.5 px-4 rounded-xl transition-all"
              >
                Fechar Painel
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
