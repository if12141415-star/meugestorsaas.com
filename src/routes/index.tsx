/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Routes, Route, Navigate, useNavigate, Outlet } from 'react-router-dom';
import { useSessao } from '../contexts/AppContexts';

// Layout & Modules
import MainLayout from '../layouts/MainLayout';
import { LoginScreen } from '../components/LoginScreen';
import { DashboardModule } from '../modules/dashboard/DashboardModule';
import { PdvModule } from '../modules/pdv/PdvModule';
import { EstoqueModule } from '../modules/estoque/EstoqueModule';
import { FinanceiroModule } from '../modules/financeiro/FinanceiroModule';
import { ComprasModule } from '../modules/compras/ComprasModule';
import { ClientesModule } from '../modules/clientes/ClientesModule';
import { FuncionariosModule } from '../modules/funcionarios/FuncionariosModule';
import { RelatoriosModule } from '../modules/relatorios/RelatoriosModule';
import { ConfiguracoesModule } from '../modules/configuracoes/ConfiguracoesModule';
import { SuperadminModule } from '../modules/superadmin/SuperadminModule';

/**
 * Guard component that restricts access to authenticated operators or admins
 */
export function ProtectedRoute() {
  const { isAuthenticated } = useSessao();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <Outlet />;
}

/**
 * Guard component that prevents authenticated users from reaching login page again
 */
export function AnonymousRoute() {
  const { currentUser, isAuthenticated } = useSessao();
  
  if (isAuthenticated) {
    if (currentUser?.role === 'operator') {
      return <Navigate to="/pdv" replace />;
    }
    if (currentUser?.role === 'superadmin') {
      return <Navigate to="/superadmin" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }
  
  return <Outlet />;
}

/**
 * Guard component for Admin only areas. Operator is locked to /pdv. SuperAdmin to /superadmin.
 */
export function AdminRoute() {
  const { currentUser, isAuthenticated } = useSessao();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  const activeOperator = localStorage.getItem('mg_pdv_operator');
  if (activeOperator || currentUser?.role === 'operator') {
    return <Navigate to="/pdv" replace />;
  }
  
  if (currentUser?.role === 'stockist') {
    return <Navigate to="/estoque" replace />;
  }
  
  if (currentUser?.role === 'superadmin') {
    return <Navigate to="/superadmin" replace />;
  }
  
  return <Outlet />;
}

/**
 * Guard component for Stockist and above (Stockist, Admin, Manager).
 */
export function StockistAndAboveRoute() {
  const { currentUser, isAuthenticated } = useSessao();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  const activeOperator = localStorage.getItem('mg_pdv_operator');
  if (activeOperator || currentUser?.role === 'operator') {
    return <Navigate to="/pdv" replace />;
  }
  
  if (currentUser?.role === 'superadmin') {
    return <Navigate to="/superadmin" replace />;
  }
  
  if (currentUser?.role === 'stockist' || currentUser?.role === 'admin' || currentUser?.role === 'manager') {
    return <Outlet />;
  }
  
  return <Navigate to="/pdv" replace />;
}

/**
 * Guard component for SuperAdmin only areas.
 */
export function SuperAdminRoute() {
  const { currentUser, isAuthenticated } = useSessao();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  const activeOperator = localStorage.getItem('mg_pdv_operator');
  if (activeOperator || currentUser?.role === 'operator') {
    return <Navigate to="/pdv" replace />;
  }
  
  if (currentUser?.role === 'stockist') {
    return <Navigate to="/estoque" replace />;
  }
  
  if (currentUser?.role === 'admin' || currentUser?.role === 'manager') {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <Outlet />;
}

/**
 * Guard component for PDV (operator or admin, but NOT superadmin).
 */
export function PdvRoute() {
  const { currentUser, isAuthenticated } = useSessao();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (currentUser?.role === 'superadmin') {
    return <Navigate to="/superadmin" replace />;
  }
  
  return <Outlet />;
}

export function IndexFallback() {
  const { currentUser } = useSessao();
  const activeOperator = localStorage.getItem('mg_pdv_operator');
  if (activeOperator || currentUser?.role === 'operator') {
    return <Navigate to="/pdv" replace />;
  }
  if (currentUser?.role === 'superadmin') {
    return <Navigate to="/superadmin" replace />;
  }
  if (currentUser?.role === 'stockist') {
    return <Navigate to="/estoque" replace />;
  }
  return <Navigate to="/dashboard" replace />;
}

export function CatchAllFallback() {
  const { currentUser, isAuthenticated } = useSessao();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  const activeOperator = localStorage.getItem('mg_pdv_operator');
  if (activeOperator || currentUser?.role === 'operator') {
    return <Navigate to="/pdv" replace />;
  }
  if (currentUser?.role === 'superadmin') {
    return <Navigate to="/superadmin" replace />;
  }
  if (currentUser?.role === 'stockist') {
    return <Navigate to="/estoque" replace />;
  }
  return <Navigate to="/dashboard" replace />;
}

export function AppRoutes() {
  const { login } = useSessao();
  const navigate = useNavigate();

  return (
    <Routes>
      {/* Anonymous/Public Routes Guarded */}
      <Route element={<AnonymousRoute />}>
        <Route path="/login" element={
          <LoginScreen 
            onLoginSuccess={(user) => {
              login(user);
              if (user.role === 'operator') {
                navigate('/pdv');
              } else if (user.role === 'superadmin') {
                navigate('/superadmin');
              } else if (user.role === 'stockist') {
                navigate('/estoque');
              } else {
                navigate('/dashboard');
              }
            }} 
          />
        } />
      </Route>

      {/* Protected Routes inside ERP Layout */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<MainLayout />}>
          {/* Index fallback redirects appropriately */}
          <Route index element={<IndexFallback />} />
          
          {/* Stockist and above routes (Estoque, Compras) */}
          <Route element={<StockistAndAboveRoute />}>
            <Route path="estoque" element={<EstoqueModule />} />
            <Route path="compras" element={<ComprasModule />} />
          </Route>
          
          {/* Admin & Manager-only routes */}
          <Route element={<AdminRoute />}>
            <Route path="dashboard" element={
              <DashboardModule onNavigate={(target) => navigate(`/${target}`)} />
            } />
            <Route path="clientes" element={<ClientesModule />} />
            <Route path="funcionarios" element={<FuncionariosModule />} />
            <Route path="financeiro" element={<FinanceiroModule />} />
            <Route path="relatorios" element={<RelatoriosModule />} />
            <Route path="configuracoes" element={<ConfiguracoesModule />} />
          </Route>
          
          {/* PDV route (Admin, Manager & Operator, but NOT SuperAdmin) */}
          <Route element={<PdvRoute />}>
            <Route path="pdv" element={<PdvModule />} />
          </Route>
          
          {/* SuperAdmin-only route */}
          <Route element={<SuperAdminRoute />}>
            <Route path="superadmin" element={<SuperadminModule />} />
          </Route>
        </Route>
      </Route>

      {/* Catch-all Fallback */}
      <Route path="*" element={<CatchAllFallback />} />
    </Routes>
  );
}
