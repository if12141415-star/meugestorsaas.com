/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useDb } from '../hooks/useDb';
import { UserProfile } from '../types';
import { ShieldCheck, Lock, Mail, CheckCircle, Database } from 'lucide-react';

interface LoginScreenProps {
  onLoginSuccess: (user: UserProfile) => void;
}

export function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const { getUsers } = useDb();
  const users = getUsers();

  const [selectedUserId, setSelectedUserId] = useState(users[0]?.id || '');
  const [password, setPassword] = useState('123456'); // simulated passcode
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.id === selectedUserId);
    if (!user) {
      setErrorMsg('Por favor, selecione um usuário válido.');
      return;
    }
    if (!user.active) {
      setErrorMsg('Esta credencial está bloqueada pelo Administrador.');
      return;
    }

    onLoginSuccess(user);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8" id="login-screen">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-4">
        {/* Brand identity */}
        <div className="inline-flex items-center gap-2 bg-white px-5 py-2 rounded-full border border-slate-200/80 shadow-xs">
          <div className="w-6 h-6 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black text-sm italic">G</div>
          <span className="font-bold tracking-tight text-slate-800 text-sm">Meu Gestor <span className="text-blue-600">V2</span></span>
        </div>
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Acesso ao Sistema</h1>
          <p className="text-xs font-semibold text-slate-400 mt-1 uppercase tracking-wider">Controle de Vendas, Caixa, Estoques e Fluxo Financeiro</p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-[32px] border border-slate-100 shadow-sm space-y-6">
          <div className="text-center pb-2 border-b border-slate-100">
            <h2 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">Identificação do Operador</h2>
          </div>

          {errorMsg && (
            <div className="bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold p-3.5 rounded-2xl flex items-center gap-2 animate-pulse">
              <CheckCircle className="w-5 h-5 text-rose-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Operator switch selection */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Selecione o Operador</label>
              <select
                value={selectedUserId}
                onChange={(e) => {
                  setSelectedUserId(e.target.value);
                  setErrorMsg('');
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-3.5 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              >
                {users.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>

            {/* Password input */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Senha do Operador / PIN</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  required
                  placeholder="••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-10 pr-4 text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-sm tracking-widest transition-all"
                />
              </div>
            </div>

            {/* Enterprise environment label */}
            <div className="bg-slate-50 p-3.5 rounded-2xl flex items-center gap-2 text-[10px] text-slate-400 font-semibold border border-slate-200/60">
              <Database className="w-4.5 h-4.5 text-slate-400 shrink-0" />
              <span>Base de dados: local-first com sincronização opcional de backup.</span>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3.5 rounded-2xl shadow-md shadow-blue-600/10 hover:shadow-lg hover:shadow-blue-600/15 transition-all active:scale-[0.98] text-xs uppercase tracking-widest"
            >
              Autenticar Acesso (PDV/ERP)
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
