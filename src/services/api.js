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

export default api;
