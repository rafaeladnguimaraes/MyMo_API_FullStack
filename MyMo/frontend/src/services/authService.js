import api, { tokenStorage } from './api';

// rotas do backend
const ENDPOINTS = {
  login: '/auth/login/',
  registro: '/auth/registro/',
  me: '/usuarios/me/',
};

const authService = {
  // faz o login e salva os tokens
  async login(credenciais) {
    const { data } = await api.post(ENDPOINTS.login, credenciais, {
      skipAuthRefresh: true, // se der erro aqui, é senha errada
    });
    tokenStorage.set({ access: data.access, refresh: data.refresh });
    return data;
  },

  // cria uma nova conta
  async registrar(dados) {
    const { data } = await api.post(ENDPOINTS.registro, dados, {
      skipAuthRefresh: true,
    });
    return data;
  },

  // busca os dados do usuário logado
  async getPerfil() {
    const { data } = await api.get(ENDPOINTS.me);
    return data;
  },

  // desloga e limpa o token
  logout() {
    tokenStorage.clear();
  },

  // verifica se o usuário está logado
  estaLogado() {
    return !!tokenStorage.getAccess();
  },
};

export default authService;