// Respostas prontas do chat e documentos de demonstração.
const PERGUNTAS = {
  'O que é IPVA?': ['É um imposto cobrado todo ano de quem tem um veículo.', 'Lei nº 7.431/1985, que institui o IPVA no DF'],
  'Sou MEI. O que pago?': ['Uma guia mensal chamada DAS, com vencimento no dia 20. Há também a declaração anual (DASN-SIMEI), até 31 de maio.', 'Lei Complementar nº 123/2006'],
  'Imposto e taxa são iguais?': ['Não. O imposto não está ligado a um serviço específico para você. A taxa é cobrada por um serviço público ou por uma fiscalização.', 'Código Tributário Nacional, artigos 16 e 77']
};
const DOCS = [
  [['O que é', 'Consta um pagamento de IPVA em aberto.'], ['O que encontramos', 'Ano: 2025\nValor fictício: R$ 850,00'], ['Atenção', 'Se você já pagou, separe o comprovante. A baixa do pagamento pode não ter ocorrido.']],
  [['O que é', 'Há guias mensais do MEI que não aparecem como pagas.'], ['O que encontramos', 'Meses fictícios: março e abril de 2026\nSituação: em aberto'], ['Atenção', 'Guias atrasadas têm multa e juros. Gere uma guia atualizada no portal oficial.']]
];

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const espera = (ms) => new Promise((r) => setTimeout(r, calmo ? 0 : ms));

function criar(tag, texto, classe) {
  const el = document.createElement(tag);
  el.textContent = texto;
  if (classe) el.className = classe;
  return el;
}

// Navegação entre telas (o botão "voltar" do celular funciona)
function mostrar(focar) {
  const id = location.hash.slice(1);
  const tela = $$('.tela').find((t) => t.id === id) || $('#inicio');
  $$('.tela').forEach((t) => t.classList.toggle('ativa', t === tela));
  $$('.barra a').forEach((a) => {
    if (a.hash === '#' + tela.id) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  $('#palco').scrollTop = 0;
  if (focar) tela.querySelector('h1').focus({ preventScroll: true });
}
addEventListener('hashchange', () => mostrar(true));
mostrar(false);

// Tradutor do aviso: o destaque da apresentação
let claro = false;
$('#traduzir').onclick = async (e) => {
  const botao = e.currentTarget, papel = $('#papel');
  botao.disabled = true;
  if (!claro) { papel.classList.add('marcando'); await espera(1400); }
  papel.classList.add('virando');
  await espera(350);
  claro = !claro;
  $('.antes').hidden = claro;
  $('.depois').hidden = !claro;
  papel.classList.toggle('claro', claro);
  papel.classList.remove('virando', 'marcando');
  botao.textContent = claro ? 'Ver o aviso original' : 'Traduzir este aviso';
  botao.disabled = false;
};

// Conversa com respostas prontas
let respondendo = false;

async function perguntar(pergunta) {
  const texto = pergunta.trim().slice(0, 1000);
  if (!texto || respondendo) return;
  respondendo = true;
  const conversa = $('#conversa'), palco = $('#palco');
  conversa.append(criar('p', texto, 'balao eu'));
  const balao = criar('p', '', 'balao ia digitando');
  balao.setAttribute('aria-label', 'Escrevendo');
  balao.append(...[1, 2, 3].map(() => document.createElement('i')));
  conversa.append(balao);
  palco.scrollTop = palco.scrollHeight;

  await espera(900);
  const pronta = PERGUNTAS[texto];
  const resposta = pronta ? pronta[0] : 'Ainda não tenho resposta para essa pergunta. Toque em uma das sugestões ou consulte os canais oficiais na tela Caminho.';
  const nota = pronta && `Resposta de exemplo. Fonte: ${pronta[1]}`;
  balao.className = 'balao ia';
  balao.removeAttribute('aria-label');
  balao.textContent = resposta;
  if (nota) balao.append(criar('small', nota));
  palco.scrollTop = palco.scrollHeight;
  respondendo = false;
}
Object.keys(PERGUNTAS).forEach((p) => {
  const b = criar('button', p);
  b.type = 'button';
  b.onclick = () => perguntar(p);
  $('#sugestoes').append(b);
});
$('#form').onsubmit = (e) => {
  e.preventDefault();
  if (respondendo) return; // não apaga o que a pessoa digitou
  perguntar($('#campo').value);
  $('#campo').value = '';
};

// Análise simulada de documento
let pedido = 0;
$$('[data-doc]').forEach((botao) => {
  botao.onclick = async () => {
    const meu = ++pedido; // ignora uma análise anterior se o usuário trocar de documento
    $$('[data-doc]').forEach((b) => b.setAttribute('aria-pressed', b === botao));
    const scanner = $('#scanner');
    $('#resultado').hidden = true;
    scanner.classList.remove('lendo', 'pronto');
    void scanner.offsetWidth; // reinicia a animação
    scanner.classList.add('lendo');
    $('#status').textContent = 'Lendo o documento…';
    await espera(2200);
    if (meu !== pedido) return;
    scanner.classList.replace('lendo', 'pronto');
    $('#status').textContent = 'Análise de exemplo concluída.';
    $('#achados').replaceChildren(...DOCS[botao.dataset.doc].map(([t, d]) => {
      const div = document.createElement('div');
      div.append(criar('dt', t), criar('dd', d));
      return div;
    }));
    $('#resultado').hidden = false;
    if (!matchMedia('(min-width: 900px)').matches) $('#status').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' });
  };
});

// Progresso dos passos
const passos = $$('.passos input');
passos.forEach((c) => c.onchange = () => {
  const feitos = passos.filter((p) => p.checked).length;
  const pct = Math.round((feitos / passos.length) * 100);
  $('#anel').style.setProperty('--p', pct);
  $('#pct').textContent = pct + '%';
  $('#contagem').textContent = `${feitos} de ${passos.length} passos concluídos`;
});

// Texto ampliado
$('#fonte').onclick = (e) => {
  const ligado = document.documentElement.classList.toggle('grande-texto');
  e.currentTarget.setAttribute('aria-pressed', ligado);
};
