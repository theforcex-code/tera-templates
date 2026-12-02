// Galeria de moldes: grade de azulejos vivos, filtros por uso e formato, e a porta para a ficha de cada molde.
// Um azulejo só anima enquanto está na tela; fora dela o molde é desmontado, para a página não pesar.

import { monta, carregaMoldes, FORMATOS, USOS, el } from './motor.js';
import { criaFicha } from './ficha.js';
import { ligaPontos } from './pontos.js';
import { FOTOS, TODAS_AS_FOTOS } from './conteudo.js';

const { gsap, Flip, teraPele } = window;
gsap.registerPlugin(Flip);
// relógio real: com a máquina ocupada o GSAP esticaria o tempo e a entrada deixaria a página vazia por vários
// segundos; aqui um quadro atrasado pula para o instante certo em vez de arrastar tudo
gsap.ticker.lagSmoothing(0);

const FORMATOS_DA_GRADE = ['4:5', '9:16', '1:1', '16:9'];
const MOVIMENTO_REDUZIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MARGEM_DE_ENTRADA = '160px 0px';
const ESPERA_DO_REDIMENSIONAR_MS = 260;
const AZULEJOS_NA_ENTRADA = 14;
const MONTAGENS_JUNTAS = 4;
const FATIA_PARA_TOCAR = 0.3; // parte do azulejo que precisa estar na tela para ele tocar
const PASSO_DO_DESTAQUE = 11; // a cada 11 azulejos, dois ganham o dobro do tamanho: ritmo, não tabela

const grade = document.getElementById('grade');
const caixaUsos = document.getElementById('usos');
const caixaFormatos = document.getElementById('formatos');
const campoBusca = document.getElementById('busca');
const contagem = document.getElementById('contagem');
const vazio = document.getElementById('vazio');
const avisoFalhas = document.getElementById('falhas');
const botaoPele = document.getElementById('pele');
const titulo = document.getElementById('titulo');
const aberturaSobre = document.querySelector('.abertura-sobre');
const aberturaTexto = document.querySelector('.abertura-texto');

// a galeria tem três portas: os moldes de movimento, os carrosséis (uso "Carrossel") e as famílias "Cubo" e "Logo"
const ABERTURAS = {
  moldes: {
    titulo: 'Templates',
    sobre: 'Da matéria à luz · base de movimento',
    texto: 'Movimento pronto na identidade da TÉRA. Cada template troca texto e imagem sem perder o ritmo, e mostra como a peça fica no post, no story, na tela da casa e no painel de rua.',
  },
  carrossel: {
    titulo: 'Carrosséis',
    sobre: 'Da matéria à luz · base de carrossel',
    texto: 'Carrosséis prontos na identidade da TÉRA. Cada um troca texto e imagem sem perder o desenho: as lâminas saem paradas, como se publicam, e sempre há algo que atravessa a emenda e puxa o dedo para a próxima.',
  },
  cubo: {
    titulo: 'Cubo',
    sobre: 'Da matéria à luz · transições no cubo da sala',
    texto: 'O conteúdo mora nas telas de LED da sala, nas medidas exatas do cubo, e a troca é a própria sala. Primeiro os cinco de movimento simples: a imagem passa para a esquerda, para a direita, sobe, desce ou abre em lâminas. Depois os dez de imagem em tela cheia com texto de post: só as quinas da dobra aparecem. Por fim os quatro primeiros, em página de cartaz.',
  },
  acento: {
    titulo: 'Acento',
    sobre: 'Da matéria à luz · o acento é a transição',
    texto: 'A troca de página é o próprio acento do TÉRA: ele cresce, sempre com a mesma forma, até cobrir o quadro, e um acento novo sai do É. Quatro caminhos em preto e branco e dois trazendo a imagem.',
  },
  simples: {
    titulo: 'Simples',
    sobre: 'Da matéria à luz · movimento simples',
    texto: 'Só texto que entra e sai: para a esquerda, para a direita, para cima, para baixo. Sem efeito, com uma curva de movimento calma. Em fundo preto, em fundo branco, com a imagem em quadro cheio e em páginas que se empurram.',
  },
  logo: {
    titulo: 'Logo',
    sobre: 'Da matéria à luz · movimento do logo',
    texto: 'A entrada, a espera e a saída do logo TÉRA Bradesco. Primeiro o logo na sala: nove opções nas telas de LED do cubo, em 3D, com o laço de espera. Depois as planificadas, no formato do arquivo que vai para a tela. Por fim o logo de frente, em cartão.',
  },
};

// portas que não são um uso: escolhem os moldes por outra regra (aqui, pela família)
const PORTAS = Object.freeze({
  cubo: { nome: 'Cubo', passa: (molde) => molde.familia === 'cubo' },
  logo: { nome: 'Logo', passa: (molde) => molde.familia === 'logo' },
  simples: { nome: 'Simples', passa: (molde) => molde.familia === 'simples' },
  acento: { nome: 'Acento', passa: (molde) => molde.familia === 'acento' },
  motion: { nome: 'Motion', passa: (molde) => molde.motion === true },
});

// Cada marca tem a sua galeria: a da TÉRA só mostra os templates da TÉRA, a de uma marca só os dela. Nunca juntas.
const TERA = '';
const NOME_DA_TERA = 'TÉRA';
const eDeMarca = (molde) => molde.familia === 'marca';
const marcaDe = (molde) => (eDeMarca(molde) ? String(molde.marca ?? '') : TERA);
const nomeDaMarca = (molde) => String(molde.nome).split(' · ')[0];

const parametros = new URLSearchParams(location.search);
const estado = {
  moldes: [],
  uso: USOS[parametros.get('uso')] || PORTAS[parametros.get('uso')] ? parametros.get('uso') : 'todos',
  formato: FORMATOS_DA_GRADE.includes(parametros.get('f')) ? parametros.get('f') : '4:5',
  busca: parametros.get('q') ?? '',
  marca: parametros.get('marca') ?? TERA, // a marca da galeria: vazio é a TÉRA
  marcaFixa: false, // o estúdio escolheu a marca: a linha de marcas some
  pele: teraPele.nomeValido(parametros.get('pele')),
};

function gravaEndereco(molde = null) {
  const p = new URLSearchParams();
  if (estado.uso !== 'todos') p.set('uso', estado.uso);
  if (estado.formato !== '4:5') p.set('f', estado.formato);
  if (estado.busca) p.set('q', estado.busca);
  if (estado.marca) p.set('marca', estado.marca);
  if (estado.pele !== 'escuro') p.set('pele', estado.pele);
  if (teraPele.embutida) p.set('embutida', '1');
  if (molde) p.set('m', molde);
  const texto = p.toString();
  history.replaceState(null, '', texto ? `?${texto}` : location.pathname);
}

/** Os templates da marca da vez: os da TÉRA, ou os de uma marca só. */
function daMarcaDaVez() {
  return estado.moldes.filter((molde) => marcaDe(molde) === estado.marca);
}

/** As marcas que têm template, em ordem de nome: [id, nome]. */
function marcasComTemplate() {
  const marcas = new Map(estado.moldes.filter(eDeMarca).map((molde) => [marcaDe(molde), nomeDaMarca(molde)]));
  return [...marcas].sort(([, a], [, b]) => a.localeCompare(b, 'pt-BR'));
}

function aberturaDaMarca() {
  const nome = marcasComTemplate().find(([id]) => id === estado.marca)?.[1] ?? estado.marca;
  return {
    titulo: nome,
    sobre: `Templates de ${nome} · motion da marca`,
    texto: `Só o que é de ${nome}: os motions próprios da marca, tirados da leitura do Instagram dela, e os templates de base (capa, carrossel, reel e cartela), com o logo e a letra da marca.`,
  };
}

function trocaDeMarca(id) {
  if (estado.marca === id) return;
  const dialogo = document.getElementById('ficha');
  if (dialogo.open) dialogo.close();
  estado.marca = id;
  estado.uso = 'todos';
  pintaAbertura();
  desenhaUsos();
  desenhaGrade();
  gravaEndereco();
}

function pintaAbertura({ comMovimento = true } = {}) {
  const porta = ABERTURAS[estado.uso] ? estado.uso : 'moldes';
  const qual = estado.marca ? `marca:${estado.marca}` : porta;
  if (titulo.dataset.abertura === qual) return;
  const abertura = estado.marca ? aberturaDaMarca() : ABERTURAS[porta];
  titulo.dataset.abertura = qual;
  document.documentElement.toggleAttribute('data-de-marca', Boolean(estado.marca));
  titulo.textContent = abertura.titulo;
  aberturaSobre.textContent = abertura.sobre;
  aberturaTexto.textContent = abertura.texto;
  document.title = estado.marca ? `${abertura.titulo} · Templates` : `TÉRA · ${abertura.titulo}`;
  if (comMovimento && !MOVIMENTO_REDUZIDO) gsap.fromTo([titulo, aberturaTexto], { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out', stagger: 0.06, clearProps: 'opacity,transform' });
}

// ---- azulejos vivos ----

const vivos = new Map(); // palco → { montado, largura, desligaPontos }
const senhas = new WeakMap(); // palco → marca do último pedido (pedido antigo que chega atrasado é descartado)
const fila = [];
const emObra = new Set(); // palcos com montagem em andamento: nunca duas montagens no mesmo palco
let montando = 0;

async function montaUm(palco) {
  const senha = senhas.get(palco);
  if (!senha || vivos.has(palco)) return;
  const molde = estado.moldes.find((m) => m.id === palco.dataset.id);
  try {
    const montado = await monta(molde, palco, { tamanho: 'p', formato: estado.formato, toca: !MOVIMENTO_REDUZIDO });
    if (senhas.get(palco) !== senha) { montado.desmonta(); return; }
    if (MOVIMENTO_REDUZIDO) montado.tl.progress(0.35).pause();
    vivos.set(palco, { montado, largura: palco.clientWidth, desligaPontos: acendePontos(palco, montado) });
    acertaToque(palco);
  } catch (erro) {
    palco.replaceChildren(el('p.azulejo-erro', { texto: 'Este template não montou.' }));
    console.warn(`molde ${palco.dataset.id}:`, erro);
  }
}

// azulejo de carrossel: no lugar do nome do uso, os pontinhos das lâminas, acompanhando a passada
function acendePontos(palco, montado) {
  const carrossel = montado.tl.data?.carrossel;
  const azulejo = palco.closest('.azulejo');
  if (!carrossel || !azulejo) return null;
  const uso = azulejo.querySelector('.azulejo-uso');
  const desliga = ligaPontos(azulejo.querySelector('.azulejo-pontos'), carrossel);
  uso.hidden = true;
  return () => {
    desliga();
    uso.hidden = false;
  };
}

// vários azulejos montam ao mesmo tempo: um molde à espera das suas fotos não segura a fila inteira
function esvaziaFila() {
  const adiados = [];
  while (montando < MONTAGENS_JUNTAS && fila.length) {
    const palco = fila.shift();
    if (emObra.has(palco)) { adiados.push(palco); continue; }
    emObra.add(palco);
    montando += 1;
    montaUm(palco).finally(() => {
      emObra.delete(palco);
      montando -= 1;
      esvaziaFila();
    });
  }
  fila.unshift(...adiados);
}

function pede(palco) {
  if (vivos.has(palco) || senhas.has(palco)) return;
  senhas.set(palco, Symbol(palco.dataset.id));
  fila.push(palco);
  esvaziaFila();
}

function solta(palco) {
  senhas.delete(palco);
  const vivo = vivos.get(palco);
  if (!vivo) return;
  vivo.desligaPontos?.();
  vivo.montado.desmonta();
  vivos.delete(palco);
}

// só toca o azulejo que está bem à vista: o que mal aparece na borda fica montado e parado, e a ficha aberta para todos
const aVista = new Set();
let fichaAberta = false;
// dentro do estúdio, a galeria nasce por trás de outra área: só toca quando o estúdio avisa que ela está à vista
const EMBUTIDA = teraPele.embutida && window.parent !== window;
let estudioVe = !EMBUTIDA;
// ?solo=<id>: o estúdio abre a galeria só com a ficha de um template (o centro da área Criar), sem grade nem navegação
const SOLO = EMBUTIDA ? new URLSearchParams(location.search).get('solo') : null;
if (SOLO) document.documentElement.dataset.solo = '';
const paraOEstudio = (recado) => { if (EMBUTIDA) window.parent.postMessage(recado, location.origin); };
function acertaToque(palco) {
  const vivo = vivos.get(palco);
  if (!vivo || MOVIMENTO_REDUZIDO) return;
  if (aVista.has(palco) && !fichaAberta && estudioVe) vivo.montado.tl.play();
  else vivo.montado.tl.pause();
}
const bemVisivel = new IntersectionObserver((entradas) => {
  for (const entrada of entradas) {
    if (entrada.intersectionRatio >= FATIA_PARA_TOCAR) aVista.add(entrada.target);
    else aVista.delete(entrada.target);
    acertaToque(entrada.target);
  }
}, { threshold: [0, FATIA_PARA_TOCAR] });

const naTela = new IntersectionObserver((entradas) => {
  for (const entrada of entradas) {
    if (entrada.isIntersecting) pede(entrada.target);
    else solta(entrada.target);
  }
}, { rootMargin: MARGEM_DE_ENTRADA, threshold: 0.02 });

// o molde mede o palco em px ao montar: se o azulejo mudou de tamanho, monta de novo
let esperaDoTamanho = 0;
const tamanho = new ResizeObserver(() => {
  clearTimeout(esperaDoTamanho);
  esperaDoTamanho = setTimeout(() => {
    for (const [palco, vivo] of [...vivos]) {
      if (Math.abs(palco.clientWidth - vivo.largura) < 2) continue;
      solta(palco);
      pede(palco);
    }
  }, ESPERA_DO_REDIMENSIONAR_MS);
});

// ---- grade ----

function passaNoFiltro(molde) {
  if (marcaDe(molde) !== estado.marca) return false;
  if (PORTAS[estado.uso] && !PORTAS[estado.uso].passa(molde)) return false;
  if (estado.uso !== 'todos' && !PORTAS[estado.uso] && !molde.usos?.includes(estado.uso)) return false;
  if (!estado.busca) return true;
  const alvo = `${molde.nome} ${molde.familia} ${molde.origem} ${(molde.usos ?? []).map((u) => USOS[u]).join(' ')}`.toLowerCase();
  return estado.busca.toLowerCase().split(/\s+/).every((termo) => alvo.includes(termo));
}

function criaAzulejo(molde) {
  const palco = el('div.palco', { 'data-id': molde.id });
  const azulejo = el('button.azulejo', { type: 'button', 'data-id': molde.id, 'aria-label': `Abrir o template ${molde.nome}` },
    palco,
    el('span.azulejo-legenda', {},
      el('span.azulejo-nome', { texto: molde.nome }),
      el('span.azulejo-uso', { texto: USOS[molde.usos?.[0]] ?? '' }),
      el('span.azulejo-pontos', { 'aria-hidden': 'true' })));
  azulejo.addEventListener('click', () => ficha.abre(molde, { formato: estado.formato }));
  naTela.observe(palco);
  bemVisivel.observe(palco);
  tamanho.observe(palco);
  return azulejo;
}

const azulejos = new Map(); // id → botão

/** Com um uso escolhido, vêm primeiro os moldes feitos para ele (uso principal), depois os que também servem. */
function emOrdemDeUso(moldes) {
  // numa porta de família, a leva mais nova vem na frente (a ordenação é estável: dentro da leva, fica a ordem do catálogo)
  if (PORTAS[estado.uso]) return [...moldes].sort((a, b) => (b.leva ?? 1) - (a.leva ?? 1));
  // numa marca, os motions próprios dela vêm na frente dos templates de base
  if (estado.uso === 'todos') return estado.marca ? [...moldes].sort((a, b) => Number(b.motion === true) - Number(a.motion === true)) : moldes;
  const posto = (m) => { const i = m.usos?.indexOf(estado.uso) ?? -1; return i < 0 ? Infinity : i; };
  return [...moldes].sort((a, b) => posto(a) - posto(b));
}

function desenhaGrade({ comMovimento = true } = {}) {
  const visiveis = emOrdemDeUso(estado.moldes.filter(passaNoFiltro));
  const antes = comMovimento && !MOVIMENTO_REDUZIDO ? Flip.getState([...azulejos.values()].filter((a) => a.isConnected)) : null;

  for (const [palco] of [...vivos]) solta(palco);
  grade.dataset.formato = estado.formato;
  grade.style.setProperty('--razao', String(FORMATOS[estado.formato].razao));
  const nos = visiveis.map((molde, i) => {
    const azulejo = azulejos.get(molde.id);
    const destaque = i % PASSO_DO_DESTAQUE === 0 || i % PASSO_DO_DESTAQUE === 6;
    azulejo.classList.toggle('grande', destaque && visiveis.length > 6 && estado.formato !== '16:9');
    return azulejo;
  });
  grade.replaceChildren(...nos);
  // o azulejo que continuou na tela não recebe aviso novo do observador (para ele nada mudou) e ficaria vazio:
  // observar de novo faz o pedido de montagem chegar
  for (const azulejo of nos) {
    const palco = azulejo.firstElementChild;
    solta(palco); // a montagem que ainda estava a caminho, no formato antigo, perde a senha e é descartada
    naTela.unobserve(palco);
    naTela.observe(palco);
  }
  vazio.hidden = visiveis.length > 0;
  if (estado.uso === 'carrossel') contagem.textContent = visiveis.length === 1 ? '1 carrossel' : `${visiveis.length} carrosséis`;
  else {
    const total = daMarcaDaVez().length;
    contagem.textContent = visiveis.length === total ? `${total} templates` : `${visiveis.length} de ${total} templates`;
  }

  if (antes) {
    Flip.from(antes, {
      duration: 0.6, ease: 'expo.out', stagger: 0.012, absolute: false, nested: true,
      onEnter: (entrando) => gsap.fromTo(entrando, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out', stagger: 0.02 }),
    });
  }
}

// ---- filtros ----

function desenhaUsos() {
  const daVez = daMarcaDaVez();
  const total = (uso) => daVez.filter((m) => m.usos?.includes(uso)).length;
  const portas = Object.entries(PORTAS).map(([id, porta]) => [id, porta.nome, daVez.filter(porta.passa).length]);
  const opcoes = [['todos', 'Todos', daVez.length], ...portas, ...Object.entries(USOS).map(([id, nome]) => [id, nome, total(id)])];
  const chapas = opcoes.filter(([id, , n]) => id === 'todos' || n > 0).map(([id, nome, n]) => {
    const botao = el('button.chapa', { type: 'button', 'aria-pressed': String(estado.uso === id) }, nome, el('i', { texto: String(n) }));
    botao.addEventListener('click', () => {
      estado.uso = id;
      pintaAbertura();
      desenhaUsos();
      desenhaGrade();
      gravaEndereco();
    });
    return botao;
  });
  // a escolha da marca vai numa linha própria, acima das portas; some quando o estúdio já escolheu a marca
  const marcas = estado.marcaFixa ? [] : chapasDeMarca();
  const quebra = marcas.length ? [el('span', { 'aria-hidden': 'true', style: { flexBasis: '100%', height: '0' } })] : [];
  caixaUsos.replaceChildren(...marcas, ...quebra, ...chapas);
}

/** Uma chapa para a TÉRA e uma por marca: a galeria mostra uma de cada vez. Sem template de marca, linha nenhuma. */
function chapasDeMarca() {
  const marcas = marcasComTemplate();
  if (!marcas.length) return [];
  return [[TERA, NOME_DA_TERA], ...marcas].map(([id, nome]) => {
    const n = estado.moldes.filter((molde) => marcaDe(molde) === id).length;
    const botao = el('button.chapa.chapa-de-marca', { type: 'button', 'aria-pressed': String(estado.marca === id) }, nome, el('i', { texto: String(n) }));
    botao.addEventListener('click', () => trocaDeMarca(id));
    return botao;
  });
}

function desenhaFormatos() {
  caixaFormatos.replaceChildren(...FORMATOS_DA_GRADE.map((id) => {
    const botao = el('button', { type: 'button', 'aria-pressed': String(estado.formato === id), title: FORMATOS[id].nome, texto: id });
    botao.addEventListener('click', () => {
      if (estado.formato === id) return;
      estado.formato = id;
      desenhaFormatos();
      desenhaGrade();
      gravaEndereco();
    });
    return botao;
  }));
}

let esperaDaBusca = 0;
campoBusca.value = estado.busca;
campoBusca.addEventListener('input', () => {
  clearTimeout(esperaDaBusca);
  esperaDaBusca = setTimeout(() => {
    estado.busca = campoBusca.value.trim();
    desenhaGrade();
    gravaEndereco();
  }, 140);
});

// a tinta troca entre escuro e claro; quem está de vidro continua de vidro
const OUTRA_TINTA = { escuro: 'claro', claro: 'escuro', vidro: 'vidro-claro', 'vidro-claro': 'vidro' };
function aplicaPele() {
  teraPele.veste(estado.pele);
  botaoPele.textContent = estado.pele.endsWith('claro') ? 'Escuro' : 'Claro';
}
botaoPele.addEventListener('click', () => {
  estado.pele = OUTRA_TINTA[estado.pele];
  aplicaPele();
  gravaEndereco();
});

// ---- dentro do estúdio ----

// Embutida, a galeria nasce por trás da área em que a equipe está: os azulejos montam mas ficam em repouso, e a
// entrada espera, até o estúdio avisar que a área Moldes está à vista; voltam ao repouso quando saem dela. Cada
// molde guarda o próprio tempo (pausar o relógio geral do GSAP faria tudo saltar na volta). A pele chega do mesmo
// jeito. Só valem recados da própria página-mãe, do mesmo endereço.
let gradePronta = false;
let entradaFeita = false;
function tentaEntrada() {
  if (!estudioVe || !gradePronta || entradaFeita) return;
  entradaFeita = true;
  entrada();
}
if (EMBUTIDA) {
  window.addEventListener('message', (ev) => {
    if (ev.origin !== location.origin || ev.source !== window.parent) return;
    const recado = ev.data;
    if (!recado || typeof recado !== 'object') return;
    if (recado.tipo === 'tera.vista') {
      estudioVe = Boolean(recado.visivel);
      for (const palco of vivos.keys()) acertaToque(palco);
      ficha.repousa(!estudioVe);
      tentaEntrada();
    }
    if (recado.tipo === 'tera.pele' && typeof recado.pele === 'string') {
      estado.pele = teraPele.nomeValido(recado.pele);
      aplicaPele();
      gravaEndereco();
    }
    // o caminho Criar → Templates: o estúdio pede uma escolha e a ficha ganha o botão "Usar no Criar"
    if (recado.tipo === 'tera.escolher') ficha.escolhe(Boolean(recado.ligado));
    // o estúdio diz de que marca é a galeria (vazio ou "tera": a TÉRA): ela mostra só essa, sem a linha de marcas
    if (recado.tipo === 'tera.marca') {
      const pedida = typeof recado.marca === 'string' && recado.marca !== 'tera' ? recado.marca : TERA;
      estado.marcaFixa = true;
      // marca sem template nenhum fica com a galeria vazia: nunca com os templates de outra
      if (!gradePronta) estado.marca = pedida; // a grade ainda vai ser desenhada, já com esta marca
      else if (estado.marca === pedida) desenhaUsos();
      else trocaDeMarca(pedida);
    }
    // a conversa do estúdio mudou o template em cena (só vale na ficha solo)
    if (recado.tipo === 'tera.template.aplica' && SOLO) {
      const ficou = ficha.aplica({ conteudo: recado.conteudo, formato: recado.formato, tempo: recado.tempo });
      if (ficou) paraOEstudio({ tipo: 'tera.template.estado', template: ficou, origem: 'conversa' });
    }
    // a linha do tempo do estúdio (só na ficha solo): pede as camadas, leva o cursor, toca e põe ajustes
    if (SOLO && recado.tipo === 'tera.tempo.liga') {
      ficha.tempo.comLinha(true);
      ligaRelogioDoEstudio();
      const retrato = ficha.tempo.retrato();
      if (retrato) paraOEstudio({ tipo: 'tera.tempo.retrato', retrato });
    }
    if (SOLO && recado.tipo === 'tera.tempo.ir') ficha.tempo.ir(Number(recado.t));
    if (SOLO && recado.tipo === 'tera.tempo.tocar') ficha.tempo.toca(Boolean(recado.sim));
    if (SOLO && recado.tipo === 'tera.tempo.ajustes') ficha.tempo.ajusta(recado.ajustes, { fim: Boolean(recado.fim), n: Number.isInteger(recado.n) ? recado.n : undefined });
  });
}

// ---- ficha ----

// o cursor da linha do tempo do estúdio anda com o template: um aviso por quadro em que o instante mudou
let relogioLigado = false;
function ligaRelogioDoEstudio() {
  if (relogioLigado) return;
  relogioLigado = true;
  let visto = '';
  window.gsap.ticker.add(() => {
    const agora = ficha.tempo.instante();
    if (!agora) return;
    const marca = `${Math.round(agora.t * 1000)}|${agora.tocando}|${Math.round(agora.duracao * 1000)}`;
    if (marca === visto) return;
    visto = marca;
    paraOEstudio({ tipo: 'tera.tempo.instante', ...agora });
  });
}

const ficha = criaFicha({
  dialogo: document.getElementById('ficha'),
  vizinho: (molde, passo) => {
    const visiveis = emOrdemDeUso(estado.moldes.filter(passaNoFiltro));
    const i = visiveis.findIndex((m) => m.id === molde.id);
    if (SOLO || i < 0) return molde;
    return visiveis[(i + passo + visiveis.length) % visiveis.length];
  },
  aoAbrir: (molde) => {
    // com a ficha aberta, a grade atrás para de animar
    fichaAberta = true;
    for (const palco of vivos.keys()) acertaToque(palco);
    gravaEndereco(molde.id);
  },
  // na ficha solo, cada mudança feita à mão vai para o estúdio: é o que a conversa enxerga do template
  aoMudar: (template) => { if (SOLO) paraOEstudio({ tipo: 'tera.template.estado', template, origem: 'mao' }); },
  aoUsar: (template) => paraOEstudio({ tipo: 'tera.moldes.escolhido', template }),
  aoTempo: (retrato) => { if (SOLO && retrato) paraOEstudio({ tipo: 'tera.tempo.retrato', retrato }); },
  aoFechar: () => {
    fichaAberta = false;
    for (const palco of vivos.keys()) acertaToque(palco);
    gravaEndereco();
  },
});

// ---- partida ----

function entrada() {
  if (MOVIMENTO_REDUZIDO) return;
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  const letras = window.SplitText.create('.abertura-titulo', { type: 'chars' });
  tl.from(letras.chars, { yPercent: 105, duration: 1.1, stagger: 0.045 }, 0)
    .from('.abertura-sobre, .abertura-texto', { opacity: 0, y: 14, duration: 0.9, stagger: 0.08 }, 0.25)
    .from('.filtros', { opacity: 0, y: 10, duration: 0.7 }, 0.45)
    // só os azulejos da primeira dobra entram em cascata: o resto da grade já está lá quando se rola
    .from([...grade.querySelectorAll('.azulejo')].slice(0, AZULEJOS_NA_ENTRADA), { opacity: 0, y: 40, duration: 0.9, stagger: { each: 0.035, from: 'start' }, clearProps: 'opacity,transform' }, 0.5);
}

aplicaPele();
try {
  const { moldes, falhas } = await carregaMoldes();
  estado.moldes = moldes.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  // o endereço de um template (?m=) abre na marca dele, a não ser que o estúdio já tenha dito a marca
  const pedido = estado.moldes.find((m) => m.id === parametros.get('m'));
  if (pedido && !estado.marcaFixa) estado.marca = marcaDe(pedido);
  // marca que não existe (endereço antigo ou digitado): vale a TÉRA
  if (!estado.marcaFixa && !estado.moldes.some((molde) => marcaDe(molde) === estado.marca)) estado.marca = TERA;
  // porta ou uso sem nenhum template nesta marca (endereço antigo): vale Todos
  const doUso = (molde) => (PORTAS[estado.uso] ? PORTAS[estado.uso].passa(molde) : molde.usos?.includes(estado.uso));
  if (estado.uso !== 'todos' && !daMarcaDaVez().some(doUso)) estado.uso = 'todos';
  if (SOLO) {
    // só a ficha: a grade não é montada, a ficha não fecha e o estúdio recebe as fotos que o template pode citar
    const dialogo = document.getElementById('ficha');
    dialogo.addEventListener('cancel', (evento) => evento.preventDefault());
    dialogo.addEventListener('click', (evento) => { if (evento.target === dialogo) evento.stopImmediatePropagation(); }, true);
    const sozinho = estado.moldes.find((m) => m.id === SOLO);
    if (!sozinho) throw new Error(`o template "${SOLO}" não existe mais`);
    paraOEstudio({ tipo: 'tera.template.fotos', fotos: TODAS_AS_FOTOS.map((id) => ({ id, tom: FOTOS[id].tom, ve: FOTOS[id].ve ?? '' })) });
    await ficha.abre(sozinho, { formato: estado.formato });
    paraOEstudio({ tipo: 'tera.moldes.pronta', moldes: estado.moldes.length });
  } else {
  for (const molde of estado.moldes) azulejos.set(molde.id, criaAzulejo(molde));
  pintaAbertura({ comMovimento: false });
  desenhaUsos();
  desenhaFormatos();
  desenhaGrade({ comMovimento: false });
  gradePronta = true;
  tentaEntrada();
  if (falhas.length) {
    avisoFalhas.hidden = false;
    avisoFalhas.textContent = `${falhas.length} template(s) não carregaram: ${falhas.join(' · ')}`;
  }
  if (pedido && marcaDe(pedido) === estado.marca) ficha.abre(pedido, { formato: estado.formato });
  // pronta: o estúdio responde dizendo se a área está à vista e com que pele
  if (EMBUTIDA) window.parent.postMessage({ tipo: 'tera.moldes.pronta', moldes: estado.moldes.length }, location.origin);
  }
} catch (erro) {
  vazio.hidden = false;
  vazio.textContent = `A galeria não carregou: ${erro.message}`;
}
