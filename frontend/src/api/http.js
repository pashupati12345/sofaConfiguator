import axios from 'axios';

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
  timeout: 20000,
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('HTTP error:', error?.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default http;