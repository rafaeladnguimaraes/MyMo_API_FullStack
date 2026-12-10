import CardSaldo from './CardSaldo';

export default function CardResumo({ saldo, receitas, despesas }) {
  return (
    <div className="dashboard-cards">
      <CardSaldo titulo="Saldo" valor={saldo} tipo="saldo" />
      <CardSaldo titulo="Receitas" valor={receitas} tipo="receitas" />
      <CardSaldo titulo="Despesas" valor={despesas} tipo="despesas" />
    </div>
  );
}