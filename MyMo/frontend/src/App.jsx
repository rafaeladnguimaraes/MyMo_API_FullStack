import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute, { PublicRoute } from './components/ProtectedRoute';
import DashboardLayout from './layouts/Dashboard';

import Login from './pages/Login';
import Cadastro from './pages/Cadastro';
import Dashboard from './pages/Dashboard';
import Contas from './pages/Contas';
import Transacoes from './pages/Transacoes';
import Planejamento from './pages/Planejamento';
import Transferencias from './pages/Transferencias'; // <-- NOVO IMPORT AQUI

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* rotas públicas */}
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/cadastro" element={<Cadastro />} />
          </Route>

          {/* rotas privadas */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/contas" element={<Contas />} />
              <Route path="/transacoes" element={<Transacoes />} />
              <Route path="/planejamento" element={<Planejamento />} />
              <Route path="/transferencias" element={<Transferencias />} /> {/* <-- NOVA ROTA AQUI */}
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}