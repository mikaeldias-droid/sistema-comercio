import api from "./api";

export async function listar() {
  const response = await api.get("/usuarios");
  return response.data;
}

export async function criar(dados) {
  const response = await api.post("/usuarios", dados);
  return response.data;
}

export async function atualizar(id, dados) {
  const response = await api.put(`/usuarios/${id}`, dados);
  return response.data;
}

export async function remover(id) {
  const response = await api.delete(`/usuarios/${id}`);
  return response.data;
}
