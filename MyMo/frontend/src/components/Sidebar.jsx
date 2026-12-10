import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// itens do menu
const links = [
  { to: '/dashboard', label: 'Dashboard', icone: '📊' },
  { to: '/contas', label: 'Contas', icone: '🏦' },
  { to: '/transacoes', label: 'Transações', icone: '💸' },
  { to: '/planejamento', label: 'Planejamento', icone: '🎯' },
  { to: '/transferencias', label: 'Transferências', icone: '🚀' }, // <-- NOVO LINK AQUI
];

export default function Sidebar({ aberta, onFechar }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleSair() {
    logout();
    navigate('/login');
  }

  return (
    <>
      {/* fundo escuro no mobile */}
      {aberta && <div className="sidebar-overlay" onClick={onFechar} />}

      <aside className={`sidebar ${aberta ? 'sidebar-aberta' : ''}`}>
        <div className="sidebar-logo">MyMo</div>

        <nav className="sidebar-nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onFechar}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'sidebar-link-ativo' : ''}`
              }
            >
              <span className="sidebar-icone">{link.icone}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <button type="button" className="sidebar-sair" onClick={handleSair}>
          <span className="sidebar-icone">🚪</span>
          Sair
        </button>
      </aside>
    </>
  );
}