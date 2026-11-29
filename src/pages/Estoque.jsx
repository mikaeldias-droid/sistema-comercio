import { useState, useEffect } from "react";
import {
  listar as listarEstoque,
  criar as criarItem,
  atualizar as atualizarItem,
  remover as removerItem,
} from "../services/estoqueService";
import "./Estoque.css";

function inteiroNaoNegativo(valor) {
  return /^\d+$/.test(String(valor).trim());
}

function Estoque() {
  const [itens, setItens] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sucesso, setSucesso] = useState("");
  const [erro, setErro] = useState("");

  const [produto, setProduto] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [minima, setMinima] = useState("");
  const [observacao, setObservacao] = useState("");
  const [editandoId, setEditandoId] = useState(null);

  async function carregarItens() {
    try {
      const data = await listarEstoque();
      setItens(data);
    } catch (err) {
      setErro(err.message || "Erro ao carregar o estoque. Verifique se a API está em execução.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    let ativo = true;
    listarEstoque()
      .then((data) => {
        if (ativo) setItens(data);
      })
      .catch((err) => {
        if (ativo) {
          setErro(err.message || "Erro ao carregar o estoque. Verifique se a API está em execução.");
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
    setProduto("");
    setQuantidade("");
    setMinima("");
    setObservacao("");
    setEditandoId(null);
  }

  function situacaoDoItem(item) {
    if (item.situacao) return item.situacao;
    return Number(item.quantidade) <= Number(item.minima) ? "Estoque baixo" : "Disponível";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSubmitting) return;
    setErro("");
    setSucesso("");

    if (!produto.trim()) {
      setErro("Produto é obrigatório.");
      return;
    }
    if (!inteiroNaoNegativo(quantidade)) {
      setErro("Quantidade atual deve ser um número inteiro maior ou igual a zero.");
      return;
    }
    if (!inteiroNaoNegativo(minima)) {
      setErro("Quantidade mínima deve ser um número inteiro maior ou igual a zero.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        produto: produto.trim(),
        quantidade: Number(quantidade),
        minima: Number(minima),
        observacao: observacao.trim(),
      };

      if (editandoId) {
        await atualizarItem(editandoId, payload);
        setSucesso("Item de estoque atualizado com sucesso!");
      } else {
        await criarItem(payload);
        setSucesso("Item de estoque cadastrado com sucesso!");
      }

      limparCampos();
      await carregarItens();
    } catch (err) {
      setErro(err.message || "Erro ao salvar o item de estoque.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleEditar(item) {
    setProduto(item.produto || "");
    setQuantidade(String(item.quantidade ?? ""));
    setMinima(String(item.minima ?? ""));
    setObservacao(item.observacao || "");
    setEditandoId(item.id);
    setSucesso("");
    setErro("");
  }

  async function handleExcluir(id) {
    if (isSubmitting) return;
    if (!window.confirm("Deseja realmente excluir este item do estoque?")) return;
    setErro("");
    setSucesso("");
    setIsSubmitting(true);
    try {
      await removerItem(id);
      if (editandoId === id) {
        limparCampos();
      }
      setSucesso("Item de estoque excluído com sucesso!");
      await carregarItens();
    } catch (err) {
      setErro(err.message || "Erro ao excluir o item de estoque.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="estoque-container">
      <h1>Estoque</h1>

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

      <form className="estoque-form" onSubmit={handleSubmit}>
        <label>Produto</label>
        <input value={produto} onChange={(e) => setProduto(e.target.value)} />

        <label>Quantidade atual</label>
        <input
          type="number"
          min="0"
          value={quantidade}
          onChange={(e) => setQuantidade(e.target.value)}
        />

        <label>Quantidade mínima</label>
        <input
          type="number"
          min="0"
          value={minima}
          onChange={(e) => setMinima(e.target.value)}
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
              ? "ATUALIZAR ITEM"
              : "ATUALIZAR ESTOQUE"}
        </button>
      </form>

      <h2>Controle de estoque</h2>

      {carregando ? (
        <p style={{ color: "#6b7280", fontSize: "14px", margin: "16px 0" }}>Carregando...</p>
      ) : (
        <table className="estoque-table">
          <thead>
            <tr>
              <th>Produto</th>
              <th>Quantidade</th>
              <th>Situação</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {itens.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: "center", color: "#6b7280", padding: "16px" }}>
                  Nenhum item no estoque.
                </td>
              </tr>
            ) : (
              itens.map((i) => (
                <tr key={i.id}>
                  <td>{i.produto}</td>
                  <td>{i.quantidade}</td>
                  <td>
                    <span className={situacaoDoItem(i) === "Estoque baixo" ? "baixo" : "disponivel"}>
                      {situacaoDoItem(i)}
                    </span>
                  </td>
                  <td>
                    <button className="link-btn" onClick={() => handleEditar(i)}>
                      Editar
                    </button>{" "}
                    /{" "}
                    <button
                      className="link-btn"
                      disabled={isSubmitting}
                      onClick={() => handleExcluir(i.id)}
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

export default Estoque;