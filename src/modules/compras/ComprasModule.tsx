/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useDb } from '../../hooks/useDb';
import { PurchaseOrder, Product } from '../../types';
import { 
  Plus, Edit, Check, Eye, Trash2, ShieldAlert, Truck, 
  Search, X, ShoppingBag, DollarSign, Calendar, User, CreditCard,
  Filter, CheckCircle, XCircle, AlertCircle, RefreshCw
} from 'lucide-react';

export function ComprasModule() {
  const { getPurchaseOrders, savePurchaseOrder, getProducts, getUsers, getCurrentUser } = useDb();
  
  const purchaseOrders = getPurchaseOrders();
  const products = getProducts();
  const users = getUsers() || [];
  const currentUser = getCurrentUser() || { name: 'Admin Principal' };

  // Filter states (fornecedor, data, situação)
  const [search, setSearch] = useState(''); // matches supplier or order number
  const [dateFilter, setDateFilter] = useState(''); // matches purchase order date
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'received' | 'cancelled'>('all');

  // Form State for creating a new purchase
  const [showForm, setShowForm] = useState(false);
  const [supplier, setSupplier] = useState('');
  const [responsibleEmployee, setResponsibleEmployee] = useState(currentUser.name || '');
  const [paymentMethod, setPaymentMethod] = useState('Pix');
  const [initialStatus, setInitialStatus] = useState<'pending' | 'received'>('pending');
  
  // Basket items state for building a new purchase order
  const [orderItems, setOrderItems] = useState<{ productId: string; name: string; quantity: number; costPrice: number }[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedProductQty, setSelectedProductQty] = useState('10');
  const [selectedProductCost, setSelectedProductCost] = useState('');

  // Selected Order details modal
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);

  // Form handlers
  const handleAddProductToOrder = () => {
    if (!selectedProductId) return;
    const prod = products.find(p => p.id === selectedProductId);
    if (!prod) return;

    const qty = parseFloat(selectedProductQty) || 1;
    const cost = parseFloat(selectedProductCost) || prod.costPrice;

    if (qty <= 0) {
      alert('A quantidade deve ser maior que zero.');
      return;
    }

    if (cost < 0) {
      alert('O custo não pode ser negativo.');
      return;
    }

    // Check if product is already in the order items basket
    const existingIdx = orderItems.findIndex(item => item.productId === selectedProductId);
    if (existingIdx >= 0) {
      const updated = [...orderItems];
      updated[existingIdx].quantity += qty;
      setOrderItems(updated);
    } else {
      setOrderItems([...orderItems, {
        productId: prod.id,
        name: prod.name,
        quantity: qty,
        costPrice: cost
      }]);
    }

    // Reset temporary product select states
    setSelectedProductId('');
    setSelectedProductQty('10');
    setSelectedProductCost('');
  };

  const handleRemoveItemFromOrder = (productId: string) => {
    setOrderItems(orderItems.filter(item => item.productId !== productId));
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplier.trim()) {
      alert('Informe o fornecedor.');
      return;
    }
    if (!responsibleEmployee.trim()) {
      alert('Informe o funcionário responsável.');
      return;
    }
    if (orderItems.length === 0) {
      alert('Adicione pelo menos um produto à lista de compras.');
      return;
    }

    const total = orderItems.reduce((sum, item) => sum + (item.quantity * item.costPrice), 0);
    const orderNumber = 'COMPRA-' + String(Date.now()).substring(6);

    const newOrder: PurchaseOrder = {
      id: 'po_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      orderNumber,
      supplier,
      responsibleEmployee,
      paymentMethod,
      items: orderItems.map(item => ({
        ...item,
        total: item.quantity * item.costPrice
      })),
      total,
      status: initialStatus,
      date: new Date().toISOString().substring(0, 10),
      createdAt: new Date().toISOString()
    };

    savePurchaseOrder(newOrder);
    setShowForm(false);
    
    // Reset form states
    setSupplier('');
    setResponsibleEmployee(currentUser.name || '');
    setPaymentMethod('Pix');
    setInitialStatus('pending');
    setOrderItems([]);
    setSelectedProductId('');
    setSelectedProductQty('10');
    setSelectedProductCost('');
  };

  const handleUpdateOrderStatus = (order: PurchaseOrder, newStatus: 'pending' | 'ordered' | 'received' | 'cancelled') => {
    const updated: PurchaseOrder = {
      ...order,
      status: newStatus
    };
    savePurchaseOrder(updated);
    
    // Update active details modal if currently open
    if (selectedOrder && selectedOrder.id === order.id) {
      setSelectedOrder(updated);
    }
  };

  // Dedicated explicit action handler for "Receber Compra" with confirmation
  const handleReceivePurchaseOrder = (order: PurchaseOrder) => {
    const isConfirmed = window.confirm(
      `Deseja realmente confirmar o recebimento do pedido ${order.orderNumber}?\n\n` +
      `Isso irá:\n` +
      `✓ Aumentar o estoque atual dos produtos automaticamente.\n` +
      `✓ Registrar a movimentação de entrada no histórico.\n` +
      `✓ Lançar despesa no fluxo financeiro.`
    );
    if (isConfirmed) {
      handleUpdateOrderStatus(order, 'received');
    }
  };

  const handleProductSelectionChange = (productId: string) => {
    setSelectedProductId(productId);
    const prod = products.find(p => p.id === productId);
    if (prod) {
      setSelectedProductCost(String(prod.costPrice));
    }
  };

  // Filter application (fornecedor, data, situação)
  const filteredList = purchaseOrders.filter(po => {
    // 1. Filter by Supplier / Fornecedor (or Order Number / Código)
    const matchesSupplier = po.supplier.toLowerCase().includes(search.toLowerCase()) || 
                            po.orderNumber.toLowerCase().includes(search.toLowerCase());
    
    // 2. Filter by Date / Data
    const matchesDate = !dateFilter || po.date === dateFilter;

    // 3. Filter by Status / Situação
    let matchesStatus = true;
    if (statusFilter !== 'all') {
      if (statusFilter === 'pending') {
        matchesStatus = po.status === 'pending' || po.status === 'ordered';
      } else {
        matchesStatus = po.status === statusFilter;
      }
    }

    return matchesSupplier && matchesDate && matchesStatus;
  });

  // Calculate sum of visible orders
  const visibleTotalSum = filteredList.reduce((sum, po) => sum + (po.status !== 'cancelled' ? po.total : 0), 0);
  const pendingCount = filteredList.filter(po => po.status === 'pending' || po.status === 'ordered').length;
  const receivedCount = filteredList.filter(po => po.status === 'received').length;

  return (
    <div className="space-y-6 animate-fadeIn" id="compras-module">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Módulo de Compras e Suprimentos</h1>
          <p className="text-xs text-slate-400 font-semibold mt-1">
            Controle todas as aquisições, cadastre pedidos, negocie custos e abasteça o estoque de maneira integrada.
          </p>
        </div>
        <button 
          onClick={() => {
            setSupplier('');
            setResponsibleEmployee(currentUser.name || '');
            setPaymentMethod('Pix');
            setInitialStatus('pending');
            setOrderItems([]);
            setShowForm(true);
          }}
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold py-3.5 px-6 rounded-2xl shadow-md shadow-blue-600/10 hover:shadow-lg hover:shadow-blue-600/15 transition-all active:scale-[0.98] uppercase tracking-wider shrink-0"
          id="btn-new-purchase"
        >
          <Plus className="w-4 h-4" /> Registrar Nova Compra
        </button>
      </div>

      {/* KPI Stats widgets designed for simple clarity without slop */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/60 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total em Compras Ativas</span>
            <span className="text-base font-black text-slate-800">
              R$ {visibleTotalSum.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/60 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Compras Pendentes</span>
            <span className="text-base font-black text-slate-800">{pendingCount} ordens</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/60 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Compras Recebidas</span>
            <span className="text-base font-black text-slate-800">{receivedCount} abastecidas</span>
          </div>
        </div>
      </div>

      {/* Main Table and Filters Container */}
      <div className="bg-white rounded-[32px] border border-slate-200/60 shadow-xs overflow-hidden">
        
        {/* Filters section: fornecedor, data, situação */}
        <div className="p-5 border-b border-slate-200/60 bg-slate-50/40">
          <div className="flex items-center gap-2 mb-3 text-slate-700 font-bold text-xs">
            <Filter className="w-4 h-4 text-slate-400" />
            <span>Filtros de Pesquisa</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Filter 1: Fornecedor (supplier search) */}
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Fornecedor / Nº Compra</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input 
                  type="text" 
                  placeholder="Filtrar por nome do fornecedor..." 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-9 pr-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-800"
                />
              </div>
            </div>

            {/* Filter 2: Data (date filter) */}
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Data da Compra</label>
              <div className="relative">
                <input 
                  type="date" 
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-800"
                />
                {dateFilter && (
                  <button 
                    onClick={() => setDateFilter('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 py-0.5 px-1.5 rounded"
                  >
                    Limpar
                  </button>
                )}
              </div>
            </div>

            {/* Filter 3: Situação (status filter) */}
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Situação / Status</label>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full bg-white border border-slate-200 text-xs font-bold text-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              >
                <option value="all">Todas as Situações</option>
                <option value="pending">Pendente</option>
                <option value="received">Recebida</option>
                <option value="cancelled">Cancelada</option>
              </select>
            </div>

          </div>
        </div>

        {/* Purchase Orders Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" id="compras-table">
            <thead>
              <tr className="bg-slate-50/70 text-slate-400 text-[10px] font-bold uppercase tracking-widest border-b border-slate-200/60 select-none">
                <th className="py-4 px-6">Número</th>
                <th className="py-4 px-6">Fornecedor</th>
                <th className="py-4 px-6">Responsável</th>
                <th className="py-4 px-6">Data</th>
                <th className="py-4 px-6 text-right">Valor Total</th>
                <th className="py-4 px-6 text-center">Forma Pagto</th>
                <th className="py-4 px-6 text-center">Situação</th>
                <th className="py-4 px-6 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredList.map((order) => {
                const isPending = order.status === 'pending' || order.status === 'ordered';
                const isReceived = order.status === 'received';
                const isCancelled = order.status === 'cancelled';

                return (
                  <tr key={order.id} className="hover:bg-slate-50/20 transition-colors">
                    {/* Número */}
                    <td className="py-4 px-6 font-extrabold text-blue-600">{order.orderNumber}</td>
                    
                    {/* Fornecedor */}
                    <td className="py-4 px-6 font-bold text-slate-800">{order.supplier}</td>
                    
                    {/* Responsável */}
                    <td className="py-4 px-6 font-semibold text-slate-600">{order.responsibleEmployee || 'Admin Principal'}</td>
                    
                    {/* Data */}
                    <td className="py-4 px-6 text-slate-400 font-bold">
                      {new Date(order.date + 'T12:00:00').toLocaleDateString('pt-BR')}
                    </td>
                    
                    {/* Valor */}
                    <td className="py-4 px-6 font-extrabold text-slate-850 text-right">
                      R$ {order.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>

                    {/* Forma de Pagamento */}
                    <td className="py-4 px-6 text-center font-bold text-slate-600">
                      {order.paymentMethod || 'Pix'}
                    </td>
                    
                    {/* Situação */}
                    <td className="py-4 px-6 text-center">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        isReceived 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' 
                          : isCancelled
                            ? 'bg-rose-50 text-rose-700 border border-rose-150'
                            : 'bg-amber-50 text-amber-700 border border-amber-150'
                      }`}>
                        {isReceived ? 'Recebida' : isCancelled ? 'Cancelada' : 'Pendente'}
                      </span>
                    </td>
                    
                    {/* Ações */}
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {/* Receber Compra explicit button */}
                        {isPending && (
                          <button 
                            onClick={() => handleReceivePurchaseOrder(order)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1 px-2.5 rounded-lg text-[10px] uppercase tracking-wider flex items-center gap-1 shadow-xs transition-colors"
                            title="Receber Compra"
                            id={`btn-receive-${order.id}`}
                          >
                            <Truck className="w-3 h-3" /> Receber Compra
                          </button>
                        )}

                        <button 
                          onClick={() => setSelectedOrder(order)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                          title="Visualizar Compra"
                          id={`btn-view-${order.id}`}
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {isPending && (
                          <button 
                            onClick={() => {
                              if (confirm('Deseja realmente cancelar este pedido de compra?')) {
                                handleUpdateOrderStatus(order, 'cancelled');
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                            title="Cancelar Compra"
                            id={`btn-cancel-${order.id}`}
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              
              {filteredList.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 font-bold">
                    Nenhuma compra cadastrada para os filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: CRIAR NOVA COMPRA */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="purchase-form-modal">
          <div className="bg-white rounded-[32px] max-w-2xl w-full border border-slate-200/60 shadow-2xl p-7 relative flex flex-col max-h-[90vh]">
            
            <button 
              onClick={() => setShowForm(false)}
              className="absolute right-5 top-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
              title="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-4 shrink-0">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800 tracking-tight">Lançar Nova Compra de Estoque</h2>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">Preencha os dados e inclua produtos do catálogo de mercadorias.</p>
              </div>
            </div>

            <form onSubmit={handleCreateOrder} className="space-y-4 flex-1 overflow-y-auto pr-1">
              
              {/* Header Grid: Supplier, Employee, Method, Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Fornecedor */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Fornecedor *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Ex: Distribuidora Central Ltda"
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  />
                </div>

                {/* Funcionário Responsável */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Funcionário Responsável *</label>
                  <select
                    required
                    value={responsibleEmployee}
                    onChange={(e) => setResponsibleEmployee(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  >
                    <option value="">Selecione o funcionário...</option>
                    {users.map(u => (
                      <option key={u.id} value={u.name}>{u.name} ({u.role})</option>
                    ))}
                    {!users.some(u => u.name === currentUser.name) && (
                      <option value={currentUser.name}>{currentUser.name}</option>
                    )}
                  </select>
                </div>

                {/* Forma de Pagamento */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Forma de Pagamento *</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  >
                    <option value="Pix">Pix</option>
                    <option value="Boleto">Boleto Bancário</option>
                    <option value="Dinheiro">Dinheiro</option>
                    <option value="Cartão de Crédito">Cartão de Crédito</option>
                    <option value="Cartão de Débito">Cartão de Débito</option>
                    <option value="Faturado / Prazo">Faturado / Prazo</option>
                  </select>
                </div>

                {/* Situação da Compra */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Situação Inicial *</label>
                  <select
                    value={initialStatus}
                    onChange={(e) => setInitialStatus(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                  >
                    <option value="pending">Pendente (Cotação)</option>
                    <option value="received">Recebida (Abastece estoque imediatamente)</option>
                  </select>
                </div>

              </div>

              {/* Product Selector Area */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60 space-y-3">
                <span className="text-[10px] font-bold text-slate-450 uppercase tracking-widest block">Adicionar Produtos ao Carrinho de Compra</span>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-1">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Escolha o Produto</label>
                    <select
                      value={selectedProductId}
                      onChange={(e) => handleProductSelectionChange(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione um produto...</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>
                          [{p.code}] {p.name} (Ref: R$ {p.costPrice.toFixed(2)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Quantidade</label>
                    <input 
                      type="number"
                      step="0.001"
                      placeholder="Qtd"
                      value={selectedProductQty}
                      onChange={(e) => setSelectedProductQty(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Valor Unitário Custo (R$)</label>
                    <input 
                      type="number"
                      step="0.01"
                      placeholder="Custo unitário"
                      value={selectedProductCost}
                      onChange={(e) => setSelectedProductCost(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddProductToOrder}
                  disabled={!selectedProductId}
                  className={`w-full py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 transition-all ${!selectedProductId ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'}`}
                >
                  <Plus className="w-3.5 h-3.5" /> Adicionar Produto à Lista
                </button>
              </div>

              {/* Basket list display */}
              <div className="border border-slate-200/60 rounded-2xl overflow-hidden">
                <div className="bg-slate-50 p-3 text-[10px] font-bold text-slate-450 uppercase tracking-widest border-b border-slate-200/60">
                  Produtos Selecionados nesta Compra
                </div>
                <div className="divide-y divide-slate-100 max-h-40 overflow-y-auto text-xs">
                  {orderItems.map((item, idx) => (
                    <div key={idx} className="p-3 flex justify-between items-center bg-white hover:bg-slate-50/20">
                      <div>
                        <p className="font-bold text-slate-800">{item.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                          {item.quantity} unidades × R$ {item.costPrice.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-extrabold text-slate-800">R$ {(item.quantity * item.costPrice).toFixed(2)}</span>
                        <button 
                          type="button"
                          onClick={() => handleRemoveItemFromOrder(item.productId)}
                          className="p-1 hover:bg-rose-50 rounded-lg text-slate-400 hover:text-rose-500 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {orderItems.length === 0 && (
                    <div className="py-8 text-center text-slate-400 font-bold">Nenhum produto adicionado ainda.</div>
                  )}
                </div>
              </div>

              {/* Total display box */}
              <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Valor Total da Compra:</span>
                <span className="text-lg font-black text-slate-900">
                  R$ {orderItems.reduce((sum, item) => sum + (item.quantity * item.costPrice), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-750 font-bold py-2.5 px-5 rounded-xl text-[11px] uppercase tracking-wider transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={orderItems.length === 0}
                  className={`font-bold py-2.5 px-6 rounded-xl text-[11px] uppercase tracking-wider transition-colors ${orderItems.length === 0 ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md'}`}
                >
                  Confirmar e Registrar Compra
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL: DETALHES COMPLETOS DO PEDIDO */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="order-details-modal">
          <div className="bg-white rounded-[32px] max-w-md w-full border border-slate-200/60 shadow-2xl p-7 relative">
            
            <button 
              onClick={() => setSelectedOrder(null)}
              className="absolute right-5 top-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
              title="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-4">
              
              <div className="pb-4 border-b border-slate-200/60">
                <span className={`inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
                  selectedOrder.status === 'received' 
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                    : selectedOrder.status === 'cancelled' 
                      ? 'bg-rose-50 text-rose-700 border-rose-200' 
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}>
                  {selectedOrder.status === 'received' ? 'Recebida' : selectedOrder.status === 'cancelled' ? 'Cancelada' : 'Pendente'}
                </span>
                
                <h3 className="text-base font-black text-slate-800 mt-3">Código: {selectedOrder.orderNumber}</h3>
                
                <div className="mt-3 space-y-1.5 text-xs text-slate-500 font-semibold">
                  <p>Fornecedor: <strong className="text-slate-700">{selectedOrder.supplier}</strong></p>
                  <p>Responsável: <strong className="text-slate-700">{selectedOrder.responsibleEmployee || 'Admin Principal'}</strong></p>
                  <p>Forma Pagamento: <strong className="text-slate-700">{selectedOrder.paymentMethod || 'Pix'}</strong></p>
                  <p>Data do Pedido: <strong className="text-slate-700">{new Date(selectedOrder.date + 'T12:00:00').toLocaleDateString('pt-BR')}</strong></p>
                </div>
              </div>

              {/* Items Detail List */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Lista de Itens</span>
                <div className="divide-y divide-slate-150 border border-slate-200/60 rounded-2xl overflow-hidden bg-slate-50/50 max-h-48 overflow-y-auto">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="p-3 flex justify-between text-xs bg-white">
                      <div>
                        <p className="font-bold text-slate-800">{item.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                          {item.quantity} un × R$ {item.costPrice.toFixed(2)}
                        </p>
                      </div>
                      <span className="font-extrabold text-slate-850 self-center">R$ {item.total.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Display */}
              <div className="flex justify-between items-center text-xs font-bold pt-3.5 border-t border-slate-200/60">
                <span className="text-slate-500 uppercase tracking-wider text-[10px]">Valor Total:</span>
                <span className="text-base font-black text-slate-900">R$ {selectedOrder.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>

              {/* Actions section inside details */}
              {selectedOrder.status !== 'received' && selectedOrder.status !== 'cancelled' && (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60 space-y-2 mt-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block text-center">Operações do Pedido</span>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => handleReceivePurchaseOrder(selectedOrder)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-[10px] uppercase tracking-wider flex items-center justify-center gap-1 transition-all shadow-sm shadow-emerald-600/10"
                    >
                      <Truck className="w-3.5 h-3.5" /> Receber Compra
                    </button>
                    <button 
                      onClick={() => {
                        if (confirm('Deseja realmente cancelar este pedido de compra?')) {
                          handleUpdateOrderStatus(selectedOrder, 'cancelled');
                        }
                      }}
                      className="bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold py-2.5 rounded-xl text-[10px] uppercase tracking-wider transition-all"
                    >
                      Cancelar Pedido
                    </button>
                  </div>
                </div>
              )}

              {selectedOrder.status === 'received' && (
                <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl text-[11px] text-emerald-800 font-semibold flex items-start gap-2.5">
                  <Truck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="block font-bold">Pedido Recebido e Abastecido!</span>
                    <span className="text-[10px] text-emerald-700 font-medium">Os produtos foram devidamente incorporados ao estoque físico e uma despesa foi lançada no financeiro.</span>
                  </div>
                </div>
              )}

              {selectedOrder.status === 'cancelled' && (
                <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl text-[11px] text-rose-800 font-semibold flex items-start gap-2.5">
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="block font-bold">Pedido Cancelado</span>
                    <span className="text-[10px] text-rose-700 font-medium">Este pedido foi marcado como cancelado e não gerou impacto financeiro ou movimentação no estoque.</span>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
