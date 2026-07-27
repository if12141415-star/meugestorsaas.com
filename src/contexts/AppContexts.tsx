/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useDb } from '../hooks/useDb';
import { UserProfile, SystemSettings } from '../types';

// ==========================================
// 1. EMPRESA (COMPANY) CONTEXT
// ==========================================
interface EmpresaContextProps {
  settings: SystemSettings;
  updateSettings: (newSettings: SystemSettings) => void;
}

const EmpresaContext = createContext<EmpresaContextProps | undefined>(undefined);

export function EmpresaProvider({ children }: { children: React.ReactNode }) {
  const { getSettings, saveSettings, tick } = useDb();
  const [settings, setSettings] = useState<SystemSettings>(getSettings());

  useEffect(() => {
    setSettings(getSettings());
  }, [tick]);

  const updateSettings = (newSettings: SystemSettings) => {
    saveSettings(newSettings);
    setSettings(newSettings);
  };

  return (
    <EmpresaContext.Provider value={{ settings, updateSettings }}>
      {children}
    </EmpresaContext.Provider>
  );
}

export function useEmpresa() {
  const context = useContext(EmpresaContext);
  if (!context) throw new Error('useEmpresa deve ser usado dentro de um EmpresaProvider');
  return context;
}

// ==========================================
// 2. USUÁRIO (USER) CONTEXT
// ==========================================
interface UsuarioContextProps {
  users: UserProfile[];
  saveUserProfile: (user: UserProfile) => void;
}

const UsuarioContext = createContext<UsuarioContextProps | undefined>(undefined);

export function UsuarioProvider({ children }: { children: React.ReactNode }) {
  const { getUsers, saveUser, tick } = useDb();
  const [users, setUsers] = useState<UserProfile[]>(getUsers());

  useEffect(() => {
    setUsers(getUsers());
  }, [tick]);

  const saveUserProfile = (user: UserProfile) => {
    saveUser(user);
    setUsers(getUsers());
  };

  return (
    <UsuarioContext.Provider value={{ users, saveUserProfile }}>
      {children}
    </UsuarioContext.Provider>
  );
}

export function useUsuario() {
  const context = useContext(UsuarioContext);
  if (!context) throw new Error('useUsuario deve ser usado dentro de um UsuarioProvider');
  return context;
}

// ==========================================
// 3. TEMA (THEME) CONTEXT
// ==========================================
interface TemaContextProps {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setThemeState: (theme: 'light' | 'dark') => void;
}

const TemaContext = createContext<TemaContextProps | undefined>(undefined);

export function TemaProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const savedSettings = localStorage.getItem('mg_settings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        if (parsed.theme) {
          setTheme(parsed.theme);
        }
      } catch (e) {
        // ignore fallback errors
      }
    }
  }, []);

  const setThemeState = (newTheme: 'light' | 'dark') => {
    setTheme(newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setThemeState(nextTheme);
  };

  return (
    <TemaContext.Provider value={{ theme, toggleTheme, setThemeState }}>
      {children}
    </TemaContext.Provider>
  );
}

export function useTema() {
  const context = useContext(TemaContext);
  if (!context) throw new Error('useTema deve ser usado dentro de um TemaProvider');
  return context;
}

// ==========================================
// 4. SESSÃO (SESSION) CONTEXT
// ==========================================
interface SessaoContextProps {
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  login: (user: UserProfile) => void;
  logout: () => void;
}

const SessaoContext = createContext<SessaoContextProps | undefined>(undefined);

export function SessaoProvider({ children }: { children: React.ReactNode }) {
  const { getCurrentUser, setCurrentUser, tick } = useDb();
  const [currentUser, setCurrentUserLocal] = useState<UserProfile | null>(getCurrentUser());

  useEffect(() => {
    setCurrentUserLocal(getCurrentUser());
  }, [tick]);

  const login = (user: UserProfile) => {
    setCurrentUser(user);
    setCurrentUserLocal(user);
  };

  const logout = () => {
    setCurrentUser(null);
    setCurrentUserLocal(null);
  };

  return (
    <SessaoContext.Provider value={{ currentUser, isAuthenticated: !!currentUser, login, logout }}>
      {children}
    </SessaoContext.Provider>
  );
}

export function useSessao() {
  const context = useContext(SessaoContext);
  if (!context) throw new Error('useSessao deve ser usado dentro de um SessaoProvider');
  return context;
}
