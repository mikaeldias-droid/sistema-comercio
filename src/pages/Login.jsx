import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../services/authService";
import { validarTextoObrigatorio } from "../utils/validacao";
import "./Login.css";

function Login() {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [erro, setErro] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSubmitting) return;
    setErro("");
    setSucesso("");

    const usuarioCheck = validarTextoObrigatorio(usuario, "Usuário");
    if (!usuarioCheck.valido) {
      setErro(usuarioCheck.erro);
      return;
    }

    const senhaCheck = validarTextoObrigatorio(senha, "Senha");
    if (!senhaCheck.valido) {
      setErro(senhaCheck.erro);
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ login: usuarioCheck.valor, senha });
      setSucesso("Login realizado com sucesso!");
      setUsuario("");
      setSenha("");
      navigate("/usuarios");
    } catch (err) {
      setErro(err.message || "Erro ao conectar à API");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="login-container">
      <form className="login-box" onSubmit={handleSubmit}>
        <h1>Sistema de Comércio</h1>

        {sucesso && (
          <p style={{ color: "#065f46", fontSize: "13px", marginBottom: "16px", textAlign: "center" }}>
            {sucesso}
          </p>
        )}

        {erro && (
          <p style={{ color: "#dc2626", fontSize: "13px", marginBottom: "16px", textAlign: "center" }}>
            {erro}
          </p>
        )}

        <label>Usuário</label>
        <input
          type="text"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
        />

        <label>Senha</label>
        <input
          type="password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Enviando..." : "ENTRAR"}
        </button>
      </form>
    </div>
  );
}

export default Login;