import { useEffect, useState } from 'react';
import { getContas } from '../services/contaService';
import { getTransacoes } from '../services/transacaoService';
import formatCurrency from '../utils/formatCurrency';
import formatDate from '../utils/formatDate';
import CardResumo from '../components/CardResumo'; // NOVO IMPORT

// Importações do Recharts...
import {
  Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

export default function Dashboard() {
  const [contas, setContas] = useState([]);
  const [transacoes, setTransacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    let ativo = true;
    async function carregar() {
      try {
        const [listaContas, listaTransacoes] = await Promise.all([getContas(), getTransacoes()]);
        if (ativo) {
          setContas(listaContas);
          setTransacoes(listaTransacoes);
        }
      } catch {
        if (ativo) setErro('Não foi possível carregar os dados');
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    carregar();
    return () => { ativo = false; };
  }, []);

  const saldo = contas.reduce((total, c) => total + Number(c.saldo), 0);
  const receitas = transacoes.filter((t) => t.tipo === 'RECEITA').reduce((total, t) => total + Number(t.valor), 0);
  const despesas = transacoes.filter((t) => t.tipo === 'DESPESA').reduce((total, t) => total + Number(t.valor), 0);
  const ultimas = transacoes.slice(0, 5);

  const dadosGrafico = [
    { nome: 'Receitas', valor: receitas, cor: '#16a34a' },
    { nome: 'Despesas', valor: despesas, cor: '#dc2626' },
  ];

  if (carregando) return <p className="dashboard-aviso">Carregando...</p>;
  if (erro) return <p className="dashboard-aviso dashboard-erro">{erro}</p>;

  return (
    <div className="dashboard">
      <h1 className="dashboard-titulo">Resumo geral</h1>

      {/* USANDO O COMPONENTE AQUI */}
      <CardResumo saldo={saldo} receitas={receitas} despesas={despesas} />

      {/* gráfico de receitas x despesas */}
      <section className="grafico-card">
        <h2 className="grafico-titulo">Receitas x Despesas</h2>
        {receitas === 0 && despesas === 0 ? (
          <p className="dashboard-vazio">Sem dados para exibir no gráfico</p>
        ) : (
          <div className="grafico-area">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dadosGrafico} margin={{ top: 24, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="nome" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} width={70} tickFormatter={(v) => formatCurrency(v).replace(',00', '')} />
                <Tooltip formatter={(v) => formatCurrency(v)} cursor={{ fill: 'rgba(99, 102, 241, 0.08)' }} />
                <Bar dataKey="valor" radius={[8, 8, 0, 0]} maxBarSize={90}>
                  {dadosGrafico.map((d) => <Cell key={d.nome} fill={d.cor} />)}
                  <LabelList dataKey="valor" position="top" formatter={(v) => formatCurrency(v)} style={{ fontSize: 13, fontWeight: 600, fill: '#374151' }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* últimas 5 transações */}
      <section className="dashboard-lista">
        <h2>Últimas transações</h2>
        {ultimas.length === 0 ? (
          <p className="dashboard-vazio">Nenhuma transação cadastrada ainda</p>
        ) : (
          <ul>
            {ultimas.map((t) => (
              <li key={t.id} className="transacao-item">
                <div>
                  <span className="transacao-descricao">{t.descricao}</span>
                  <span className="transacao-data">{t.categoria} • {formatDate(t.data_transacao)}</span>
                </div>
                <span className={`transacao-valor transacao-${t.tipo.toLowerCase()}`}>
                  {t.tipo === 'DESPESA' ? '- ' : '+ '}{formatCurrency(t.valor)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}