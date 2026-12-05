// Respostas prontas de demonstração para o chat.
const PERGUNTAS = {
  'O que é IPVA?': ['É um imposto cobrado todo ano de quem tem um veículo.', 'Lei nº 7.431/1985, que institui o IPVA no DF'],
  'Sou MEI. O que pago?': ['Uma guia mensal chamada DAS, com vencimento no dia 20. Há também a declaração anual (DASN-SIMEI), até 31 de maio.', 'Lei Complementar nº 123/2006'],
  'Imposto e taxa são iguais?': ['Não. O imposto não está ligado a um serviço específico para você. A taxa é cobrada por um serviço público ou por uma fiscalização.', 'Código Tributário Nacional, artigos 16 e 77']
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const espera = (ms) => new Promise((r) => setTimeout(r, calmo ? 0 : ms));
const API_BASE = document.querySelector('meta[name="api-base"]')?.content || window.location.origin;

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

// Envia o documento para a API FastAPI e apresenta os dados retornados.
const arquivo = $('#arquivo');
const botaoAnalisar = $('#analisar');
const scanner = $('#scanner');

arquivo.addEventListener('change', () => {
  const selecionado = arquivo.files[0];
  $('#arquivo-selecionado').textContent = selecionado
    ? selecionado.name
    : 'Nenhum arquivo selecionado.';
  botaoAnalisar.disabled = !selecionado;
  $('#resultado').hidden = true;
  $('#status').textContent = selecionado
    ? 'Documento selecionado. Toque em analisar.'
    : 'Selecione um documento para começar.';
});

function adicionarCampo(titulo, valor) {
  if (valor === null || valor === undefined || valor === '') return;
  if (Array.isArray(valor) && valor.length === 0) return;
  const item = document.createElement('div');
  const descricao = document.createElement('dd');
  descricao.textContent = Array.isArray(valor) ? valor.join('\n') : String(valor);
  item.append(criar('dt', titulo), descricao);
  $('#achados').append(item);
}

function mostrarAnalise(dados) {
  const achados = $('#achados');
  achados.replaceChildren();
  adicionarCampo('Tributo identificado', dados.tipo);
  adicionarCampo(
    'Valor identificado',
    dados.valor == null
      ? null
      : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(dados.valor)
  );
  adicionarCampo('Prazo identificado', dados.prazo);
  adicionarCampo('Resumo', dados.resumo);
  adicionarCampo('Próximos passos', dados.proximos_passos);
  adicionarCampo('Documentos necessários', dados.documentos_necessarios);
  if (dados.tem_resposta !== undefined) {
    adicionarCampo('Resposta baseada em fonte', dados.tem_resposta ? 'Sim' : 'Não');
  }
  adicionarCampo('Aviso', dados.aviso);

  if (dados.fontes?.length) {
    const item = document.createElement('div');
    item.append(criar('dt', 'Fontes'));
    const descricao = document.createElement('dd');
    dados.fontes.forEach((fonte) => {
      if (typeof fonte.link !== 'string' || !/^https?:\/\//i.test(fonte.link)) return;
      const link = document.createElement('a');
      link.href = fonte.link;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = `${fonte.orgao || 'Fonte oficial'} — consultar`;
      descricao.append(link, document.createElement('br'));
    });
    item.append(descricao);
    achados.append(item);
  }
  $('#resultado').hidden = false;
}

botaoAnalisar.addEventListener('click', async () => {
  const selecionado = arquivo.files[0];
  if (!selecionado) return;
  if (selecionado.size > 5 * 1024 * 1024) {
    $('#status').textContent = 'O arquivo é grande demais. Envie um de até 5 MB.';
    return;
  }

  botaoAnalisar.disabled = true;
  arquivo.disabled = true;
  $('#resultado').hidden = true;
  scanner.classList.remove('lendo', 'pronto');
  void scanner.offsetWidth;
  scanner.classList.add('lendo');
  $('#status').textContent = 'Enviando e analisando o documento…';

  try {
    const corpo = new FormData();
    corpo.append('arquivo', selecionado);
    const resposta = await fetch(`${API_BASE}/analisar`, { method: 'POST', body: corpo });
    const texto = await resposta.text();
    let dados;
    try {
      dados = JSON.parse(texto);
    } catch {
      throw new Error('O servidor retornou uma resposta inválida.');
    }
    if (!resposta.ok) {
      throw new Error(typeof dados.detail === 'string' ? dados.detail : 'Não foi possível analisar o documento.');
    }

    mostrarAnalise(dados);
    scanner.classList.replace('lendo', 'pronto');
    $('#status').textContent = dados.legivel
      ? 'Análise concluída.'
      : 'Não foi possível reconhecer o documento.';
    if (!matchMedia('(min-width: 900px)').matches) {
      $('#status').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' });
    }
  } catch (erro) {
    scanner.classList.remove('lendo');
    $('#status').textContent = erro instanceof TypeError
      ? 'Não consegui conectar ao backend. Verifique se o servidor está iniciado.'
      : erro.message;
  } finally {
    arquivo.disabled = false;
    botaoAnalisar.disabled = !arquivo.files[0];
  }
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
