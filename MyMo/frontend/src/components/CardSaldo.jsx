import formatCurrency from '../utils/formatCurrency';

export default function CardSaldo({ titulo, valor, tipo }) {
  // tipo pode ser: 'saldo', 'receitas', 'despesas', 'teto'
  const classes = {
    saldo: 'card-saldo',
    receitas: 'card-receitas',
    despesas: 'card-despesas',
    teto: 'card-teto'
  };

  return (
    <div className={`card ${classes[tipo] || ''}`}>
      <span className="card-label">{titulo}</span>
      <strong className="card-valor">{formatCurrency(valor)}</strong>
    </div>
  );
}