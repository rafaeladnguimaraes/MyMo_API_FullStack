import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // busca o usuário se já tiver token
  useEffect(() => {
    let ativo = true;

    async function carregarUsuario() {
      if (!authService.estaLogado()) {
        setLoading(false);
        return;
      }
      try {
        const perfil = await authService.getPerfil();
        if (ativo) setUser(perfil);
      } catch {
        authService.logout();
        if (ativo) setUser(null);
      } finally {
        if (ativo) setLoading(false);
      }
    }

    carregarUsuario();
    return () => {
      ativo = false;
    };
  }, []);

  // escuta o evento de logout forçado (quando o token expira)
  useEffect(() => {
    const handleLogoutForcado = () => setUser(null);
    window.addEventListener('auth:logout', handleLogoutForcado);
    return () => window.removeEventListener('auth:logout', handleLogoutForcado);
  }, []);

  // função de login
  const login = useCallback(async (credenciais) => {
    await authService.login(credenciais);
    const perfil = await authService.getPerfil();
    setUser(perfil);
    return perfil;
  }, []);

  // função de cadastro
  const registrar = useCallback((dados) => authService.registrar(dados), []);

  // função de logout
  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  // junta tudo num objeto pra passar pro app
  const value = useMemo(
    () => ({ user, setUser, loading, isAuthenticated: !!user, login, registrar, logout }),
    [user, loading, login, registrar, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// hook pra usar o contexto
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um <AuthProvider>');
  }
  return context;
}