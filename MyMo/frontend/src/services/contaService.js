import api from './api';

function extrairLista(data) {
  return Array.isArray(data) ? data : data?.results ?? [];
}

export async function getContas() {
  const { data } = await api.get('/contas/');
  return extrairLista(data);
}

export async function criarConta(dados) {
  const { data } = await api.post('/contas/', dados);
  return data;
}

export async function editarConta(id, dados) {
  const { data } = await api.patch(`/contas/${id}/`, dados);
  return data;
}

export async function excluirConta(id) {
  await api.delete(`/contas/${id}/`);
}