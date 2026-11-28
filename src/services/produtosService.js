import api from "./api";

export async function listar() {
  const response = await api.get("/produtos");
  return response.data;
}

export async function buscarPorId(id) {
  const response = await api.get(`/produtos/${id}`);
  return response.data;
}

export async function criar(dados) {
  const response = await api.post("/produtos", dados);
  return response.data;
}

export async function atualizar(id, dados) {
  const response = await api.put(`/produtos/${id}`, dados);
  return response.data;
}

export async function remover(id) {
  const response = await api.delete(`/produtos/${id}`);
  return response.data;
}
