import axios from 'axios'
export const API = import.meta.env.VITE_API || 'http://localhost:7000/api'
export const WS = import.meta.env.VITE_WS || 'http://localhost:7000'
export const authHeader = () => {
  const t = localStorage.getItem('token'); return t ? { Authorization: `Bearer ${t}` } : {}
}
export const client = axios.create({ baseURL: API })
