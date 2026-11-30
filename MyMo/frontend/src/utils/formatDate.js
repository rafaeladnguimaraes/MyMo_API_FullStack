// trata a data como local pra não bugar o dia por causa do fuso
function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

// formata a data normal (ex: 29/11/2026)
export default function formatDate(value, { withTime = false } = {}) {
  const date = toDate(value);
  if (!date) return '-';
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    ...(withTime ? { timeStyle: 'short' } : {}),
  }).format(date);
}

// formata para mês e ano (ex: novembro de 2026)
export function formatMonthYear(value) {
  const date = toDate(value);
  if (!date) return '-';
  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(date);
}

// formata pra usar no input de data (YYYY-MM-DD)
export function toInputDate(value) {
  const date = toDate(value);
  if (!date) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}