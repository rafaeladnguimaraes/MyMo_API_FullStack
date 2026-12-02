const formatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

// formata valor para reais (R$)
export default function formatCurrency(value) {
  const number = Number(value);
  if (value === null || value === undefined || value === '' || Number.isNaN(number)) {
    return formatter.format(0);
  }
  return formatter.format(number);
}