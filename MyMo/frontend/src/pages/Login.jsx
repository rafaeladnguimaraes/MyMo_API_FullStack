import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    setEnviando(true);

    try {
      await login({ username, password });
      navigate('/dashboard');
    } catch (err) {
      // se der erro 401 é porque a senha ou usuário tá errado
      if (err.response?.status === 401) {
        setErro('Usuário ou senha inválidos');
      } else if (!err.response) {
        setErro('Não foi possível conectar ao servidor');
      } else {
        setErro('Erro ao entrar. Tente novamente');
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-logo">MyMo</h1>
        <p className="auth-subtitle">Entre para controlar suas finanças</p>

        <form onSubmit={handleSubmit} className="auth-form">
          {erro && <div className="auth-error">{erro}</div>}

          <label htmlFor="username">Usuário</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="seu usuário"
            autoComplete="username"
            required
          />

          <label htmlFor="password">Senha</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="sua senha"
            autoComplete="current-password"
            required
          />

          <button type="submit" disabled={enviando}>
            {enviando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="auth-footer">
          Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link>
        </p>
      </div>
    </div>
  );
}