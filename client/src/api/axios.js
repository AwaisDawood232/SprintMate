import axios from 'axios';

// Shared Axios instance that sends the auth cookie with every request.
const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

export default api;

