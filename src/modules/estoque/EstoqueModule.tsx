/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { useDb } from '../../hooks/useDb';
import { Product } from '../../types';
import { 
  Search, Plus, Edit, Trash2, AlertTriangle, ArrowUpDown, 
  Layers, Package, Check, X, DollarSign, Image as ImageIcon, 
  Upload, Eye, EyeOff, MapPin, Tag, Box, Info, Filter, ArrowUp, ArrowDown, History
} from 'lucide-react';

export function EstoqueModule() {
  const { getProducts, saveProduct, deleteProduct, getStockMovements, addStockMovement } = useDb();
  const products = getProducts();
  const stockMovements = getStockMovements();

  // Stock Movements Modals & Form State
  const [showMovementForm, setShowMovementForm] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedProductForHistory, setSelectedProductForHistory] = useState<Product | null>(null);

  // New Movement Form Fields State
  const [moveProductId, setMoveProductId] = useState('');
  const [moveType, setMoveType] = useState<'input' | 'output' | 'adjustment'>('input');
  const [moveQty, setMoveQty] = useState('');
  const [moveReason, setMoveReason] = useState('');

  // Search, Filters & Sorting state
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'low_stock' | 'out_of_stock'>('all');
  const [sortBy, setSortBy] = useState<'category' | 'name' | 'code' | 'price' | 'stockQty'>('category');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  // Modals & Forms State
  const [showForm, setShowForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields State
  const [formCode, setFormCode] = useState('');
  const [formBarcode, setFormBarcode] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formBrand, setFormBrand] = useState('');
  const [formUnit, setFormUnit] = useState('UN');
  const [formCostPrice, setFormCostPrice] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formStockQty, setFormStockQty] = useState('');
  const [formMinStockQty, setFormMinStockQty] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formSupplier, setFormSupplier] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formStatus, setFormStatus] = useState<'active' | 'inactive'>('active');

  // Drag and Drop state
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-generate Internal SKU Code
  const handleGenerateCode = () => {
    const nextNum = products.length + 1001;
    setFormCode(`EST-${nextNum}`);
  };

  // Auto-generate Barcode
  const handleGenerateBarcode = () => {
    const randomBar = '789' + String(Math.floor(1000000000 + Math.random() * 9000000000));
    setFormBarcode(randomBar);
  };

  // Open creation modal
  const handleOpenNew = () => {
    setEditingProduct(null);
    const nextNum = products.length + 1001;
    setFormCode(`EST-${nextNum}`);
    setFormBarcode('');
    setFormName('');
    setFormCategory('Alimentos');
    setFormBrand('');
    setFormUnit('UN');
    setFormCostPrice('');
    setFormPrice('');
    setFormStockQty('');
    setFormMinStockQty('10');
    setFormLocation('');
    setFormSupplier('');
    setFormImage('');
    setFormStatus('active');
    setShowForm(true);
  };

  // Open edit modal
  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setFormCode(product.code || '');
    setFormBarcode(product.barcode || '');
    setFormName(product.name || '');
    setFormCategory(product.category || 'Alimentos');
    setFormBrand(product.brand || '');
    setFormUnit(product.unit || 'UN');
    setFormCostPrice(product.costPrice ? String(product.costPrice) : '');
    setFormPrice(product.price ? String(product.price) : '');
    setFormStockQty(product.stockQty ? String(product.stockQty) : '0');
    setFormMinStockQty(product.minStockQty ? String(product.minStockQty) : '0');
    setFormLocation(product.location || '');
    setFormSupplier(product.supplier || '');
    setFormImage(product.image || '');
    setFormStatus(product.status || 'active');
    setShowForm(true);
  };

  // Drag & drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      processFile(file);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Por favor, envie apenas arquivos de imagem.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Save product
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formCode || !formPrice || !formStockQty) {
      alert('Por favor, preencha todos os campos obrigatórios (Código, Nome, Preço de Venda e Estoque Atual).');
      return;
    }

    const priceNum = parseFloat(formPrice);
    const costNum = parseFloat(formCostPrice) || 0;
    
    if (priceNum <= costNum) {
      if (!window.confirm('Aviso: O preço de venda é menor ou igual ao preço de compra. Deseja continuar?')) {
        return;
      }
    }

    const prod: Product = {
      id: editingProduct ? editingProduct.id : 'p_' + Date.now(),
      code: formCode,
      barcode: formBarcode,
      name: formName,
      category: formCategory,
      brand: formBrand,
      price: priceNum,
      costPrice: costNum,
      stockQty: parseFloat(formStockQty) || 0,
      minStockQty: parseFloat(formMinStockQty) || 0,
      unit: formUnit,
      location: formLocation,
      supplier: formSupplier,
      image: formImage,
      status: formStatus,
      createdAt: editingProduct ? editingProduct.createdAt : new Date().toISOString()
    };

    saveProduct(prod);
    setShowForm(false);
  };

  // Save Stock Movement
  const handleSaveMovement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!moveProductId || !moveType || !moveQty) {
      alert('Por favor, selecione o produto, o tipo de movimentação e a quantidade.');
      return;
    }

    const qtyNum = parseFloat(moveQty);
    if (isNaN(qtyNum) || qtyNum < 0) {
      alert('A quantidade deve ser um número maior ou igual a zero.');
      return;
    }

    // Default reasons based on movement type if not provided
    let reason = moveReason.trim();
    if (!reason) {
      if (moveType === 'input') reason = 'Entrada manual de estoque';
      else if (moveType === 'output') reason = 'Saída manual de estoque';
      else if (moveType === 'adjustment') reason = 'Ajuste de inventário';
    }

    try {
      addStockMovement({
        productId: moveProductId,
        type: moveType,
        quantity: qtyNum,
        reason
      });
      
      // Reset form & close modal
      setMoveProductId('');
      setMoveType('input');
      setMoveQty('');
      setMoveReason('');
      setShowMovementForm(false);
    } catch (err: any) {
      alert('Erro: ' + err.message);
    }
  };

  // Delete handlers with custom confirmation
  const triggerDelete = (id: string) => {
    setProductToDelete(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    if (productToDelete) {
      deleteProduct(productToDelete);
      setProductToDelete(null);
      setShowDeleteConfirm(false);
    }
  };

  // Toggle sort field or change direction
  const handleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  // Dynamic unique categories for filter
  const categories = ['All', ...new Set(products.map(p => p.category).filter(Boolean))];

  // Apply filters
  const filteredList = products.filter(p => {
    // 1. Search Query
    const query = search.toLowerCase().trim();
    const codeMatch = p.code?.toLowerCase().includes(query);
    const barcodeMatch = p.barcode?.toLowerCase().includes(query);
    const nameMatch = p.name?.toLowerCase().includes(query);
    const matchesSearch = query === '' || codeMatch || barcodeMatch || nameMatch;

    // 2. Category
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    
    // 3. Status (Active/Inactive)
    const statusVal = p.status || 'active';
    const matchesStatus = selectedStatus === 'all' || statusVal === selectedStatus;

    // 4. Stock alert levels
    let matchesStock = true;
    if (stockFilter === 'low_stock') {
      matchesStock = p.stockQty <= p.minStockQty && p.stockQty > 0;
    } else if (stockFilter === 'out_of_stock') {
      matchesStock = p.stockQty === 0;
    }

    return matchesSearch && matchesCategory && matchesStatus && matchesStock;
  });

  // Apply sorting
  const sortedList = [...filteredList].sort((a, b) => {
    let valA = a[sortBy] ?? '';
    let valB = b[sortBy] ?? '';

    if (typeof valA === 'string' && typeof valB === 'string') {
      return sortOrder === 'asc' 
        ? valA.localeCompare(valB) 
        : valB.localeCompare(valA);
    }

    // Number comparison
    const numA = Number(valA);
    const numB = Number(valB);
    return sortOrder === 'asc' ? numA - numB : numB - numA;
  });

  // Inventory metric totals
  const totalAssetsValue = products.reduce((sum, p) => sum + (p.stockQty * (p.costPrice || 0)), 0);
  const totalSaleValue = products.reduce((sum, p) => sum + (p.stockQty * (p.price || 0)), 0);
  const totalItemsCount = products.reduce((sum, p) => sum + p.stockQty, 0);
  const alertCount = products.filter(p => p.stockQty <= p.minStockQty).length;

  return (
    <div className="space-y-6 animate-fadeIn" id="estoque-module">
      
      {/* Header with main stats */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Controle e Movimentação de Estoque</h1>
          <p className="text-xs text-slate-400 font-semibold mt-1">Gerencie seu catálogo, controle níveis mínimos de segurança e movimente entradas, saídas ou ajustes físicos.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <button 
            onClick={() => {
              setMoveProductId('');
              setMoveType('input');
              setMoveQty('');
              setMoveReason('');
              setShowMovementForm(true);
            }}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-bold py-3 px-5 rounded-2xl shadow-sm border border-slate-200 transition-all active:scale-[0.98] uppercase tracking-wider"
            id="btn-stock-movement"
          >
            <ArrowUpDown className="w-4 h-4 text-slate-500" /> Movimentar Estoque
          </button>
          <button 
            onClick={handleOpenNew}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold py-3 px-5 rounded-2xl shadow-md shadow-blue-600/10 hover:shadow-lg hover:shadow-blue-600/15 transition-all active:scale-[0.98] uppercase tracking-wider"
            id="btn-new-product"
          >
            <Plus className="w-4 h-4" /> Novo Produto
          </button>
        </div>
      </div>

      {/* KPI Widgets grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-xs flex items-center gap-4" id="kpi-stock-items">
          <div className="p-3.5 bg-blue-50 text-blue-600 rounded-2xl">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Itens Estocados</span>
            <span className="text-lg font-extrabold text-slate-800 mt-0.5 block">{totalItemsCount.toFixed(0)} un</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-xs flex items-center gap-4" id="kpi-cost-value">
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-2xl">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Custo Total Estocado</span>
            <span className="text-lg font-extrabold text-slate-800 mt-0.5 block">R$ {totalAssetsValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-xs flex items-center gap-4" id="kpi-sale-projection">
          <div className="p-3.5 bg-violet-50 text-violet-600 rounded-2xl">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Valor Projetado de Venda</span>
            <span className="text-lg font-extrabold text-slate-800 mt-0.5 block">R$ {totalSaleValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>

        <div className={`p-6 rounded-3xl border shadow-xs flex items-center gap-4 bg-white transition-all ${alertCount > 0 ? 'border-amber-200 bg-amber-50/15' : 'border-slate-200/60'}`} id="kpi-low-stock-alert">
          <div className={`p-3.5 rounded-2xl ${alertCount > 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-50 text-slate-400'}`}>
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Abaixo do Mínimo</span>
            <span className={`text-lg font-extrabold mt-0.5 block ${alertCount > 0 ? 'text-amber-800' : 'text-slate-800'}`}>{alertCount} produtos</span>
          </div>
        </div>
      </div>

      {/* Advanced Filter, Search, Sort and Table Container */}
      <div className="bg-white rounded-[32px] border border-slate-200/60 shadow-xs overflow-hidden">
        
        {/* Filters control block */}
        <div className="p-5 border-b border-slate-200/60 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            
            {/* Direct text search */}
            <div className="relative flex-1 max-w-md w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Pesquisar por nome, código interno ou código de barras..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl py-2.5 pl-10 pr-4 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-slate-800"
              />
            </div>

            {/* Custom categoric, status and inventory segmented selector */}
            <div className="flex flex-wrap items-center gap-3">
              
              {/* Category */}
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">Categoria:</span>
                <select 
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-xs font-bold text-slate-600 rounded-2xl py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                >
                  {categories.map((cat, idx) => (
                    <option key={idx} value={cat}>{cat === 'All' ? 'Todas Categorias' : cat}</option>
                  ))}
                </select>
              </div>

              {/* Status filter (Active / Inactive) */}
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">Situação:</span>
                <select 
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as any)}
                  className="bg-slate-50 border border-slate-200 text-xs font-bold text-slate-600 rounded-2xl py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                >
                  <option value="all">Todas Situações</option>
                  <option value="active">Ativo</option>
                  <option value="inactive">Inativo</option>
                </select>
              </div>

              {/* Stock status button group */}
              <div className="flex bg-slate-100 p-1 rounded-2xl text-[10px] font-bold uppercase tracking-wider">
                <button 
                  onClick={() => setStockFilter('all')}
                  className={`py-1.5 px-3 rounded-xl transition-colors ${stockFilter === 'all' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  Todos
                </button>
                <button 
                  onClick={() => setStockFilter('low_stock')}
                  className={`py-1.5 px-3 rounded-xl transition-colors ${stockFilter === 'low_stock' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  Estoque Baixo
                </button>
                <button 
                  onClick={() => setStockFilter('out_of_stock')}
                  className={`py-1.5 px-3 rounded-xl transition-colors ${stockFilter === 'out_of_stock' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  Esgotado
                </button>
              </div>

            </div>
          </div>
          
          {/* Active sorting indicators & metadata help banner */}
          <div className="flex flex-wrap items-center justify-between text-[11px] font-semibold text-slate-400 bg-slate-50/50 p-2.5 rounded-2xl">
            <div className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-blue-500" />
              <span>Exibindo <strong>{sortedList.length}</strong> de <strong>{products.length}</strong> produtos cadastrados.</span>
            </div>
            <div className="flex items-center gap-2 mt-1 sm:mt-0">
              <span>Ordenado por: <strong className="text-slate-600 uppercase tracking-wider">{sortBy === 'category' ? 'Categoria' : sortBy === 'name' ? 'Nome' : sortBy === 'code' ? 'Código Interno' : sortBy === 'price' ? 'Preço de Venda' : 'Estoque'}</strong> ({sortOrder === 'asc' ? 'Crescente' : 'Decrescente'})</span>
            </div>
          </div>
        </div>

        {/* Modern Catalog Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" id="catalog-products-table">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-[10px] font-bold uppercase tracking-widest border-b border-slate-200/60 select-none">
                <th className="py-4.5 px-6 text-center w-16">Foto</th>
                
                <th 
                  onClick={() => handleSort('code')}
                  className="py-4.5 px-6 cursor-pointer hover:bg-slate-100/50 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    Código Interno / EAN
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                
                <th 
                  onClick={() => handleSort('name')}
                  className="py-4.5 px-6 cursor-pointer hover:bg-slate-100/50 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    Nome / Marca
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                
                <th 
                  onClick={() => handleSort('category')}
                  className="py-4.5 px-6 cursor-pointer hover:bg-slate-100/50 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    Categoria
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                
                <th 
                  onClick={() => handleSort('stockQty')}
                  className="py-4.5 px-6 cursor-pointer hover:bg-slate-100/50 transition-colors text-center"
                >
                  <div className="flex items-center justify-center gap-1">
                    Estoque Atual / Min
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>

                <th className="py-4.5 px-6 text-right">Compra</th>
                
                <th 
                  onClick={() => handleSort('price')}
                  className="py-4.5 px-6 cursor-pointer hover:bg-slate-100/50 transition-colors text-right"
                >
                  <div className="flex items-center justify-end gap-1">
                    Preço de Venda
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                
                <th className="py-4.5 px-6 text-center w-24">Situação</th>
                <th className="py-4.5 px-6 text-center w-28">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {sortedList.map((prod) => {
                const isCritical = prod.stockQty <= prod.minStockQty;
                const isZero = prod.stockQty === 0;
                const isActive = (prod.status || 'active') === 'active';

                return (
                  <tr key={prod.id} className="hover:bg-slate-50/40 transition-colors group">
                    
                    {/* Visual Photo Column */}
                    <td className="py-3 px-6 text-center">
                      <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/60 flex items-center justify-center shrink-0 mx-auto shadow-2xs">
                        {prod.image ? (
                          <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <div className="text-blue-600 font-extrabold text-sm uppercase">
                            {prod.name.substring(0, 2)}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Internal code + Barcode */}
                    <td className="py-3 px-6 font-bold text-slate-700">
                      <div className="font-mono text-slate-800 tracking-tight">{prod.code}</div>
                      {prod.barcode ? (
                        <div className="text-[9px] text-slate-400 font-medium tracking-wider font-mono flex items-center gap-1 mt-0.5">
                          EAN: {prod.barcode}
                        </div>
                      ) : (
                        <div className="text-[9px] text-slate-300 italic font-medium mt-0.5">Sem código EAN</div>
                      )}
                    </td>

                    {/* Description + Brand */}
                    <td className="py-3 px-6">
                      <p className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-1">{prod.name}</p>
                      <div className="flex items-center gap-2 mt-0.5 text-[10px]">
                        {prod.brand ? (
                          <span className="text-slate-400 font-semibold uppercase tracking-wider">Marca: {prod.brand}</span>
                        ) : (
                          <span className="text-slate-300 italic">Marca não especificada</span>
                        )}
                        {prod.supplier && (
                          <>
                            <span className="text-slate-200">•</span>
                            <span className="text-slate-400 line-clamp-1">Fornecedor: {prod.supplier}</span>
                          </>
                        )}
                      </div>
                    </td>

                    {/* Category badge */}
                    <td className="py-3 px-6">
                      <span className="inline-block px-2.5 py-1 rounded-full text-[9px] font-bold bg-slate-100 text-slate-600 border border-slate-200/20 uppercase tracking-wider">
                        {prod.category || 'Geral'}
                      </span>
                    </td>

                    {/* Stock indicator */}
                    <td className="py-3 px-6 text-center">
                      <div className="inline-flex flex-col items-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          isZero 
                            ? 'bg-rose-50 text-rose-700 border border-rose-100' 
                            : isCritical 
                              ? 'bg-amber-50 text-amber-700 border border-amber-100' 
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                        }`}>
                          {isCritical && <AlertTriangle className="w-3 h-3 shrink-0" />}
                          {prod.stockQty} {prod.unit || 'UN'} 
                          {isZero ? ' (Esgotado)' : isCritical ? ' (Crítico)' : ' (OK)'}
                        </span>
                        {prod.location && (
                          <span className="text-[9px] text-slate-400 font-medium flex items-center gap-0.5 mt-1">
                            <MapPin className="w-2.5 h-2.5" /> {prod.location}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Cost / Purchase Price */}
                    <td className="py-3 px-6 font-bold text-slate-400 text-right">
                      R$ {prod.costPrice ? prod.costPrice.toFixed(2) : '0.00'}
                    </td>

                    {/* Sell Price */}
                    <td className="py-3 px-6 font-extrabold text-slate-800 text-right">
                      <div className="text-blue-600 font-black">R$ {prod.price.toFixed(2)}</div>
                      {prod.costPrice > 0 && prod.price > prod.costPrice && (
                        <span className="text-[9px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded-md mt-0.5 inline-block">
                          +{Math.round(((prod.price - prod.costPrice) / prod.costPrice) * 100)}% margem
                        </span>
                      )}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3 px-6 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
                        isActive 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                          : 'bg-slate-100 text-slate-400 border-slate-200'
                      }`}>
                        {isActive ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>

                    {/* Elegant Actions */}
                    <td className="py-3 px-6 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button 
                          onClick={() => {
                            setSelectedProductForHistory(prod);
                            setShowHistoryModal(true);
                          }}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                          title="Histórico do Produto"
                          id={`btn-history-${prod.id}`}
                        >
                          <History className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleOpenEdit(prod)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                          title="Editar Detalhes"
                          id={`btn-edit-${prod.id}`}
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => triggerDelete(prod.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                          title="Excluir Produto"
                          id={`btn-delete-${prod.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              
              {sortedList.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-16 text-center text-slate-400 font-bold">
                    <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                      <Box className="w-10 h-10 text-slate-300 mb-2.5" />
                      <p className="text-xs text-slate-500">Nenhum produto cadastrado que atenda a estes critérios de pesquisa e filtragem.</p>
                      <button 
                        onClick={handleOpenNew}
                        className="text-xs text-blue-600 hover:text-blue-700 font-bold underline mt-2"
                      >
                        Cadastre o primeiro produto agora
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FULL SCREEN MODAL DIALOG - REGISTER AND EDIT PRODUCT */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="product-form-modal">
          <div className="bg-white rounded-[32px] max-w-2xl w-full border border-slate-200/60 shadow-2xl p-7 relative max-h-[92vh] overflow-y-auto">
            
            <button 
              onClick={() => setShowForm(false)}
              className="absolute right-5 top-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
              title="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-5">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                <Box className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800 tracking-tight">
                  {editingProduct ? 'Editar Detalhes do Produto' : 'Cadastrar Novo Produto'}
                </h2>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">Preencha os dados cadastrais, regras fiscais e níveis de estocagem.</p>
              </div>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-6">
              
              {/* Part 1: Basic Identifiers */}
              <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100/80 space-y-4">
                <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2 mb-3">Informações Básicas</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* SKU / Internal Code */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Código Interno *</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        required
                        placeholder="Ex: PROD-101"
                        value={formCode}
                        onChange={(e) => setFormCode(e.target.value)}
                        className="flex-1 bg-white border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono"
                      />
                      <button 
                        type="button" 
                        onClick={handleGenerateCode}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3.5 rounded-xl text-[10px] uppercase tracking-wider transition-colors"
                      >
                        Gerar
                      </button>
                    </div>
                  </div>

                  {/* EAN / Barcode */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Código de Barras (EAN)</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Ex: 7891234567890"
                        value={formBarcode}
                        onChange={(e) => setFormBarcode(e.target.value)}
                        className="flex-1 bg-white border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono"
                      />
                      <button 
                        type="button" 
                        onClick={handleGenerateBarcode}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3.5 rounded-xl text-[10px] uppercase tracking-wider transition-colors"
                      >
                        EAN
                      </button>
                    </div>
                  </div>

                  {/* Name */}
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Descrição / Nome do Produto *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Ex: Coca-Cola Lata 350ml Zero Açúcar"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    />
                  </div>

                  {/* Brand */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Marca / Fabricante</label>
                    <input 
                      type="text" 
                      placeholder="Ex: Coca-Cola Company"
                      value={formBrand}
                      onChange={(e) => setFormBrand(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Categoria</label>
                    <select 
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-700 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    >
                      <option value="Alimentos">Alimentos</option>
                      <option value="Bebidas">Bebidas</option>
                      <option value="Limpeza">Limpeza</option>
                      <option value="Higiene">Higiene</option>
                      <option value="Outros">Outros</option>
                    </select>
                  </div>

                  {/* Unit & Status */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Unidade de Medida</label>
                    <select 
                      value={formUnit}
                      onChange={(e) => setFormUnit(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-700 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    >
                      <option value="UN">Unidade (UN)</option>
                      <option value="KG">Quilo (KG)</option>
                      <option value="CX">Caixa (CX)</option>
                      <option value="LT">Litro (LT)</option>
                      <option value="M">Metro (M)</option>
                      <option value="PCT">Pacote (PCT)</option>
                    </select>
                  </div>

                  {/* Status Situation */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Situação Cadastral</label>
                    <div className="flex bg-slate-100 p-1 rounded-xl">
                      <button 
                        type="button" 
                        onClick={() => setFormStatus('active')}
                        className={`flex-1 py-1.5 px-3 rounded-lg text-center font-bold text-xs transition-colors ${formStatus === 'active' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-500'}`}
                      >
                        Ativo
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setFormStatus('inactive')}
                        className={`flex-1 py-1.5 px-3 rounded-lg text-center font-bold text-xs transition-colors ${formStatus === 'inactive' ? 'bg-white text-rose-700 shadow-2xs' : 'text-slate-500'}`}
                      >
                        Inativo
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Part 2: Quantities & Locations */}
              <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100/80 space-y-4">
                <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2 mb-3 font-medium">Estoque & Localização</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Stock current */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Estoque Atual *</label>
                    <input 
                      type="number" 
                      step="0.001"
                      required
                      placeholder="0.00"
                      value={formStockQty}
                      onChange={(e) => setFormStockQty(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    />
                  </div>

                  {/* Stock minimum alert */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Estoque Mínimo</label>
                    <input 
                      type="number" 
                      step="0.001"
                      placeholder="0.00"
                      value={formMinStockQty}
                      onChange={(e) => setFormMinStockQty(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    />
                  </div>

                  {/* Location in physical warehouse */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Localização Física</label>
                    <input 
                      type="text" 
                      placeholder="Ex: Corredor B - Gôndola 4"
                      value={formLocation}
                      onChange={(e) => setFormLocation(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Part 3: Purchasing, Margins and Supplier */}
              <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100/80 space-y-4">
                <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2 mb-3 font-medium">Preços, Margens & Fornecedor</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Cost price */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Preço de Compra (R$)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      placeholder="0.00"
                      value={formCostPrice}
                      onChange={(e) => setFormCostPrice(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    />
                  </div>

                  {/* Sell price */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Preço de Venda (R$) *</label>
                    <input 
                      type="number" 
                      step="0.01"
                      required
                      placeholder="0.00"
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    />
                  </div>

                  {/* Supplier */}
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Fornecedor Preferencial</label>
                    <input 
                      type="text" 
                      placeholder="Ex: Ambev S.A."
                      value={formSupplier}
                      onChange={(e) => setFormSupplier(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Part 4: Image Attachment Drag and Drop */}
              <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100/80 space-y-4">
                <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2 mb-3 font-medium">Foto do Produto (Opcional)</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
                  
                  {/* Photo Preview Thumbnail */}
                  <div className="flex justify-center">
                    <div className="w-24 h-24 rounded-2xl overflow-hidden bg-white border border-slate-200 flex items-center justify-center relative group shadow-2xs">
                      {formImage ? (
                        <>
                          <img src={formImage} alt="Form preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          <button 
                            type="button"
                            onClick={() => setFormImage('')}
                            className="absolute inset-0 bg-slate-900/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-[10px] font-bold uppercase"
                          >
                            Excluir
                          </button>
                        </>
                      ) : (
                        <ImageIcon className="w-8 h-8 text-slate-300" />
                      )}
                    </div>
                  </div>

                  {/* Drag and Drop Zone */}
                  <div className="sm:col-span-3">
                    <div 
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-2xl p-4.5 text-center transition-all cursor-pointer ${dragActive ? 'border-blue-500 bg-blue-50/35' : 'border-slate-200 hover:border-blue-400'}`}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1.5" />
                      <p className="text-xs text-slate-600 font-semibold">Arraste a foto do produto aqui ou <span className="text-blue-600">busque no computador</span></p>
                      <p className="text-[9px] text-slate-400 mt-1 font-medium">Arquivos PNG, JPG ou GIF até 1MB</p>
                      
                      <input 
                        ref={fileInputRef}
                        type="file" 
                        accept="image/*"
                        onChange={handleFileInput}
                        className="hidden" 
                      />
                    </div>
                  </div>

                </div>
              </div>

              {/* Action and confirmation footer */}
              <div className="pt-6 border-t border-slate-100 flex justify-end gap-3">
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
                  {editingProduct ? 'Salvar Alterações' : 'Cadastrar Produto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CUSTOM CONFIRMATION DIALOG - EXCLUSION */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="delete-confirmation-modal">
          <div className="bg-white rounded-[32px] max-w-sm w-full border border-slate-200/60 shadow-2xl p-7 text-center relative">
            <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            
            <h3 className="text-base font-bold text-slate-800 tracking-tight">Excluir Produto Permanentemente?</h3>
            <p className="text-xs text-slate-400 font-medium mt-1.5 leading-relaxed">
              Esta ação removerá completamente o produto do catálogo de estoque. Não será possível reverter.
            </p>

            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-4.5 rounded-xl text-[11px] uppercase tracking-wider transition-all"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 px-4.5 rounded-xl text-[11px] uppercase tracking-wider transition-all shadow-md shadow-rose-600/10"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: REGISTRAR MOVIMENTAÇÃO DE ESTOQUE */}
      {showMovementForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="movement-form-modal">
          <div className="bg-white rounded-[32px] max-w-md w-full border border-slate-200/60 shadow-2xl p-7 relative">
            
            <button 
              onClick={() => setShowMovementForm(false)}
              className="absolute right-5 top-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
              title="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-5">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                <ArrowUpDown className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800 tracking-tight">Movimentar Estoque</h2>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">Lançar entrada, saída manual ou ajuste físico de inventário.</p>
              </div>
            </div>

            <form onSubmit={handleSaveMovement} className="space-y-4">
              {/* Product Select */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Produto *</label>
                <select
                  required
                  value={moveProductId}
                  onChange={(e) => setMoveProductId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                >
                  <option value="">Selecione um produto...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      [{p.code}] {p.name} (Saldo: {p.stockQty} {p.unit})
                    </option>
                  ))}
                </select>
              </div>

              {/* Movement Type */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Tipo de Movimentação *</label>
                <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setMoveType('input')}
                    className={`py-2 px-1 text-center font-bold text-[10px] rounded-lg uppercase tracking-wider transition-colors ${moveType === 'input' ? 'bg-emerald-600 text-white shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    Entrada
                  </button>
                  <button
                    type="button"
                    onClick={() => setMoveType('output')}
                    className={`py-2 px-1 text-center font-bold text-[10px] rounded-lg uppercase tracking-wider transition-colors ${moveType === 'output' ? 'bg-rose-600 text-white shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    Saída
                  </button>
                  <button
                    type="button"
                    onClick={() => setMoveType('adjustment')}
                    className={`py-2 px-1 text-center font-bold text-[10px] rounded-lg uppercase tracking-wider transition-colors ${moveType === 'adjustment' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    Ajuste
                  </button>
                </div>
              </div>

              {/* Quantity input */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  {moveType === 'adjustment' ? 'Nova Quantidade Real (Estoque Físico) *' : 'Quantidade *'}
                </label>
                <input
                  type="number"
                  step="0.001"
                  required
                  placeholder={moveType === 'adjustment' ? "Quantidade exata contada" : "Quantidade a movimentar"}
                  value={moveQty}
                  onChange={(e) => setMoveQty(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-mono"
                />
                {moveType === 'adjustment' && (
                  <p className="text-[9px] text-slate-400 font-medium mt-1">O estoque atual será atualizado diretamente para este valor, registrando a diferença.</p>
                )}
              </div>

              {/* Reason / Motivo */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Motivo / Justificativa</label>
                <input
                  type="text"
                  placeholder={
                    moveType === 'input' 
                      ? 'Ex: Reposição de mercadorias, compra direta' 
                      : moveType === 'output' 
                        ? 'Ex: Produto avariado, perda, consumo interno' 
                        : 'Ex: Inventário de balanço mensal'
                  }
                  value={moveReason}
                  onChange={(e) => setMoveReason(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setShowMovementForm(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-4.5 rounded-xl text-[11px] uppercase tracking-wider transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-5 rounded-xl text-[11px] uppercase tracking-wider transition-colors shadow-md shadow-indigo-600/10"
                >
                  Lançar Movimentação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: HISTÓRICO DE MOVIMENTAÇÕES DO PRODUTO */}
      {showHistoryModal && selectedProductForHistory && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="product-history-modal">
          <div className="bg-white rounded-[32px] max-w-2xl w-full border border-slate-200/60 shadow-2xl p-7 relative max-h-[85vh] overflow-hidden flex flex-col">
            
            <button 
              onClick={() => {
                setShowHistoryModal(false);
                setSelectedProductForHistory(null);
              }}
              className="absolute right-5 top-5 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
              title="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-4 shrink-0">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                <History className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800 tracking-tight">Histórico do Produto</h2>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">
                  [{selectedProductForHistory.code}] {selectedProductForHistory.name}
                </p>
              </div>
            </div>

            {/* List and Table */}
            <div className="flex-1 overflow-y-auto min-h-0 pr-1">
              {stockMovements.filter(m => m.productId === selectedProductForHistory.id).length === 0 ? (
                <div className="py-12 text-center text-slate-400 font-bold">
                  <ArrowUpDown className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-500">Nenhuma movimentação de estoque registrada para este produto.</p>
                </div>
              ) : (
                <div className="border border-slate-200/60 rounded-2xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-400 text-[9px] font-bold uppercase tracking-widest border-b border-slate-200/60 select-none">
                        <th className="py-3 px-4">Data / Hora</th>
                        <th className="py-3 px-4">Usuário</th>
                        <th className="py-3 px-4 text-center">Tipo</th>
                        <th className="py-3 px-4 text-right">Quantidade</th>
                        <th className="py-3 px-4">Motivo</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {stockMovements
                        .filter(m => m.productId === selectedProductForHistory.id)
                        .map(m => {
                          const isInput = m.type === 'input';
                          const isOutput = m.type === 'output';
                          const isAdjustment = m.type === 'adjustment';

                          return (
                            <tr key={m.id} className="hover:bg-slate-50/50 transition-colors">
                              {/* Date & Time */}
                              <td className="py-2.5 px-4 font-semibold text-slate-600">
                                <span className="block">{new Date(m.createdAt).toLocaleDateString('pt-BR')}</span>
                                <span className="block text-[10px] text-slate-400 mt-0.5">
                                  {new Date(m.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </td>

                              {/* User Profile */}
                              <td className="py-2.5 px-4 font-bold text-slate-700">
                                {m.userName}
                              </td>

                              {/* Badge */}
                              <td className="py-2.5 px-4 text-center">
                                <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
                                  isInput 
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                    : isOutput 
                                      ? 'bg-rose-50 text-rose-700 border-rose-200' 
                                      : 'bg-blue-50 text-blue-700 border-blue-200'
                                }`}>
                                  {isInput ? 'Entrada' : isOutput ? 'Saída' : 'Ajuste'}
                                </span>
                              </td>

                              {/* Quantity indicator with sign */}
                              <td className={`py-2.5 px-4 text-right font-extrabold text-xs ${
                                isInput 
                                  ? 'text-emerald-600' 
                                  : isOutput 
                                    ? 'text-rose-600' 
                                    : 'text-blue-600'
                              }`}>
                                {isInput ? `+${m.quantity}` : isOutput ? `-${m.quantity}` : `=${m.quantity}`} {selectedProductForHistory.unit || 'UN'}
                              </td>

                              {/* Motivo */}
                              <td className="py-2.5 px-4 text-slate-500 font-medium max-w-[180px] truncate" title={m.reason}>
                                {m.reason}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-slate-100 flex justify-end shrink-0 mt-4">
              <button
                type="button"
                onClick={() => {
                  setShowHistoryModal(false);
                  setSelectedProductForHistory(null);
                }}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-5 rounded-xl text-[11px] uppercase tracking-wider transition-colors"
              >
                Fechar Histórico
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
