/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'superadmin' | 'admin' | 'operator' | 'stockist' | 'manager';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
  photo?: string;
  cpf?: string;
  phone?: string;
  whatsApp?: string;
  address?: string;
  admissionDate?: string;
  salary?: number;
}

export interface Product {
  id: string;
  code: string; // Internal SKU (auto-generated code)
  barcode?: string; // Barcode
  name: string;
  category: string;
  brand?: string; // Brand
  price: number; // Sale price
  costPrice: number; // Purchase price
  stockQty: number; // Current stock
  minStockQty: number; // Minimum stock
  unit: string; // 'UN', 'KG', 'CX', 'LT', 'M'
  location?: string; // Stock location
  supplier?: string; // Supplier
  image?: string; // Photo URL or base64
  status?: 'active' | 'inactive'; // Active/Inactive status
  createdAt: string;
}

export interface SaleItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  discount: number; // item discount
  total: number;
}

export interface Sale {
  id: string;
  saleNumber: string;
  items: SaleItem[];
  subtotal: number;
  discount: number; // overall discount
  total: number;
  paymentMethod: 'money' | 'credit_card' | 'debit_card' | 'pix' | 'other';
  paymentStatus: 'paid' | 'pending' | 'refunded';
  operatorId: string;
  operatorName: string;
  clientId?: string;
  clientName?: string;
  createdAt: string;
}

export interface FinancialRecord {
  id: string;
  type: 'income' | 'expense';
  category: string;
  description: string;
  amount: number;
  date: string;
  status: 'paid' | 'pending';
  paymentMethod?: string;
  createdAt: string;
  clientName?: string;
  supplierName?: string;
  dueDate?: string;
  userName?: string;
}

export interface PurchaseOrder {
  id: string;
  orderNumber: string;
  supplier: string;
  responsibleEmployee?: string;
  paymentMethod?: string;
  items: {
    productId: string;
    name: string;
    quantity: number;
    costPrice: number;
    total: number;
  }[];
  total: number;
  status: 'pending' | 'ordered' | 'received' | 'cancelled';
  date: string;
  createdAt: string;
}

export interface Client {
  id: string;
  name: string;
  document: string; // CPF/CNPJ
  email: string;
  phone: string;
  address: string;
  totalSpent: number;
  lastPurchaseDate?: string;
  createdAt: string;
  whatsApp?: string;
  city?: string;
  state?: string;
  cep?: string;
  observations?: string;
  status?: 'active' | 'inactive';
  isVip?: boolean;
}

export interface SystemSettings {
  companyName: string;
  cnpj: string;
  phone: string;
  address: string;
  taxRate: number; // e.g. percentage for simulation
  theme: 'light' | 'dark';
  currency: string; // 'BRL'
  tradeName?: string;
  ie?: string;
  city?: string;
  state?: string;
  cep?: string;
  whatsApp?: string;
  email?: string;
  logo?: string;
  language?: string;
  timezone?: string;
  backupInterval?: string;
  posPrinter?: string;
  posOpenDrawerOnSale?: boolean;
  posKeyboardShortcuts?: Record<string, string>;
  posAutoOpenRegister?: boolean;
  finPixRate?: number;
  finDebitRate?: number;
  finCreditRate?: number;
  finCreditInstallmentRate?: number;
  finPaymentMethods?: string[];
  finBanks?: { id: string; name: string; code: string; agency: string; account: string; balance: number }[];
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  details: string;
  createdAt: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  productCode: string;
  type: 'input' | 'output' | 'adjustment';
  quantity: number;
  reason: string;
  userName: string;
  userId: string;
  createdAt: string;
}

export interface Company {
  id: string;
  name: string;
  cnpj: string;
  email: string;
  phone: string;
  status: 'active' | 'blocked';
  subscriptionStatus: 'active' | 'inactive' | 'cancelled';
  planId: string;
  userCount: number;
  saleCount: number;
  systemUsagePercent: number;
  createdAt: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  interval: 'monthly' | 'yearly';
  features: string[];
  maxUsers: number;
  maxProducts: number;
  maxSalesMonth: number;
  createdAt: string;
}

export interface GlobalAnnouncement {
  id: string;
  title: string;
  content: string;
  targetAudience: 'all' | 'admins' | 'operators';
  sentBy: string;
  createdAt: string;
}

export interface GlobalBackup {
  id: string;
  filename: string;
  size: string;
  type: 'auto' | 'manual';
  status: 'success' | 'failed';
  createdAt: string;
}

