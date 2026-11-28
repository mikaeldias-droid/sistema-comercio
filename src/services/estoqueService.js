import api from "./api";

export async function listar() {
  const response = await api.get("/estoque");
  return response.data;
}

export async function criar(dados) {
  const response = await api.post("/estoque", dados);
  return response.data;
}

export async function atualizar(id, dados) {
  const response = await api.put(`/estoque/${id}`, dados);
  return response.data;
}

export async function remover(id) {
  const response = await api.delete(`/estoque/${id}`);
  return response.data;
}
