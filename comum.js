// Funções usadas pelas três páginas.
const SEGMENTO = { AC: 'Ampla', NEGRO: 'Negro', PCD: 'PcD' };
const VAGA = { AC: 'Ampla', NEGRO: 'Cota negro', PCD: 'Cota PcD' };

function esc(texto) {
  return String(texto ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function nota(n) {
  return Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 3 });
}

/** Ignora acentos e maiúsculas, para a busca. */
function simples(texto) {
  return String(texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Confere os dígitos verificadores do CPF. */
function cpfValido(cpf) {
  const d = String(cpf ?? '').replace(/\D/g, '');
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  for (const n of [9, 10]) {
    let soma = 0;
    for (let i = 0; i < n; i++) soma += Number(d[i]) * (n + 1 - i);
    if (((soma * 10) % 11) % 10 !== Number(d[n])) return false;
  }
  return true;
}

/** Formata enquanto digita: 000.000.000-00 */
function mascararCpf(valor) {
  const d = String(valor ?? '').replace(/\D/g, '').slice(0, 11);
  return d.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
}
// Campo de CPF escondido (asteriscos): só números, sem ponto e traço. Com a máscara,
// cada ponto ou traço inserido aparecia como um asterisco a mais e confundia.
function ligarMascaraCpf(input) {
  input.maxLength = 14; // aceita colar com pontuação
  input.addEventListener('input', () => {
    const d = input.value.replace(/\D/g, '').slice(0, 11);
    if (d !== input.value) input.value = d;
  });
}

async function chamar(caminho, opcoes = {}) {
  const resp = await fetch(caminho, {
    ...opcoes,
    headers: { 'Content-Type': 'application/json', ...(opcoes.headers ?? {}) },
    body: opcoes.body ? JSON.stringify(opcoes.body) : undefined
  });
  let dados = null;
  try { dados = await resp.json(); } catch { /* sem corpo */ }
  if (!resp.ok) throw Object.assign(new Error(dados?.erro ?? `Erro ${resp.status}`), { dados });
  return dados;
}

function mostrarAviso(el, texto, tipo = 'erro') {
  el.className = `aviso ${tipo}`;
  el.innerHTML = texto;
}
function esconder(el) { el.className = 'oculto'; }

// Rótulo da vaga ocupada; cotista em vaga de ampla aparece como "Ampla (cotista …)".
function rotuloVaga(c) {
  if (c.vagaOcupada === 'AC' && c.tipoVaga === 'NEGRO') return 'Ampla (cotista negro)';
  if (c.vagaOcupada === 'AC' && c.tipoVaga === 'PCD') return 'Ampla (cotista PcD)';
  return VAGA[c.vagaOcupada];
}
