import api from "./api";

export async function listar() {
    const response = await api.get("/pedidos");
    return response.data;
}

export async function buscarPorId(id) {
    const response = await api.get(`/pedidos/${id}`);
    return response.data;
}

export async function criar(dados) {
    const response = await api.post("/pedidos", dados);
    return response.data;
}