/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useDb } from '../../hooks/useDb';
import { 
  ResponsiveContainer, BarChart, Bar, LineChart, Line, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell 
} from 'recharts';
import { 
  TrendingUp, FileText, Download, Printer, Filter, Calendar, 
  Package, DollarSign, Users, Briefcase, RefreshCw, Layers, ChevronRight, BarChart3, List
} from 'lucide-react';

// Color Palette for Cell rendering or UI
const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

type ReportCategory = 'vendas' | 'financeiro' | 'estoque' | 'clientes' | 'funcionarios';

interface ReportOption {
  id: string;
  name: string;
  description: string;
  category: ReportCategory;
}

const REPORT_OPTIONS: ReportOption[] = [
  // Vendas
  { id: 'v_hoje', name: 'Vendas de Hoje', description: 'Vendas realizadas na data de hoje', category: 'vendas' },
  { id: 'v_ontem', name: 'Vendas de Ontem', description: 'Vendas realizadas no dia anterior', category: 'vendas' },
  { id: 'v_semana', name: 'Vendas desta Semana', description: 'Vendas dos últimos 7 dias', category: 'vendas' },
  { id: 'v_mes', name: 'Vendas deste Mês', description: 'Vendas acumuladas no mês atual', category: 'vendas' },
  { id: 'v_personalizado', name: 'Vendas - Período Selecionado', description: 'Vendas dentro do período personalizado dos filtros', category: 'vendas' },
  
  // Financeiro
  { id: 'f_entradas', name: 'Relatório de Entradas', description: 'Resumo das receitas e faturamento do PDV', category: 'financeiro' },
  { id: 'f_saidas', name: 'Relatório de Saídas', description: 'Detalhamento de custos operacionais e despesas', category: 'financeiro' },
  { id: 'f_fluxo', name: 'Fluxo de Caixa', description: 'Movimentações consolidadas e saldo diário', category: 'financeiro' },
  { id: 'f_lucro', name: 'Demonstrativo de Lucros (DRE)', description: 'Margem bruta e líquida descontando custos operacionais', category: 'financeiro' },
  
  // Estoque
  { id: 'e_atual', name: 'Inventário Geral', description: 'Quantidade física e avaliação em preço de custo/venda', category: 'estoque' },
  { id: 'e_minimo', name: 'Estoque Mínimo / Alertas', description: 'Itens com estoque abaixo do recomendado', category: 'estoque' },
  { id: 'e_sem_mov', name: 'Produtos sem Movimentação', description: 'Catálogo que não registrou vendas no período', category: 'estoque' },
  { id: 'e_mais_vendidos', name: 'Produtos mais Vendidos', description: 'Ranking de vendas por quantidade', category: 'estoque' },
  
  // Clientes
  { id: 'c_mais_compraram', name: 'Clientes - Melhores Compradores', description: 'Ranking de clientes por ticket financeiro', category: 'clientes' },
  { id: 'c_inativos', name: 'Clientes Inativos (30 dias)', description: 'Clientes cadastrados que não compram há 30+ dias', category: 'clientes' },
  
  // Funcionários
  { id: 'fu_operadores', name: 'Ficha de Operadores', description: 'Ficha de cargos e situação salarial da equipe', category: 'funcionarios' },
  { id: 'fu_vendas_operador', name: 'Vendas por Operador', description: 'Desempenho individual e comissão (2%) acumulada', category: 'funcionarios' },
];

export function RelatoriosModule() {
  const { getSales, getProducts, getFinancialRecords, getClients, getUsers, getSettings } = useDb();

  // Core Datasets
  const sales = useMemo(() => getSales(), [getSales]);
  const products = useMemo(() => getProducts(), [getProducts]);
  const financials = useMemo(() => getFinancialRecords(), [getFinancialRecords]);
  const clients = useMemo(() => getClients(), [getClients]);
  const users = useMemo(() => getUsers(), [getUsers]);
  const settings = useMemo(() => getSettings() || { companyName: 'Meu Gestor ERP V2', cnpj: '00.000.000/0001-00', phone: '(11) 99999-9999', address: 'Endereço Comercial' }, [getSettings]);

  // Selected Report & Navigation
  const [activeCategory, setActiveCategory] = useState<ReportCategory>('vendas');
  const [selectedReportId, setSelectedReportId] = useState<string>('v_hoje');
  const [viewTab, setViewTab] = useState<'document' | 'charts'>('document');

  // Filter States
  const [startDate, setStartDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(1); // Default to start of month
    return d.toISOString().substring(0, 10);
  });
  const [endDate, setEndDate] = useState<string>(() => new Date().toISOString().substring(0, 10));
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterProduct, setFilterProduct] = useState<string>('all');
  const [filterEmployee, setFilterEmployee] = useState<string>('all');
  const [filterClient, setFilterClient] = useState<string>('all');

  // Extract Categories & Helper Options
  const categories = useMemo(() => {
    return Array.from(new Set(products.map(p => p.category).filter(Boolean)));
  }, [products]);

  // Clean/Reset Filters
  const handleResetFilters = () => {
    const d = new Date();
    d.setDate(1);
    setStartDate(d.toISOString().substring(0, 10));
    setEndDate(new Date().toISOString().substring(0, 10));
    setFilterCategory('all');
    setFilterProduct('all');
    setFilterEmployee('all');
    setFilterClient('all');
  };

  // APPLY FILTERS TO SALES (The master filtering logic used for both reports and charts)
  const filteredSales = useMemo(() => {
    let list = [...sales];

    // Filter by general date range (Custom)
    if (startDate) {
      const start = new Date(startDate + 'T00:00:00');
      list = list.filter(s => new Date(s.createdAt) >= start);
    }
    if (endDate) {
      const end = new Date(endDate + 'T23:59:59');
      list = list.filter(s => new Date(s.createdAt) <= end);
    }

    // Filter by Employee (Operator)
    if (filterEmployee !== 'all') {
      list = list.filter(s => s.operatorId === filterEmployee);
    }

    // Filter by Client
    if (filterClient !== 'all') {
      list = list.filter(s => s.clientId === filterClient);
    }

    // Filter by Product / Category
    if (filterProduct !== 'all' || filterCategory !== 'all') {
      list = list.map(sale => {
        const matchingItems = sale.items.filter(item => {
          const prod = products.find(p => p.id === item.productId);
          const matchProd = filterProduct === 'all' || item.productId === filterProduct;
          const matchCat = filterCategory === 'all' || (prod && prod.category === filterCategory);
          return matchProd && matchCat;
        });

        if (matchingItems.length === 0) return null;

        const subtotal = matchingItems.reduce((sum, i) => sum + i.total, 0);
        const discountRatio = sale.subtotal > 0 ? subtotal / sale.subtotal : 1;
        const discount = sale.discount * discountRatio;
        const total = Math.max(0, subtotal - discount);

        return {
          ...sale,
          items: matchingItems,
          subtotal,
          discount,
          total
        };
      }).filter(Boolean) as typeof sales;
    }

    return list;
  }, [sales, products, startDate, endDate, filterEmployee, filterClient, filterProduct, filterCategory]);

  // APPLY FILTERS TO FINANCIALS
  const filteredFinancials = useMemo(() => {
    let list = [...financials];

    if (startDate) {
      list = list.filter(f => f.date >= startDate);
    }
    if (endDate) {
      list = list.filter(f => f.date <= endDate);
    }

    // Employee association (User name matching)
    if (filterEmployee !== 'all') {
      const u = users.find(usr => usr.id === filterEmployee);
      if (u) {
        list = list.filter(f => f.userName === u.name);
      }
    }

    // Client association (Client name matching)
    if (filterClient !== 'all') {
      const c = clients.find(cl => cl.id === filterClient);
      if (c) {
        list = list.filter(f => f.clientName === c.name);
      }
    }

    return list;
  }, [financials, startDate, endDate, filterEmployee, filterClient, users, clients]);

  // 1. SPECIFIC SALES REPORT EXTRA PRESET FILTER
  const activeReportSales = useMemo(() => {
    const today = new Date();
    today.setHours(0,0,0,0);
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    switch (selectedReportId) {
      case 'v_hoje':
        return sales.filter(s => new Date(s.createdAt) >= today);
      case 'v_ontem':
        return sales.filter(s => {
          const d = new Date(s.createdAt);
          return d >= yesterday && d < today;
        });
      case 'v_semana':
        return sales.filter(s => new Date(s.createdAt) >= sevenDaysAgo);
      case 'v_mes':
        return sales.filter(s => new Date(s.createdAt) >= firstDayOfMonth);
      case 'v_personalizado':
      default:
        return filteredSales; // Applies standard date & selection filters
    }
  }, [selectedReportId, sales, filteredSales]);

  // -------------------------------------------------------------
  // REPORT CALCULATIONS AND DATA BINDINGS (SWITCH BOARD)
  // -------------------------------------------------------------
  const reportData = useMemo(() => {
    const report = REPORT_OPTIONS.find(r => r.id === selectedReportId);
    let title = report ? report.name : '';
    let summary: { label: string; value: string; extra?: string }[] = [];
    let columns: { header: string; key: string; align?: 'left' | 'center' | 'right' }[] = [];
    let rows: any[] = [];

    switch (selectedReportId) {
      case 'v_hoje':
      case 'v_ontem':
      case 'v_semana':
      case 'v_mes':
      case 'v_personalizado': {
        const dataset = activeReportSales;
        const totalRev = dataset.reduce((sum, s) => sum + s.total, 0);
        const disc = dataset.reduce((sum, s) => sum + s.discount, 0);
        const ticket = dataset.length > 0 ? totalRev / dataset.length : 0;
        const qtyItems = dataset.reduce((sum, s) => sum + s.items.reduce((acc, i) => acc + i.quantity, 0), 0);

        summary = [
          { label: 'Faturamento Líquido', value: `R$ ${totalRev.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Total de Vendas', value: `${dataset.length} compras` },
          { label: 'Ticket Médio', value: `R$ ${ticket.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Descontos Aplicados', value: `R$ ${disc.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` }
        ];

        columns = [
          { header: 'Nº Venda', key: 'saleNumber' },
          { header: 'Data/Hora', key: 'date' },
          { header: 'Operador', key: 'operator' },
          { header: 'Cliente', key: 'client' },
          { header: 'Itens', key: 'itemsSummary' },
          { header: 'Desc (R$)', key: 'discount', align: 'right' },
          { header: 'Total (R$)', key: 'total', align: 'right' }
        ];

        rows = dataset.map(s => ({
          saleNumber: s.saleNumber,
          date: new Date(s.createdAt).toLocaleString('pt-BR'),
          operator: s.operatorName,
          client: s.clientName || 'Consumidor Final',
          itemsSummary: s.items.map(i => `${i.name} (x${i.quantity})`).join(', '),
          discount: s.discount.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
          total: s.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
          _raw_total: s.total
        }));
        break;
      }

      case 'f_entradas': {
        // Combined actual PDV cash income plus manual entry records
        const salesIncome = filteredSales.map(s => ({
          date: s.createdAt.substring(0, 10),
          desc: `PDV - Venda #${s.saleNumber}`,
          cat: `Faturamento PDV (${s.paymentMethod.toUpperCase()})`,
          user: s.operatorName,
          status: 'Recebido',
          val: s.total
        }));

        const manualIncome = filteredFinancials.filter(f => f.type === 'income').map(f => ({
          date: f.date,
          desc: f.description,
          cat: f.category,
          user: f.userName || 'Sistema',
          status: f.status === 'paid' ? 'Recebido' : 'Pendente',
          val: f.amount
        }));

        const combined = [...salesIncome, ...manualIncome].sort((a,b) => b.date.localeCompare(a.date));
        const total = combined.reduce((sum, item) => sum + item.val, 0);
        const received = combined.filter(c => c.status === 'Recebido').reduce((sum, item) => sum + item.val, 0);
        const pending = total - received;

        summary = [
          { label: 'Total de Receitas', value: `R$ ${total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Recebido / Conciliado', value: `R$ ${received.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Valores Pendentes', value: `R$ ${pending.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Lançamentos', value: `${combined.length} entradas` }
        ];

        columns = [
          { header: 'Data', key: 'date' },
          { header: 'Descrição', key: 'desc' },
          { header: 'Categoria', key: 'cat' },
          { header: 'Responsável', key: 'user' },
          { header: 'Situação', key: 'status' },
          { header: 'Valor (R$)', key: 'val', align: 'right' }
        ];

        rows = combined.map(c => ({
          date: new Date(c.date + 'T12:00:00').toLocaleDateString('pt-BR'),
          desc: c.desc,
          cat: c.cat,
          user: c.user,
          status: c.status,
          val: c.val.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
          _raw_total: c.val
        }));
        break;
      }

      case 'f_saidas': {
        const list = filteredFinancials.filter(f => f.type === 'expense');
        const total = list.reduce((sum, f) => sum + f.amount, 0);
        const paid = list.filter(f => f.status === 'paid').reduce((sum, f) => sum + f.amount, 0);
        const pending = total - paid;

        summary = [
          { label: 'Despesas Gerais', value: `R$ ${total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Despesas Pagas', value: `R$ ${paid.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Despesas Pendentes', value: `R$ ${pending.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Lançamentos', value: `${list.length} saídas` }
        ];

        columns = [
          { header: 'Data Lançamento', key: 'date' },
          { header: 'Descrição', key: 'desc' },
          { header: 'Categoria de Custo', key: 'cat' },
          { header: 'Credor / Fornecedor', key: 'supplier' },
          { header: 'Situação', key: 'status' },
          { header: 'Valor (R$)', key: 'val', align: 'right' }
        ];

        rows = list.map(f => ({
          date: new Date(f.date + 'T12:00:00').toLocaleDateString('pt-BR'),
          desc: f.description,
          cat: f.category,
          supplier: f.supplierName || 'Diversos',
          status: f.status === 'paid' ? 'Pago' : 'Pendente',
          val: f.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
          _raw_total: f.amount
        }));
        break;
      }

      case 'f_fluxo': {
        // Build chronological balance sheet
        const inflows = [
          ...filteredSales.map(s => ({ date: s.createdAt.substring(0, 10), type: 'Entrada', desc: `Venda PDV #${s.saleNumber}`, val: s.total })),
          ...filteredFinancials.filter(f => f.type === 'income').map(f => ({ date: f.date, type: 'Entrada', desc: f.description, val: f.amount }))
        ];

        const outflows = filteredFinancials.filter(f => f.type === 'expense').map(f => ({
          date: f.date,
          type: 'Saída',
          desc: f.description,
          val: f.amount
        }));

        const ledger = [...inflows, ...outflows].sort((a,b) => a.date.localeCompare(b.date));

        let currentBalance = 0;
        const combinedLedger = ledger.map(item => {
          if (item.type === 'Entrada') {
            currentBalance += item.val;
          } else {
            currentBalance -= item.val;
          }
          return {
            ...item,
            runningBalance: currentBalance
          };
        });

        // Sorted descending for visual tabular report readability
        combinedLedger.sort((a,b) => b.date.localeCompare(a.date));

        const totalIn = inflows.reduce((sum, i) => sum + i.val, 0);
        const totalOut = outflows.reduce((sum, o) => sum + o.val, 0);
        const netPeriod = totalIn - totalOut;

        summary = [
          { label: 'Total de Entradas', value: `R$ ${totalIn.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Total de Saídas', value: `R$ ${totalOut.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Saldo de Caixa Período', value: `R$ ${netPeriod.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Saldo Final Acumulado', value: `R$ ${currentBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` }
        ];

        columns = [
          { header: 'Data', key: 'date' },
          { header: 'Tipo', key: 'type' },
          { header: 'Origem / Descrição', key: 'desc' },
          { header: 'Entrada (+)', key: 'income', align: 'right' },
          { header: 'Saída (-)', key: 'expense', align: 'right' },
          { header: 'Saldo Estimado', key: 'balance', align: 'right' }
        ];

        rows = combinedLedger.map(item => ({
          date: new Date(item.date + 'T12:00:00').toLocaleDateString('pt-BR'),
          type: item.type,
          desc: item.desc,
          income: item.type === 'Entrada' ? `R$ ${item.val.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '—',
          expense: item.type === 'Saída' ? `R$ ${item.val.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '—',
          balance: `R$ ${item.runningBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
          _raw_total: item.val
        }));
        break;
      }

      case 'f_lucro': {
        // DRE representation
        const totalSalesRevenue = filteredSales.reduce((sum, s) => sum + s.total, 0);
        const otherIncomes = filteredFinancials.filter(f => f.type === 'income').reduce((sum, f) => sum + f.amount, 0);
        const totalRevenue = totalSalesRevenue + otherIncomes;

        // Calculate Cost of Goods Sold (CMV) based on costPrice inside the product database
        let cogs = 0;
        filteredSales.forEach(s => {
          s.items.forEach(item => {
            const p = products.find(prod => prod.id === item.productId);
            const cost = p ? p.costPrice : item.price * 0.6; // fallback 60% if no product cost exists
            cogs += cost * item.quantity;
          });
        });

        const grossProfit = totalRevenue - cogs;
        const opExpenses = filteredFinancials.filter(f => f.type === 'expense').reduce((sum, f) => sum + f.amount, 0);
        
        // Sum active employee salaries as estimated payroll
        const payroll = users.filter(u => u.active).reduce((sum, u) => sum + (u.salary || 0), 0);
        const netProfit = grossProfit - opExpenses - payroll;
        const marginPercent = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

        summary = [
          { label: 'Faturamento de Vendas', value: `R$ ${totalSalesRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Custo de Mercadorias (CMV)', value: `R$ ${cogs.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Despesas Operacionais', value: `R$ ${opExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Margem Líquida (%)', value: `${marginPercent.toFixed(2)}%` }
        ];

        columns = [
          { header: 'Indicador de Resultados (DRE)', key: 'indicator' },
          { header: 'Sinal', key: 'sign', align: 'center' },
          { header: 'Valor Período (R$)', key: 'val', align: 'right' }
        ];

        rows = [
          { indicator: '1. RECEITAS BRUTAS DE VENDAS', sign: '(+)', val: totalSalesRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) },
          { indicator: '2. OUTRAS RECEITAS DE CAIXA', sign: '(+)', val: otherIncomes.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) },
          { indicator: '(=) RECEITA OPERACIONAL LÍQUIDA (A)', sign: '(=)', val: totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) },
          { indicator: '3. (-) CUSTO DE AQUISIÇÃO (CMV) (B)', sign: '(-)', val: cogs.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) },
          { indicator: '(=) MARGEM OPERACIONAL BRUTA (C = A - B)', sign: '(=)', val: grossProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) },
          { indicator: '4. (-) DESPESAS ADMINISTRATIVAS / FLUXO (D)', sign: '(-)', val: opExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) },
          { indicator: '5. (-) FOLHA DE PAGAMENTO INTEGRAL (E)', sign: '(-)', val: payroll.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) },
          { indicator: '(=) RESULTADO FINANCEIRO LÍQUIDO (C - D - E)', sign: '(=)', val: netProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) },
        ];
        break;
      }

      case 'e_atual': {
        const filteredProducts = products.filter(p => {
          const matchCat = filterCategory === 'all' || p.category === filterCategory;
          const matchProd = filterProduct === 'all' || p.id === filterProduct;
          return matchCat && matchProd;
        });

        const totalItemsQty = filteredProducts.reduce((sum, p) => sum + p.stockQty, 0);
        const totalCostVal = filteredProducts.reduce((sum, p) => sum + (p.stockQty * p.costPrice), 0);
        const totalSaleVal = filteredProducts.reduce((sum, p) => sum + (p.stockQty * p.price), 0);
        const potentialProfit = totalSaleVal - totalCostVal;

        summary = [
          { label: 'Ativos em Estoque', value: `${totalItemsQty} unidades` },
          { label: 'Custo Total de Ativo', value: `R$ ${totalCostVal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Previsão de Faturamento', value: `R$ ${totalSaleVal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Rentabilidade Potencial', value: `R$ ${potentialProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` }
        ];

        columns = [
          { header: 'Código SKU', key: 'code' },
          { header: 'Descrição do Produto', key: 'name' },
          { header: 'Categoria', key: 'cat' },
          { header: 'Qtd Estoque', key: 'qty', align: 'center' },
          { header: 'Preço Custo (R$)', key: 'cost', align: 'right' },
          { header: 'Preço Venda (R$)', key: 'sale', align: 'right' },
          { header: 'Total Custo (R$)', key: 'totalCost', align: 'right' },
          { header: 'Total Venda (R$)', key: 'totalSale', align: 'right' }
        ];

        rows = filteredProducts.map(p => ({
          code: p.code,
          name: p.name,
          cat: p.category,
          qty: `${p.stockQty} ${p.unit}`,
          cost: p.costPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
          sale: p.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
          totalCost: (p.stockQty * p.costPrice).toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
          totalSale: (p.stockQty * p.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
          _raw_total: p.stockQty * p.price
        }));
        break;
      }

      case 'e_minimo': {
        const criticalList = products.filter(p => p.stockQty <= p.minStockQty);
        const deficitQty = criticalList.reduce((sum, p) => sum + Math.max(0, p.minStockQty - p.stockQty), 0);
        const costToRestock = criticalList.reduce((sum, p) => sum + (Math.max(0, p.minStockQty - p.stockQty) * p.costPrice), 0);

        summary = [
          { label: 'Itens com Alerta Crítico', value: `${criticalList.length} SKUs` },
          { label: 'Falta de Reposição', value: `${deficitQty} unidades` },
          { label: 'Investimento Necessário', value: `R$ ${costToRestock.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Catalogados', value: `${products.length} itens` }
        ];

        columns = [
          { header: 'Cód SKU', key: 'code' },
          { header: 'Produto', key: 'name' },
          { header: 'Categoria', key: 'cat' },
          { header: 'Estoque Atual', key: 'qty', align: 'center' },
          { header: 'Mínimo Recomendado', key: 'min', align: 'center' },
          { header: 'Déficit Reposição', key: 'deficit', align: 'center' },
          { header: 'Situação', key: 'status', align: 'center' }
        ];

        rows = criticalList.map(p => {
          const deficit = Math.max(0, p.minStockQty - p.stockQty);
          return {
            code: p.code,
            name: p.name,
            cat: p.category,
            qty: `${p.stockQty} ${p.unit}`,
            min: `${p.minStockQty} ${p.unit}`,
            deficit: `${deficit} ${p.unit}`,
            status: p.stockQty === 0 ? 'CRÍTICO (ZERADO)' : 'ALERTA (ABAIXO)',
            _raw_total: deficit
          };
        });
        break;
      }

      case 'e_sem_mov': {
        // Find products with zero sales in the activeSales (filtered) period
        const soldProductIds = new Set();
        filteredSales.forEach(s => s.items.forEach(i => soldProductIds.add(i.productId)));

        const deadProducts = products.filter(p => !soldProductIds.has(p.id));
        const deadValueCost = deadProducts.reduce((sum, p) => sum + (p.stockQty * p.costPrice), 0);

        summary = [
          { label: 'Produtos sem Saída', value: `${deadProducts.length} itens` },
          { label: 'Capital Imobilizado', value: `R$ ${deadValueCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Participação Catálogo', value: `${((deadProducts.length / (products.length || 1)) * 100).toFixed(0)}% parado` },
          { label: 'Unidades em Prateleira', value: `${deadProducts.reduce((sum, p) => sum + p.stockQty, 0)} UN` }
        ];

        columns = [
          { header: 'Cód SKU', key: 'code' },
          { header: 'Produto', key: 'name' },
          { header: 'Categoria', key: 'cat' },
          { header: 'Estoque Atual', key: 'qty', align: 'center' },
          { header: 'Valor de Custo (R$)', key: 'cost', align: 'right' },
          { header: 'Faturamento Possível', key: 'sale', align: 'right' }
        ];

        rows = deadProducts.map(p => ({
          code: p.code,
          name: p.name,
          cat: p.category,
          qty: `${p.stockQty} ${p.unit}`,
          cost: p.costPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
          sale: p.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
          _raw_total: p.stockQty * p.costPrice
        }));
        break;
      }

      case 'e_mais_vendidos': {
        const prodRank: Record<string, { name: string; sku: string; qty: number; rev: number; cat: string }> = {};
        
        filteredSales.forEach(s => {
          s.items.forEach(i => {
            if (!prodRank[i.productId]) {
              const p = products.find(pr => pr.id === i.productId);
              prodRank[i.productId] = {
                name: i.name,
                sku: p ? p.code : 'N/A',
                qty: 0,
                rev: 0,
                cat: p ? p.category : 'Outros'
              };
            }
            prodRank[i.productId].qty += i.quantity;
            prodRank[i.productId].rev += i.total;
          });
        });

        const sortedRank = Object.values(prodRank).sort((a,b) => b.qty - a.qty);

        summary = [
          { label: 'Volume de Itens Vendidos', value: `${sortedRank.reduce((sum, item) => sum + item.qty, 0)} unidades` },
          { label: 'Destaque Principal', value: sortedRank[0] ? sortedRank[0].name : 'Sem vendas' },
          { label: 'Receita dos Destaques', value: `R$ ${sortedRank.slice(0, 3).reduce((sum, i) => sum + i.rev, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Tipos Distintos Vendidos', value: `${sortedRank.length} SKUs` }
        ];

        columns = [
          { header: 'Rank', key: 'rank', align: 'center' },
          { header: 'Código SKU', key: 'sku' },
          { header: 'Produto', key: 'name' },
          { header: 'Categoria', key: 'cat' },
          { header: 'Qtd Vendida', key: 'qty', align: 'center' },
          { header: 'Receita Gerada (R$)', key: 'rev', align: 'right' }
        ];

        rows = sortedRank.map((item, idx) => ({
          rank: `${idx + 1}º`,
          sku: item.sku,
          name: item.name,
          cat: item.cat,
          qty: `${item.qty} un`,
          rev: item.rev.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
          _raw_total: item.rev
        }));
        break;
      }

      case 'c_mais_compraram': {
        const clientRank: Record<string, { name: string; document: string; phone: string; count: number; total: number }> = {};
        
        filteredSales.forEach(s => {
          const cid = s.clientId || 'anon';
          if (!clientRank[cid]) {
            const clObj = clients.find(c => c.id === s.clientId);
            clientRank[cid] = {
              name: s.clientName || 'Consumidor não Identificado',
              document: clObj ? clObj.document : '—',
              phone: clObj ? clObj.phone : '—',
              count: 0,
              total: 0
            };
          }
          clientRank[cid].count += 1;
          clientRank[cid].total += s.total;
        });

        const sortedClients = Object.values(clientRank).sort((a,b) => b.total - a.total);

        summary = [
          { label: 'Faturamento Identificado', value: `R$ ${sortedClients.reduce((sum, c) => sum + c.total, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Cliente Premium', value: sortedClients[0] ? sortedClients[0].name : 'N/A' },
          { label: 'Fidelidade Máxima', value: `${sortedClients[0] ? sortedClients[0].count : 0} compras` },
          { label: 'Compradores Distintos', value: `${sortedClients.length} cadastrados` }
        ];

        columns = [
          { header: 'Rank', key: 'rank', align: 'center' },
          { header: 'Nome do Cliente', key: 'name' },
          { header: 'CPF / CNPJ', key: 'doc' },
          { header: 'Telefone', key: 'phone' },
          { header: 'Frequência de Compras', key: 'count', align: 'center' },
          { header: 'Total Gasto (R$)', key: 'total', align: 'right' }
        ];

        rows = sortedClients.map((c, idx) => ({
          rank: `${idx + 1}º`,
          name: c.name,
          doc: c.document,
          phone: c.phone,
          count: `${c.count} compras`,
          total: c.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
          _raw_total: c.total
        }));
        break;
      }

      case 'c_inativos': {
        // Filter clients who haven't purchased in the active sales period or last 30 days
        const activeClientIds = new Set(filteredSales.map(s => s.clientId).filter(Boolean));
        const inactiveList = clients.filter(c => !activeClientIds.has(c.id));

        summary = [
          { label: 'Clientes sem Compras', value: `${inactiveList.length} clientes` },
          { label: 'Porcentagem Inativos', value: `${((inactiveList.length / (clients.length || 1)) * 100).toFixed(0)}% da base` },
          { label: 'Base de Clientes Total', value: `${clients.length} cadastrados` },
          { label: 'Clientes de Alta Frequência', value: `${clients.length - inactiveList.length} ativos` }
        ];

        columns = [
          { header: 'Cliente', key: 'name' },
          { header: 'CPF / Documento', key: 'doc' },
          { header: 'E-mail', key: 'email' },
          { header: 'Telefone', key: 'phone' },
          { header: 'Última Compra', key: 'lastDate' },
          { header: 'Volume Acumulado Histórico', key: 'historicSpent', align: 'right' }
        ];

        rows = inactiveList.map(c => ({
          name: c.name,
          doc: c.document,
          email: c.email || '—',
          phone: c.phone || '—',
          lastDate: c.lastPurchaseDate ? new Date(c.lastPurchaseDate + 'T12:00:00').toLocaleDateString('pt-BR') : 'Sem registro',
          historicSpent: `R$ ${c.totalSpent.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
          _raw_total: c.totalSpent
        }));
        break;
      }

      case 'fu_operadores': {
        summary = [
          { label: 'Total de Funcionários', value: `${users.length} cadastrados` },
          { label: 'Situação Operacional', value: `${users.filter(u => u.active).length} ativos` },
          { label: 'Folha Mensal Estimada', value: `R$ ${users.filter(u => u.active).reduce((sum, u) => sum + (u.salary || 0), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Cargos Cadastrados', value: '5 categorias' }
        ];

        columns = [
          { header: 'Funcionário / Nome', key: 'name' },
          { header: 'Cargo de Acesso', key: 'role' },
          { header: 'CPF', key: 'cpf' },
          { header: 'WhatsApp / Contato', key: 'contact' },
          { header: 'Data Admissão', key: 'adm' },
          { header: 'Status', key: 'status', align: 'center' },
          { header: 'Salário Base (R$)', key: 'sal', align: 'right' }
        ];

        rows = users.map(u => ({
          name: u.name,
          role: u.role.toUpperCase(),
          cpf: u.cpf || '—',
          contact: u.whatsApp || u.phone || 'Não informado',
          adm: u.admissionDate ? new Date(u.admissionDate + 'T12:00:00').toLocaleDateString('pt-BR') : '—',
          status: u.active ? 'Ativo' : 'Bloqueado',
          sal: u.salary ? u.salary.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '—',
          _raw_total: u.salary || 0
        }));
        break;
      }

      case 'fu_vendas_operador': {
        const opSalesMap: Record<string, { name: string; count: number; total: number; role: string }> = {};
        
        filteredSales.forEach(s => {
          if (!opSalesMap[s.operatorId]) {
            const u = users.find(usr => usr.id === s.operatorId);
            opSalesMap[s.operatorId] = {
              name: s.operatorName,
              count: 0,
              total: 0,
              role: u ? u.role : 'Operador'
            };
          }
          opSalesMap[s.operatorId].count += 1;
          opSalesMap[s.operatorId].total += s.total;
        });

        const operatorStats = Object.values(opSalesMap).sort((a,b) => b.total - a.total);
        const overallTotal = operatorStats.reduce((sum, o) => sum + o.total, 0);

        summary = [
          { label: 'Operador Destaque', value: operatorStats[0] ? operatorStats[0].name : 'N/A' },
          { label: 'Vendas Totais Equipe', value: `R$ ${overallTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Total de Comissões (2%)', value: `R$ ${(overallTotal * 0.02).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` },
          { label: 'Vendedores Distintos', value: `${operatorStats.length} ativos` }
        ];

        columns = [
          { header: 'Operador', key: 'name' },
          { header: 'Nível / Cargo', key: 'role' },
          { header: 'Qtd de Vendas', key: 'count', align: 'center' },
          { header: 'Ticket Médio (R$)', key: 'ticket', align: 'right' },
          { header: 'Comissão (2% - R$)', key: 'comission', align: 'right' },
          { header: 'Total Faturado (R$)', key: 'total', align: 'right' }
        ];

        rows = operatorStats.map(op => {
          const comission = op.total * 0.02;
          const ticket = op.count > 0 ? op.total / op.count : 0;
          return {
            name: op.name,
            role: op.role.toUpperCase(),
            count: `${op.count} vendas`,
            ticket: ticket.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
            comission: comission.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
            total: op.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
            _raw_total: op.total
          };
        });
        break;
      }
    }

    return { title, summary, columns, rows };
  }, [selectedReportId, activeReportSales, filteredSales, filteredFinancials, products, users, clients]);

  // -------------------------------------------------------------
  // CHARTS GENERATION LOGIC
  // -------------------------------------------------------------
  const chartsData = useMemo(() => {
    // 1. Faturamento & Vendas Over Time (Chronological sales grouping)
    const salesGroup: Record<string, { faturamento: number; vendas: number }> = {};
    const sortedSales = [...filteredSales].sort((a,b) => a.createdAt.localeCompare(b.createdAt));

    sortedSales.forEach(s => {
      const dateKey = new Date(s.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      if (!salesGroup[dateKey]) {
        salesGroup[dateKey] = { faturamento: 0, vendas: 0 };
      }
      salesGroup[dateKey].faturamento += s.total;
      salesGroup[dateKey].vendas += 1;
    });

    const timelineData = Object.entries(salesGroup).map(([date, data]) => ({
      name: date,
      faturamento: data.faturamento,
      vendas: data.vendas
    })).slice(-10); // Limit to last 10 nodes for visual aesthetics

    // 2. Profit Comparison Bar Chart (Revenue vs Cost vs Profit)
    const totalRev = filteredSales.reduce((sum, s) => sum + s.total, 0);
    let totalCogs = 0;
    filteredSales.forEach(s => {
      s.items.forEach(i => {
        const p = products.find(prod => prod.id === i.productId);
        totalCogs += (p ? p.costPrice : i.price * 0.6) * i.quantity;
      });
    });
    const netProf = totalRev - totalCogs;

    const profitData = [
      { name: 'Receita Total', valor: totalRev, fill: '#3B82F6' },
      { name: 'Custo CMV', valor: totalCogs, fill: '#EF4444' },
      { name: 'Lucro Estimado', valor: Math.max(0, netProf), fill: '#10B981' }
    ];

    // 3. Best selling products pie chart
    const prodRank: Record<string, number> = {};
    filteredSales.forEach(s => {
      s.items.forEach(i => {
        prodRank[i.name] = (prodRank[i.name] || 0) + i.quantity;
      });
    });

    const bestSellersData = Object.entries(prodRank)
      .map(([name, val]) => ({ name, value: val }))
      .sort((a,b) => b.value - a.value)
      .slice(0, 5);

    return { timelineData, profitData, bestSellersData };
  }, [filteredSales, products]);

  // -------------------------------------------------------------
  // EXPORT ACTION TRIGGERS
  // -------------------------------------------------------------
  const handleExportExcel = () => {
    if (reportData.rows.length === 0) {
      alert('Nenhum dado disponível para exportar no momento.');
      return;
    }

    const headers = reportData.columns.map(col => col.header).join(';');
    const csvRows = reportData.rows.map(item => {
      return reportData.columns.map(col => {
        const val = item[col.key];
        if (val === undefined || val === null) return '';
        return `"${String(val).replace(/"/g, '""')}"`;
      }).join(';');
    });

    const csvContent = '\uFEFF' + [headers, ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `MeuGestor_Relatorio_${selectedReportId}_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12" id="relatorios-module">
      {/* Dynamic styles injected exclusively for professional printing */}
      <style>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
          .print-card {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
          }
          @page {
            size: portrait;
            margin: 15mm 15mm 15mm 15mm;
          }
        }
      `}</style>

      {/* 1. HEADER HERO */}
      <div className="bg-white p-6 rounded-[32px] border border-slate-250/60 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-600 rounded-full" />
            <span className="text-[10px] text-blue-600 font-extrabold uppercase tracking-widest">Painel Administrativo V2</span>
          </div>
          <h1 className="text-2xl font-black text-slate-950 tracking-tight">Central de Relatórios ERP</h1>
          <p className="text-xs text-slate-400 font-semibold">
            Gere demonstrativos, filtre informações, exporte planilhas profissionais e acompanhe gráficos de lucratividade em tempo real.
          </p>
        </div>

        {/* Supabase status placeholder */}
        <div className="flex items-center gap-2.5 bg-blue-50 border border-blue-100 p-3.5 rounded-2xl">
          <Layers className="w-4.5 h-4.5 text-blue-600" />
          <div>
            <span className="text-[9px] font-black uppercase text-blue-600 tracking-wider block">Integração Externa</span>
            <span className="text-[11px] text-blue-800 font-bold tracking-tight">Pronto para Conectar Supabase</span>
          </div>
        </div>
      </div>

      {/* 2. ADVANCED INTERACTIVE FILTERS */}
      <div className="bg-white p-5 rounded-[28px] border border-slate-200/60 shadow-xs space-y-4 no-print">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
          <Filter className="w-4 h-4 text-slate-500" />
          <h2 className="text-xs font-black text-slate-700 uppercase tracking-wider">Filtros Dinâmicos de Dados</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {/* Start Date */}
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Data Inicial</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-450" />
              <input 
                type="date" 
                value={startDate} 
                onChange={e => setStartDate(e.target.value)}
                className="w-full bg-slate-50/50 hover:bg-slate-50 border border-slate-200 rounded-xl py-2 pl-8 pr-2.5 text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500" 
              />
            </div>
          </div>

          {/* End Date */}
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Data Final</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-450" />
              <input 
                type="date" 
                value={endDate} 
                onChange={e => setEndDate(e.target.value)}
                className="w-full bg-slate-50/50 hover:bg-slate-50 border border-slate-200 rounded-xl py-2 pl-8 pr-2.5 text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500" 
              />
            </div>
          </div>

          {/* Category */}
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Categoria</label>
            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              className="w-full bg-slate-50/50 hover:bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">Todas</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Product Option */}
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Produto</label>
            <select
              value={filterProduct}
              onChange={e => setFilterProduct(e.target.value)}
              className="w-full bg-slate-50/50 hover:bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">Todos os Produtos</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          {/* Operator/Employee Option */}
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Colaborador / Operador</label>
            <select
              value={filterEmployee}
              onChange={e => setFilterEmployee(e.target.value)}
              className="w-full bg-slate-50/50 hover:bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">Todos da Equipe</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
              ))}
            </select>
          </div>

          {/* Client Option */}
          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Cliente</label>
            <select
              value={filterClient}
              onChange={e => setFilterClient(e.target.value)}
              className="w-full bg-slate-50/50 hover:bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">Todos os Clientes</option>
              {clients.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Clear/Reset bar if any filter is dirty */}
        {(startDate || filterCategory !== 'all' || filterProduct !== 'all' || filterEmployee !== 'all' || filterClient !== 'all') && (
          <div className="flex justify-end pt-1">
            <button
              onClick={handleResetFilters}
              className="flex items-center gap-1.5 text-[10px] font-black uppercase text-blue-600 hover:text-blue-700 tracking-wider py-1 px-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Limpar Filtros
            </button>
          </div>
        )}
      </div>

      {/* 3. SPLIT MAIN INTERACTIVE AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* LEFT COLUMN: REPORT SELECTOR & ACCORDION (no-print) */}
        <div className="lg:col-span-1 space-y-4 no-print">
          
          <div className="bg-white rounded-[24px] border border-slate-200/60 p-4 shadow-xs space-y-3">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block px-1">Categorias de Relatórios</span>
            
            <div className="flex flex-col gap-1">
              {[
                { id: 'vendas', name: 'Vendas & Frente', icon: TrendingUp },
                { id: 'financeiro', name: 'Financeiro & DRE', icon: DollarSign },
                { id: 'estoque', name: 'Estoque & SKUs', icon: Package },
                { id: 'clientes', name: 'Análise de Clientes', icon: Users },
                { id: 'funcionarios', name: 'Equipe & Operadores', icon: Briefcase }
              ].map(cat => {
                const Icon = cat.icon;
                const isSelected = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setActiveCategory(cat.id as ReportCategory);
                      // Auto select first report of that category
                      const firstOfCat = REPORT_OPTIONS.find(o => o.category === cat.id);
                      if (firstOfCat) setSelectedReportId(firstOfCat.id);
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold transition-all ${
                      isSelected 
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10' 
                        : 'text-slate-650 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4.5 h-4.5" />
                      <span>{cat.name}</span>
                    </div>
                    <ChevronRight className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sub options accordion for selected category */}
          <div className="bg-slate-100/50 p-4 rounded-[24px] border border-slate-200/30 space-y-2">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block px-1">Selecione o Documento</span>
            <div className="space-y-1.5">
              {REPORT_OPTIONS.filter(opt => opt.category === activeCategory).map(opt => {
                const isSelected = selectedReportId === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setSelectedReportId(opt.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all space-y-1 cursor-pointer ${
                      isSelected
                        ? 'bg-white border-blue-200 shadow-sm'
                        : 'bg-transparent border-transparent hover:bg-white/40'
                    }`}
                  >
                    <p className={`text-xs font-extrabold ${isSelected ? 'text-blue-600' : 'text-slate-850'}`}>{opt.name}</p>
                    <p className="text-[10px] text-slate-450 font-medium leading-tight">{opt.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: REPORT PREVIEW & CHARTS BLOCK */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* SWITCH PREVIEW TAB (no-print) */}
          <div className="flex justify-between items-center bg-white p-3 rounded-2xl border border-slate-200/50 shadow-2xs no-print">
            <div className="flex gap-1 bg-slate-50 p-1 rounded-xl">
              <button
                onClick={() => setViewTab('document')}
                className={`flex items-center gap-2 py-1.5 px-4.5 rounded-lg text-xs font-extrabold transition-all ${
                  viewTab === 'document' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <List className="w-3.5 h-3.5" /> Relatório Documental
              </button>
              <button
                onClick={() => setViewTab('charts')}
                className={`flex items-center gap-2 py-1.5 px-4.5 rounded-lg text-xs font-extrabold transition-all ${
                  viewTab === 'charts' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" /> Gráficos e Desempenho
              </button>
            </div>

            {/* Document export utilities */}
            {viewTab === 'document' && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportExcel}
                  className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer"
                  title="Exportar Planilha Excel"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 px-4.5 rounded-xl transition-all shadow-sm shadow-blue-600/10 active:scale-[0.98]"
                >
                  <Printer className="w-4 h-4" /> Imprimir / PDF
                </button>
              </div>
            )}
          </div>

          {/* TAB 1: DOCUMENT VIEW */}
          {viewTab === 'document' && (
            <div className="bg-white p-6 rounded-[32px] border border-slate-250/60 shadow-xs space-y-6 print-card">
              
              {/* Document professional Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-5 gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-black text-slate-900 tracking-tight uppercase">{settings.companyName}</h3>
                  <div className="text-[10px] text-slate-450 font-bold leading-relaxed">
                    <p>CNPJ: {settings.cnpj || '—'} | Fone: {settings.phone || '—'}</p>
                    <p>{settings.address || '—'}</p>
                  </div>
                </div>

                <div className="text-left sm:text-right text-[10px] text-slate-450 font-bold space-y-0.5 shrink-0">
                  <p>DATA DE EMISSÃO: {new Date().toLocaleString('pt-BR')}</p>
                  <p>PERÍODO: {new Date(startDate + 'T12:00:00').toLocaleDateString('pt-BR')} até {new Date(endDate + 'T12:00:00').toLocaleDateString('pt-BR')}</p>
                  <p>TIPO: RELATÓRIO OPERACIONAL INTERNO</p>
                </div>
              </div>

              {/* REPORT TITLE BLOCK */}
              <div className="space-y-1.5 py-1">
                <span className="text-[9px] font-black text-blue-600 bg-blue-50 border border-blue-100/50 px-2.5 py-1 rounded-md uppercase tracking-wider">
                  Mapeado em Tempo Real
                </span>
                <h2 className="text-lg font-black text-slate-950 tracking-tight uppercase">
                  {reportData.title}
                </h2>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-400 font-bold">
                  <span>Categoria: {activeCategory.toUpperCase()}</span>
                  <span>•</span>
                  <span>Filtro Categoria: {filterCategory === 'all' ? 'TUDO' : filterCategory}</span>
                  <span>•</span>
                  <span>Colaborador: {filterEmployee === 'all' ? 'TODOS' : 'FILTRADO'}</span>
                </div>
              </div>

              {/* SUMMARY INDICATOR WIDGETS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 py-2">
                {reportData.summary.map((card, idx) => (
                  <div key={idx} className="bg-slate-50/50 p-4.5 rounded-[20px] border border-slate-200/40 shadow-2xs space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block leading-none">{card.label}</span>
                    <span className="text-lg font-black text-slate-900 block tracking-tight font-mono">{card.value}</span>
                  </div>
                ))}
              </div>

              {/* DATA TABLE PREVIEW */}
              <div className="overflow-x-auto border border-slate-100 rounded-2xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/70 text-slate-400 text-[10px] font-bold uppercase tracking-wider border-b border-slate-100">
                      {reportData.columns.map((col, idx) => (
                        <th 
                          key={idx} 
                          className={`py-3.5 px-5 ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'}`}
                        >
                          {col.header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {reportData.rows.map((row, rowIdx) => (
                      <tr key={rowIdx} className="hover:bg-slate-50/30 transition-colors">
                        {reportData.columns.map((col, colIdx) => (
                          <td 
                            key={colIdx} 
                            className={`py-3.5 px-5 ${col.align === 'right' ? 'text-right font-mono text-slate-900 font-extrabold' : col.align === 'center' ? 'text-center' : 'text-left'}`}
                          >
                            {row[col.key]}
                          </td>
                        ))}
                      </tr>
                    ))}

                    {/* Report total footer summary if applicable */}
                    {reportData.rows.length > 0 && selectedReportId !== 'f_lucro' && (
                      <tr className="bg-slate-50/40 font-black text-slate-900 border-t border-slate-200">
                        <td colSpan={reportData.columns.length - 1} className="py-4 px-5 text-right font-black text-[11px] uppercase">
                          TOTAL DO RELATÓRIO:
                        </td>
                        <td className="py-4 px-5 text-right font-mono text-[12px]">
                          R$ {reportData.rows.reduce((sum, r) => sum + (r._raw_total || 0), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                      </tr>
                    )}

                    {reportData.rows.length === 0 && (
                      <tr>
                        <td colSpan={reportData.columns.length} className="py-16 text-center">
                          <div className="max-w-xs mx-auto space-y-1">
                            <p className="text-xs font-black text-slate-600">Sem registros localizados</p>
                            <p className="text-[10px] text-slate-400 font-bold">Nenhum dado cadastrado atende aos filtros de pesquisa selecionados neste período.</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Legal Notice */}
              <div className="pt-4 border-t border-slate-100 text-center text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                Meu Gestor ERP V2 - Documento gerado sob auditoria operacional interna - Restrito.
              </div>

            </div>
          )}

          {/* TAB 2: CHARTS VIEW (no-print) */}
          {viewTab === 'charts' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 no-print">
              
              {/* Chart 1: Faturamento Over Time */}
              <div className="bg-white p-5 rounded-[28px] border border-slate-200/60 shadow-xs space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">Faturamento por Período</h3>
                  <p className="text-[10px] text-slate-400 font-semibold">Volume acumulado de entradas monetárias das vendas filtradas.</p>
                </div>
                
                <div className="h-60 w-full">
                  {chartsData.timelineData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartsData.timelineData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                        <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip formatter={(value) => [`R$ ${Number(value).toFixed(2)}`, 'Faturamento']} />
                        <Line type="monotone" dataKey="faturamento" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400 font-bold">Sem dados suficientes no período.</div>
                  )}
                </div>
              </div>

              {/* Chart 2: Vendas count Over Time */}
              <div className="bg-white p-5 rounded-[28px] border border-slate-200/60 shadow-xs space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">Quantidade de Vendas (PDV)</h3>
                  <p className="text-[10px] text-slate-400 font-semibold">Controle do fluxo e frequência de compras registradas no caixa.</p>
                </div>
                
                <div className="h-60 w-full">
                  {chartsData.timelineData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartsData.timelineData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                        <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip formatter={(value) => [`${value} vendas`, 'Qtd Vendas']} />
                        <Bar dataKey="vendas" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400 font-bold">Sem dados suficientes no período.</div>
                  )}
                </div>
              </div>

              {/* Chart 3: Margem Lucro comparison */}
              <div className="bg-white p-5 rounded-[28px] border border-slate-200/60 shadow-xs space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">Receita vs Custo vs Lucro</h3>
                  <p className="text-[10px] text-slate-400 font-semibold">Visão proporcional de margem bruta simulada de vendas.</p>
                </div>
                
                <div className="h-60 w-full">
                  {filteredSales.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartsData.profitData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                        <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip formatter={(value) => [`R$ ${Number(value).toFixed(2)}`, 'Valor']} />
                        <Bar dataKey="valor" radius={[6, 6, 0, 0]}>
                          {chartsData.profitData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400 font-bold">Sem dados suficientes no período.</div>
                  )}
                </div>
              </div>

              {/* Chart 4: Products Pie Chart */}
              <div className="bg-white p-5 rounded-[28px] border border-slate-200/60 shadow-xs space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">Top 5 Mais Vendidos</h3>
                  <p className="text-[10px] text-slate-400 font-semibold">Proporção física das mercadorias escoadas no PDV.</p>
                </div>
                
                <div className="h-60 w-full flex flex-col justify-between">
                  {chartsData.bestSellersData.length > 0 ? (
                    <>
                      <div className="h-44 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={chartsData.bestSellersData}
                              cx="50%"
                              cy="50%"
                              innerRadius={35}
                              outerRadius={60}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {chartsData.bestSellersData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value) => [`${value} unidades`, 'Qtd']} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Pie chart legends list */}
                      <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[9px] font-black uppercase text-slate-550">
                        {chartsData.bestSellersData.map((entry, index) => (
                          <div key={index} className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                            <span>{entry.name}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400 font-bold">Sem dados suficientes no período.</div>
                  )}
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
