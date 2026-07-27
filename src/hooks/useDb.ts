/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { dbService } from '../services/db';

export function useDb() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    // Subscribe to state change notifications in dbService
    const unsubscribe = dbService.subscribe(() => {
      setTick(t => t + 1);
    });
    return () => unsubscribe();
  }, []);

  return {
    tick,
    getProducts: () => dbService.getProducts(),
    saveProduct: (p: any) => dbService.saveProduct(p),
    deleteProduct: (id: string) => dbService.deleteProduct(id),
    getStockMovements: () => dbService.getStockMovements(),
    addStockMovement: (m: any) => dbService.addStockMovement(m),

    getClients: () => dbService.getClients(),
    saveClient: (c: any) => dbService.saveClient(c),
    deleteClient: (id: string) => dbService.deleteClient(id),

    getSales: () => dbService.getSales(),
    addSale: (s: any) => dbService.addSale(s),

    getFinancialRecords: () => dbService.getFinancialRecords(),
    addFinancialRecord: (f: any) => dbService.addFinancialRecord(f),
    saveFinancialRecord: (f: any) => dbService.saveFinancialRecord(f),
    deleteFinancialRecord: (id: string) => dbService.deleteFinancialRecord(id),

    getPurchaseOrders: () => dbService.getPurchaseOrders(),
    savePurchaseOrder: (o: any) => dbService.savePurchaseOrder(o),

    getSettings: () => dbService.getSettings(),
    saveSettings: (s: any) => dbService.saveSettings(s),

    getCurrentUser: () => dbService.getCurrentUser(),
    setCurrentUser: (u: any) => dbService.setCurrentUser(u),
    getUsers: () => dbService.getUsers(),
    saveUser: (u: any) => dbService.saveUser(u),
    deleteUser: (id: string) => dbService.deleteUser(id),

    getCaixaStatus: () => dbService.getCaixaStatus(),
    abrirCaixa: (valor: number, operador: string) => dbService.abrirCaixa(valor, operador),
    fecharCaixa: (valor: number, operador: string) => dbService.fecharCaixa(valor, operador),

    getAuditLogs: () => dbService.getAuditLogs(),
    logAction: (action: string, details: string) => dbService.logAction(action, details),
    clearAuditLogs: () => dbService.clearAuditLogs(),

    // SuperAdmin getters/setters
    getCompanies: () => dbService.getCompanies(),
    saveCompany: (c: any) => dbService.saveCompany(c),
    deleteCompany: (id: string) => dbService.deleteCompany(id),
    
    getSubscriptionPlans: () => dbService.getSubscriptionPlans(),
    saveSubscriptionPlan: (p: any) => dbService.saveSubscriptionPlan(p),
    deleteSubscriptionPlan: (id: string) => dbService.deleteSubscriptionPlan(id),
    
    getGlobalAnnouncements: () => dbService.getGlobalAnnouncements(),
    addGlobalAnnouncement: (a: any) => dbService.addGlobalAnnouncement(a),
    deleteGlobalAnnouncement: (id: string) => dbService.deleteGlobalAnnouncement(id),
    
    getGlobalBackups: () => dbService.getGlobalBackups(),
    addGlobalBackup: (b: any) => dbService.addGlobalBackup(b),
    deleteGlobalBackup: (id: string) => dbService.deleteGlobalBackup(id),
    
    getGlobalPermissions: () => dbService.getGlobalPermissions(),
    saveGlobalPermissions: (p: any) => dbService.saveGlobalPermissions(p),
  };
}
