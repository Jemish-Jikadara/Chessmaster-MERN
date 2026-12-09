import axios from 'axios';

const api = axios.create({
  //this is for production
  // baseURL: 'https://chess-master-algd.onrender.com/',
  //this is for local development
  baseURL: 'http://localhost:3000',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;