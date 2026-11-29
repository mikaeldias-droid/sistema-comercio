import { useState, useEffect } from "react";
import {
  listar as listarClientes,
  criar as criarCliente,
  atualizar as atualizarCliente,
  remover as removerCliente,
} from "../services/clientesService";
import { validarTextoObrigatorio } from "../utils/validacao";
import "./Usuarios.css";

function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sucesso, setSucesso] = useState("");
  const [erro, setErro] = useState("");

  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [endereco, setEndereco] = useState("");
  const [editandoId, setEditandoId] = useState(null);

  async function carregarClientes() {
    try {
      const data = await listarClientes();
      setClientes(data);
    } catch (err) {
      setErro(err.message || "Erro ao carregar clientes. Verifique se a API está em execução.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    let ativo = true;
    listarClientes()
      .then((data) => {
        if (ativo) setClientes(data);
      })
      .catch((err) => {
        if (ativo) {
          setErro(err.message || "Erro ao carregar clientes. Verifique se a API está em execução.");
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
    setTelefone("");
    setEmail("");
    setEndereco("");
    setEditandoId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSubmitting) return;
    setErro("");
    setSucesso("");

    const nomeCheck = validarTextoObrigatorio(nome, "Nome");
    if (!nomeCheck.valido) {
      setErro(nomeCheck.erro);
      return;
    }

    const emailLimpo = email.trim();
    if (emailLimpo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
      setErro("E-mail inválido.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        nome: nomeCheck.valor,
        telefone: telefone.trim(),
        email: emailLimpo,
        endereco: endereco.trim(),
      };

      if (editandoId) {
        await atualizarCliente(editandoId, payload);
        setSucesso("Cliente atualizado com sucesso!");
      } else {
        await criarCliente(payload);
        setSucesso("Cliente cadastrado com sucesso!");
      }

      limparCampos();
      await carregarClientes();
    } catch (err) {
      setErro(err.message || "Erro ao salvar cliente.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleEditar(cliente) {
    setNome(cliente.nome || "");
    setTelefone(cliente.telefone || "");
    setEmail(cliente.email || "");
    setEndereco(cliente.endereco || "");
    setEditandoId(cliente.id);
    setSucesso("");
    setErro("");
  }

  async function handleExcluir(id) {
    if (isSubmitting) return;
    if (!window.confirm("Deseja realmente excluir este cliente?")) return;
    setErro("");
    setSucesso("");
    setIsSubmitting(true);
    try {
      await removerCliente(id);
      if (editandoId === id) {
        limparCampos();
      }
      setSucesso("Cliente excluído com sucesso!");
      await carregarClientes();
    } catch (err) {
      setErro(err.message || "Erro ao excluir cliente.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="usuarios-container">
      <h1>Clientes</h1>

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

      <form className="usuarios-form" onSubmit={handleSubmit}>
        <label>Nome</label>
        <input value={nome} onChange={(e) => setNome(e.target.value)} />

        <label>Telefone</label>
        <input value={telefone} onChange={(e) => setTelefone(e.target.value)} />

        <label>E-mail</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label>Endereço</label>
        <input value={endereco} onChange={(e) => setEndereco(e.target.value)} />

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Enviando..."
            : editandoId
              ? "ATUALIZAR CLIENTE"
              : "CADASTRAR CLIENTE"}
        </button>
      </form>

      <h2>Clientes cadastrados</h2>

      {carregando ? (
        <p style={{ color: "#6b7280", fontSize: "14px", margin: "16px 0" }}>Carregando...</p>
      ) : (
        <table className="usuarios-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Telefone</th>
              <th>E-mail</th>
              <th>Endereço</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {clientes.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: "center", color: "#6b7280", padding: "16px" }}>
                  Nenhum cliente cadastrado.
                </td>
              </tr>
            ) : (
              clientes.map((c) => (
                <tr key={c.id}>
                  <td>{c.nome}</td>
                  <td>{c.telefone || "-"}</td>
                  <td>{c.email || "-"}</td>
                  <td>{c.endereco || "-"}</td>
                  <td>
                    <button className="link-btn" onClick={() => handleEditar(c)}>
                      Editar
                    </button>{" "}
                    /{" "}
                    <button
                      className="link-btn"
                      disabled={isSubmitting}
                      onClick={() => handleExcluir(c.id)}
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

export default Clientes;
