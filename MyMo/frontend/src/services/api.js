import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
export const REFRESH_URL = '/auth/refresh/';

const ACCESS_KEY = 'mymo_access';
const REFRESH_KEY = 'mymo_refresh';

// salva e pega os tokens no localstorage
export const tokenStorage = {
  getAccess: () => localStorage.getItem(ACCESS_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  set: ({ access, refresh }) => {
    if (access) localStorage.setItem(ACCESS_KEY, access);
    if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// envia o token em toda requisição
api.interceptors.request.use((config) => {
  const token = tokenStorage.getAccess();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// fila de espera para não renovar o token várias vezes de uma vez
let isRefreshing = false;
let waitingQueue = [];

const resolveQueue = (error, token = null) => {
  waitingQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  waitingQueue = [];
};

// desloga o usuário se o token expirar de vez
const forceLogout = () => {
  tokenStorage.clear();
  window.dispatchEvent(new Event('auth:logout'));
};

// intercepta os erros de resposta (token expirado)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    const shouldSkip =
      status !== 401 ||
      !original ||
      original._retry ||
      original.skipAuthRefresh ||
      original.url?.includes(REFRESH_URL);

    if (shouldSkip) return Promise.reject(error);

    const refresh = tokenStorage.getRefresh();
    if (!refresh) {
      forceLogout();
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        waitingQueue.push({ resolve, reject });
      }).then((token) => {
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      });
    }

    original._retry = true;
    isRefreshing = true;

    try {
      // usa o axios puro aqui para evitar loop infinito
      const { data } = await axios.post(`${API_URL}${REFRESH_URL}`, { refresh });
      tokenStorage.set({ access: data.access, refresh: data.refresh });
      resolveQueue(null, data.access);
      original.headers.Authorization = `Bearer ${data.access}`;
      return api(original);
    } catch (refreshError) {
      resolveQueue(refreshError);
      forceLogout();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;