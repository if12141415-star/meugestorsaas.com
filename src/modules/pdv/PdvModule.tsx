/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { useDb } from '../../hooks/useDb';
import { SaleItem, Product, Client, Sale, UserProfile } from '../../types';
import { dbService } from '../../services/db';
import { 
  Search, ShoppingCart, Trash2, Plus, Minus, User, 
  DollarSign, Percent, ArrowLeftRight, Check, AlertCircle, X, Printer,
  Lock, Shield, ArrowDownRight, ArrowUpLeft, Wifi, WifiOff, RefreshCw, Layers, LogOut
} from 'lucide-react';

export function PdvModule() {
  const { 
    getProducts, getClients, addSale, getCaixaStatus, abrirCaixa, fecharCaixa, getUsers, getCurrentUser, setCurrentUser
  } = useDb();

  const products = getProducts();
  const clients = getClients();
  const users = getUsers();
  const registerStatus = getCaixaStatus();

  // -----------------------------------------------------------------
  // 1. STATE & AUTOMATIC RECOVERY (Rule 3)
  // -----------------------------------------------------------------
  const [operator, setOperator] = useState<UserProfile | null>(() => {
    const val = localStorage.getItem('mg_pdv_operator');
    return val ? JSON.parse(val) : null;
  });

  const [basket, setBasket] = useState<SaleItem[]>(() => {
    const val = localStorage.getItem('mg_pdv_basket');
    return val ? JSON.parse(val) : [];
  });

  const [selectedClient, setSelectedClient] = useState<Client | null>(() => {
    const val = localStorage.getItem('mg_pdv_selected_client');
    return val ? JSON.parse(val) : null;
  });

  const [discountValue, setDiscountValue] = useState<string>(() => {
    return localStorage.getItem('mg_pdv_discount_value') || '0.00';
  });

  const [discountType, setDiscountType] = useState<'fixed' | 'percent'>(() => {
    return (localStorage.getItem('mg_pdv_discount_type') as 'fixed' | 'percent') || 'fixed';
  });

  const [paymentMethod, setPaymentMethod] = useState<'money' | 'credit_card' | 'debit_card' | 'pix' | 'other'>(() => {
    return (localStorage.getItem('mg_pdv_payment_method') as any) || 'money';
  });

  const [amountReceived, setAmountReceived] = useState<string>(() => {
    return localStorage.getItem('mg_pdv_amount_received') || '';
  });

  const [offlineMode, setOfflineMode] = useState<boolean>(() => {
    return localStorage.getItem('mg_pdv_offline') === 'true';
  });

  const [offlineQueue, setOfflineQueue] = useState<Sale[]>(() => {
    const val = localStorage.getItem('mg_pdv_offline_queue');
    return val ? JSON.parse(val) : [];
  });

  // Local ephemeral states (not restored)
  const [searchQuery, setSearchQuery] = useState('');
  const [openingBalance, setOpeningBalance] = useState('200.00');
  const [errorMsg, setErrorMsg] = useState('');
  const [showReceipt, setShowReceipt] = useState(false);
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);
  
  // Modals
  const [showSangriaModal, setShowSangriaModal] = useState(false);
  const [showSuprimentoModal, setShowSuprimentoModal] = useState(false);
  const [showEndShiftModal, setShowEndShiftModal] = useState(false);
  const [showCloseRegisterScreen, setShowCloseRegisterScreen] = useState(false);

  // Authentication override / override credentials
  const [adminAuthUser, setAdminAuthUser] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Sangria / Suprimento Form states
  const [txnAmount, setTxnAmount] = useState('');
  const [txnReason, setTxnReason] = useState('');

  // Operator Login Form
  const [loginUserId, setLoginUserId] = useState(users[0]?.id || '');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const searchInputRef = useRef<HTMLInputElement>(null);

  // -----------------------------------------------------------------
  // 2. PERSISTENCE PERSISTERS (Rule 3)
  // -----------------------------------------------------------------
  useEffect(() => {
    if (operator) {
      localStorage.setItem('mg_pdv_operator', JSON.stringify(operator));
    } else {
      localStorage.removeItem('mg_pdv_operator');
    }
    dbService.notify(); // refresh layout
  }, [operator]);

  useEffect(() => {
    localStorage.setItem('mg_pdv_basket', JSON.stringify(basket));
  }, [basket]);

  useEffect(() => {
    if (selectedClient) {
      localStorage.setItem('mg_pdv_selected_client', JSON.stringify(selectedClient));
    } else {
      localStorage.removeItem('mg_pdv_selected_client');
    }
  }, [selectedClient]);

  useEffect(() => {
    localStorage.setItem('mg_pdv_discount_value', discountValue);
  }, [discountValue]);

  useEffect(() => {
    localStorage.setItem('mg_pdv_discount_type', discountType);
  }, [discountType]);

  useEffect(() => {
    localStorage.setItem('mg_pdv_payment_method', paymentMethod);
  }, [paymentMethod]);

  useEffect(() => {
    localStorage.setItem('mg_pdv_amount_received', amountReceived);
  }, [amountReceived]);

  useEffect(() => {
    localStorage.setItem('mg_pdv_offline', String(offlineMode));
  }, [offlineMode]);

  useEffect(() => {
    localStorage.setItem('mg_pdv_offline_queue', JSON.stringify(offlineQueue));
  }, [offlineQueue]);

  // Focus Search input on load
  useEffect(() => {
    if (registerStatus.aberto && operator && !showEndShiftModal && !showSangriaModal && !showSuprimentoModal && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [registerStatus.aberto, operator, showEndShiftModal, showSangriaModal, showSuprimentoModal]);

  // Prevent Navigation / Closing window (Rule 2)
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      const isRegisterOpen = registerStatus.aberto;
      const isOperatorActive = !!operator;
      if (isOperatorActive || isRegisterOpen) {
        e.preventDefault();
        e.returnValue = 'Existe um caixa aberto. Tem certeza de que deseja sair?';
        return e.returnValue;
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [registerStatus.aberto, operator]);

  // -----------------------------------------------------------------
  // 3. CALCS
  // -----------------------------------------------------------------
  const subtotal = basket.reduce((sum, item) => sum + item.total, 0);
  const discountAmount = (() => {
    const val = parseFloat(discountValue) || 0;
    if (discountType === 'fixed') return val;
    return (subtotal * val) / 100;
  })();
  const total = Math.max(0, subtotal - discountAmount);
  const changeDue = (() => {
    const rec = parseFloat(amountReceived) || 0;
    if (rec < total) return 0;
    return rec - total;
  })();

  // -----------------------------------------------------------------
  // 4. ACTION HANDLERS
  // -----------------------------------------------------------------
  const filteredProducts = searchQuery.trim() === '' 
    ? [] 
    : products.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.barcode && p.barcode.toLowerCase().includes(searchQuery.toLowerCase())) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase())
      );

  const handleAddToBasket = (product: Product) => {
    if (product.stockQty <= 0) {
      setErrorMsg(`Produto ${product.name} está sem estoque!`);
      setTimeout(() => setErrorMsg(''), 4000);
      return;
    }

    const existingIdx = basket.findIndex(item => item.productId === product.id);
    if (existingIdx >= 0) {
      const currentQty = basket[existingIdx].quantity;
      if (currentQty >= product.stockQty) {
        setErrorMsg(`Estoque insuficiente! Apenas ${product.stockQty} unidades disponíveis.`);
        setTimeout(() => setErrorMsg(''), 4000);
        return;
      }
      const updated = [...basket];
      updated[existingIdx].quantity += 1;
      updated[existingIdx].total = updated[existingIdx].quantity * updated[existingIdx].price;
      setBasket(updated);
    } else {
      setBasket([...basket, {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        discount: 0,
        total: product.price
      }]);
    }
    setSearchQuery('');
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  const handleUpdateQty = (productId: string, newQty: number) => {
    if (newQty <= 0) {
      setBasket(basket.filter(item => item.productId !== productId));
      return;
    }
    const product = products.find(p => p.id === productId);
    if (product && newQty > product.stockQty) {
      setErrorMsg(`Estoque insuficiente! Máximo de ${product.stockQty} unidades.`);
      setTimeout(() => setErrorMsg(''), 4000);
      return;
    }

    const updated = basket.map(item => {
      if (item.productId === productId) {
        return {
          ...item,
          quantity: newQty,
          total: newQty * item.price
        };
      }
      return item;
    });
    setBasket(updated);
  };

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim() === '') return;

    const queryLower = searchQuery.trim().toLowerCase();
    const found = products.find(p => p.code.toLowerCase() === queryLower || (p.barcode && p.barcode.toLowerCase() === queryLower));
    if (found) {
      handleAddToBasket(found);
    } else if (filteredProducts.length > 0) {
      handleAddToBasket(filteredProducts[0]);
    } else {
      setErrorMsg('Nenhum produto encontrado com este código ou nome.');
      setTimeout(() => setErrorMsg(''), 4000);
    }
  };

  const handleCheckout = () => {
    if (basket.length === 0) {
      setErrorMsg('Adicione pelo menos um item à cesta para finalizar.');
      setTimeout(() => setErrorMsg(''), 4000);
      return;
    }

    if (paymentMethod === 'money' && amountReceived && parseFloat(amountReceived) < total) {
      setErrorMsg('O valor recebido em dinheiro é inferior ao total da compra.');
      setTimeout(() => setErrorMsg(''), 4000);
      return;
    }

    const saleNumber = 'VENDA-' + String(Date.now()).substring(7);
    const sale: Sale = {
      id: 's_' + Date.now(),
      saleNumber,
      items: basket,
      subtotal,
      discount: discountAmount,
      total,
      paymentMethod,
      paymentStatus: 'paid',
      operatorId: operator?.id || 'op1',
      operatorName: operator?.name || 'Operador',
      clientId: selectedClient?.id,
      clientName: selectedClient?.name,
      createdAt: new Date().toISOString()
    };

    if (offlineMode) {
      // Save Offline
      const updatedQueue = [...offlineQueue, sale];
      setOfflineQueue(updatedQueue);
      
      // Update Caixa balance in register state (local simulation of shift)
      const currentCaixa = getCaixaStatus();
      if (paymentMethod === 'money') {
        const currentSaldo = currentCaixa.saldoAtual !== undefined ? currentCaixa.saldoAtual : currentCaixa.valorInicial;
        const updatedCaixa = { ...currentCaixa, saldoAtual: currentSaldo + total };
        localStorage.setItem('mg_caixa_aberto', JSON.stringify(updatedCaixa));
      }

      setCompletedSale(sale);
      setShowReceipt(true);
      
      // Clear Basket progress
      setBasket([]);
      setSelectedClient(null);
      setDiscountValue('0.00');
      setAmountReceived('');
      setSearchQuery('');
      dbService.logAction('Venda Offline', `Venda ${saleNumber} salva em contingência offline.`);
    } else {
      // Save Online
      addSale(sale);

      // Record cash change in registers if money
      const currentCaixa = getCaixaStatus();
      if (paymentMethod === 'money') {
        const currentSaldo = currentCaixa.saldoAtual !== undefined ? currentCaixa.saldoAtual : currentCaixa.valorInicial;
        const updatedCaixa = { ...currentCaixa, saldoAtual: currentSaldo + total };
        localStorage.setItem('mg_caixa_aberto', JSON.stringify(updatedCaixa));
      }

      setCompletedSale(sale);
      setShowReceipt(true);
      
      // Clear Basket progress
      setBasket([]);
      setSelectedClient(null);
      setDiscountValue('0.00');
      setAmountReceived('');
      setSearchQuery('');
    }
  };

  const syncOfflineQueue = () => {
    if (offlineQueue.length === 0) return;
    offlineQueue.forEach(sale => {
      addSale(sale);
    });
    dbService.logAction('PDV Sync', `${offlineQueue.length} vendas offline foram sincronizadas com sucesso.`);
    alert(`${offlineQueue.length} vendas offline sincronizadas com sucesso com a nuvem do ERP!`);
    setOfflineQueue([]);
  };

  const handleOpenRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(openingBalance) || 0;
    
    // Explicitly seed saldoAtual = valorInicial
    const status = { 
      aberto: true, 
      valorInicial: val, 
      saldoAtual: val, 
      operador: operator?.name || 'Operador', 
      dataAbertura: new Date().toISOString() 
    };
    localStorage.setItem('mg_caixa_aberto', JSON.stringify(status));
    dbService.logAction('Abertura de Caixa', `Caixa operacional aberto por ${operator?.name} com fundo de R$ ${val.toFixed(2)}.`);
    dbService.notify();
  };

  // -----------------------------------------------------------------
  // 5. OPERATOR LOGIN HANDLER (PIN 123456)
  // -----------------------------------------------------------------
  const handleOperatorLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const foundUser = users.find(u => u.id === loginUserId);
    if (!foundUser) {
      setLoginError('Por favor, selecione um usuário.');
      return;
    }
    if (loginPassword !== '123456') {
      setLoginError('Senha/PIN inválido. Use 123456 para testar.');
      return;
    }

    setOperator(foundUser);
    setLoginPassword('');
    setLoginError('');
  };

  const handleKeyPressPin = (num: string) => {
    setLoginPassword(prev => (prev + num).slice(0, 6));
  };

  // -----------------------------------------------------------------
  // 6. SANGRIA & SUPRIMENTO HANDLERS (AUTHORIZED)
  // -----------------------------------------------------------------
  const handleSangria = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(txnAmount) || 0;
    if (amt <= 0) {
      setAuthError('Informe um valor de retirada válido.');
      return;
    }
    if (!txnReason.trim()) {
      setAuthError('Justificativa obrigatória.');
      return;
    }

    // Verify authorized manager credentials
    const authUser = users.find(u => u.id === adminAuthUser);
    if (!authUser || (authUser.role !== 'admin' && authUser.role !== 'superadmin')) {
      setAuthError('Somente administradores podem autorizar Sangria.');
      return;
    }
    if (authPassword !== '123456') {
      setAuthError('Senha de autorização inválida.');
      return;
    }

    // Process
    const caixa = getCaixaStatus();
    const currentSaldo = caixa.saldoAtual !== undefined ? caixa.saldoAtual : caixa.valorInicial;
    if (amt > currentSaldo) {
      setAuthError('Valor de sangria excede o saldo disponível em caixa.');
      return;
    }

    const updatedCaixa = { ...caixa, saldoAtual: currentSaldo - amt };
    localStorage.setItem('mg_caixa_aberto', JSON.stringify(updatedCaixa));
    
    // Save locally in custom transactions store
    const key = `mg_sangria_${caixa.dataAbertura}`;
    const txns = JSON.parse(localStorage.getItem(key) || '[]');
    txns.push({ amount: amt, reason: txnReason, authorizedBy: authUser.name, time: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(txns));

    // Automatically post an Expense financial record for Sangria
    dbService.addFinancialRecord({
      id: 'f_sangria_' + Date.now(),
      type: 'expense',
      category: 'Sangria de Caixa',
      description: `Sangria de Caixa: ${txnReason} (Aut: ${authUser.name})`,
      amount: amt,
      date: new Date().toISOString().substring(0, 10),
      status: 'paid',
      paymentMethod: 'money',
      userName: operator?.name || authUser.name,
      createdAt: new Date().toISOString()
    });

    dbService.logAction('Sangria de Caixa', `Sangria de R$ ${amt.toFixed(2)} autorizada por ${authUser.name}. Justificativa: ${txnReason}`);
    dbService.notify();

    // Reset Form
    setTxnAmount('');
    setTxnReason('');
    setAuthPassword('');
    setAuthError('');
    setShowSangriaModal(false);
    alert('Sangria realizada e registrada com sucesso!');
  };

  const handleSuprimento = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(txnAmount) || 0;
    if (amt <= 0) {
      setAuthError('Informe um valor de suprimento válido.');
      return;
    }
    if (!txnReason.trim()) {
      setAuthError('Justificativa obrigatória.');
      return;
    }

    // Verify operator or supervisor PIN
    const authUser = users.find(u => u.id === adminAuthUser);
    if (!authUser) {
      setAuthError('Selecione um usuário autorizador.');
      return;
    }
    if (authPassword !== '123456') {
      setAuthError('Senha de autorização inválida.');
      return;
    }

    // Process
    const caixa = getCaixaStatus();
    const currentSaldo = caixa.saldoAtual !== undefined ? caixa.saldoAtual : caixa.valorInicial;
    const updatedCaixa = { ...caixa, saldoAtual: currentSaldo + amt };
    localStorage.setItem('mg_caixa_aberto', JSON.stringify(updatedCaixa));

    // Save locally in custom transactions store
    const key = `mg_suprimento_${caixa.dataAbertura}`;
    const txns = JSON.parse(localStorage.getItem(key) || '[]');
    txns.push({ amount: amt, reason: txnReason, authorizedBy: authUser.name, time: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(txns));

    // Automatically post an Income financial record for Suprimento
    dbService.addFinancialRecord({
      id: 'f_suprimento_' + Date.now(),
      type: 'income',
      category: 'Suprimento de Caixa',
      description: `Suprimento de Caixa: ${txnReason} (Aut: ${authUser.name})`,
      amount: amt,
      date: new Date().toISOString().substring(0, 10),
      status: 'paid',
      paymentMethod: 'money',
      userName: operator?.name || authUser.name,
      createdAt: new Date().toISOString()
    });

    dbService.logAction('Suprimento de Caixa', `Aporte de R$ ${amt.toFixed(2)} autorizado por ${authUser.name}. Justificativa: ${txnReason}`);
    dbService.notify();

    // Reset Form
    setTxnAmount('');
    setTxnReason('');
    setAuthPassword('');
    setAuthError('');
    setShowSuprimentoModal(false);
    alert('Suprimento adicionado e registrado com sucesso!');
  };

  // -----------------------------------------------------------------
  // 7. END SHIFT HANDLERS (Rule 1 & Rule 5)
  // -----------------------------------------------------------------
  const handleVerifyEndShift = (e: React.FormEvent) => {
    e.preventDefault();
    // Validate credentials: must be either the operator's password or an admin password
    const authUser = users.find(u => u.id === adminAuthUser);
    if (!authUser) {
      setAuthError('Por favor, selecione um usuário.');
      return;
    }

    if (authPassword !== '123456') {
      setAuthError('Senha inválida.');
      return;
    }

    // Proceed to Close Register Screen
    setAuthPassword('');
    setAuthError('');
    setShowEndShiftModal(false);
    setShowCloseRegisterScreen(true);
  };

  const handleConfirmCloseRegister = (declaredCash: number) => {
    const caixa = getCaixaStatus();
    
    // Final closure and logging
    fecharCaixa(declaredCash, operator?.name || 'Operador');

    // Clear PDV Session state
    localStorage.removeItem('mg_pdv_operator');
    localStorage.removeItem('mg_pdv_basket');
    localStorage.removeItem('mg_pdv_selected_client');
    localStorage.removeItem('mg_pdv_discount_value');
    localStorage.removeItem('mg_pdv_discount_type');
    localStorage.removeItem('mg_pdv_payment_method');
    localStorage.removeItem('mg_pdv_amount_received');

    // Reset states
    setOperator(null);
    setBasket([]);
    setSelectedClient(null);
    setDiscountValue('0.00');
    setAmountReceived('');
    setShowCloseRegisterScreen(false);

    const systemUser = getCurrentUser();
    if (systemUser?.role === 'operator') {
      setCurrentUser(null);
      alert('Turno encerrado e caixa fechado com sucesso. Sessão finalizada.');
    } else {
      alert('Turno encerrado e caixa fechado com sucesso. Retornando ao Dashboard.');
    }
    
    dbService.notify(); // triggers layout mode swap
  };

  // -----------------------------------------------------------------
  // RENDER LAYER A: Operator Login Screen (Rule 5)
  // -----------------------------------------------------------------
  if (!operator) {
    return (
      <div className="max-w-4xl mx-auto my-6 grid grid-cols-1 md:grid-cols-2 bg-white rounded-[32px] border border-slate-200/60 shadow-lg overflow-hidden animate-fadeIn" id="pdv-operator-login">
        
        {/* Left Section: Info Panel */}
        <div className="bg-slate-950 p-8 sm:p-12 text-white flex flex-col justify-between space-y-8">
          <div className="space-y-3">
            <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center font-black text-lg italic">
              M
            </div>
            <h2 className="text-xl font-black tracking-tight">Frente de Caixa ERP</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Ambiente dedicado à operação de caixa de vendas rápidas, controle de sangrias e suprimento operacional de turnos.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex gap-3.5 items-start">
              <Shield className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold">Acesso Restrito</h4>
                <p className="text-[10px] text-slate-500 font-medium">Os operadores não possuem privilégios de navegação para áreas administrativas e financeiras do sistema.</p>
              </div>
            </div>

            <div className="flex gap-3.5 items-start">
              <Wifi className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold">Modo Offline Habilitado</h4>
                <p className="text-[10px] text-slate-500 font-medium">As vendas em contingência são mantidas localmente de forma segura e sincronizadas ao reestabelecer conexão.</p>
              </div>
            </div>
          </div>

          <p className="text-[9px] text-slate-500 font-extrabold tracking-widest uppercase">
            Sistema Meu Gestor ERP v2.0
          </p>
        </div>

        {/* Right Section: PIN Authentication Pad */}
        <div className="p-8 sm:p-10 flex flex-col justify-center space-y-6 bg-slate-50/50">
          <div className="text-center md:text-left">
            <h3 className="text-sm font-bold text-slate-800 tracking-tight">Identifique-se para Iniciar</h3>
            <p className="text-[11px] text-slate-400 font-medium mt-1">Selecione seu perfil e digite seu PIN numérico de 6 dígitos.</p>
          </div>

          {loginError && (
            <div className="bg-rose-50 border border-rose-100 text-rose-700 text-xs font-bold p-3 rounded-2xl flex items-center gap-2 animate-pulse">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleOperatorLogin} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Operador de Turno</label>
              <select
                value={loginUserId}
                onChange={(e) => {
                  setLoginUserId(e.target.value);
                  setLoginError('');
                }}
                className="w-full bg-white border border-slate-200 rounded-2xl py-3 px-3.5 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
              >
                <option value="">Selecione o operador...</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Senha de Operador / PIN</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  placeholder="PIN de 6 dígitos"
                  readOnly
                  value={loginPassword}
                  className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-10 pr-4 text-slate-800 font-bold focus:outline-none text-sm tracking-widest text-center shadow-xs"
                />
              </div>
              <p className="text-[10px] text-slate-400 font-semibold mt-1.5 text-center">Senha padrão de testes do operador: <strong className="text-blue-600">123456</strong></p>
            </div>

            {/* Virtual PIN Pad */}
            <div className="grid grid-cols-3 gap-2 max-w-[240px] mx-auto pt-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleKeyPressPin(num)}
                  className="w-14 h-12 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-extrabold rounded-xl text-sm flex items-center justify-center transition-colors shadow-xs active:scale-95"
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setLoginPassword('')}
                className="w-14 h-12 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-xl text-[10px] flex items-center justify-center transition-colors shadow-xs active:scale-95 uppercase tracking-wider"
              >
                Limpar
              </button>
              <button
                type="button"
                onClick={() => handleKeyPressPin('0')}
                className="w-14 h-12 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-extrabold rounded-xl text-sm flex items-center justify-center transition-colors shadow-xs active:scale-95"
              >
                0
              </button>
              <button
                type="button"
                onClick={() => setLoginPassword(prev => prev.slice(0, -1))}
                className="w-14 h-12 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl text-xs flex items-center justify-center transition-colors shadow-xs active:scale-95"
              >
                ⌫
              </button>
            </div>

            <button
              type="submit"
              disabled={!loginUserId || loginPassword.length < 6}
              className={`w-full font-extrabold py-3.5 rounded-2xl text-xs uppercase tracking-widest shadow-md transition-all active:scale-95 mt-4 ${(!loginUserId || loginPassword.length < 6) ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/10'}`}
            >
              Confirmar Identidade
            </button>
          </form>
        </div>
      </div>
    );
  }

  // -----------------------------------------------------------------
  // RENDER LAYER B: Close Cash Register Screen (Turno closure - Rule 5)
  // -----------------------------------------------------------------
  if (showCloseRegisterScreen) {
    const caixa = getCaixaStatus();
    const startingFund = parseFloat(caixa.valorInicial) || 0;
    
    // Retrieve sales to calculate total cash versus other cards in current shift
    // Real filters: sales created since caixa dataAbertura
    const currentShiftSales = dbService.getSales().filter(s => s.createdAt >= caixa.dataAbertura);
    const cashSalesTotal = currentShiftSales
      .filter(s => s.paymentMethod === 'money')
      .reduce((sum, s) => sum + s.total, 0);
    const otherSalesTotal = currentShiftSales
      .filter(s => s.paymentMethod !== 'money')
      .reduce((sum, s) => sum + s.total, 0);

    // Sangrias and Suprimentos for the shift
    const keySangria = `mg_sangria_${caixa.dataAbertura}`;
    const keySuprimento = `mg_suprimento_${caixa.dataAbertura}`;
    const sangriaList = JSON.parse(localStorage.getItem(keySangria) || '[]');
    const suprimentoList = JSON.parse(localStorage.getItem(keySuprimento) || '[]');

    const totalSangria = sangriaList.reduce((sum: number, s: any) => sum + s.amount, 0);
    const totalSuprimento = suprimentoList.reduce((sum: number, s: any) => sum + s.amount, 0);

    const expectedCashBalance = Math.max(0, startingFund + totalSuprimento - totalSangria + cashSalesTotal);

    return (
      <div className="max-w-xl mx-auto my-6 bg-white rounded-[32px] border border-slate-200/60 shadow-lg overflow-hidden animate-fadeIn" id="pdv-close-caixa-screen">
        <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-rose-500" />
            <div>
              <h2 className="text-sm font-bold tracking-tight uppercase">Conferência de Fechamento de Turno</h2>
              <p className="text-[10px] text-slate-400 font-medium">Caixa Operado por: {operator?.name}</p>
            </div>
          </div>
          <span className="text-[9px] bg-slate-800 text-slate-300 font-black px-2.5 py-1 rounded-md uppercase tracking-wider">Aberto em: {new Date(caixa.dataAbertura).toLocaleTimeString()}</span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-3.5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Resumo Estatístico</h3>
            
            <div className="grid grid-cols-2 gap-3.5">
              <div className="bg-slate-50 border border-slate-200/50 p-4 rounded-2xl">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Fundo de Reserva Inicial</span>
                <span className="text-sm font-black text-slate-800 block mt-1">R$ {startingFund.toFixed(2)}</span>
              </div>

              <div className="bg-slate-50 border border-slate-200/50 p-4 rounded-2xl">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Vendas em Dinheiro</span>
                <span className="text-sm font-black text-emerald-600 block mt-1">+ R$ {cashSalesTotal.toFixed(2)}</span>
              </div>

              <div className="bg-slate-50 border border-slate-200/50 p-4 rounded-2xl">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Suprimentos Aplicados</span>
                <span className="text-sm font-black text-blue-600 block mt-1">+ R$ {totalSuprimento.toFixed(2)}</span>
              </div>

              <div className="bg-slate-50 border border-slate-200/50 p-4 rounded-2xl">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Sangrias Efetuadas</span>
                <span className="text-sm font-black text-rose-600 block mt-1">- R$ {totalSangria.toFixed(2)}</span>
              </div>
            </div>

            <div className="bg-slate-900 text-white p-4.5 rounded-2xl flex justify-between items-center">
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">SALDO FÍSICO ESPERADO</span>
                <p className="text-[10px] text-slate-400 mt-0.5 font-medium">(Fundo + Aportes - Retiradas + Vendas Dinheiro)</p>
              </div>
              <div className="text-right">
                <span className="text-xl font-black text-blue-400">R$ {expectedCashBalance.toFixed(2)}</span>
              </div>
            </div>

            {/* Other Payment Summary cards */}
            <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-2xl flex justify-between items-center text-xs">
              <span className="text-slate-550 font-bold uppercase text-[9px] tracking-wider">Outras Vendas (PIX, Cartões, Outros)</span>
              <span className="font-extrabold text-slate-700">R$ {otherSalesTotal.toFixed(2)}</span>
            </div>
          </div>

          <form onSubmit={(e) => {
            e.preventDefault();
            const inputVal = (e.currentTarget.elements.namedItem('declaredCash') as HTMLInputElement).value;
            handleConfirmCloseRegister(parseFloat(inputVal) || 0);
          }} className="space-y-4 pt-4 border-t border-slate-100">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Conferência: Valor Declarado Físico (R$)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">R$</span>
                <input 
                  type="number" 
                  step="0.01" 
                  required 
                  name="declaredCash"
                  defaultValue={expectedCashBalance.toFixed(2)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-10 pr-4 text-slate-800 font-extrabold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-xs"
                />
              </div>
              <p className="text-[10px] text-slate-400 font-semibold mt-1">Insira a quantia real em dinheiro encontrada na gaveta física do caixa.</p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowCloseRegisterScreen(false);
                  dbService.notify();
                }}
                className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3.5 rounded-2xl text-xs uppercase tracking-wider transition-all"
              >
                Voltar
              </button>
              <button
                type="submit"
                className="w-2/3 bg-rose-600 hover:bg-rose-700 text-white font-black py-3.5 rounded-2xl text-xs uppercase tracking-wider transition-all shadow-md shadow-rose-600/10 active:scale-95"
              >
                Encerrar Caixa Operacional
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // -----------------------------------------------------------------
  // RENDER LAYER C: Caixa Fechado State (Open Caixa - Rule 5)
  // -----------------------------------------------------------------
  if (!registerStatus.aberto) {
    return (
      <div className="max-w-md mx-auto my-12 animate-fadeIn" id="pdv-caixa-fechado">
        <div className="bg-white p-8 rounded-[32px] border border-slate-200/60 shadow-lg text-center space-y-6">
          <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-800 tracking-tight">O Caixa está Fechado</h2>
            <p className="text-xs text-slate-400 font-bold mt-2">Para registrar vendas no PDV, abra o caixa informando o fundo de reserva (troco inicial).</p>
          </div>
          
          <form onSubmit={handleOpenRegister} className="space-y-4 text-left">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Fundo de Caixa Inicial (R$)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">R$</span>
                <input 
                  type="number" 
                  step="0.01"
                  required
                  value={openingBalance}
                  onChange={(e) => setOpeningBalance(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-10 pr-4 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Operador Responsável</label>
              <input 
                type="text" 
                disabled
                value={operator.name}
                className="w-full bg-slate-100 border border-slate-200 rounded-2xl py-3 px-4 text-slate-400 font-semibold text-xs"
              />
            </div>
            
            <div className="flex gap-2 pt-2">
              <button 
                type="button" 
                onClick={() => {
                  localStorage.removeItem('mg_pdv_operator');
                  setOperator(null);
                }}
                className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3.5 rounded-2xl text-xs transition-all uppercase"
              >
                Trocar Op.
              </button>
              <button 
                type="submit" 
                className="w-2/3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3.5 rounded-2xl shadow-md shadow-blue-600/10 hover:shadow-lg transition-all active:scale-[0.98] text-xs uppercase tracking-wider"
              >
                Abrir Caixa
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // -----------------------------------------------------------------
  // RENDER LAYER D: PDV Main Checkout Screen (Rule 4 / Sales)
  // -----------------------------------------------------------------
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start animate-fadeIn" id="pdv-module">
      
      {/* LEFT & CENTER: Basket and Products search */}
      <div className="lg:col-span-2 space-y-4">
        
        {/* Cashier Bar */}
        <div className="bg-slate-900 text-white p-5 rounded-3xl flex flex-wrap justify-between items-center gap-4 shadow-sm">
          <div className="flex items-center gap-4">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider block">Frente de Caixa: <strong className="text-blue-400">{registerStatus.operador}</strong></span>
              <span className="text-[10px] text-slate-400 block mt-0.5 font-semibold">Iniciado: {new Date(registerStatus.dataAbertura).toLocaleTimeString()}</span>
            </div>
          </div>

          {/* Quick Stats: Real live balance display */}
          <div className="flex gap-4 items-center">
            <div className="bg-slate-800/80 px-3.5 py-1.5 rounded-xl text-center">
              <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 block">Saldo em Caixa</span>
              <strong className="text-xs text-blue-300 font-extrabold block mt-0.5">
                R$ {registerStatus.saldoAtual !== undefined ? registerStatus.saldoAtual.toFixed(2) : registerStatus.valorInicial.toFixed(2)}
              </strong>
            </div>

            <div className="bg-slate-800/80 px-3.5 py-1.5 rounded-xl text-center">
              <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 block">Fundo Inicial</span>
              <strong className="text-xs text-slate-300 font-extrabold block mt-0.5">R$ {parseFloat(registerStatus.valorInicial).toFixed(2)}</strong>
            </div>
          </div>

          {/* Actions & Authorized Sangria / Suprimento (Rule 4) */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setAdminAuthUser(users[0]?.id || '');
                setAuthPassword('');
                setAuthError('');
                setTxnAmount('');
                setTxnReason('');
                setShowSangriaModal(true);
              }}
              className="bg-rose-500/10 hover:bg-rose-500/25 text-rose-400 hover:text-rose-300 px-3 py-1.5 rounded-xl font-bold text-[9px] uppercase tracking-wider transition-all flex items-center gap-1 border border-rose-500/20"
              title="Retirar dinheiro da gaveta"
            >
              <ArrowDownRight className="w-3.5 h-3.5" /> Sangria
            </button>

            <button
              onClick={() => {
                setAdminAuthUser(users[0]?.id || '');
                setAuthPassword('');
                setAuthError('');
                setTxnAmount('');
                setTxnReason('');
                setShowSuprimentoModal(true);
              }}
              className="bg-blue-500/10 hover:bg-blue-500/25 text-blue-400 hover:text-blue-300 px-3 py-1.5 rounded-xl font-bold text-[9px] uppercase tracking-wider transition-all flex items-center gap-1 border border-blue-500/20"
              title="Aporte de troco na gaveta"
            >
              <ArrowUpLeft className="w-3.5 h-3.5" /> Suprimento
            </button>

            <button 
              onClick={() => {
                setAdminAuthUser(users[0]?.id || '');
                setAuthPassword('');
                setAuthError('');
                setShowEndShiftModal(true);
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-xl font-black text-[9px] uppercase tracking-wider transition-all"
            >
              Encerrar Turno
            </button>
          </div>
        </div>

        {/* Offline Mode Bar & Sync Indicator (Rule 6) */}
        <div className="bg-white px-5 py-3 rounded-2xl border border-slate-200/60 shadow-xs flex justify-between items-center flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setOfflineMode(!offlineMode)}
              className={`flex items-center gap-1.5 font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-lg border transition-all ${offlineMode ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}`}
            >
              {offlineMode ? (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-500" />
                  Modo Offline Ativo (Contingência)
                </>
              ) : (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                  Sincronizado Online
                </>
              )}
            </button>

            {offlineQueue.length > 0 && (
              <span className="bg-amber-500 text-white text-[9px] font-black px-2 py-0.5 rounded-md flex items-center gap-1 animate-pulse">
                <Layers className="w-3 h-3" /> {offlineQueue.length} Vendas Pendentes
              </span>
            )}
          </div>

          {offlineQueue.length > 0 && (
            <button
              onClick={syncOfflineQueue}
              className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-[9px] uppercase tracking-wider px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors active:scale-95 shadow-xs"
            >
              <RefreshCw className="w-3 h-3" /> Sincronizar Vendas
            </button>
          )}
        </div>

        {/* Product SKU Barcode Input */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/60 shadow-xs">
          <form onSubmit={handleBarcodeSubmit} className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4.5 h-4.5" />
            <input 
              ref={searchInputRef}
              type="text"
              placeholder="Digite o SKU, Código de barras ou Nome do produto para adicionar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-slate-800 placeholder-slate-400 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all animate-none"
            />
          </form>

          {/* Autocomplete dropdown results */}
          {filteredProducts.length > 0 && (
            <div className="mt-2 bg-white border border-slate-200/60 rounded-2xl shadow-md max-h-64 overflow-y-auto z-20 relative divide-y divide-slate-100">
              {filteredProducts.map(prod => (
                <button
                  key={prod.id}
                  onClick={() => handleAddToBasket(prod)}
                  className="w-full text-left p-3.5 hover:bg-slate-50/80 flex justify-between items-center transition-colors"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-800">{prod.name}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">SKU: {prod.code} | {prod.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-extrabold text-blue-600">R$ {prod.price.toFixed(2)}</p>
                    <p className={`text-[10px] font-bold mt-0.5 ${prod.stockQty <= prod.minStockQty ? 'text-amber-600' : 'text-slate-400'}`}>Estoque: {prod.stockQty} {prod.unit}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Basket list */}
        <div className="bg-white rounded-[32px] border border-slate-200/60 shadow-xs overflow-hidden flex flex-col min-h-96">
          <div className="px-6 py-4.5 bg-slate-50/50 border-b border-slate-200/60 flex justify-between items-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-blue-600" /> Cesta de Compras em Andamento
            </span>
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">{basket.length} {basket.length === 1 ? 'item' : 'itens'}</span>
          </div>

          {errorMsg && (
            <div className="m-4 bg-rose-50 border border-rose-100 p-3.5 rounded-2xl flex items-center gap-2 text-xs text-rose-700 font-semibold animate-pulse">
              <AlertCircle className="w-4.5 h-4.5 text-rose-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="divide-y divide-slate-100 flex-1 overflow-y-auto">
            {basket.map((item) => (
              <div key={item.productId} className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 hover:bg-slate-50/50 transition-colors">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-slate-800">{item.name}</h4>
                  <p className="text-[10px] text-slate-400 font-bold">Preço unitário: R$ {item.price.toFixed(2)}</p>
                </div>
                
                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  {/* Quantity controls */}
                  <div className="flex items-center bg-slate-50 rounded-xl p-0.5 border border-slate-200">
                    <button 
                      onClick={() => handleUpdateQty(item.productId, item.quantity - 1)}
                      className="p-1.5 hover:bg-white text-slate-500 hover:text-slate-800 rounded-lg transition-colors"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-8 text-center text-xs font-extrabold text-slate-700">{item.quantity}</span>
                    <button 
                      onClick={() => handleUpdateQty(item.productId, item.quantity + 1)}
                      className="p-1.5 hover:bg-white text-slate-500 hover:text-slate-800 rounded-lg transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Pricing and Total */}
                  <div className="text-right min-w-20">
                    <span className="text-xs font-extrabold text-slate-800">R$ {item.total.toFixed(2)}</span>
                  </div>

                  <button 
                    onClick={() => handleUpdateQty(item.productId, 0)}
                    className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            {basket.length === 0 && (
              <div className="py-20 flex flex-col items-center justify-center text-slate-400 space-y-3">
                <ShoppingCart className="w-12 h-12 text-slate-200" />
                <div className="text-center">
                  <p className="text-xs font-bold">Cesta de compras vazia</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Adicione ou escaneie produtos acima para iniciar.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT SIDEBAR: Total summary & Payment Options */}
      <div className="space-y-4">
        
        {/* Customer Select Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-xs space-y-3">
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <User className="w-4 h-4 text-blue-600" /> Identificar Cliente
          </label>
          <select 
            onChange={(e) => {
              const selected = clients.find(c => c.id === e.target.value);
              setSelectedClient(selected || null);
            }}
            value={selectedClient?.id || ''}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-3 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
          >
            <option value="">Consumidor Final (Não identificado)</option>
            {clients.map(cli => (
              <option key={cli.id} value={cli.id}>{cli.name} ({cli.document})</option>
            ))}
          </select>
          {selectedClient && (
            <div className="bg-blue-50/50 p-2.5 rounded-xl text-[11px] text-blue-700 border border-blue-100/30 flex justify-between items-center">
              <span>Cliente: <strong>{selectedClient.name}</strong></span>
              <button onClick={() => setSelectedClient(null)} className="text-blue-400 hover:text-blue-650 font-bold text-[10px]">Remover</button>
            </div>
          )}
        </div>

        {/* Totals & Discounts Calculator */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-xs space-y-4">
          
          <div className="space-y-2 border-b border-slate-100 pb-4">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Percent className="w-4 h-4 text-blue-600" /> Desconto da Compra
            </label>
            <div className="flex gap-2">
              <input 
                type="number" 
                step="0.01"
                min="0"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="w-2/3 bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
              <button 
                onClick={() => setDiscountType(discountType === 'fixed' ? 'percent' : 'fixed')}
                className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl py-2 text-xs font-extrabold flex items-center justify-center gap-1 transition-colors"
              >
                <ArrowLeftRight className="w-3 h-3" />
                {discountType === 'fixed' ? 'R$' : '%'}
              </button>
            </div>
          </div>

          {/* Subtotal & Discount breakdowns */}
          <div className="space-y-1.5 text-xs text-slate-500 font-semibold border-b border-slate-100 pb-4">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-bold text-slate-700">R$ {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-rose-500">
              <span>Desconto aplicado:</span>
              <span className="font-bold">- R$ {discountAmount.toFixed(2)}</span>
            </div>
          </div>

          {/* GRAND TOTAL CASHIER DISPLAY */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60 text-center space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Valor a Pagar</span>
            <div className="text-3xl font-black text-slate-900 tracking-tight">
              R$ {total.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Forma de Pagamento</label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'money', label: 'Dinheiro' },
                { id: 'pix', label: 'PIX' },
                { id: 'credit_card', label: 'C. Crédito' },
                { id: 'debit_card', label: 'C. Débito' },
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => {
                    setPaymentMethod(opt.id as any);
                    if (opt.id !== 'money') setAmountReceived('');
                  }}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold text-center transition-all ${paymentMethod === opt.id ? 'bg-blue-600 border-blue-600 text-white shadow-xs' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cash Change (Troco) Calculator */}
          {paymentMethod === 'money' && (
            <div className="bg-blue-50/30 p-4 rounded-2xl border border-blue-100/50 space-y-2.5 animate-fadeIn">
              <label className="block text-[10px] font-bold text-blue-700 uppercase tracking-widest flex items-center gap-1">
                <DollarSign className="w-4 h-4" /> Valor Recebido (Dinheiro)
              </label>
              <input 
                type="number" 
                step="0.01"
                placeholder="Ex: 50.00"
                value={amountReceived}
                onChange={(e) => setAmountReceived(e.target.value)}
                className="w-full bg-white border border-blue-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-extrabold focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {parseFloat(amountReceived) >= total && (
                <div className="flex justify-between items-center text-xs font-extrabold text-emerald-600 pt-1">
                  <span>Troco devido:</span>
                  <span>R$ {changeDue.toFixed(2)}</span>
                </div>
              )}
            </div>
          )}

          {/* Confirm checkout button */}
          <button
            onClick={handleCheckout}
            disabled={basket.length === 0}
            className={`w-full font-extrabold py-3.5 rounded-2xl shadow-md transition-all text-xs uppercase tracking-wider ${basket.length === 0 ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/10 active:scale-[0.98]'}`}
          >
            Finalizar Venda (F10)
          </button>
        </div>
      </div>

      {/* MODAL: Sangria de Caixa (Rule 4 - Authorized) */}
      {showSangriaModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="sangria-modal">
          <div className="bg-white rounded-[32px] max-w-md w-full border border-slate-200/60 shadow-xl p-6 relative">
            <button onClick={() => setShowSangriaModal(false)} className="absolute right-4 top-4 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5 mb-4 pb-2 border-b border-slate-100">
              <ArrowDownRight className="w-5 h-5 text-rose-500" />
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">Sangria de Caixa (Retirada)</h3>
            </div>

            {authError && (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 text-[11px] font-bold p-3 rounded-2xl flex items-center gap-2 mb-4 animate-pulse">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleSangria} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Valor da Retirada (R$)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">R$</span>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={txnAmount}
                    onChange={(e) => setTxnAmount(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 pl-10 pr-4 text-xs font-bold text-slate-800 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Justificativa / Motivo</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Sangria periódica para cofre"
                  value={txnReason}
                  onChange={(e) => setTxnReason(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-3.5 text-xs text-slate-800 focus:outline-none"
                />
              </div>

              {/* Authority Authorization Box */}
              <div className="bg-slate-550/10 p-4 rounded-2xl border border-slate-200 space-y-3">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">🔒 Exige Autorização de Administrador</span>
                
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Admin Responsável</label>
                    <select
                      value={adminAuthUser}
                      onChange={(e) => setAdminAuthUser(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-2 text-[11px] font-semibold text-slate-700 focus:outline-none"
                    >
                      {users.filter(u => u.role === 'admin' || u.role === 'superadmin').map(u => (
                        <option key={u.id} value={u.id}>{u.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Senha/PIN do Admin</label>
                    <input
                      type="password"
                      required
                      placeholder="PIN"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-2 text-[11px] font-bold tracking-widest text-slate-800 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSangriaModal(false)}
                  className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl text-xs font-bold uppercase transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="w-2/3 bg-rose-600 hover:bg-rose-700 text-white py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all active:scale-95"
                >
                  Confirmar Retirada
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Suprimento de Caixa (Rule 4 - Authorized) */}
      {showSuprimentoModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="suprimento-modal">
          <div className="bg-white rounded-[32px] max-w-md w-full border border-slate-200/60 shadow-xl p-6 relative">
            <button onClick={() => setShowSuprimentoModal(false)} className="absolute right-4 top-4 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5 mb-4 pb-2 border-b border-slate-100">
              <ArrowUpLeft className="w-5 h-5 text-blue-500" />
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">Suprimento de Caixa (Aporte)</h3>
            </div>

            {authError && (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 text-[11px] font-bold p-3 rounded-2xl flex items-center gap-2 mb-4 animate-pulse">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleSuprimento} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Valor do Aporte de Troco (R$)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">R$</span>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={txnAmount}
                    onChange={(e) => setTxnAmount(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 pl-10 pr-4 text-xs font-bold text-slate-800 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Justificativa / Motivo</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Aporte para troco inicial de moedas"
                  value={txnReason}
                  onChange={(e) => setTxnReason(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 px-3.5 text-xs text-slate-800 focus:outline-none"
                />
              </div>

              {/* Authority Authorization Box */}
              <div className="bg-slate-550/10 p-4 rounded-2xl border border-slate-200 space-y-3">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">🛡️ Responsável pelo Aporte</span>
                
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Assinatura Digital</label>
                    <select
                      value={adminAuthUser}
                      onChange={(e) => setAdminAuthUser(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-2 text-[11px] font-semibold text-slate-700 focus:outline-none"
                    >
                      {users.map(u => (
                        <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Senha/PIN</label>
                    <input
                      type="password"
                      required
                      placeholder="PIN"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-2 px-2 text-[11px] font-bold tracking-widest text-slate-800 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSuprimentoModal(false)}
                  className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl text-xs font-bold uppercase transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="w-2/3 bg-blue-600 hover:bg-blue-750 text-white py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all active:scale-95"
                >
                  Confirmar Aporte
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: End Shift Verification (Rule 1) */}
      {showEndShiftModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="end-shift-modal">
          <div className="bg-white rounded-[32px] max-w-sm w-full border border-slate-200/60 shadow-xl p-6 relative">
            <button onClick={() => setShowEndShiftModal(false)} className="absolute right-4 top-4 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 mb-3.5 pb-2 border-b border-slate-100 text-slate-800">
              <Shield className="w-5 h-5 text-emerald-500 shrink-0" />
              <h3 className="text-xs font-black uppercase tracking-tight">Confirmar Saída de Turno</h3>
            </div>
            
            <p className="text-[11px] text-slate-400 leading-relaxed mb-4">
              Você está encerrando o turno de trabalho. Esta operação exige sua senha do operador ou autorização do administrador do sistema.
            </p>

            {authError && (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 text-[10px] font-bold p-2.5 rounded-xl flex items-center gap-1.5 mb-3.5">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleVerifyEndShift} className="space-y-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Identificação / Assinatura</label>
                <select
                  value={adminAuthUser}
                  onChange={(e) => setAdminAuthUser(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione quem autoriza...</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.role.toUpperCase()})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Senha de Autorização (PIN)</label>
                <input
                  type="password"
                  required
                  placeholder="PIN"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 tracking-widest"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEndShiftModal(false)}
                  className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl text-xs font-bold uppercase transition-all"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  className="w-2/3 bg-slate-900 hover:bg-slate-850 text-white py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all"
                >
                  Autorizar Saída
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RECEIPT MODAL SIMULATION */}
      {showReceipt && completedSale && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn" id="receipt-modal">
          <div className="bg-white rounded-[32px] max-w-sm w-full border border-slate-200/60 shadow-xl p-6 relative">
            <button 
              onClick={() => {
                setShowReceipt(false);
                setCompletedSale(null);
              }}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Simulated Receipt Layout */}
            <div className="text-center space-y-1 pb-4 border-b border-dashed border-slate-200">
              <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider">Meu Gestor ERP V2</h3>
              <p className="text-[10px] text-slate-500 font-semibold">MEU GESTOR SUPERMERCADO LTDA</p>
              <p className="text-[9px] text-slate-400">CNPJ: 12.345.678/0001-99 | Tel: (11) 5555-0199</p>
            </div>

            <div className="py-3 text-[10px] text-slate-500 font-medium space-y-1">
              <div className="flex justify-between">
                <span>Cupom Fiscal:</span>
                <span className="font-bold text-slate-700">{completedSale.saleNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>Data/Hora:</span>
                <span>{new Date(completedSale.createdAt).toLocaleString('pt-BR')}</span>
              </div>
              <div className="flex justify-between">
                <span>Operador:</span>
                <span>{completedSale.operatorName}</span>
              </div>
              <div className="flex justify-between">
                <span>Cliente:</span>
                <span className="font-semibold text-slate-700">{completedSale.clientName || 'Consumidor Final'}</span>
              </div>
              {offlineMode && (
                <div className="text-amber-600 font-extrabold text-center pt-1 animate-pulse uppercase tracking-wider text-[8px]">
                  Venda Emitida em Modo de Contingência Offline
                </div>
              )}
            </div>

            {/* Item list */}
            <div className="border-t border-b border-dashed border-slate-200 py-3 text-[10px] space-y-2 max-h-48 overflow-y-auto">
              <div className="grid grid-cols-5 font-bold text-slate-700 uppercase">
                <span className="col-span-2">Item</span>
                <span className="text-center">Qtd</span>
                <span className="text-right">Unit</span>
                <span className="text-right">Total</span>
              </div>
              {completedSale.items.map((item, index) => (
                <div key={index} className="grid grid-cols-5 text-slate-600">
                  <span className="col-span-2 truncate">{item.name}</span>
                  <span className="text-center">{item.quantity}</span>
                  <span className="text-right">R$ {item.price.toFixed(2)}</span>
                  <span className="text-right font-semibold text-slate-700">R$ {item.total.toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Receipt Totals */}
            <div className="py-3 text-xs space-y-1 font-semibold border-b border-slate-100">
              <div className="flex justify-between text-slate-500 text-[10px]">
                <span>Subtotal:</span>
                <span>R$ {completedSale.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-rose-500 text-[10px]">
                <span>Desconto aplicado:</span>
                <span>- R$ {completedSale.discount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-800 font-bold text-sm pt-1">
                <span>TOTAL PAGO:</span>
                <span>R$ {completedSale.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-slate-500 text-[10px] font-medium">
                <span>Forma de Pagamento:</span>
                <span className="uppercase font-bold">{completedSale.paymentMethod}</span>
              </div>
            </div>

            {/* Print Action Simulation */}
            <div className="pt-4 flex gap-2">
              <button
                onClick={() => alert('Simulação: Impressão térmica enviada com sucesso!')}
                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
              >
                <Printer className="w-4 h-4" /> Imprimir Cupom
              </button>
              <button
                onClick={() => {
                  setShowReceipt(false);
                  setCompletedSale(null);
                }}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-4 rounded-2xl text-xs transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
