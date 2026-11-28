export function validarTextoObrigatorio(valor, nomeCampo) {
  const limpo = String(valor ?? "").trim();
  if (!limpo) {
    return { valido: false, erro: `${nomeCampo} é obrigatório.` };
  }
  return { valido: true, valor: limpo };
}

export function validarNumeroNaoNegativo(valor, nomeCampo) {
  const limpo = String(valor ?? "").trim().replace(",", ".");
  if (!limpo) {
    return { valido: false, erro: `${nomeCampo} é obrigatório.` };
  }
  if (!/^-?\d+(\.\d+)?$/.test(limpo)) {
    return { valido: false, erro: `${nomeCampo} deve ser um número válido.` };
  }
  const numero = Number(limpo);
  if (!Number.isFinite(numero) || numero < 0) {
    return { valido: false, erro: `${nomeCampo} deve ser maior ou igual a zero.` };
  }
  return { valido: true, valor: numero };
}

export function validarInteiroNaoNegativo(valor, nomeCampo) {
  const limpo = String(valor ?? "").trim();
  if (!limpo) {
    return { valido: false, erro: `${nomeCampo} é obrigatório.` };
  }
  if (!/^-?\d+$/.test(limpo)) {
    return { valido: false, erro: `${nomeCampo} deve ser um número inteiro válido.` };
  }
  const numero = Number(limpo);
  if (!Number.isInteger(numero) || numero < 0) {
    return { valido: false, erro: `${nomeCampo} deve ser um inteiro maior ou igual a zero.` };
  }
  return { valido: true, valor: numero };
}
