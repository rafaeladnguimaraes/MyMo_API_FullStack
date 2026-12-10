import api from './api';

// dados de planejamento do usuário (renda, teto, meta)
export async function getPlanejamento() {
  const { data } = await api.get('/financeiro/');
  return data;
}

// atualiza os dados de planejamento
export async function updatePlanejamento(dados) {
  const { data } = await api.put('/financeiro/', dados);
  return data;
}

// resumo calculado do mês (mes e ano são opcionais)
export async function getResumoMensal(mes, ano) {
  const params = {};
  if (mes) params.mes = mes;
  if (ano) params.ano = ano;

  const { data } = await api.get('/financeiro/resumo/', { params });
  return data;
}