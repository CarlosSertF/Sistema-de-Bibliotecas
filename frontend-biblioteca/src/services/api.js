import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api', // O endereço do nosso backend
});

// Interceptor: Antes de qualquer requisição sair do React para o Node, ele injeta o Token JWT
api.interceptors.request.use(async config => {
  const token = localStorage.getItem('token');
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
});

export default api;