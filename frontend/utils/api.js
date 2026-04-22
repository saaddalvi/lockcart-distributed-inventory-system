import axios from 'axios';

// During client-side navigation, use relative or absolute to Nginx LB
// In Next.js, env vars prefixed with NEXT_PUBLIC_ are available on the client
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
