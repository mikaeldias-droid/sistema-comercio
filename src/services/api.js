import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiMessage = error.response?.data?.error;
    const fallbackMessage = error.response
      ? `Erro HTTP: ${error.response.status}`
      : "Não foi possível conectar à API. Verifique se o servidor está em execução.";
    const customError = new Error(apiMessage || fallbackMessage);
    if (error.response?.status) {
      customError.status = error.response.status;
    }
    return Promise.reject(customError);
  }
);

export async function get(endpoint) {
  const response = await api.get(endpoint);
  return response.data;
}

export async function post(endpoint, body) {
  const response = await api.post(endpoint, body);
  return response.data;
}

export async function put(endpoint, body) {
  const response = await api.put(endpoint, body);
  return response.data;
}

export async function del(endpoint) {
  const response = await api.delete(endpoint);
  return response.data;
}

export default api;
