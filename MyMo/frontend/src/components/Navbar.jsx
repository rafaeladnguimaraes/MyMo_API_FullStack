import { useAuth } from '../contexts/AuthContext';

export default function Navbar({ onAbrirMenu }) {
  const { user } = useAuth();

  // nome exibido e inicial do avatar
  const nome = user?.first_name || user?.username || 'Usuário';
  const inicial = nome.charAt(0).toUpperCase();

  return (
    <header className="navbar">
      {/* botão do menu, só aparece no mobile */}
      <button type="button" className="navbar-menu" onClick={onAbrirMenu}>
        ☰
      </button>

      <div className="navbar-titulo">
        Olá, <strong>{nome}</strong> 👋
      </div>

      <div className="navbar-avatar">{inicial}</div>
    </header>
  );
}