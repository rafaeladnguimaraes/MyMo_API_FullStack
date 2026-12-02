import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// transforma o erro do drf em uma lista de mensagens
function extrairErros(err) {
  const data = err.response?.data;
  if (!err.response) return ['Não foi possível conectar ao servidor'];
  if (data && typeof data === 'object') {
    const mensagens = Object.entries(data).flatMap(([campo, valor]) => {
      const texto = Array.isArray(valor) ? valor.join(' ') : String(valor);
      return campo === 'detail' || campo === 'non_field_errors'
        ? texto
        : `${campo}: ${texto}`;
    });
    if (mensagens.length) return mensagens;
  }
  return ['Erro ao cadastrar. Tente novamente'];
}

export default function Cadastro() {
  const { registrar, login } = useAuth();
  const navigate = useNavigate();

  // adicionado nome e cpf no estado inicial
  const [form, setForm] = useState({
    username: '',
    email: '',
    nome: '',
    cpf: '',
    password: '',
    confirmar: '',
  });
  const [erros, setErros] = useState([]);
  const [enviando, setEnviando] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErros([]);

    if (form.password !== form.confirmar) {
      setErros(['As senhas não conferem']);
      return;
    }

    setEnviando(true);
    try {
      // envia nome e cpf para o backend
      await registrar({
        username: form.username,
        email: form.email,
        nome: form.nome,
        cpf: form.cpf,
        password: form.password,
      });
      await login({ username: form.username, password: form.password });
      navigate('/dashboard');
    } catch (err) {
      setErros(extrairErros(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-logo">MyMo</h1>
        <p className="auth-subtitle">Crie sua conta gratuitamente</p>

        <form onSubmit={handleSubmit} className="auth-form">
          {erros.length > 0 && (
            <div className="auth-error">
              {erros.map((msg) => (
                <p key={msg}>{msg}</p>
              ))}
            </div>
          )}

          <label htmlFor="nome">Nome completo</label>
          <input
            id="nome"
            name="nome"
            type="text"
            value={form.nome}
            onChange={handleChange}
            placeholder="Seu nome"
            required
          />

          <label htmlFor="cpf">CPF</label>
          <input
            id="cpf"
            name="cpf"
            type="text"
            value={form.cpf}
            onChange={handleChange}
            placeholder="000.000.000-00"
            required
          />

          <label htmlFor="username">Usuário</label>
          <input
            id="username"
            name="username"
            type="text"
            value={form.username}
            onChange={handleChange}
            placeholder="escolha um usuário"
            autoComplete="username"
            required
          />

          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="voce@email.com"
            autoComplete="email"
            required
          />

          <label htmlFor="password">Senha</label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="crie uma senha"
            autoComplete="new-password"
            required
          />

          <label htmlFor="confirmar">Confirmar senha</label>
          <input
            id="confirmar"
            name="confirmar"
            type="password"
            value={form.confirmar}
            onChange={handleChange}
            placeholder="repita a senha"
            autoComplete="new-password"
            required
          />

          <button type="submit" disabled={enviando}>
            {enviando ? 'Cadastrando...' : 'Criar conta'}
          </button>
        </form>

        <p className="auth-footer">
          Já tem uma conta? <Link to="/login">Entrar</Link>
        </p>
      </div>
    </div>
  );
}