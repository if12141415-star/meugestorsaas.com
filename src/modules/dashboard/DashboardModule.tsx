/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useDb } from '../../hooks/useDb';
import { 
  DollarSign, TrendingUp, ShoppingBag, AlertTriangle, 
  ArrowUpRight, ArrowDownRight, RefreshCw, UserCheck, ChevronRight 
} from 'lucide-react';

interface DashboardModuleProps {
  onNavigate: (module: string) => void;
}

export function DashboardModule({ onNavigate }: DashboardModuleProps) {
  const { getSales, getProducts, getFinancialRecords, getCurrentUser } = useDb();
  const [timeRange, setTimeRange] = useState<'today' | '7days' | '30days'>('7days');

  const user = getCurrentUser();
  const sales = getSales();
  const products = getProducts();
  const financials = getFinancialRecords();

  // Helper calculations
  const lowStockProducts = products.filter(p => p.stockQty <= p.minStockQty);
  
  // Calculate revenue based on sales & financials
  const totalSalesRevenue = sales.reduce((sum, s) => sum + s.total, 0);
  const totalSalesCount = sales.length;
  const avgTicket = totalSalesCount > 0 ? totalSalesRevenue / totalSalesCount : 0;

  // Filter financial transactions
  const totalExpenses = financials
    .filter(f => f.type === 'expense' && f.status === 'paid')
    .reduce((sum, f) => sum + f.amount, 0);

  const netProfit = totalSalesRevenue - totalExpenses;

  // Chart data calculation (mocking last 7 days dynamically based on preloaded sales date)
  const getChartData = () => {
    const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const data = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dayLabel = days[d.getDay()];
      const dayStr = d.toISOString().substring(0, 10);
      
      const salesOnDay = sales.filter(s => s.createdAt.startsWith(dayStr));
      const revenue = salesOnDay.reduce((sum, s) => sum + s.total, 0);
      
      const expensesOnDay = financials.filter(f => f.type === 'expense' && f.status === 'paid' && f.date === dayStr);
      const expense = expensesOnDay.reduce((sum, f) => sum + f.amount, 0);

      return { label: dayLabel, revenue, expense };
    });
    return data;
  };

  const chartData = getChartData();
  const maxVal = Math.max(...chartData.map(d => Math.max(d.revenue, d.expense, 100)));

  // Category breakdown
  const categoryBreakdown = products.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const categoryArray = Object.entries(categoryBreakdown).map(([name, count]) => ({
    name,
    count,
    percentage: (count / products.length) * 100
  })).sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-6 animate-fadeIn" id="dashboard-module">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200/60 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Bem-vindo, {user?.name || 'Operador'}!</h1>
          <p className="text-xs text-slate-400 font-medium">Aqui está o resumo geral do seu ERP e PDV hoje.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Sincronizado Local
          </span>
          <button 
            onClick={() => window.location.reload()} 
            className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-50 transition-colors"
            title="Atualizar painel"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Faturamento */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-xs hover:shadow-sm transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Faturamento Total</span>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-2xl">
              <DollarSign className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-xl font-black text-slate-800">R$ {totalSalesRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <p className="mt-1 text-[11px] text-slate-400 flex items-center gap-1">
              <span className="text-emerald-600 font-bold flex items-center">
                <ArrowUpRight className="w-3.5 h-3.5" /> +12.4%
              </span>
              em relação a ontem
            </p>
          </div>
        </div>

        {/* Card 2: Vendas */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-xs hover:shadow-sm transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Vendas Realizadas</span>
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-2xl">
              <ShoppingBag className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-xl font-black text-slate-800">{totalSalesCount} transações</h3>
            <p className="mt-1 text-[11px] text-slate-400 flex items-center gap-1">
              <span className="text-emerald-600 font-bold flex items-center">
                <ArrowUpRight className="w-3.5 h-3.5" /> +8.2%
              </span>
              novos pedidos no caixa
            </p>
          </div>
        </div>

        {/* Card 3: Ticket Médio */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-xs hover:shadow-sm transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ticket Médio</span>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-2xl">
              <TrendingUp className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-xl font-black text-slate-800">R$ {avgTicket.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
            <p className="mt-1 text-[11px] text-slate-400">
              Faturamento por cliente ativo
            </p>
          </div>
        </div>

        {/* Card 4: Alertas Estoque */}
        <div className={`bg-white p-6 rounded-3xl border transition-all duration-200 hover:shadow-sm ${lowStockProducts.length > 0 ? 'border-amber-200 bg-amber-50/10' : 'border-slate-200/60 shadow-xs'}`}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Alertas de Estoque</span>
            <div className={`p-2.5 rounded-2xl ${lowStockProducts.length > 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-50 text-slate-400'}`}>
              <AlertTriangle className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className={`text-xl font-black ${lowStockProducts.length > 0 ? 'text-amber-800' : 'text-slate-800'}`}>
              {lowStockProducts.length} {lowStockProducts.length === 1 ? 'item' : 'itens'}
            </h3>
            <p className="mt-1 text-[11px] text-slate-400">
              {lowStockProducts.length > 0 ? 'Requer reposição urgente!' : 'Nenhum produto abaixo do mínimo'}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Sections: Chart & List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart Column (2 cols wide on large screens) */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[32px] border border-slate-200/60 shadow-xs flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Fluxo de Caixa (Últimos 7 dias)</h2>
              <p className="text-[11px] text-slate-400">Comparativo entre faturamento bruto e despesas pagas.</p>
            </div>
            <div className="flex gap-4 text-[11px] font-bold">
              <span className="flex items-center gap-1.5 text-blue-600">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Faturamento
              </span>
              <span className="flex items-center gap-1.5 text-rose-500">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Despesas
              </span>
            </div>
          </div>

          {/* SVG Custom Graph */}
          <div className="h-60 relative flex items-end justify-between px-2 pt-6 pb-2">
            {/* Background Grid Lines */}
            <div className="absolute inset-x-0 top-6 bottom-8 flex flex-col justify-between pointer-events-none">
              <div className="border-t border-slate-100 w-full"></div>
              <div className="border-t border-slate-100 w-full"></div>
              <div className="border-t border-slate-100 w-full"></div>
              <div className="border-t border-slate-100 w-full"></div>
            </div>

            {/* Bars */}
            {chartData.map((d, idx) => {
              const revHeight = Math.max(8, (d.revenue / maxVal) * 160);
              const expHeight = Math.max(8, (d.expense / maxVal) * 160);

              return (
                <div key={idx} className="flex flex-col items-center flex-1 group relative">
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-2 bg-slate-850 text-white text-[10px] px-2.5 py-1.5 rounded-xl shadow-md pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-10 flex flex-col gap-1 w-28 text-left border border-slate-700/60">
                    <span className="font-bold border-b border-slate-700 pb-0.5 mb-0.5">{d.label}</span>
                    <span className="text-emerald-400">Fat: R$ {d.revenue.toFixed(0)}</span>
                    <span className="text-rose-400">Desp: R$ {d.expense.toFixed(0)}</span>
                  </div>

                  <div className="flex items-end gap-1.5">
                    {/* Revenue Bar */}
                    <div 
                      style={{ height: `${revHeight}px` }} 
                      className="w-4 bg-blue-500 hover:bg-blue-600 rounded-t-sm transition-all duration-300 shadow-xs"
                    ></div>
                    {/* Expense Bar */}
                    <div 
                      style={{ height: `${expHeight}px` }} 
                      className="w-4 bg-rose-400 hover:bg-rose-500 rounded-t-sm transition-all duration-300 shadow-xs"
                    ></div>
                  </div>

                  <span className="mt-2 text-[11px] font-semibold text-slate-400">{d.label}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Resultados operacionais acumulados</span>
            <span className="font-bold text-slate-600">Lucro Estimado: <strong className={netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}>R$ {netProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></span>
          </div>
        </div>

        {/* Categories breakdown & Action Cards */}
        <div className="bg-white p-8 rounded-[32px] border border-slate-200/60 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">Ações Rápidas</h2>
            <div className="grid grid-cols-1 gap-2">
              <button 
                onClick={() => onNavigate('pdv')} 
                className="w-full flex items-center justify-between p-3.5 bg-blue-50 hover:bg-blue-100/70 text-blue-700 rounded-2xl text-xs font-semibold transition-colors border border-blue-150"
              >
                <span>Fazer Nova Venda (PDV)</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <button 
                onClick={() => onNavigate('estoque')} 
                className="w-full flex items-center justify-between p-3.5 bg-emerald-50 hover:bg-emerald-100/70 text-emerald-700 rounded-2xl text-xs font-semibold transition-colors border border-emerald-150"
              >
                <span>Entrada de Mercadorias</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <button 
                onClick={() => onNavigate('financeiro')} 
                className="w-full flex items-center justify-between p-3.5 bg-rose-50 hover:bg-rose-100/70 text-rose-700 rounded-2xl text-xs font-semibold transition-colors border border-rose-150"
              >
                <span>Lançar Despesa de Caixa</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Categories bar chart */}
          <div className="mt-6 pt-6 border-t border-slate-100">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Estoque por Categoria</h3>
            <div className="space-y-3">
              {categoryArray.slice(0, 3).map((cat, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-600 text-[11px]">{cat.name}</span>
                    <span className="text-slate-400 text-[10px]">{cat.count} itens ({cat.percentage.toFixed(0)}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      style={{ width: `${cat.percentage}%` }} 
                      className={`h-full rounded-full ${idx === 0 ? 'bg-blue-500' : idx === 1 ? 'bg-emerald-500' : 'bg-amber-400'}`}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Alert Banner / Urgent lists */}
      {lowStockProducts.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div className="flex gap-2.5 items-start">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider">Atenção: Itens em Estoque Crítico</h3>
              <p className="text-xs text-amber-700 mt-0.5">
                Os seguintes produtos estão abaixo do limite mínimo definido: {' '}
                <strong>{lowStockProducts.map(p => `${p.name} (${p.stockQty} ${p.unit})`).join(', ')}</strong>.
              </p>
            </div>
          </div>
          <button 
            onClick={() => onNavigate('estoque')} 
            className="text-xs font-bold bg-amber-100 hover:bg-amber-200 text-amber-800 px-4 py-2 rounded-2xl transition-all whitespace-nowrap"
          >
            Ajustar Estoque
          </button>
        </div>
      )}

      {/* Recent Sales Table */}
      <div className="bg-white rounded-[32px] border border-slate-200/60 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-200/60 flex justify-between items-center">
          <div>
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Últimas Transações do Caixa</h2>
            <p className="text-[11px] text-slate-400 font-medium">Histórico imediato de vendas finalizadas no PDV.</p>
          </div>
          <button 
            onClick={() => onNavigate('relatorios')} 
            className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-0.5"
          >
            Ver Relatório Completo <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-[10px] font-bold uppercase tracking-wider border-b border-slate-100">
                <th className="py-3 px-6">Nº Venda</th>
                <th className="py-3 px-6">Data/Hora</th>
                <th className="py-3 px-6">Cliente</th>
                <th className="py-3 px-6">Itens</th>
                <th className="py-3 px-6">Operador</th>
                <th className="py-3 px-6">Método</th>
                <th className="py-3 px-6 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {sales.slice(0, 5).map((sale) => (
                <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-6 font-bold text-blue-600">{sale.saleNumber}</td>
                  <td className="py-3.5 px-6 text-slate-500">
                    {new Date(sale.createdAt).toLocaleDateString('pt-BR')} às {' '}
                    {new Date(sale.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-3.5 px-6 font-semibold text-slate-700">{sale.clientName || 'Consumidor Final'}</td>
                  <td className="py-3.5 px-6 text-slate-500">
                    {sale.items.reduce((sum, item) => sum + item.quantity, 0)} un ({sale.items.length} {sale.items.length === 1 ? 'item' : 'itens'})
                  </td>
                  <td className="py-3.5 px-6 text-slate-500">{sale.operatorName}</td>
                  <td className="py-3.5 px-6">
                    <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 uppercase">
                      {sale.paymentMethod}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 font-bold text-slate-800 text-right">
                    R$ {sale.total.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
              {sales.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 font-medium">
                    Nenhuma venda realizada até o momento.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
