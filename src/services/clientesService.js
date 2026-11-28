import api from "./api";

export async function listar() {
  const response = await api.get("/clientes");
  return response.data;
}

export async function buscarPorId(id) {
  const response = await api.get(`/clientes/${id}`);
  return response.data;
}

export async function criar(dados) {
  const response = await api.post("/clientes", dados);
  return response.data;
}

export async function atualizar(id, dados) {
  const response = await api.put(`/clientes/${id}`, dados);
  return response.data;
}

export async function remover(id) {
  const response = await api.delete(`/clientes/${id}`);
  return response.data;
}
