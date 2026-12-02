import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

export default function DashboardLayout() {
  // controla o menu no mobile
  const [menuAberto, setMenuAberto] = useState(false);

  return (
    <div className="layout">
      <Sidebar aberta={menuAberto} onFechar={() => setMenuAberto(false)} />

      <div className="layout-principal">
        <Navbar onAbrirMenu={() => setMenuAberto(true)} />

        {/* aqui aparecem as páginas filhas */}
        <main className="layout-conteudo">
          <Outlet />
        </main>
      </div>
    </div>
  );
}