import api from './api';

const transferenciaService = {
  // 1. cadastra o destinatário
  async criarDestinatario(dados) {
    const response = await api.post('/pluggy/smart-transfers/recipients/', dados);
    return response.data;
  },

  // 2. inicia a pré-autorização
  async criarPreautorizacao(cpf, recipientIds) {
    const response = await api.post('/pluggy/smart-transfers/preauthorizations/', {
      cpf,
      recipientIds,
    });
    return response.data;
  },

  // 3. consulta o status da pré-autorização
  async consultarPreautorizacao(preauthId) {
    const response = await api.get(`/pluggy/smart-transfers/preauthorizations/${preauthId}/`);
    return response.data;
  },

  // 4. executa o pagamento
  async executarPagamento(dados) {
    const response = await api.post('/pluggy/smart-transfers/payments/', dados);
    return response.data;
  },
};

export default transferenciaService;