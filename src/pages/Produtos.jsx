import { useState, useEffect } from "react";
import {
  listar as listarProdutos,
  criar as criarProduto,
  atualizar as atualizarProduto,
  remover as removerProduto,
} from "../services/produtosService";
import {
  validarTextoObrigatorio,
  validarNumeroNaoNegativo,
  validarInteiroNaoNegativo,
} from "../utils/validacao";
import "./Produtos.css";

function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sucesso, setSucesso] = useState("");
  const [erro, setErro] = useState("");

  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState("");
  const [preco, setPreco] = useState("");
  const [estoque, setEstoque] = useState("");
  const [observacao, setObservacao] = useState("");
  const [editandoId, setEditandoId] = useState(null);

  function formatarPrecoExibicao(valor) {
    if (valor === undefined || valor === null || valor === "") return "0,00";
    const num = Number(valor);
    if (isNaN(num)) return String(valor).replace(".", ",");
    return num.toFixed(2).replace(".", ",");
  }

  async function carregarProdutos() {
    try {
      const data = await listarProdutos();
      setProdutos(data);
    } catch (err) {
      setErro(err.message || "Erro ao carregar produtos. Verifique se a API está em execução.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    let ativo = true;
    listarProdutos()
      .then((data) => {
        if (ativo) setProdutos(data);
      })
      .catch((err) => {
        if (ativo) {
          setErro(err.message || "Erro ao carregar produtos. Verifique se a API está em execução.");
        }
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  function limparCampos() {
    setNome("");
    setCategoria("");
    setPreco("");
    setEstoque("");
    setObservacao("");
    setEditandoId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSubmitting) return;
    setErro("");
    setSucesso("");

    const nomeCheck = validarTextoObrigatorio(nome, "Nome do produto");
    if (!nomeCheck.valido) {
      setErro(nomeCheck.erro);
      return;
    }

    const precoCheck = validarNumeroNaoNegativo(preco, "Preço");
    if (!precoCheck.valido) {
      setErro(precoCheck.erro);
      return;
    }

    const estoqueCheck = validarInteiroNaoNegativo(estoque, "Quantidade em estoque");
    if (!estoqueCheck.valido) {
      setErro(estoqueCheck.erro);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        nome: nomeCheck.valor,
        categoria: categoria.trim(),
        preco: precoCheck.valor,
        estoque: estoqueCheck.valor,
        observacao: observacao.trim(),
      };

      if (editandoId) {
        await atualizarProduto(editandoId, payload);
        setSucesso("Produto atualizado com sucesso!");
      } else {
        await criarProduto(payload);
        setSucesso("Produto cadastrado com sucesso!");
      }

      limparCampos();
      await carregarProdutos();
    } catch (err) {
      setErro(err.message || "Erro ao salvar produto.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleEditar(produto) {
    setNome(produto.nome);
    setCategoria(produto.categoria || "");
    setPreco(formatarPrecoExibicao(produto.preco));
    setEstoque(String(produto.estoque));
    setObservacao(produto.observacao || "");
    setEditandoId(produto.id);
    setSucesso("");
    setErro("");
  }

  async function handleExcluir(id) {
    if (isSubmitting) return;
    if (!window.confirm("Deseja realmente excluir este produto?")) return;
    setErro("");
    setSucesso("");
    setIsSubmitting(true);
    try {
      await removerProduto(id);
      if (editandoId === id) {
        limparCampos();
      }
      setSucesso("Produto excluído com sucesso!");
      await carregarProdutos();
    } catch (err) {
      setErro(err.message || "Erro ao excluir produto.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="produtos-container">
      <h1>Produtos</h1>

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

      <form className="produtos-form" onSubmit={handleSubmit}>
        <label>Nome do produto</label>
        <input value={nome} onChange={(e) => setNome(e.target.value)} />

        <label>Categoria</label>
        <input
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
        />

        <label>Preço</label>
        <input value={preco} onChange={(e) => setPreco(e.target.value)} />

        <label>Quantidade em estoque</label>
        <input
          value={estoque}
          onChange={(e) => setEstoque(e.target.value)}
        />

        <label>Observação</label>
        <input
          value={observacao}
          onChange={(e) => setObservacao(e.target.value)}
        />

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Enviando..."
            : editandoId
              ? "ATUALIZAR PRODUTO"
              : "CADASTRAR PRODUTO"}
        </button>
      </form>

      <h2>Produtos cadastrados</h2>

      {carregando ? (
        <p style={{ color: "#6b7280", fontSize: "14px", margin: "16px 0" }}>Carregando...</p>
      ) : (
        <table className="produtos-table">
          <thead>
            <tr>
              <th>Produto</th>
              <th>Categoria</th>
              <th>Preço</th>
              <th>Estoque</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {produtos.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: "center", color: "#6b7280", padding: "16px" }}>
                  Nenhum produto cadastrado.
                </td>
              </tr>
            ) : (
              produtos.map((p) => (
                <tr key={p.id}>
                  <td>{p.nome}</td>
                  <td>{p.categoria}</td>
                  <td>R$ {formatarPrecoExibicao(p.preco)}</td>
                  <td>{p.estoque}</td>
                  <td>
                    <button className="link-btn" onClick={() => handleEditar(p)}>
                      Editar
                    </button>{" "}
                    /{" "}
                    <button
                      className="link-btn"
                      disabled={isSubmitting}
                      onClick={() => handleExcluir(p.id)}
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Produtos;