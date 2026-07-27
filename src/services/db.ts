/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createClient } from '@supabase/supabase-js';
import { 
  Product, Sale, FinancialRecord, PurchaseOrder, Client, SystemSettings, AuditLog, UserProfile, StockMovement,
  Company, SubscriptionPlan, GlobalAnnouncement, GlobalBackup
} from '../types';

// Detect Supabase config
const env = (import.meta as any).env || {};
const supabaseUrl = env.VITE_SUPABASE_URL;
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey && supabaseUrl.includes('supabase.co'));

export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Initial pre-populated data for rich visual experience
const INITIAL_PRODUCTS: Product[] = [
  { id: 'p1', code: '78910001', name: 'Arroz Integral Tipo 1 - 1kg', category: 'Alimentos', price: 8.90, costPrice: 5.10, stockQty: 45, minStockQty: 15, unit: 'UN', supplier: 'Distribuidora Aliança', createdAt: '2026-07-15T10:00:00Z' },
  { id: 'p2', code: '78910002', name: 'Feijão Carioca Especial - 1kg', category: 'Alimentos', price: 9.50, costPrice: 5.80, stockQty: 8, minStockQty: 20, unit: 'UN', supplier: 'Feijão de Ouro S/A', createdAt: '2026-07-15T10:15:00Z' },
  { id: 'p3', code: '78910003', name: 'Azeite de Oliva Extra Virgem 500ml', category: 'Alimentos', price: 34.90, costPrice: 22.00, stockQty: 18, minStockQty: 5, unit: 'UN', supplier: 'Importadora Quinta das Oliveiras', createdAt: '2026-07-15T10:30:00Z' },
  { id: 'p4', code: '78910004', name: 'Detergente Líquido Neutro 500ml', category: 'Limpeza', price: 2.70, costPrice: 1.20, stockQty: 80, minStockQty: 25, unit: 'UN', supplier: 'Limp&Brilho S.A.', createdAt: '2026-07-16T09:00:00Z' },
  { id: 'p5', code: '78910005', name: 'Sabonete Hidratante Aveia 90g', category: 'Higiene', price: 1.99, costPrice: 0.85, stockQty: 120, minStockQty: 30, unit: 'UN', supplier: 'Cosméticos Beleza Pura', createdAt: '2026-07-16T09:20:00Z' },
  { id: 'p6', code: '78910006', name: 'Papel Higiênico Folha Dupla (Leve 12 Pague 11)', category: 'Higiene', price: 15.90, costPrice: 9.40, stockQty: 32, minStockQty: 10, unit: 'UN', supplier: 'Papelera Nacional', createdAt: '2026-07-16T09:30:00Z' },
  { id: 'p7', code: '78910007', name: 'Café Torrado e Moído Tradicional 500g', category: 'Alimentos', price: 18.90, costPrice: 11.50, stockQty: 4, minStockQty: 12, unit: 'UN', supplier: 'Cafés do Brasil S.A.', createdAt: '2026-07-17T08:00:00Z' },
];

const INITIAL_CLIENTS: Client[] = [
  { id: 'c1', name: 'João da Silva', document: '123.456.789-10', email: 'joao.silva@email.com', phone: '(11) 98765-4321', whatsApp: '(11) 98765-4321', address: 'Rua das Flores, 123', city: 'São Paulo', state: 'SP', cep: '01001-000', totalSpent: 235.40, lastPurchaseDate: '2026-07-22T14:30:00Z', createdAt: '2026-07-10T11:00:00Z', status: 'active', isVip: true, observations: 'Cliente preferencial do setor de hortifruti.' },
  { id: 'c2', name: 'Maria das Dores Rodrigues', document: '987.654.321-20', email: 'maria.rodrigues@email.com', phone: '(11) 91234-5678', whatsApp: '(11) 91234-5678', address: 'Av. Brasil, 1500, Ap 42', city: 'Osasco', state: 'SP', cep: '06000-100', totalSpent: 412.90, lastPurchaseDate: '2026-07-23T18:15:00Z', createdAt: '2026-07-11T14:00:00Z', status: 'active', isVip: true, observations: 'Gosta de entrega a domicílio.' },
  { id: 'c3', name: 'Carlos Augusto de Oliveira', document: '333.444.555-66', email: 'carlos.oliveira@email.com', phone: '(11) 99988-7766', whatsApp: '', address: 'Rua Sergipe, 45', city: 'Guarulhos', state: 'SP', cep: '07001-200', totalSpent: 89.90, lastPurchaseDate: '2026-07-20T10:00:00Z', createdAt: '2026-07-12T09:30:00Z', status: 'active', isVip: false, observations: '' },
  { id: 'c4', name: 'Ana Beatriz Souza Mendes', document: '555.666.777-88', email: 'ana.mendes@email.com', phone: '(11) 95555-4444', whatsApp: '(11) 95555-4444', address: 'Av. Paulista, 2000', city: 'São Paulo', state: 'SP', cep: '01311-300', totalSpent: 0, lastPurchaseDate: undefined, createdAt: '2026-07-24T08:30:00Z', status: 'inactive', isVip: false, observations: 'Cadastro efetuado para cotação.' },
];

// Prepopulated historic sales to build charts (past 5 days)
const INITIAL_SALES: Sale[] = [
  {
    id: 's1',
    saleNumber: 'VENDA-0001',
    items: [
      { productId: 'p1', name: 'Arroz Integral Tipo 1 - 1kg', price: 8.90, quantity: 2, discount: 0, total: 17.80 },
      { productId: 'p3', name: 'Azeite de Oliva Extra Virgem 500ml', price: 34.90, quantity: 1, discount: 2.00, total: 32.90 }
    ],
    subtotal: 52.70,
    discount: 2.00,
    total: 50.70,
    paymentMethod: 'pix',
    paymentStatus: 'paid',
    operatorId: 'op1',
    operatorName: 'Carlos Operador',
    clientId: 'c1',
    clientName: 'João da Silva',
    createdAt: '2026-07-20T14:30:00Z'
  },
  {
    id: 's2',
    saleNumber: 'VENDA-0002',
    items: [
      { productId: 'p4', name: 'Detergente Líquido Neutro 500ml', price: 2.70, quantity: 5, discount: 0, total: 13.50 },
      { productId: 'p5', name: 'Sabonete Hidratante Aveia 90g', price: 1.99, quantity: 10, discount: 0, total: 19.90 },
      { productId: 'p6', name: 'Papel Higiênico Folha Dupla', price: 15.90, quantity: 2, discount: 1.80, total: 30.00 }
    ],
    subtotal: 65.20,
    discount: 1.80,
    total: 63.40,
    paymentMethod: 'credit_card',
    paymentStatus: 'paid',
    operatorId: 'op1',
    operatorName: 'Carlos Operador',
    clientId: 'c2',
    clientName: 'Maria das Dores Rodrigues',
    createdAt: '2026-07-21T18:15:00Z'
  },
  {
    id: 's3',
    saleNumber: 'VENDA-0003',
    items: [
      { productId: 'p1', name: 'Arroz Integral Tipo 1 - 1kg', price: 8.90, quantity: 10, discount: 5.00, total: 84.00 }
    ],
    subtotal: 89.00,
    discount: 5.00,
    total: 84.00,
    paymentMethod: 'money',
    paymentStatus: 'paid',
    operatorId: 'admin1',
    operatorName: 'Admin Principal',
    createdAt: '2026-07-22T09:45:00Z'
  },
  {
    id: 's4',
    saleNumber: 'VENDA-0004',
    items: [
      { productId: 'p3', name: 'Azeite de Oliva Extra Virgem 500ml', price: 34.90, quantity: 2, discount: 0, total: 69.80 },
      { productId: 'p7', name: 'Café Torrado e Moído Tradicional 500g', price: 18.90, quantity: 1, discount: 0, total: 18.90 }
    ],
    subtotal: 88.70,
    discount: 0,
    total: 88.70,
    paymentMethod: 'debit_card',
    paymentStatus: 'paid',
    operatorId: 'op1',
    operatorName: 'Carlos Operador',
    clientId: 'c3',
    clientName: 'Carlos Augusto de Oliveira',
    createdAt: '2026-07-22T16:00:00Z'
  },
  {
    id: 's5',
    saleNumber: 'VENDA-0005',
    items: [
      { productId: 'p2', name: 'Feijão Carioca Especial - 1kg', price: 9.50, quantity: 4, discount: 0, total: 38.00 },
      { productId: 'p5', name: SaboneteHidratanteAveiaDescription(), price: 1.99, quantity: 5, discount: 0, total: 9.95 }
    ],
    subtotal: 47.95,
    discount: 0,
    total: 47.95,
    paymentMethod: 'pix',
    paymentStatus: 'paid',
    operatorId: 'op1',
    operatorName: 'Carlos Operador',
    clientId: 'c1',
    clientName: 'João da Silva',
    createdAt: '2026-07-23T11:20:00Z'
  },
  {
    id: 's6',
    saleNumber: 'VENDA-0006',
    items: [
      { productId: 'p3', name: 'Azeite de Oliva Extra Virgem 500ml', price: 34.90, quantity: 10, discount: 34.00, total: 315.00 }
    ],
    subtotal: 349.00,
    discount: 34.00,
    total: 315.00,
    paymentMethod: 'credit_card',
    paymentStatus: 'paid',
    operatorId: 'admin1',
    operatorName: 'Admin Principal',
    clientId: 'c2',
    clientName: 'Maria das Dores Rodrigues',
    createdAt: '2026-07-23T15:40:00Z'
  }
];

function SaboneteHidratanteAveiaDescription() {
  return 'Sabonete Hidratante Aveia 90g';
}

const INITIAL_FINANCIALS: FinancialRecord[] = [
  { id: 'f1', type: 'expense', category: 'Aluguel', description: 'Aluguel do Salão Comercial - Mês Referência', amount: 3500.00, date: '2026-07-05', status: 'paid', paymentMethod: 'pix', createdAt: '2026-07-05T08:00:00Z' },
  { id: 'f2', type: 'expense', category: 'Luz/Energia', description: 'Conta de Energia Elétrica Enel', amount: 489.50, date: '2026-07-10', status: 'paid', paymentMethod: 'debit_card', createdAt: '2026-07-10T14:00:00Z' },
  { id: 'f3', type: 'expense', category: 'Fornecedores', description: 'Compra de Estoque de Café Torrado', amount: 1200.00, date: '2026-07-15', status: 'paid', paymentMethod: 'pix', createdAt: '2026-07-15T16:30:00Z' },
  { id: 'f4', type: 'expense', category: 'Luz/Energia', description: 'Conta de Internet Fibra Óptica', amount: 149.90, date: '2026-07-18', status: 'paid', paymentMethod: 'credit_card', createdAt: '2026-07-18T10:00:00Z' },
  { id: 'f5', type: 'expense', category: 'Marketing', description: 'Panfletagem de Promoções de Inverno', amount: 300.00, date: '2026-07-22', status: 'pending', createdAt: '2026-07-22T11:00:00Z' },
  { id: 'f6', type: 'income', category: 'Serviços', description: 'Patrocínio de Vitrine de Azeite', amount: 600.00, date: '2026-07-20', status: 'paid', paymentMethod: 'pix', createdAt: '2026-07-20T12:00:00Z' },
];

const INITIAL_PURCHASES: PurchaseOrder[] = [
  {
    id: 'po1',
    orderNumber: 'COMPRA-001',
    supplier: 'Cafés do Brasil S.A.',
    responsibleEmployee: 'Admin Principal',
    paymentMethod: 'Pix',
    items: [
      { productId: 'p7', name: 'Café Torrado e Moído Tradicional 500g', quantity: 20, costPrice: 11.50, total: 230.00 }
    ],
    total: 230.00,
    status: 'received',
    date: '2026-07-18',
    createdAt: '2026-07-18T09:00:00Z'
  },
  {
    id: 'po2',
    orderNumber: 'COMPRA-002',
    supplier: 'Distribuidora Aliança',
    responsibleEmployee: 'Carlos Operador',
    paymentMethod: 'Boleto',
    items: [
      { productId: 'p1', name: 'Arroz Integral Tipo 1 - 1kg', quantity: 50, costPrice: 5.10, total: 255.00 },
      { productId: 'p2', name: 'Feijão Carioca Especial - 1kg', quantity: 40, costPrice: 5.80, total: 232.00 }
    ],
    total: 487.00,
    status: 'ordered',
    date: '2026-07-22',
    createdAt: '2026-07-22T10:30:00Z'
  }
];

const INITIAL_SETTINGS: SystemSettings = {
  companyName: 'Meu Gestor Supermercado Ltda',
  cnpj: '12.345.678/0001-99',
  phone: '(11) 5555-0199',
  address: 'Avenida Interlagos, 2200 - São Paulo - SP',
  taxRate: 5.0,
  theme: 'light',
  currency: 'BRL',
  tradeName: 'Meu Gestor ERP V2',
  ie: '110.220.330.111',
  city: 'São Paulo',
  state: 'SP',
  cep: '04660-002',
  whatsApp: '(11) 98888-1111',
  email: 'contato@meugestor.com',
  logo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&h=150&fit=crop',
  language: 'pt_BR',
  timezone: 'GMT-03:00',
  backupInterval: 'daily',
  posPrinter: 'thermal_80',
  posOpenDrawerOnSale: true,
  posKeyboardShortcuts: { f1: 'Busca de Produtos', f2: 'Desconto Geral', f3: 'Identificar Cliente', f4: 'Método Pagamento', f5: 'Finalizar e Imprimir' },
  posAutoOpenRegister: true,
  finPixRate: 0.0,
  finDebitRate: 1.25,
  finCreditRate: 2.99,
  finCreditInstallmentRate: 1.49,
  finPaymentMethods: ['money', 'pix', 'credit_card', 'debit_card'],
  finBanks: [
    { id: 'b1', name: 'Banco Itaú S.A.', code: '341', agency: '1234', account: '56789-0', balance: 14500.00 },
    { id: 'b2', name: 'Banco Inter S.A.', code: '077', agency: '0001', account: '987654-3', balance: 3200.50 }
  ]
};

const INITIAL_PROFILES: UserProfile[] = [
  { 
    id: 'admin1', 
    email: 'admin@meugestor.com', 
    name: 'Admin Principal', 
    role: 'admin', 
    active: true, 
    createdAt: '2026-07-01T08:00:00Z',
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    cpf: '111.222.333-44',
    phone: '(11) 98888-1111',
    whatsApp: '(11) 98888-1111',
    address: 'Av. Paulista, 1000 - Bela Vista - São Paulo/SP',
    admissionDate: '2026-01-10',
    salary: 4500.00
  },
  { 
    id: 'op1', 
    email: 'caixa@meugestor.com', 
    name: 'Carlos Operador', 
    role: 'operator', 
    active: true, 
    createdAt: '2026-07-01T08:30:00Z',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    cpf: '222.333.444-55',
    phone: '(11) 97777-2222',
    whatsApp: '(11) 97777-2222',
    address: 'Rua Augusta, 150 - Consolação - São Paulo/SP',
    admissionDate: '2026-03-15',
    salary: 2200.00
  },
  {
    id: 'ger1',
    email: 'mariana@meugestor.com',
    name: 'Mariana Gerente',
    role: 'manager',
    active: true,
    createdAt: '2026-07-05T10:00:00Z',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
    cpf: '444.555.666-77',
    phone: '(11) 99999-4444',
    whatsApp: '(11) 99999-4444',
    address: 'Av. Brigadeiro Luís Antônio, 2500 - Jardim Paulista - São Paulo/SP',
    admissionDate: '2026-02-01',
    salary: 5500.00
  },
  {
    id: 'est1',
    email: 'bruno@meugestor.com',
    name: 'Bruno Estoquista',
    role: 'stockist',
    active: true,
    createdAt: '2026-07-06T14:20:00Z',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
    cpf: '333.444.555-66',
    phone: '(11) 96666-3333',
    whatsApp: '',
    address: 'Rua Vergueiro, 800 - Vila Mariana - São Paulo/SP',
    admissionDate: '2026-05-10',
    salary: 1900.00
  },
  { 
    id: 'super1', 
    email: 'super@meugestor.com', 
    name: 'Super Admin', 
    role: 'superadmin', 
    active: true, 
    createdAt: '2026-07-01T07:00:00Z',
    photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&crop=face',
    cpf: '000.000.000-00',
    phone: '(11) 90000-0000',
    whatsApp: '(11) 90000-0000',
    address: 'Sede Central de Tecnologia - São Paulo/SP',
    admissionDate: '2025-12-01',
    salary: 12000.00
  },
];

const INITIAL_AUDITS: AuditLog[] = [
  { id: 'a1', userId: 'super1', userName: 'Super Admin', userRole: 'superadmin', action: 'Início do Sistema', details: 'Inicialização do banco de dados local do Meu Gestor ERP V2.', createdAt: '2026-07-24T09:00:00Z' },
  { id: 'a2', userId: 'admin1', userName: 'Admin Principal', userRole: 'admin', action: 'Abertura de Caixa', details: 'Abertura do caixa operacional da manhã com saldo inicial R$ 200,00.', createdAt: '2026-07-24T09:10:00Z' },
];

const INITIAL_STOCK_MOVEMENTS: StockMovement[] = [
  {
    id: 'm1',
    productId: 'p1',
    productName: 'Arroz Integral Tipo 1 - 1kg',
    productCode: '78910001',
    type: 'input',
    quantity: 50,
    reason: 'Entrada de estoque inicial',
    userName: 'Admin Principal',
    userId: 'admin1',
    createdAt: '2026-07-20T10:00:00Z'
  },
  {
    id: 'm2',
    productId: 'p2',
    productName: 'Feijão Carioca Especial - 1kg',
    productCode: '78910002',
    type: 'output',
    quantity: 5,
    reason: 'Perda por avaria na embalagem',
    userName: 'Carlos Operador',
    userId: 'op1',
    createdAt: '2026-07-21T14:30:00Z'
  },
  {
    id: 'm3',
    productId: 'p7',
    productName: 'Café Torrado e Moído Tradicional 500g',
    productCode: '78910007',
    type: 'adjustment',
    quantity: 4,
    reason: 'Ajuste de inventário - Balanço mensal',
    userName: 'Super Admin',
    userId: 'super1',
    createdAt: '2026-07-22T08:15:00Z'
  },
  {
    id: 'm4',
    productId: 'p3',
    productName: 'Azeite de Oliva Extra Virgem 500ml',
    productCode: '78910003',
    type: 'input',
    quantity: 20,
    reason: 'Compra recebida (COMPRA-002)',
    userName: 'Admin Principal',
    userId: 'admin1',
    createdAt: '2026-07-22T11:00:00Z'
  },
  {
    id: 'm5',
    productId: 'p1',
    productName: 'Arroz Integral Tipo 1 - 1kg',
    productCode: '78910001',
    type: 'output',
    quantity: 2,
    reason: 'Venda PDV (VENDA-0001)',
    userName: 'Carlos Operador',
    userId: 'op1',
    createdAt: '2026-07-20T14:30:00Z'
  }
];

export const INITIAL_COMPANIES: Company[] = [
  { id: 'emp1', name: 'Supermercado Pão de Ouro', cnpj: '12.345.678/0001-90', email: 'contato@paodeouro.com', phone: '(11) 98765-4321', status: 'active', subscriptionStatus: 'active', planId: 'platinum', userCount: 5, saleCount: 128, systemUsagePercent: 42, createdAt: '2026-03-12T10:00:00Z' },
  { id: 'emp2', name: 'Padaria Bella Vista', cnpj: '98.765.432/0001-10', email: 'financeiro@bellavista.com.br', phone: '(11) 91234-5678', status: 'active', subscriptionStatus: 'active', planId: 'gold', userCount: 3, saleCount: 84, systemUsagePercent: 18, createdAt: '2026-04-20T14:30:00Z' },
  { id: 'emp3', name: 'Farmácia DrogaMais', cnpj: '45.678.901/0001-22', email: 'gerencia@drogamais.com', phone: '(21) 99988-7766', status: 'active', subscriptionStatus: 'active', planId: 'platinum', userCount: 4, saleCount: 215, systemUsagePercent: 65, createdAt: '2026-01-15T09:00:00Z' },
  { id: 'emp4', name: 'Boutique Fashion Style', cnpj: '33.444.555/0001-66', email: 'suporte@fashionstyle.com', phone: '(31) 95555-4444', status: 'blocked', subscriptionStatus: 'inactive', planId: 'bronze', userCount: 2, saleCount: 41, systemUsagePercent: 12, createdAt: '2026-05-02T11:00:00Z' },
  { id: 'emp5', name: 'PetShop Amigo Fiel', cnpj: '55.666.777/0001-88', email: 'contato@amigofiel.com', phone: '(41) 94444-5555', status: 'active', subscriptionStatus: 'cancelled', planId: 'bronze', userCount: 1, saleCount: 10, systemUsagePercent: 5, createdAt: '2026-06-18T16:00:00Z' },
];

export const INITIAL_PLANS: SubscriptionPlan[] = [
  { id: 'bronze', name: 'Plano Bronze', price: 49.90, interval: 'monthly', features: ['Até 2 usuários', 'Até 100 produtos', 'Suporte por Email'], maxUsers: 2, maxProducts: 100, maxSalesMonth: 500, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'gold', name: 'Plano Ouro / Gold', price: 149.90, interval: 'monthly', features: ['Até 5 usuários', 'Até 500 produtos', 'PDV Offline', 'Suporte WhatsApp', 'Backup Diário'], maxUsers: 5, maxProducts: 500, maxSalesMonth: 2000, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'platinum', name: 'Plano Platinum', price: 299.90, interval: 'monthly', features: ['Usuários ilimitados', 'Produtos ilimitados', 'Múltiplas lojas', 'Dashboard Analítico', 'Conciliação Bancária', 'Suporte Dedicado 24/7'], maxUsers: 999, maxProducts: 9999, maxSalesMonth: 99999, createdAt: '2026-01-01T00:00:00Z' },
];

export const INITIAL_ANNOUNCEMENTS: GlobalAnnouncement[] = [
  { id: 'ann1', title: 'Atualização de Sistema V2.1.0', content: 'Prezados administradores, neste fim de semana atualizaremos nossos servidores para a versão v2.1.0 com otimizações no carregamento de cupons do PDV.', targetAudience: 'all', sentBy: 'Super Admin', createdAt: '2026-07-22T08:00:00Z' },
  { id: 'ann2', title: 'Novas Regras de Tributação ICMS 2026', content: 'Lembrete importante: configure as alíquotas fiscais em Configurações > Financeiro para estarem em conformidade com as novas tabelas de 2026.', targetAudience: 'admins', sentBy: 'Super Admin', createdAt: '2026-07-24T12:00:00Z' }
];

export const INITIAL_BACKUPS: GlobalBackup[] = [
  { id: 'bak1', filename: 'meugestor_db_prod_20260722.sql', size: '14.2 MB', type: 'auto', status: 'success', createdAt: '2026-07-22T03:00:00Z' },
  { id: 'bak2', filename: 'meugestor_db_prod_20260723.sql', size: '14.5 MB', type: 'auto', status: 'success', createdAt: '2026-07-23T03:00:00Z' },
  { id: 'bak3', filename: 'meugestor_db_prod_manual_20260724.sql', size: '14.8 MB', type: 'manual', status: 'success', createdAt: '2026-07-24T15:30:00Z' },
];

export const DEFAULT_GLOBAL_PERMISSIONS = {
  enable_ai_assist: true,
  allow_offline_pos: true,
  force_2fa_superadmin: false,
  maintenance_mode: false,
  allow_self_signup: true
};

// Memory state sync helper that bridges to localStorage
class StateManager {
  private listeners: (() => void)[] = [];

  constructor() {
    this.initLocalStorage();
  }

  private initLocalStorage() {
    if (!localStorage.getItem('mg_products')) localStorage.setItem('mg_products', JSON.stringify(INITIAL_PRODUCTS));
    if (!localStorage.getItem('mg_clients')) localStorage.setItem('mg_clients', JSON.stringify(INITIAL_CLIENTS));
    if (!localStorage.getItem('mg_sales')) localStorage.setItem('mg_sales', JSON.stringify(INITIAL_SALES));
    if (!localStorage.getItem('mg_financials')) localStorage.setItem('mg_financials', JSON.stringify(INITIAL_FINANCIALS));
    if (!localStorage.getItem('mg_purchases')) localStorage.setItem('mg_purchases', JSON.stringify(INITIAL_PURCHASES));
    if (!localStorage.getItem('mg_settings')) localStorage.setItem('mg_settings', JSON.stringify(INITIAL_SETTINGS));
    if (!localStorage.getItem('mg_users')) localStorage.setItem('mg_users', JSON.stringify(INITIAL_PROFILES));
    if (!localStorage.getItem('mg_audits')) localStorage.setItem('mg_audits', JSON.stringify(INITIAL_AUDITS));
    if (!localStorage.getItem('mg_stock_movements')) localStorage.setItem('mg_stock_movements', JSON.stringify(INITIAL_STOCK_MOVEMENTS));
    if (!localStorage.getItem('mg_companies')) localStorage.setItem('mg_companies', JSON.stringify(INITIAL_COMPANIES));
    if (!localStorage.getItem('mg_subscription_plans')) localStorage.setItem('mg_subscription_plans', JSON.stringify(INITIAL_PLANS));
    if (!localStorage.getItem('mg_global_announcements')) localStorage.setItem('mg_global_announcements', JSON.stringify(INITIAL_ANNOUNCEMENTS));
    if (!localStorage.getItem('mg_global_backups')) localStorage.setItem('mg_global_backups', JSON.stringify(INITIAL_BACKUPS));
    if (!localStorage.getItem('mg_global_permissions')) localStorage.setItem('mg_global_permissions', JSON.stringify(DEFAULT_GLOBAL_PERMISSIONS));
    if (!localStorage.getItem('mg_current_user')) {
      // Default auto-login as Admin Principal for smooth instant experience
      localStorage.setItem('mg_current_user', JSON.stringify(INITIAL_PROFILES[0]));
    }
    // Caixa (Cash register state)
    if (!localStorage.getItem('mg_caixa_aberto')) {
      localStorage.setItem('mg_caixa_aberto', JSON.stringify({ aberto: true, valorInicial: 200, operador: 'Carlos Operador', dataAbertura: '2026-07-24T09:10:00Z' }));
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  public notify() {
    this.listeners.forEach(l => l());
  }

  // Generic Getters/Setters
  private get<T>(key: string): T {
    return JSON.parse(localStorage.getItem(key) || '[]');
  }

  private set<T>(key: string, data: T) {
    localStorage.setItem(key, JSON.stringify(data));
    this.notify();
  }

  // Products CRUD
  getProducts(): Product[] { return this.get<Product[]>('mg_products'); }
  saveProduct(product: Product) {
    const list = this.getProducts();
    const idx = list.findIndex(p => p.id === product.id);
    if (idx >= 0) {
      list[idx] = product;
    } else {
      list.push(product);
    }
    this.set('mg_products', list);
    this.logAction('Edição de Produto', `Produto ${product.name} (SKU: ${product.code}) criado ou editado.`);
  }
  deleteProduct(id: string) {
    const list = this.getProducts().filter(p => p.id !== id);
    this.set('mg_products', list);
    this.logAction('Exclusão de Produto', `Produto com ID ${id} foi removido.`);
  }

  // Stock Movements CRUD
  getStockMovements(): StockMovement[] { return this.get<StockMovement[]>('mg_stock_movements'); }
  
  addStockMovement(movement: {
    productId: string;
    type: 'input' | 'output' | 'adjustment';
    quantity: number;
    reason: string;
  }) {
    const products = this.getProducts();
    const prod = products.find(p => p.id === movement.productId);
    if (!prod) {
      throw new Error('Produto não encontrado');
    }

    const oldQty = prod.stockQty;
    let newQty = oldQty;

    if (movement.type === 'input') {
      newQty += movement.quantity;
    } else if (movement.type === 'output') {
      newQty = Math.max(0, oldQty - movement.quantity);
    } else if (movement.type === 'adjustment') {
      newQty = movement.quantity;
    }

    prod.stockQty = newQty;
    this.set('mg_products', products);

    // Create the movement log
    const movements = this.getStockMovements();
    const currentUser = this.getCurrentUser() || { id: 'admin1', name: 'Admin Principal' };
    
    const newMovement: StockMovement = {
      id: 'm_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      productId: prod.id,
      productName: prod.name,
      productCode: prod.code,
      type: movement.type,
      quantity: movement.quantity,
      reason: movement.reason,
      userName: currentUser.name,
      userId: currentUser.id,
      createdAt: new Date().toISOString()
    };

    movements.unshift(newMovement);
    this.set('mg_stock_movements', movements);

    this.logAction(
      'Movimentação de Estoque', 
      `Produto ${prod.name} (${prod.code}): Tipo ${movement.type === 'input' ? 'Entrada' : movement.type === 'output' ? 'Saída' : 'Ajuste'}. Qtd: ${movement.quantity}. Motivo: ${movement.reason}.`
    );
  }

  // Clients CRUD
  getClients(): Client[] { return this.get<Client[]>('mg_clients'); }
  saveClient(client: Client) {
    const list = this.getClients();
    const idx = list.findIndex(c => c.id === client.id);
    if (idx >= 0) {
      list[idx] = client;
    } else {
      list.push(client);
    }
    this.set('mg_clients', list);
    this.logAction('Cadastro de Cliente', `Cliente ${client.name} (Doc: ${client.document}) salvo.`);
  }
  deleteClient(id: string) {
    const list = this.getClients().filter(c => c.id !== id);
    this.set('mg_clients', list);
    this.logAction('Exclusão de Cliente', `Cliente com ID ${id} removido.`);
  }

  // Sales CRUD
  getSales(): Sale[] { return this.get<Sale[]>('mg_sales'); }
  addSale(sale: Sale) {
    const sales = this.getSales();
    sales.unshift(sale); // Newest first
    this.set('mg_sales', sales);

    // Dynamic stock depletion!
    const products = this.getProducts();
    const movements = this.getStockMovements();
    const currentUser = this.getCurrentUser() || { id: 'anon', name: 'Operador PDV' };

    sale.items.forEach(item => {
      const prod = products.find(p => p.id === item.productId);
      if (prod) {
        prod.stockQty = Math.max(0, prod.stockQty - item.quantity);

        const newMovement: StockMovement = {
          id: 'm_sale_' + sale.id + '_' + item.productId + '_' + Date.now(),
          productId: prod.id,
          productName: prod.name,
          productCode: prod.code,
          type: 'output',
          quantity: item.quantity,
          reason: `Venda registrada no PDV (${sale.saleNumber})`,
          userName: currentUser.name,
          userId: currentUser.id,
          createdAt: sale.createdAt
        };
        movements.unshift(newMovement);
      }
    });
    this.set('mg_products', products);
    this.set('mg_stock_movements', movements);

    // Update client total Spent
    if (sale.clientId) {
      const clients = this.getClients();
      const cli = clients.find(c => c.id === sale.clientId);
      if (cli) {
        cli.totalSpent += sale.total;
        cli.lastPurchaseDate = sale.createdAt;
        this.set('mg_clients', clients);
      }
    }

    // Automatically post an Income financial record for this sale!
    this.addFinancialRecord({
      id: 'f_sale_' + sale.id,
      type: 'income',
      category: 'Vendas PDV',
      description: `Venda registrada no Caixa (${sale.saleNumber})`,
      amount: sale.total,
      date: sale.createdAt.substring(0, 10),
      status: sale.paymentStatus === 'pending' ? 'pending' : 'paid',
      paymentMethod: sale.paymentMethod,
      clientName: sale.clientName || undefined,
      userName: sale.operatorName || 'Carlos Operador',
      dueDate: sale.createdAt.substring(0, 10),
      createdAt: sale.createdAt
    });

    this.logAction('Venda Registrada', `Nova venda ${sale.saleNumber} realizada no valor de R$ ${sale.total.toFixed(2)} via ${sale.paymentMethod}.`);
  }

  // Financial Records CRUD
  getFinancialRecords(): FinancialRecord[] { return this.get<FinancialRecord[]>('mg_financials'); }
  addFinancialRecord(record: FinancialRecord) {
    const list = this.getFinancialRecords();
    list.unshift(record);
    this.set('mg_financials', list);
    this.logAction('Registro Financeiro', `${record.type === 'income' ? 'Receita' : 'Despesa'} lançada: ${record.description} - R$ ${record.amount.toFixed(2)}.`);
  }
  saveFinancialRecord(record: FinancialRecord) {
    const list = this.getFinancialRecords();
    const idx = list.findIndex(f => f.id === record.id);
    if (idx >= 0) {
      list[idx] = record;
    } else {
      list.unshift(record);
    }
    this.set('mg_financials', list);
  }
  deleteFinancialRecord(id: string) {
    const list = this.getFinancialRecords().filter(f => f.id !== id);
    this.set('mg_financials', list);
    this.logAction('Exclusão Financeira', `Lançamento ID ${id} excluído.`);
  }

  // Purchase Orders CRUD
  getPurchaseOrders(): PurchaseOrder[] { return this.get<PurchaseOrder[]>('mg_purchases'); }
  savePurchaseOrder(order: PurchaseOrder) {
    const list = this.getPurchaseOrders();
    const idx = list.findIndex(o => o.id === order.id);
    if (idx >= 0) {
      const oldStatus = list[idx].status;
      list[idx] = order;
      // If status transitioning to "received", automatically add stock to the products!
      if (oldStatus !== 'received' && order.status === 'received') {
        const products = this.getProducts();
        const movements = this.getStockMovements();
        const currentUser = this.getCurrentUser() || { id: 'admin1', name: 'Admin Principal' };
        order.items.forEach(item => {
          const prod = products.find(p => p.id === item.productId);
          if (prod) {
            prod.stockQty += item.quantity;
            prod.costPrice = item.costPrice; // Update cost price to latest

            const newMovement: StockMovement = {
              id: 'm_purchase_' + order.id + '_' + item.productId + '_' + Date.now(),
              productId: prod.id,
              productName: prod.name,
              productCode: prod.code,
              type: 'input',
              quantity: item.quantity,
              reason: `Compra recebida (${order.orderNumber})`,
              userName: currentUser.name,
              userId: currentUser.id,
              createdAt: new Date().toISOString()
            };
            movements.unshift(newMovement);
          }
        });
        this.set('mg_products', products);
        this.set('mg_stock_movements', movements);

        // Also add an Expense financial entry for this stock purchase!
        this.addFinancialRecord({
          id: 'f_purchase_' + order.id,
          type: 'expense',
          category: 'Fornecedores',
          description: `Pagamento Compra Estoque (${order.orderNumber})`,
          amount: order.total,
          date: order.date,
          status: 'pending',
          supplierName: order.supplier,
          userName: order.responsibleEmployee || currentUser.name,
          dueDate: order.date,
          createdAt: new Date().toISOString()
        });
      }
    } else {
      list.unshift(order);
      // If status is "received" upon creation, automatically add stock to products
      if (order.status === 'received') {
        const products = this.getProducts();
        const movements = this.getStockMovements();
        const currentUser = this.getCurrentUser() || { id: 'admin1', name: 'Admin Principal' };
        order.items.forEach(item => {
          const prod = products.find(p => p.id === item.productId);
          if (prod) {
            prod.stockQty += item.quantity;
            prod.costPrice = item.costPrice; // Update cost price to latest

            const newMovement: StockMovement = {
              id: 'm_purchase_' + order.id + '_' + item.productId + '_' + Date.now(),
              productId: prod.id,
              productName: prod.name,
              productCode: prod.code,
              type: 'input',
              quantity: item.quantity,
              reason: `Compra recebida (${order.orderNumber})`,
              userName: currentUser.name,
              userId: currentUser.id,
              createdAt: new Date().toISOString()
            };
            movements.unshift(newMovement);
          }
        });
        this.set('mg_products', products);
        this.set('mg_stock_movements', movements);

        // Add expense financial entry
        this.addFinancialRecord({
          id: 'f_purchase_' + order.id,
          type: 'expense',
          category: 'Fornecedores',
          description: `Pagamento Compra Estoque (${order.orderNumber})`,
          amount: order.total,
          date: order.date,
          status: 'pending',
          supplierName: order.supplier,
          userName: order.responsibleEmployee || currentUser.name,
          dueDate: order.date,
          createdAt: new Date().toISOString()
        });
      }
    }
    this.set('mg_purchases', list);
    this.logAction('Ordem de Compra', `Pedido de Compra ${order.orderNumber} atualizado para status: ${order.status}.`);
  }

  // System Settings
  getSettings(): SystemSettings {
    const data = localStorage.getItem('mg_settings');
    return data ? JSON.parse(data) : INITIAL_SETTINGS;
  }
  saveSettings(settings: SystemSettings) {
    localStorage.setItem('mg_settings', JSON.stringify(settings));
    this.notify();
    this.logAction('Configurações', 'Configurações gerais do sistema alteradas.');
  }

  // Authentication & Users (Core ERP requirement)
  getCurrentUser(): UserProfile | null {
    const data = localStorage.getItem('mg_current_user');
    return data ? JSON.parse(data) : null;
  }
  setCurrentUser(user: UserProfile | null) {
    if (user) {
      localStorage.setItem('mg_current_user', JSON.stringify(user));
      this.logAction('Login', `Usuário ${user.name} efetuou login no sistema.`);
    } else {
      const current = this.getCurrentUser();
      if (current) {
        this.logAction('Logout', `Usuário ${current.name} saiu do sistema.`);
      }
      localStorage.removeItem('mg_current_user');
    }
    this.notify();
  }
  getUsers(): UserProfile[] { return this.get<UserProfile[]>('mg_users'); }
  saveUser(user: UserProfile) {
    const list = this.getUsers();
    const idx = list.findIndex(u => u.id === user.id);
    if (idx >= 0) {
      list[idx] = user;
    } else {
      list.push(user);
    }
    this.set('mg_users', list);
    this.logAction('Cadastro de Usuário', `Usuário ${user.name} (${user.role}) atualizado.`);
  }
  deleteUser(id: string) {
    const list = this.getUsers().filter(u => u.id !== id);
    this.set('mg_users', list);
    this.logAction('Exclusão de Usuário', `Usuário ID ${id} excluído.`);
  }

  // Cash Register (Caixa) Control
  getCaixaStatus() {
    const data = localStorage.getItem('mg_caixa_aberto');
    return data ? JSON.parse(data) : { aberto: false, valorInicial: 0, operador: '', dataAbertura: '' };
  }
  abrirCaixa(valor: number, operador: string) {
    const status = { aberto: true, valorInicial: valor, operador, dataAbertura: new Date().toISOString() };
    localStorage.setItem('mg_caixa_aberto', JSON.stringify(status));
    this.logAction('Caixa', `Caixa aberto por ${operador} com saldo inicial de R$ ${valor.toFixed(2)}.`);
    this.notify();
  }
  fecharCaixa(valorFinal: number, operador: string) {
    const status = { aberto: false, valorInicial: 0, operador: '', dataAbertura: '' };
    localStorage.setItem('mg_caixa_aberto', JSON.stringify(status));
    this.logAction('Caixa', `Caixa fechado por ${operador} com saldo final de R$ ${valorFinal.toFixed(2)}.`);
    this.notify();
  }

  // Audit Logs
  getAuditLogs(): AuditLog[] { return this.get<AuditLog[]>('mg_audits'); }
  logAction(action: string, details: string) {
    const current = this.getCurrentUser() || { id: 'anon', name: 'Anônimo', role: 'operator' as const };
    const logs = this.getAuditLogs();
    const log: AuditLog = {
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      userId: current.id,
      userName: current.name,
      userRole: current.role,
      action,
      details,
      createdAt: new Date().toISOString()
    };
    logs.unshift(log);
    // Keep max 500 audit logs to save local storage
    this.set('mg_audits', logs.slice(0, 500));
  }
  clearAuditLogs() {
    this.set('mg_audits', []);
    this.logAction('Auditoria Limpa', 'Todos os logs de auditoria foram limpos.');
  }

  // Companies SuperAdmin CRUD
  getCompanies(): Company[] { return this.get<Company[]>('mg_companies'); }
  saveCompany(company: Company) {
    const list = this.getCompanies();
    const idx = list.findIndex(c => c.id === company.id);
    if (idx >= 0) {
      list[idx] = company;
    } else {
      list.push(company);
    }
    this.set('mg_companies', list);
    this.logAction('SuperAdmin', `Empresa ${company.name} criada ou atualizada.`);
  }
  deleteCompany(id: string) {
    const list = this.getCompanies().filter(c => c.id !== id);
    this.set('mg_companies', list);
    this.logAction('SuperAdmin', `Empresa com ID ${id} excluída.`);
  }

  // Subscription Plans CRUD
  getSubscriptionPlans(): SubscriptionPlan[] { return this.get<SubscriptionPlan[]>('mg_subscription_plans'); }
  saveSubscriptionPlan(plan: SubscriptionPlan) {
    const list = this.getSubscriptionPlans();
    const idx = list.findIndex(p => p.id === plan.id);
    if (idx >= 0) {
      list[idx] = plan;
    } else {
      list.push(plan);
    }
    this.set('mg_subscription_plans', list);
    this.logAction('SuperAdmin', `Plano ${plan.name} criado ou atualizado.`);
  }
  deleteSubscriptionPlan(id: string) {
    const list = this.getSubscriptionPlans().filter(p => p.id !== id);
    this.set('mg_subscription_plans', list);
    this.logAction('SuperAdmin', `Plano com ID ${id} excluído.`);
  }

  // Global Announcements CRUD
  getGlobalAnnouncements(): GlobalAnnouncement[] { return this.get<GlobalAnnouncement[]>('mg_global_announcements'); }
  addGlobalAnnouncement(ann: GlobalAnnouncement) {
    const list = this.getGlobalAnnouncements();
    list.unshift(ann);
    this.set('mg_global_announcements', list);
    this.logAction('SuperAdmin', `Comunicado "${ann.title}" enviado para público: ${ann.targetAudience}.`);
  }
  deleteGlobalAnnouncement(id: string) {
    const list = this.getGlobalAnnouncements().filter(a => a.id !== id);
    this.set('mg_global_announcements', list);
    this.logAction('SuperAdmin', `Comunicado ID ${id} removido.`);
  }

  // Global Backups CRUD
  getGlobalBackups(): GlobalBackup[] { return this.get<GlobalBackup[]>('mg_global_backups'); }
  addGlobalBackup(backup: GlobalBackup) {
    const list = this.getGlobalBackups();
    list.unshift(backup);
    this.set('mg_global_backups', list);
    this.logAction('SuperAdmin', `Backup criado: ${backup.filename}.`);
  }
  deleteGlobalBackup(id: string) {
    const list = this.getGlobalBackups().filter(b => b.id !== id);
    this.set('mg_global_backups', list);
    this.logAction('SuperAdmin', `Backup ID ${id} excluído.`);
  }

  // Global Permissions CRUD
  getGlobalPermissions(): Record<string, boolean> { 
    const perms = localStorage.getItem('mg_global_permissions');
    return perms ? JSON.parse(perms) : DEFAULT_GLOBAL_PERMISSIONS;
  }
  saveGlobalPermissions(perms: Record<string, boolean>) {
    localStorage.setItem('mg_global_permissions', JSON.stringify(perms));
    this.notify();
    this.logAction('SuperAdmin', 'Permissões e recursos globais da plataforma atualizados.');
  }
}

export const dbService = new StateManager();
