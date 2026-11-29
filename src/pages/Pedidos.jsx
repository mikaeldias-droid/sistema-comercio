import { useState, useEffect } from "react";
import { listar as listarClientes } from "../services/clientesService";
import { listar as listarProdutos } from "../services/produtosService";
import {
    listar as listarPedidos,
    criar as criarPedido,
} from "../services/pedidosService";
import "./Usuarios.css";
import "./Pedidos.css";

function formatarPreco(valor) {
    return "R$ " + Number(valor || 0).toFixed(2).replace(".", ",");
}

function formatarData(valor) {
    const d = new Date(valor);
    return Number.isNaN(d.getTime()) ? String(valor ?? "-") : d.toLocaleString("pt-BR");
}

async function buscarDados() {
    const [clientes, produtos, pedidos] = await Promise.all([
        listarClientes(),
        listarProdutos(),
        listarPedidos(),
    ]);
    return { clientes, produtos, pedidos };
}

function Pedidos() {
    const [clientes, setClientes] = useState([]);
    const [produtos, setProdutos] = useState([]);
    const [pedidos, setPedidos] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [sucesso, setSucesso] = useState("");
    const [erro, setErro] = useState("");

    const [clienteId, setClienteId] = useState("");
    const [produtoId, setProdutoId] = useState("");
    const [quantidade, setQuantidade] = useState("");
    const [itens, setItens] = useState([]);

    function aplicarDados(dados) {
        setClientes(dados.clientes);
        setProdutos(dados.produtos);
        setPedidos(dados.pedidos);
    }

    useEffect(() => {
        let ativo = true;
        buscarDados()
            .then((dados) => {
                if (ativo) {
                    setClientes(dados.clientes);
                    setProdutos(dados.produtos);
                    setPedidos(dados.pedidos);
                }
            })
            .catch((err) => {
                if (ativo) {
                    setErro(err.message || "Erro ao carregar dados. Verifique se a API está em execução.");
                }
            })
            .finally(() => {
                if (ativo) setCarregando(false);
            });
        return () => {
            ativo = false;
        };
    }, []);

    const total = itens.reduce((soma, i) => soma + i.preco * i.quantidade, 0);

    function nomeDoCliente(pedido) {
        if (pedido.cliente_nome) return pedido.cliente_nome;
        const c = clientes.find((x) => x.id === pedido.cliente_id);
        return c ? c.nome : `#${pedido.cliente_id}`;
    }

    function handleAdicionarItem() {
        setErro("");
        setSucesso("");

        if (!produtoId) {
            setErro("Selecione um produto.");
            return;
        }
        const qtd = Number(quantidade);
        if (!Number.isInteger(qtd) || qtd <= 0) {
            setErro("Informe uma quantidade inteira maior que zero.");
            return;
        }
        const produto = produtos.find((p) => p.id === Number(produtoId));
        if (!produto) {
            setErro("Produto não encontrado.");
            return;
        }

        const existente = itens.find((i) => i.produto_id === produto.id);
        const qtdTotal = (existente ? existente.quantidade : 0) + qtd;
        if (qtdTotal > Number(produto.estoque)) {
            setErro(`Estoque insuficiente para ${produto.nome}. Disponível: ${produto.estoque}.`);
            return;
        }

        if (existente) {
            setItens(
                itens.map((i) =>
                    i.produto_id === produto.id ? { ...i, quantidade: qtdTotal } : i
                )
            );
        } else {
            setItens([
                ...itens,
                {
                    produto_id: produto.id,
                    nome: produto.nome,
                    preco: Number(produto.preco),
                    quantidade: qtd,
                },
            ]);
        }
        setProdutoId("");
        setQuantidade("");
    }

    function handleRemoverItem(id) {
        setItens(itens.filter((i) => i.produto_id !== id));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (isSubmitting) return;
        setErro("");
        setSucesso("");

        if (!clienteId) {
            setErro("Selecione um cliente.");
            return;
        }
        if (itens.length === 0) {
            setErro("Adicione pelo menos um item ao pedido.");
            return;
        }

        setIsSubmitting(true);
        try {
            await criarPedido({
                cliente_id: Number(clienteId),
                itens: itens.map((i) => ({
                    produto_id: i.produto_id,
                    quantidade: i.quantidade,
                })),
            });
            setSucesso("Pedido registrado com sucesso!");
            setClienteId("");
            setProdutoId("");
            setQuantidade("");
            setItens([]);
            aplicarDados(await buscarDados());
        } catch (err) {
            setErro(err.message || "Erro ao registrar pedido.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="usuarios-container">
            <h1>Pedidos</h1>

            {sucesso && (
                <div style={{ backgroundColor: "#ecfdf5", color: "#065f46", border: "1px solid #a7f3d0", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "13px" }}>
                    {sucesso}
                </div>
            )}

            {erro && (
                <div style={{ backgroundColor: "#fef2f2", color: "#991b1b", border: "1px solid #fecaca", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "13px" }}>
                    {erro}
                </div>
            )}

            <form className="usuarios-form pedidos-form" onSubmit={handleSubmit}>
                <label>Cliente</label>
                <select value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
                    <option value="">Selecione...</option>
                    {clientes.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.nome}
                        </option>
                    ))}
                </select>

                <label>Produto</label>
                <select value={produtoId} onChange={(e) => setProdutoId(e.target.value)}>
                    <option value="">Selecione...</option>
                    {produtos.map((p) => (
                        <option key={p.id} value={p.id}>
                            {p.nome} ({formatarPreco(p.preco)} - estoque: {p.estoque})
                        </option>
                    ))}
                </select>

                <label>Quantidade</label>
                <input
                    type="number"
                    min="1"
                    value={quantidade}
                    onChange={(e) => setQuantidade(e.target.value)}
                />

                <button type="button" disabled={isSubmitting} onClick={handleAdicionarItem}>
                    ADICIONAR ITEM
                </button>

                <div className="pedidos-itens">
                    {itens.length === 0 ? (
                        <p className="pedidos-vazio">Nenhum item adicionado.</p>
                    ) : (
                        <table className="usuarios-table">
                            <thead>
                                <tr>
                                    <th>Produto</th>
                                    <th>Qtd</th>
                                    <th>Preço</th>
                                    <th>Subtotal</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>
                            <tbody>
                                {itens.map((i) => (
                                    <tr key={i.produto_id}>
                                        <td>{i.nome}</td>
                                        <td>{i.quantidade}</td>
                                        <td>{formatarPreco(i.preco)}</td>
                                        <td>{formatarPreco(i.preco * i.quantidade)}</td>
                                        <td>
                                            <button
                                                type="button"
                                                className="link-btn"
                                                onClick={() => handleRemoverItem(i.produto_id)}
                                            >
                                                Remover
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                <div className="pedidos-total">Total: {formatarPreco(total)}</div>

                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Enviando..." : "REGISTRAR PEDIDO"}
                </button>
            </form>

            <h2>Pedidos realizados</h2>

            {carregando ? (
                <p style={{ color: "#6b7280", fontSize: "14px", margin: "16px 0" }}>Carregando...</p>
            ) : (
                <table className="usuarios-table">
                    <thead>
                        <tr>
                            <th>Nº</th>
                            <th>Cliente</th>
                            <th>Data</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pedidos.length === 0 ? (
                            <tr>
                                <td colSpan="4" style={{ textAlign: "center", color: "#6b7280", padding: "16px" }}>
                                    Nenhum pedido registrado.
                                </td>
                            </tr>
                        ) : (
                            [...pedidos]
                                .sort((a, b) => b.id - a.id)
                                .map((p) => (
                                    <tr key={p.id}>
                                        <td>{p.id}</td>
                                        <td>{nomeDoCliente(p)}</td>
                                        <td>{formatarData(p.data)}</td>
                                        <td>{formatarPreco(p.total)}</td>
                                    </tr>
                                ))
                        )}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default Pedidos;