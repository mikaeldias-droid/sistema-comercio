import api from "./api";

export async function login(credenciais) {
  const response = await api.post("/login", credenciais);
  return response.data;
}
