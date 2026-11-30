import formatCurrency from '../utils/formatCurrency';
import formatDate from '../utils/formatDate';

// dados falsos, depois vêm da api
const resumo = {
  saldo: 4850.75,
  receitas: 7200,
  despesas: 2349.25,
};

const ultimasTransacoes = [
  { id: 1, descricao: 'Salário', valor: 5500, tipo: 'receita', data: '2026-11-05' },
  { id: 2, descricao: 'Aluguel', valor: 1500, tipo: 'despesa', data: '2026-11-10' },
  { id: 3, descricao: 'Freelance', valor: 1700, tipo: 'receita', data: '2026-11-18' },
  { id: 4, descricao: 'Mercado', valor: 649.25, tipo: 'despesa', data: '2026-11-22' },
];

export default function Dashboard() {
  return (
    <div className="dashboard">
      <h1 className="dashboard-titulo">Resumo do mês</h1>

      {/* cards de resumo */}
      <section className="dashboard-cards">
        <div className="card card-saldo">
          <span className="card-label">Saldo</span>
          <strong className="card-valor">{formatCurrency(resumo.saldo)}</strong>
        </div>

        <div className="card card-receitas">
          <span className="card-label">Receitas</span>
          <strong className="card-valor">{formatCurrency(resumo.receitas)}</strong>
        </div>

        <div className="card card-despesas">
          <span className="card-label">Despesas</span>
          <strong className="card-valor">{formatCurrency(resumo.despesas)}</strong>
        </div>
      </section>

      {/* lista de transações recentes */}
      <section className="dashboard-lista">
        <h2>Últimas transações</h2>
        <ul>
          {ultimasTransacoes.map((t) => (
            <li key={t.id} className="transacao-item">
              <div>
                <span className="transacao-descricao">{t.descricao}</span>
                <span className="transacao-data">{formatDate(t.data)}</span>
              </div>
              <span className={`transacao-valor transacao-${t.tipo}`}>
                {t.tipo === 'despesa' ? '- ' : '+ '}
                {formatCurrency(t.valor)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}