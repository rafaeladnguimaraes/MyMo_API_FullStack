import CardSaldo from './CardSaldo';

//  agrupa os cards
export default function CardResumo({ saldo, receitas, despesas, teto }) {
  return (
    <div className="dashboard-cards">
      <CardSaldo titulo="Saldo" valor={saldo} tipo="saldo" />
      <CardSaldo titulo="Receitas" valor={receitas} tipo="receitas" />
      <CardSaldo titulo="Despesas" valor={despesas} tipo="despesas" />
      {teto !== undefined && <CardSaldo titulo="Teto de gastos" valor={teto} tipo="teto" />}
    </div>
  );
}