// Motor dos moldes: monta um molde num palco, entrega as ferramentas que o molde usa (kit) e devolve
// a linha do tempo pronta para tocar, pausar ou ir a um instante exato.
//
// Contrato de um molde (um arquivo em js/moldes/, export default):
//   { id, nome, origem, familia, usos, formatos, conteudo, css, monta(palco, c, k) → timeline }
// Tudo o que se mexe tem de estar DENTRO da timeline devolvida: é o que deixa a galeria pausar fora da
// tela, a ficha arrastar o tempo e a prova tirar o quadro exato de qualquer instante.

import { arquivoDaFoto } from './conteudo.js';

const { gsap, SplitText, CustomEase } = window;
gsap.registerPlugin(SplitText, CustomEase);

export const FORMATOS = Object.freeze({
  '4:5': { nome: 'Post', razao: 4 / 5 },
  '9:16': { nome: 'Story', razao: 9 / 16 },
  '1:1': { nome: 'Quadrado', razao: 1 },
  '16:9': { nome: 'Tela', razao: 16 / 9 },
  '3:1': { nome: 'Painel', razao: 3 },
});

export const USOS = Object.freeze({
  post: 'Post',
  carrossel: 'Carrossel',
  story: 'Story',
  slideshow: 'Slideshow',
  interface: 'Interface',
  programacao: 'Programação',
  sinalizacao: 'Sinalização',
  ooh: 'OOH',
  'midia-interna': 'Mídia interna',
});

const ESPERA_DAS_IMAGENS_MS = 4000;
const estilosPostos = new Set();
const folha = document.head.appendChild(document.createElement('style'));
folha.dataset.de = 'moldes';

// as letras só podem ser cortadas depois de a fonte da marca chegar: antes disso as medidas são de outra fonte
const fontes = Promise.race([
  document.fonts.ready.then(() => Promise.all([
    document.fonts.load('700 1em mundial'), document.fonts.load('500 1em mundial'), document.fonts.load('300 1em mundial'), document.fonts.load('400 1em indivisible'),
  ])),
  new Promise((resolve) => { setTimeout(resolve, 3500); }),
]).catch(() => null);

function poeEstilo(molde) {
  if (!molde.css || estilosPostos.has(molde.id)) return;
  estilosPostos.add(molde.id);
  folha.append(`\n[data-molde="${molde.id}"] {\n${molde.css}\n}\n`);
}

/** Cria um elemento: el('div.cartao.grande', { style: {...}, 'data-i': 1 }, filho, 'texto'). */
export function el(seletor, atributos = {}, ...filhos) {
  const [tag, ...classes] = seletor.split('.');
  const no = document.createElement(tag || 'div');
  if (classes.length) no.className = classes.join(' ');
  for (const [chave, valor] of Object.entries(atributos || {})) {
    if (valor == null || valor === false) continue;
    if (chave === 'style' && typeof valor === 'object') Object.assign(no.style, valor);
    else if (chave === 'vars') for (const [v, x] of Object.entries(valor)) no.style.setProperty(`--${v}`, x);
    else if (chave === 'texto') no.textContent = valor;
    else no.setAttribute(chave, valor);
  }
  no.append(...filhos.flat().filter((f) => f != null && f !== false));
  return no;
}

/** Gerador com semente: o mesmo molde dá sempre o mesmo "acaso" (a prova precisa de quadros repetíveis). */
export function sorte(semente = 1) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LOGOS = { marca: 'tera-marca', linha: 'tera-bradesco_em-linha', empilhada: 'tera-bradesco_empilhada-25' };
const NOMES_DA_CASA = new Set(['TÉRA', 'TERA', 'TÉRA BRADESCO', 'TERA BRADESCO']);

// O desenho oficial de TÉRA, peça por peça, para o molde animar letra a letra sem digitar o nome numa fonte qualquer.
const SVG_NS = 'http://www.w3.org/2000/svg';
const CAIXA_DO_LOGO = '0 -49.775 456.612 189.517'; // logo final de 24/11/2026
const PECAS_DO_LOGO = Object.freeze([
  ['t', 'M42.54 139.742V23.36H0V0h110.591v23.36H68.05v116.382Z'],
  ['e', 'M125.744 139.742V0h100.164v23.36h-74.654v34.762h64.088v23.36h-64.088v34.9h74.654v23.36Z'],
  ['r', 'M241.131 139.742V0h100.164v62.849h-25.58V23.29h-49.074v116.452Z'],
  ['a', 'M356.448 139.742V0h100.164v139.742h-25.579v-58.26h-49.075v58.26ZM382.028 58.052h49.074V23.29h-49.074Z'],
  ['acento', 'M180.13-47.272l-15.083 27.531 10.009 5.145 35.103-10.081v-25.098Z'],
]);

function logoEmPecas(atributos = {}) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', CAIXA_DO_LOGO);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'TÉRA');
  svg.setAttribute('fill', 'currentColor');
  svg.setAttribute('class', 'm-logo-vivo');
  for (const [chave, valor] of Object.entries(atributos)) svg.setAttribute(chave, valor);
  const pecas = PECAS_DO_LOGO.map(([nome, d]) => {
    const peca = document.createElementNS(SVG_NS, 'path');
    peca.setAttribute('d', d);
    peca.setAttribute('fill-rule', 'evenodd');
    peca.setAttribute('class', `m-logo-peca m-logo-${nome}`);
    return peca;
  });
  svg.append(...pecas);
  return { svg, pecas };
}

// ---- carrossel ----
// Um carrossel é um molde cujo palco é a janela de UMA lâmina; as lâminas ficam lado a lado num trilho e a
// linha do tempo passa uma por vez, como o dedo no Instagram. As lâminas são paradas (é o que se publica):
// o único movimento é a passada, e o que atravessa a emenda entre duas lâminas é o que puxa o dedo.
const PASSADA = CustomEase.create('passada', '0.3,0,0.08,1'); // arranca curto e freia longo, sem passar do ponto
const CARROSSEL = Object.freeze({ parada: 1.7, passada: 0.62, volta: 1.15 });

function criaCarrossel(palco, L, n, opcoes = {}) {
  const { parada, passada, volta } = { ...CARROSSEL, ...opcoes };
  const laminas = Array.from({ length: n }, (_, i) => el(`section.c-lamina.c-lamina-${i}`, { style: { left: `${i * 100}cqw` }, 'data-lamina': String(i + 1) }));
  const trilho = el('div.c-trilho', { style: { width: `${n * 100}cqw` } }, laminas);
  palco.append(trilho);
  palco.dataset.laminas = String(n);

  const tl = gsap.timeline({ paused: true, repeat: -1 });
  const paradas = [0]; // instante em que cada lâmina está parada na janela
  const partidas = []; // instante em que começa a passada da lâmina i para a i+1
  let t = parada;
  for (let i = 1; i < n; i += 1) {
    partidas.push(t);
    tl.to(trilho, { x: -i * L, duration: passada, ease: PASSADA }, t);
    t += passada;
    paradas.push(t);
    t += parada;
  }
  const fim = t;
  // a volta: o trilho inteiro passa de uma vez até a capa
  tl.to(trilho, { x: 0, duration: volta, ease: 'expo.inOut' }, fim);

  const posicao = () => -Number(gsap.getProperty(trilho, 'x')) / L;
  const ouvintes = new Set();
  let atual = 0;
  tl.eventCallback('onUpdate', () => {
    const i = Math.max(0, Math.min(n - 1, Math.round(posicao())));
    if (i === atual) return;
    atual = i;
    for (const ouve of ouvintes) ouve(i);
  });
  /** Instante da linha do tempo em que o trilho está na posição pedida (0 = capa; 1,5 = a meio caminho da 2ª para a 3ª). */
  const tempoDe = (pos) => {
    const p = Math.max(0, Math.min(n - 1, pos));
    const i = Math.min(n - 2, Math.floor(p));
    const fatia = p - i;
    if (n < 2 || fatia <= 0.0005) return paradas[Math.min(n - 1, i)];
    if (fatia >= 0.9995) return paradas[i + 1];
    let a = 0;
    let b = 1;
    for (let k = 0; k < 24; k += 1) { const m = (a + b) / 2; if (PASSADA(m) < fatia) a = m; else b = m; }
    return partidas[i] + ((a + b) / 2) * passada;
  };
  tl.data = { carrossel: { n, paradas, fim, posicao, tempoDe, aoMudar: (ouve) => { ouvintes.add(ouve); return () => ouvintes.delete(ouve); } } };
  return { trilho, laminas, tl, paradas, n };
}

function criaKit({ palco, tamanho, formato }) {
  const L = palco.clientWidth;
  const A = palco.clientHeight;
  const razao = L / A;
  return {
    gsap, SplitText, CustomEase, el, sorte,
    L, A, razao, formato,
    /**
     * Carrossel de n lâminas: devolve { trilho, laminas, tl, paradas, n }. Cada lâmina é uma <section> do tamanho do
     * palco; o que atravessa a emenda vai no trilho, com `left` em cqw (a lâmina i começa em i × 100cqw).
     * A linha do tempo já vem pronta (parada → passada → … → volta à capa): é ela que o molde devolve.
     */
    carrossel: (n, opcoes) => criaCarrossel(palco, L, n, opcoes),
    /** "03/07": o número da lâmina, para o rodapé. */
    pagina: (i, n) => `${String(i + 1).padStart(2, '0')}/${String(n).padStart(2, '0')}`,
    retrato: razao < 0.9, quadrado: razao >= 0.9 && razao <= 1.15, paisagem: razao > 1.15,
    /** Linha do tempo do molde: nasce parada e em laço. */
    tl: (opcoes = {}) => gsap.timeline({ paused: true, repeat: -1, defaults: { ease: 'power3.out' }, ...opcoes }),
    /** Foto do banco da marca pelo nome do arquivo (sem extensão). */
    foto: (id, atributos = {}) => el('img', { src: `midia/${tamanho}/${arquivoDaFoto(id)}.webp`, alt: '', decoding: 'sync', draggable: 'false', ...atributos }),
    /** Logo: 'marca' (TÉRA), 'linha' (TÉRA Bradesco em linha), 'empilhada'. cor: 'branco' | 'preto'. */
    logo: (qual = 'marca', cor = 'branco', atributos = {}) => el('img.m-logo', { src: `marca/${LOGOS[qual] ?? LOGOS.marca}_${cor}.svg`, alt: 'TÉRA', draggable: 'false', ...atributos }),
    /** Logo TÉRA em peças soltas (T, É sem acento, R, A e o acento), na cor do texto: { svg, pecas } para animar uma a uma. */
    logoVivo: (atributos = {}) => logoEmPecas(atributos),
    letras: (alvo, opcoes = {}) => SplitText.create(alvo, { type: 'chars', ...opcoes }).chars,
    palavras: (alvo, opcoes = {}) => SplitText.create(alvo, { type: 'words', ...opcoes }).words,
    /** Linhas com máscara: cada linha fica dentro de uma janela, pronta para subir de baixo. */
    linhas: (alvo, opcoes = {}) => SplitText.create(alvo, { type: 'lines', mask: 'lines', ...opcoes }).lines,
    /** Os quatro rótulos miúdos de canto, assinatura comum dos moldes. Ordem: alto-esq, alto-dir, base-esq, base-dir. */
    cantos: (textos = [], atributos = {}) => el('div.m-cantos', atributos, textos.slice(0, 4).map((t, i) => (
      // o nome da casa nunca vai digitado: no canto entra o logo oficial, na cor do próprio rótulo
      NOMES_DA_CASA.has(String(t).trim().toUpperCase())
        ? el(`span.m-canto.m-canto-${i}.m-canto-logo`, { role: 'img', 'aria-label': 'TÉRA Bradesco' })
        : el(`span.m-canto.m-canto-${i}`, { texto: t })
    ))),
  };
}

function esperaImagens(palco) {
  const imagens = [...palco.querySelectorAll('img')];
  const todas = Promise.all(imagens.map((img) => (img.complete && img.naturalWidth ? null : img.decode().catch(() => null))));
  return Promise.race([todas, new Promise((resolve) => { setTimeout(resolve, ESPERA_DAS_IMAGENS_MS); })]);
}

/**
 * Monta o molde no palco. Devolve { tl, duracao, desmonta }.
 * @param {object} molde
 * @param {HTMLElement} palco elemento .palco já com tamanho na tela
 * @param {{ conteudo?: object, tamanho?: 'p'|'g', formato?: string, toca?: boolean }} [opcoes]
 */
export async function monta(molde, palco, { conteudo = {}, tamanho = 'p', formato = '4:5', toca = true } = {}) {
  await fontes;
  // o molde pode pedir uma espera antes de montar (os templates de marca esperam a letra da marca chegar)
  if (typeof molde.prepara === 'function') await molde.prepara();
  poeEstilo(molde);
  palco.replaceChildren();
  palco.dataset.molde = molde.id;
  const dados = { ...molde.conteudo, ...conteudo };
  let tl = null;
  const contexto = gsap.context(() => { tl = molde.monta(palco, dados, criaKit({ palco, tamanho, formato })); }, palco);
  if (!tl || typeof tl.duration !== 'function') {
    contexto.revert();
    throw new Error(`o molde "${molde.id}" não devolveu uma linha do tempo`);
  }
  tl.pause(0);
  await esperaImagens(palco);
  if (toca) tl.play(0);
  return {
    tl,
    duracao: tl.duration(),
    desmonta() {
      contexto.revert();
      tl.kill();
      palco.replaceChildren();
      delete palco.dataset.molde;
    },
  };
}

/** Lê a lista de moldes que o servidor encontrou e carrega cada arquivo. Um molde quebrado não derruba os outros. */
export async function carregaMoldes() {
  const resposta = await fetch('moldes.json', { cache: 'no-store' });
  if (!resposta.ok) throw new Error(`a lista de moldes não veio (${resposta.status})`);
  const arquivos = await resposta.json();
  const carregados = await Promise.all(arquivos.map(async (arquivo) => {
    try {
      const modulo = await import(`./moldes/${arquivo}`);
      const molde = modulo.default;
      if (!molde?.id || typeof molde.monta !== 'function') throw new Error('sem id ou sem monta()');
      return { molde };
    } catch (erro) {
      return { falha: `${arquivo}: ${erro.message}` };
    }
  }));
  return {
    moldes: carregados.filter((x) => x.molde).map((x) => x.molde),
    falhas: carregados.filter((x) => x.falha).map((x) => x.falha),
  };
}
