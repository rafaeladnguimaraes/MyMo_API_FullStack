import api from './api';

function extrairLista(data) {
  return Array.isArray(data) ? data : data?.results ?? [];
}

// filtros opcionais: { tipo, categoria, mes, ano }
export async function getTransacoes(filtros = {}) {
  const { data } = await api.get('/transacoes/', { params: filtros });
  return extrairLista(data);
}

export async function criarTransacao(dados) {
  const { data } = await api.post('/transacoes/', dados);
  return data;
}

export async function editarTransacao(id, dados) {
  const { data } = await api.patch(`/transacoes/${id}/`, dados);
  return data;
}

export async function excluirTransacao(id) {
  await api.delete(`/transacoes/${id}/`);
}