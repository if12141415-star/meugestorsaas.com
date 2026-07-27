/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { 
  EmpresaProvider, 
  UsuarioProvider, 
  TemaProvider, 
  SessaoProvider 
} from './contexts/AppContexts';
import { AppRoutes } from './routes';

export default function App() {
  return (
    <BrowserRouter>
      <EmpresaProvider>
        <UsuarioProvider>
          <TemaProvider>
            <SessaoProvider>
              <AppRoutes />
            </SessaoProvider>
          </TemaProvider>
        </UsuarioProvider>
      </EmpresaProvider>
    </BrowserRouter>
  );
}
