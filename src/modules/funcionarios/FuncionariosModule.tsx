/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useDb } from '../../hooks/useDb';
import { UserProfile, UserRole } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, Search, Plus, Edit, Trash2, Mail, Calendar, 
  Check, X, Briefcase, Phone, MessageSquare, MapPin, 
  DollarSign, ShieldAlert, UserCheck, Eye, RefreshCw, AlertTriangle
} from 'lucide-react';

const PRESET_AVATARS = [
  { name: 'Admin Homem', url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face' },
  { name: 'Gerente Mulher', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face' },
  { name: 'Operador Homem 1', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face' },
  { name: 'Estoquista Homem 2', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face' },
  { name: 'Atendente Mulher 2', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face' },
  { name: 'Operadora Mulher 3', url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face' }
];

export function FuncionariosModule() {
  const { getUsers, saveUser, deleteUser, getCurrentUser } = useDb();
  const users = getUsers();
  const loggedUser = getCurrentUser();

  // Filter States
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // Modals & Drawers States
  const [showForm, setShowForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  
  const [editingEmployee, setEditingEmployee] = useState<UserProfile | null>(null);
  const [deletingEmployee, setDeletingEmployee] = useState<UserProfile | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<UserProfile | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('operator');
  const [active, setActive] = useState(true);
  const [photo, setPhoto] = useState('');
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsApp, setWhatsApp] = useState('');
  const [address, setAddress] = useState('');
  const [admissionDate, setAdmissionDate] = useState('');
  const [salary, setSalary] = useState('');

  // Input formatting helper: CPF mask (000.000.000-00)
  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length <= 11) {
      value = value.replace(/(\d{3})(\d)/, '$1.$2');
      value = value.replace(/(\d{3})(\d)/, '$1.$2');
      value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    } else {
      value = value.substring(0, 14);
    }
    setCpf(value);
  };

  // Input formatting helper: Phone mask ((00) 00000-0000)
  const formatPhone = (val: string) => {
    let value = val.replace(/\D/g, '');
    if (value.length > 11) {
      value = value.substring(0, 11);
    }
    if (value.length > 6) {
      value = value.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
    } else if (value.length > 2) {
      value = value.replace(/^(\d{2})(\d)/, '($1) $2');
    } else if (value.length > 0) {
      value = `(${value}`;
    }
    return value;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhone(formatPhone(e.target.value));
  };

  const handleWhatsAppChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setWhatsApp(formatPhone(e.target.value));
  };

  const handleOpenNew = () => {
    setEditingEmployee(null);
    setName('');
    setEmail('');
    setRole('operator');
    setActive(true);
    setPhoto(PRESET_AVATARS[2].url); // Default to operator male photo
    setCpf('');
    setPhone('');
    setWhatsApp('');
    setAddress('');
    setAdmissionDate(new Date().toISOString().substring(0, 10));
    setSalary('');
    setShowForm(true);
  };

  const handleOpenEdit = (employee: UserProfile) => {
    setEditingEmployee(employee);
    setName(employee.name);
    setEmail(employee.email);
    setRole(employee.role);
    setActive(employee.active);
    setPhoto(employee.photo || PRESET_AVATARS[0].url);
    setCpf(employee.cpf || '');
    setPhone(employee.phone || '');
    setWhatsApp(employee.whatsApp || '');
    setAddress(employee.address || '');
    setAdmissionDate(employee.admissionDate || '');
    setSalary(employee.salary ? employee.salary.toString() : '');
    setShowForm(true);
  };

  const handleOpenDetail = (employee: UserProfile) => {
    setSelectedEmployee(employee);
    setShowDetail(true);
  };

  const handleOpenDelete = (employee: UserProfile) => {
    setDeletingEmployee(employee);
    setShowDeleteConfirm(true);
  };

  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      alert('Nome completo e E-mail são campos obrigatórios.');
      return;
    }

    const employee: UserProfile = {
      id: editingEmployee ? editingEmployee.id : 'usr_' + Date.now(),
      name: name.trim(),
      email: email.trim(),
      role,
      active,
      createdAt: editingEmployee ? editingEmployee.createdAt : new Date().toISOString(),
      photo: photo || undefined,
      cpf: cpf || undefined,
      phone: phone || undefined,
      whatsApp: whatsApp || undefined,
      address: address || undefined,
      admissionDate: admissionDate || undefined,
      salary: salary ? parseFloat(salary) : undefined
    };

    saveUser(employee);
    setShowForm(false);
  };

  const handleDeleteEmployee = () => {
    if (deletingEmployee) {
      deleteUser(deletingEmployee.id);
      setShowDeleteConfirm(false);
      setDeletingEmployee(null);
    }
  };

  const handleToggleStatus = (employee: UserProfile) => {
    const updated: UserProfile = {
      ...employee,
      active: !employee.active
    };
    saveUser(updated);
  };

  // Filters application
  const filteredList = users.filter(u => {
    // Search filter
    const matchesSearch = 
      u.name.toLowerCase().includes(search.toLowerCase()) || 
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.cpf && u.cpf.includes(search)) ||
      (u.phone && u.phone.includes(search));

    // Role filter
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;

    // Status filter
    const matchesStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'active' && u.active) || 
      (statusFilter === 'inactive' && !u.active);

    return matchesSearch && matchesRole && matchesStatus;
  });

  const getRoleBadgeDetails = (roleVal: UserRole) => {
    switch (roleVal) {
      case 'superadmin':
        return { text: 'Super Admin', classes: 'bg-rose-50 text-rose-700 border border-rose-100' };
      case 'admin':
        return { text: 'Administrador', classes: 'bg-blue-50 text-blue-700 border border-blue-100' };
      case 'manager':
        return { text: 'Gerente', classes: 'bg-purple-50 text-purple-700 border border-purple-100' };
      case 'stockist':
        return { text: 'Estoquista', classes: 'bg-emerald-50 text-emerald-700 border border-emerald-100' };
      case 'operator':
      default:
        return { text: 'Operador de Caixa', classes: 'bg-amber-50 text-amber-700 border border-amber-100' };
    }
  };

  const getRolePermissionsDescription = (roleVal: UserRole) => {
    switch (roleVal) {
      case 'superadmin':
        return 'Controle total do sistema, incluindo desenvolvimento, configurações avançadas e base de dados.';
      case 'admin':
        return 'Acesso gerencial amplo aos módulos de Financeiro, Relatórios, Clientes, Estoque e Equipe.';
      case 'manager':
        return 'Acesso operacional completo, fechamento de caixa, compras de estoque e relatórios padrão.';
      case 'stockist':
        return 'Acesso restrito para consulta de produtos, entradas/saídas e ordens de compras de estoque.';
      case 'operator':
      default:
        return 'Restrito apenas à tela do PDV (Frente de Caixa). Sem acesso ao painel gerencial do ERP.';
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12" id="funcionarios-module">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-[32px] border border-slate-200/60 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-pulse" />
            <span className="text-[10px] text-blue-600 font-extrabold uppercase tracking-widest">Módulo de Recursos Humanos</span>
          </div>
          <h1 className="text-2xl font-black text-slate-950 tracking-tight">Equipe & Operadores</h1>
          <p className="text-xs text-slate-450 font-semibold max-w-2xl">
            Gerenciamento centralizado de colaboradores, níveis de acesso, permissões de visualização e controle de status de segurança para o Meu Gestor ERP V2.
          </p>
        </div>
        <button 
          onClick={handleOpenNew}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-black py-3.5 px-5.5 rounded-2xl shadow-md shadow-blue-600/10 hover:shadow-lg hover:shadow-blue-600/15 transition-all active:scale-[0.98] uppercase tracking-wider shrink-0"
        >
          <Plus className="w-4 h-4" /> Novo Colaborador
        </button>
      </div>

      {/* Stats Dash Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="bg-white p-5 rounded-[24px] border border-slate-200/60 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Total Equipe</span>
            <span className="text-2xl font-black text-slate-900 block">{users.length}</span>
            <span className="text-[10px] font-semibold text-slate-450 block">Colaboradores ativos</span>
          </div>
          <div className="p-3.5 bg-blue-50 text-blue-600 rounded-2xl shrink-0">
            <Users className="w-5.5 h-5.5" />
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-5 rounded-[24px] border border-slate-200/60 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Operadores de Caixa</span>
            <span className="text-2xl font-black text-slate-900 block">
              {users.filter(u => u.role === 'operator').length}
            </span>
            <span className="text-[10px] font-bold text-amber-500 block">Restritos ao PDV</span>
          </div>
          <div className="p-3.5 bg-amber-50 text-amber-600 rounded-2xl shrink-0">
            <UserCheck className="w-5.5 h-5.5" />
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-5 rounded-[24px] border border-slate-200/60 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Estoquistas</span>
            <span className="text-2xl font-black text-slate-900 block">
              {users.filter(u => u.role === 'stockist').length}
            </span>
            <span className="text-[10px] font-bold text-emerald-500 block">Controle de Inventário</span>
          </div>
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-2xl shrink-0">
            <Briefcase className="w-5.5 h-5.5" />
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white p-5 rounded-[24px] border border-slate-200/60 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Gestão & Admins</span>
            <span className="text-2xl font-black text-slate-900 block">
              {users.filter(u => u.role === 'admin' || u.role === 'manager').length}
            </span>
            <span className="text-[10px] font-bold text-purple-500 block">Permissão gerencial</span>
          </div>
          <div className="p-3.5 bg-purple-50 text-purple-600 rounded-2xl shrink-0">
            <Users className="w-5.5 h-5.5" />
          </div>
        </div>
      </div>

      {/* Advanced Filter and List Block */}
      <div className="bg-white rounded-[32px] border border-slate-200/60 shadow-xs overflow-hidden">
        
        {/* Interactive Filters Grid */}
        <div className="p-5 border-b border-slate-100 bg-slate-50/40 flex flex-col lg:flex-row gap-4 items-center justify-between">
          <div className="relative w-full lg:max-w-xs shrink-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Pesquisar por nome, CPF ou e-mail..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl py-2.5 pl-10 pr-4 text-xs font-bold text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-2xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:justify-end">
            {/* Role Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Cargo:</span>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as any)}
                className="bg-white border border-slate-200 text-xs font-bold text-slate-600 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="all">Todos os Cargos</option>
                <option value="admin">Administrador</option>
                <option value="manager">Gerente</option>
                <option value="stockist">Estoquista</option>
                <option value="operator">Operador de Caixa</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="bg-white border border-slate-200 text-xs font-bold text-slate-600 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="all">Qualquer Status</option>
                <option value="active">Ativos</option>
                <option value="inactive">Inativos / Bloqueados</option>
              </select>
            </div>

            {/* Reset Filters button */}
            {(search || roleFilter !== 'all' || statusFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearch('');
                  setRoleFilter('all');
                  setStatusFilter('all');
                }}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 px-2 py-1.5 flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Limpar
              </button>
            )}
          </div>
        </div>

        {/* Directory modern Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/60 text-slate-400 text-[10px] font-black uppercase tracking-wider border-b border-slate-100">
                <th className="py-4.5 px-6">Colaborador</th>
                <th className="py-4.5 px-6">Cargo / Acesso</th>
                <th className="py-4.5 px-6 text-center">Contato</th>
                <th className="py-4.5 px-6 text-right">Salário base</th>
                <th className="py-4.5 px-6 text-center">Data Admissão</th>
                <th className="py-4.5 px-6 text-center">Status</th>
                <th className="py-4.5 px-6 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredList.map((emp) => {
                const badge = getRoleBadgeDetails(emp.role);
                return (
                  <tr key={emp.id} className="hover:bg-slate-50/40 transition-colors">
                    
                    {/* User profile with avatar and details */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 overflow-hidden shrink-0 border border-slate-200/60 shadow-sm relative group">
                          {emp.photo ? (
                            <img 
                              src={emp.photo} 
                              alt={emp.name} 
                              className="w-full h-full object-cover" 
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-bold text-blue-700 bg-blue-100 text-sm">
                              {emp.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-extrabold text-slate-900 tracking-tight text-xs hover:text-blue-600 cursor-pointer" onClick={() => handleOpenDetail(emp)}>
                            {emp.name}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-[10px] text-slate-400 font-semibold">
                            <span>CPF: {emp.cpf || 'Não cadastrado'}</span>
                            <span className="text-slate-300">•</span>
                            <span>E-mail: {emp.email}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Role badge */}
                    <td className="py-4 px-6">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${badge.classes}`}>
                        {badge.text}
                      </span>
                    </td>

                    {/* Contact indicators */}
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-center gap-1.5">
                        {emp.phone ? (
                          <a 
                            href={`tel:${emp.phone}`}
                            className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl transition-all border border-slate-200/50"
                            title={`Ligar para ${emp.phone}`}
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <span className="text-[10px] text-slate-350 italic">Sem contato</span>
                        )}

                        {emp.whatsApp && (
                          <a 
                            href={`https://wa.me/55${emp.whatsApp.replace(/\D/g, '')}`}
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-xl transition-all border border-emerald-100"
                            title="Conversar no WhatsApp"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </td>

                    {/* Salary base */}
                    <td className="py-4 px-6 text-right font-extrabold text-slate-700">
                      {emp.salary ? (
                        <span>R$ {emp.salary.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      ) : (
                        <span className="text-slate-350 italic text-[10px] font-semibold">Não cadastrado</span>
                      )}
                    </td>

                    {/* Admission date */}
                    <td className="py-4 px-6 text-center text-slate-500 font-bold">
                      {emp.admissionDate ? (
                        <span>{new Date(emp.admissionDate + 'T12:00:00').toLocaleDateString('pt-BR')}</span>
                      ) : (
                        <span className="text-slate-350 italic font-semibold text-[10px]">—</span>
                      )}
                    </td>

                    {/* Status Toggle Badge */}
                    <td className="py-4 px-6 text-center">
                      <button
                        onClick={() => handleToggleStatus(emp)}
                        disabled={emp.role === 'superadmin' || emp.id === loggedUser?.id}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider transition-all border shrink-0 cursor-pointer ${
                          emp.active 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-150 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-150 group' 
                            : 'bg-rose-50 text-rose-700 border-rose-150 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-150'
                        } disabled:opacity-70 disabled:cursor-not-allowed`}
                        title={emp.role === 'superadmin' ? 'Superadmin sempre ativo' : 'Clique para alterar situação'}
                      >
                        <span className="group-hover:hidden">{emp.active ? 'Ativo' : 'Inativo'}</span>
                        <span className="hidden group-hover:inline">Bloquear</span>
                      </button>
                    </td>

                    {/* Action buttons (Edit & Delete) */}
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button 
                          onClick={() => handleOpenDetail(emp)}
                          className="p-1.5 text-slate-450 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-transparent hover:border-blue-100"
                          title="Visualizar ficha completa"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        
                        <button 
                          onClick={() => handleOpenEdit(emp)}
                          className="p-1.5 text-slate-450 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-transparent hover:border-blue-100"
                          title="Editar colaborador"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        <button 
                          onClick={() => handleOpenDelete(emp)}
                          disabled={emp.role === 'superadmin' || emp.id === loggedUser?.id}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all border border-transparent hover:border-rose-100 disabled:opacity-40 disabled:cursor-not-allowed"
                          title="Excluir funcionário"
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
                  <td colSpan={7} className="py-16 text-center bg-slate-50/20">
                    <div className="max-w-xs mx-auto text-center space-y-2">
                      <p className="text-sm font-black text-slate-600">Nenhum funcionário encontrado</p>
                      <p className="text-xs text-slate-400 font-semibold">Tente ajustar seus critérios de busca ou selecione outra categoria.</p>
                      <button 
                        onClick={() => { setSearch(''); setRoleFilter('all'); setStatusFilter('all'); }}
                        className="text-xs font-extrabold text-blue-600 underline"
                      >
                        Limpar todos os filtros
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info banner */}
        <div className="bg-slate-50 border-t border-slate-100 p-4.5 text-center">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center justify-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-slate-400" />
            Níveis de permissão são aplicados em tempo real no login do operador correspondente.
          </p>
        </div>
      </div>

      {/* MODAL: ADD / EDIT EMPLOYEE */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto" id="employee-form-modal">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-[32px] max-w-2xl w-full border border-slate-200/60 shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setShowForm(false)}
                className="absolute right-5 top-5 text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-full hover:bg-slate-50"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mb-5">
                <span className="text-[9px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">
                  {editingEmployee ? 'Ficha ID: ' + editingEmployee.id : 'Contratação'}
                </span>
                <h2 className="text-xl font-black text-slate-900 tracking-tight mt-2">
                  {editingEmployee ? 'Editar Ficha do Colaborador' : 'Cadastrar Novo Colaborador'}
                </h2>
                <p className="text-xs text-slate-400 font-semibold mt-1">Insira os dados profissionais corretos para controle gerencial de permissões e relatórios.</p>
              </div>

              <form onSubmit={handleSaveEmployee} className="space-y-5">
                
                {/* Visual Avatar Selection Bar */}
                <div className="space-y-2.5 bg-slate-50/60 p-4 rounded-2xl border border-slate-200/50">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Foto de Perfil / Avatar do Operador
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Current avatar preview */}
                    <div className="w-14 h-14 rounded-full bg-slate-200 border border-slate-350 overflow-hidden shrink-0 relative shadow-inner">
                      {photo ? (
                        <img src={photo} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold text-xs bg-slate-100">Sem Foto</div>
                      )}
                    </div>

                    {/* Presets List */}
                    <div className="flex-1 min-w-[200px]">
                      <p className="text-[10px] font-bold text-slate-500 mb-2">Selecione uma foto pré-definida de equipe:</p>
                      <div className="flex flex-wrap gap-2">
                        {PRESET_AVATARS.map((av, index) => (
                          <button
                            key={index}
                            type="button"
                            onClick={() => setPhoto(av.url)}
                            className={`w-8 h-8 rounded-full overflow-hidden border-2 relative transition-all ${
                              photo === av.url ? 'border-blue-600 scale-110 shadow-md shadow-blue-600/10' : 'border-transparent hover:scale-105'
                            }`}
                            title={av.name}
                          >
                            <img src={av.url} alt={av.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            {photo === av.url && (
                              <div className="absolute inset-0 bg-blue-600/30 flex items-center justify-center text-white">
                                <Check className="w-3 h-3 stroke-[3]" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Manual URL input */}
                  <div className="pt-2 border-t border-slate-200/40">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Ou cole uma URL customizada de imagem:</p>
                    <input 
                      type="url"
                      placeholder="https://exemplo.com/sua-foto.jpg"
                      value={photo}
                      onChange={(e) => setPhoto(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white"
                    />
                  </div>
                </div>

                {/* Main Fields Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Nome Completo *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Ex: Amanda Bezerra Souza"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-3.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-2xs"
                    />
                  </div>

                  {/* CPF */}
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">CPF (Apenas números)</label>
                    <input 
                      type="text" 
                      placeholder="000.000.000-00"
                      value={cpf}
                      onChange={handleCpfChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-3.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-2xs"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">E-mail Corporativo / Login *</label>
                    <input 
                      type="email" 
                      required
                      placeholder="Ex: amanda@empresa.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-3.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-2xs"
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Telefone de Contato</label>
                    <input 
                      type="text" 
                      placeholder="(11) 99999-9999"
                      value={phone}
                      onChange={handlePhoneChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-3.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-2xs"
                    />
                  </div>

                  {/* WhatsApp */}
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">WhatsApp para contato</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        placeholder="(11) 99999-9999"
                        value={whatsApp}
                        onChange={handleWhatsAppChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-3.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-2xs"
                      />
                      {phone && !whatsApp && (
                        <button
                          type="button"
                          onClick={() => setWhatsApp(phone)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] bg-blue-50 hover:bg-blue-100 text-blue-600 px-2 py-1 rounded-md font-bold transition-all"
                        >
                          Copiar Tel
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Admission Date */}
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Data de Admissão</label>
                    <input 
                      type="date" 
                      value={admissionDate}
                      onChange={(e) => setAdmissionDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-3.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-2xs"
                    />
                  </div>

                  {/* Salary */}
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Salário Base Mensal (R$)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      placeholder="Ex: 2500.00"
                      value={salary}
                      onChange={(e) => setSalary(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-3.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-2xs"
                    />
                  </div>

                  {/* Address */}
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Endereço Residencial Completo</label>
                    <input 
                      type="text" 
                      placeholder="Ex: Rua das Américas, 450, Ap 2 - Centro - São Paulo/SP"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-3.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-2xs"
                    />
                  </div>
                </div>

                {/* Role and Permissions Display Card */}
                <div className="space-y-2 bg-slate-50 p-4.5 rounded-2xl border border-slate-200/60">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Cargo / Perfil de Sistema</label>
                      <select 
                        value={role}
                        onChange={(e) => setRole(e.target.value as UserRole)}
                        className="w-full bg-white border border-slate-200 rounded-2xl py-2.5 px-3.5 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-2xs"
                      >
                        <option value="operator">Operador de Caixa (Frente de Caixa / PDV)</option>
                        <option value="stockist">Estoquista (Estoque & Compras)</option>
                        <option value="manager">Gerente (Operações de Loja)</option>
                        <option value="admin">Administrador (Controle Gerencial Amplo)</option>
                      </select>
                    </div>

                    <div className="p-3.5 bg-blue-50/50 rounded-2xl border border-blue-100/50">
                      <span className="text-[9px] font-black uppercase text-blue-600 tracking-wider block">Diretrizes de Permissão</span>
                      <p className="text-[11px] text-blue-800/90 font-bold mt-1 tracking-tight">
                        {getRolePermissionsDescription(role)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Status Switcher & Confirmation Lock */}
                <div className="flex items-center justify-between bg-slate-50 p-4.5 rounded-2xl border border-slate-200/60">
                  <div className="space-y-0.5">
                    <p className="text-xs font-extrabold text-slate-900">Situação do Contrato (Ativo)</p>
                    <p className="text-[10px] text-slate-400 font-semibold">Se desmarcado, as credenciais deste operador serão desativadas instantaneamente.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={active}
                      onChange={(e) => setActive(e.target.checked)}
                      disabled={editingEmployee?.role === 'superadmin' || editingEmployee?.id === loggedUser?.id}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-blue-500/20 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                {/* Footer Modal Action Buttons */}
                <div className="pt-4 border-t border-slate-100 flex justify-end gap-3.5">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold py-3 px-5 rounded-2xl text-[10px] uppercase tracking-wider transition-all"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-black py-3 px-6 rounded-2xl text-[10px] uppercase tracking-wider transition-all shadow-md shadow-blue-600/10"
                  >
                    {editingEmployee ? 'Confirmar Alterações' : 'Cadastrar Colaborador'}
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: CUSTOM DELETE CONFIRMATION */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="delete-confirm-modal">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[32px] max-w-md w-full border border-slate-200/60 shadow-2xl p-6 relative text-center space-y-4"
            >
              <div className="w-12 h-12 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 flex items-center justify-center mx-auto shadow-inner">
                <AlertTriangle className="w-6 h-6 animate-bounce" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-900 tracking-tight">Confirmar Exclusão do Colaborador?</h3>
                <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                  Esta ação é irreversível. O colaborador <span className="text-slate-800 font-extrabold">"{deletingEmployee?.name}"</span> perderá todos os acessos ao Meu Gestor ERP V2 e seu registro de operador será removido do cadastro.
                </p>
              </div>

              <div className="bg-rose-50/50 p-3 rounded-2xl border border-rose-100/40 text-left text-[10px] text-rose-800 font-bold leading-relaxed">
                Aviso: O histórico de vendas feitas por este operador no PDV e os lançamentos financeiros vinculados permanecerão conservados para fins de auditoria fiscal e contábil.
              </div>

              <div className="pt-2 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => { setShowDeleteConfirm(false); setDeletingEmployee(null); }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-750 font-extrabold py-2.5 px-4.5 rounded-2xl text-[10px] uppercase tracking-widest transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleDeleteEmployee}
                  className="bg-rose-600 hover:bg-rose-750 text-white font-black py-2.5 px-5 rounded-2xl text-[10px] uppercase tracking-widest transition-all shadow-md shadow-rose-600/10"
                >
                  Confirmar Exclusão
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: VIEW EMPLOYEE DETAILS (FICHA COMPLETA) */}
      <AnimatePresence>
        {showDetail && selectedEmployee && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="employee-detail-modal">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-[32px] max-w-lg w-full border border-slate-200/60 shadow-2xl p-6 relative max-h-[85vh] overflow-y-auto"
            >
              <button 
                onClick={() => setShowDetail(false)}
                className="absolute right-5 top-5 text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-full hover:bg-slate-50"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex flex-col items-center text-center pb-5 border-b border-slate-100">
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-slate-200 shadow-md relative shrink-0">
                  {selectedEmployee.photo ? (
                    <img 
                      src={selectedEmployee.photo} 
                      alt={selectedEmployee.name} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-bold text-blue-700 bg-blue-100 text-2xl">
                      {selectedEmployee.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight mt-3">{selectedEmployee.name}</h3>
                <span className={`inline-block px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider mt-1.5 ${getRoleBadgeDetails(selectedEmployee.role).classes}`}>
                  {getRoleBadgeDetails(selectedEmployee.role).text}
                </span>
                
                <span className={`inline-block mt-2 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${
                  selectedEmployee.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
                }`}>
                  Situação: {selectedEmployee.active ? 'Ativo' : 'Inativo / Bloqueado'}
                </span>
              </div>

              {/* Bento Grid Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4.5 py-5 text-xs font-semibold">
                
                {/* CPF */}
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/40">
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-0.5">CPF do Colaborador</span>
                  <p className="text-slate-800 font-bold">{selectedEmployee.cpf || 'Não cadastrado'}</p>
                </div>

                {/* E-mail */}
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/40">
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-0.5">E-mail de Login</span>
                  <p className="text-slate-800 font-bold break-all">{selectedEmployee.email}</p>
                </div>

                {/* Telefone */}
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/40">
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-0.5">Telefone Comercial</span>
                  <p className="text-slate-800 font-bold">{selectedEmployee.phone || 'Não cadastrado'}</p>
                </div>

                {/* WhatsApp */}
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/40">
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-0.5">WhatsApp Corporativo</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <p className="text-slate-800 font-bold">{selectedEmployee.whatsApp || 'Não cadastrado'}</p>
                    {selectedEmployee.whatsApp && (
                      <a 
                        href={`https://wa.me/55${selectedEmployee.whatsApp.replace(/\D/g, '')}`}
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="p-1 bg-emerald-50 text-emerald-600 rounded-md hover:bg-emerald-100"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Salário */}
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/40">
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-0.5">Salário Mensal</span>
                  <p className="text-slate-850 font-extrabold text-sm text-blue-650">
                    {selectedEmployee.salary ? (
                      `R$ ${selectedEmployee.salary.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    ) : (
                      <span className="text-slate-400 italic font-semibold text-xs">Não cadastrado</span>
                    )}
                  </p>
                </div>

                {/* Admissão */}
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/40">
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-0.5">Data de Admissão</span>
                  <p className="text-slate-800 font-bold flex items-center gap-1.5 mt-0.5">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>{selectedEmployee.admissionDate ? new Date(selectedEmployee.admissionDate + 'T12:00:00').toLocaleDateString('pt-BR') : 'Não cadastrado'}</span>
                  </p>
                </div>

                {/* Endereço */}
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/40 sm:col-span-2">
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-0.5">Endereço Residencial</span>
                  <p className="text-slate-800 font-bold flex items-start gap-1.5 mt-0.5">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>{selectedEmployee.address || 'Não cadastrado'}</span>
                  </p>
                </div>

                {/* Permissão Detalhes */}
                <div className="bg-blue-50/40 p-4.5 rounded-2xl border border-blue-100/50 sm:col-span-2 text-blue-850 leading-relaxed space-y-1">
                  <span className="text-[9px] font-black uppercase text-blue-600 tracking-wider block">Permissões de Acesso de Sistema</span>
                  <p className="text-[11px] font-bold">
                    {getRolePermissionsDescription(selectedEmployee.role)}
                  </p>
                </div>
              </div>

              {/* Details Modal Footer */}
              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowDetail(false)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-2.5 px-6 rounded-2xl text-[10px] uppercase tracking-widest transition-all shadow-md shadow-blue-600/10"
                >
                  Fechar Ficha
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
