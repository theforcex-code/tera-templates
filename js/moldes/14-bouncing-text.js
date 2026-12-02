// Placa que balança: um cartão preto do tamanho do quadro, com seis linhas de sinalização (destino + seta),
// pende como placa pendurada: inclina devagar para a direita, volta num tranco, chicoteia para a esquerda e
// volta devagar ao repouso. A cada golpe as linhas "quicam" para outros alinhamentos, com borrão horizontal,
// e voltam ao arranjo de repouso. A linha cheia (destino numa ponta, seta na outra) é a âncora fixa.
// Referência: savee-tile-14-bouncing-text (ciclo de 2,49 s repetido 4 vezes, 9,96 s).

import { CANTOS, SINAIS } from '../conteudo.js';

const CICLO = 2.49;
const CICLOS = 4;
const DURACAO_DO_LACO = CICLO * CICLOS;
const BORRAO_MAXIMO = 0.14;           // desvio do borrão horizontal, em fração do corpo da letra
// balanço do cartão, dentro do ciclo: [instante, ângulo, duração, curva]
const BALANCO = [
  [0.29, 10, 0.54, 'sine.inOut'],
  [0.87, 0, 0.13, 'power2.in'],
  [1.00, -15, 0.29, 'power2.out'],
  [1.45, 0, 0.67, 'sine.inOut'],
];
const PULO_B = { duracao: 0.15, ease: 'power3.out' };
const PULO_C = { duracao: 0.30, ease: 'power3.out' };
const VOLTA_A = { inicio: 1.70, duracao: 0.30, ease: 'power2.inOut' };
// cada peça que se move: linha, alinhamento em cada arranjo (0 = esquerda, 1 = direita) e partida dos pulos
const PECAS = [
  { linha: 0, A: 0, B: 1, C: 0, partidaB: 0.86, partidaC: 1.04 },
  { linha: 2, A: 1, B: 1, C: 0.25, partidaC: 1.09 },
  { linha: 3, A: 0, B: 1, C: 0, partidaB: 0.89, partidaC: 1.14 },
  { linha: 4, A: 1, B: 1, C: 0.45, partidaC: 1.19 },
  { linha: 5, parte: 'destino', A: 0, B: 0.5, C: 0, partidaB: 0.83, partidaC: 1.24 },
  { linha: 5, parte: 'seta', A: 1, B: 1, C: null, partidaC: 1.24 },
];
const ANCORA = 1;
const ALTURA_DA_LETRA = 0.125;        // corpo em fração da altura (maiúscula ~9 % do quadro, como no vídeo)
const ENTRELINHA = 0.12;              // em fração da altura
const CENTRO_DO_BLOCO = 0.495;

let filtrosCriados = 0;

/** Filtro SVG de borrão só no eixo horizontal. */
function criaBorrao(svg) {
  filtrosCriados += 1;
  const ns = 'http://www.w3.org/2000/svg';
  const id = `borrao-horizontal-${filtrosCriados}`;
  const filtro = document.createElementNS(ns, 'filter');
  filtro.setAttribute('id', id);
  filtro.setAttribute('x', '-20%');
  filtro.setAttribute('y', '-5%');
  filtro.setAttribute('width', '140%');
  filtro.setAttribute('height', '110%');
  const desfoque = document.createElementNS(ns, 'feGaussianBlur');
  desfoque.setAttribute('stdDeviation', '0 0');
  filtro.append(desfoque);
  svg.append(filtro);
  return { id, desfoque };
}

/** A seta para a esquerda vem antes do destino; as outras, depois. */
const ordem = (sinal) => (sinal.seta === '←' ? [sinal.seta, sinal.destino] : [sinal.destino, sinal.seta]);

export default {
  id: '14-bouncing-text',
  nome: 'Placa que balança',
  origem: 'savee-tile-14-bouncing-text',
  familia: 'tipografia',
  usos: ['sinalizacao', 'midia-interna'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    // na ordem das linhas: esquerda, âncora cheia, direita, esquerda, direita, e a linha partida (destino | seta)
    sinais: [SINAIS[1], SINAIS[4], SINAIS[2], SINAIS[0], SINAIS[5], SINAIS[3]],
    cantos: CANTOS,
  },
  css: `
    background: #fff;
    .m-cantos { mix-blend-mode: difference; }   /* o fundo alterna entre claro e escuro: os cantos invertem junto */
    .cartao { position: absolute; inset: 0; background: #000; color: #fff; transform-origin: 50% 50%; will-change: transform; }
    .linha { position: absolute; left: 0; right: 0; height: var(--passo); }
    .peca, .ancora { font-family: var(--m-titulo); font-weight: 400; font-size: var(--corpo);
      line-height: 1; letter-spacing: -0.02em; white-space: nowrap; }
    .peca { position: absolute; left: 0; top: 0; display: flex; gap: 0.28em; }
    .ancora { position: absolute; left: var(--margem); right: var(--margem); top: 0; display: flex; justify-content: space-between; }
  `,
  monta(palco, c, k) {
    const { gsap } = k;
    const lista = [c.sinais].flat().filter(Boolean);
    const sinal = (i) => lista[i % lista.length] || { destino: '', seta: '' };
    const textos = (spans) => spans.map((t) => k.el('span', { texto: String(t) }));

    // peças: a linha partida tem duas (destino e seta); as outras, uma com destino e seta juntos
    const pecas = PECAS.map((p) => {
      const s = sinal(p.linha);
      const conteudo = p.parte === 'destino' ? [s.destino] : p.parte === 'seta' ? [s.seta] : ordem(s);
      return { ...p, el: k.el('div.peca', {}, textos(conteudo)) };
    });
    const ancora = k.el('div.ancora', {}, textos(ordem(sinal(ANCORA))));
    const linhas = Array.from({ length: 6 }, (_, i) => k.el('div.linha', {},
      i === ANCORA ? ancora : pecas.filter((p) => p.linha === i).map((p) => p.el)));
    const cartao = k.el('div.cartao', {}, linhas);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    const filtros = pecas.map(() => criaBorrao(svg));
    palco.append(svg, cartao, k.cantos(c.cantos));

    // corpo da letra: o do vídeo, reduzido se as peças não couberem na largura com folga para o pulo
    const margem = k.L * 0.025;
    const util = k.L - 2 * margem;
    const corpoDoVideo = k.A * ALTURA_DA_LETRA;
    gsap.set(cartao, { '--corpo': `${corpoDoVideo}px`, '--passo': `${corpoDoVideo}px`, '--margem': `${margem}px` });
    const largura = (el) => el.offsetWidth || 1;
    const [destino, seta] = [pecas[4], pecas[5]].map((p) => largura(p.el));
    const larguraDaAncora = [...ancora.children].reduce((soma, s) => soma + s.offsetWidth, 0);
    const escala = Math.min(1,
      ...pecas.slice(0, 4).map((p) => (0.8 * util) / largura(p.el)),
      (0.92 * util) / (destino + 2 * seta),
      (0.9 * util) / (larguraDaAncora || 1));
    // entrelinha de 12 % da altura, como no vídeo, mas sem deixar as linhas encostarem em tela larga
    const corpo = Math.min(corpoDoVideo * escala, k.A * ENTRELINHA / 1.2);
    const passo = Math.min(k.A * ENTRELINHA, corpo * 1.5);
    gsap.set(cartao, { '--corpo': `${corpo}px`, '--passo': `${passo}px` });
    linhas.forEach((linha, i) => gsap.set(linha, { top: k.A * CENTRO_DO_BLOCO + (i - 3) * passo }));

    // posição x de cada peça em cada arranjo
    const xDe = (p, alinhamento) => margem + alinhamento * (util - largura(p.el));
    const larguraDoDestino = largura(pecas[4].el);
    pecas.forEach((p) => {
      const C = p.C ?? Math.max(0.68, Math.min(1, (larguraDoDestino + 0.04 * util) / (util - largura(p.el))));
      p.x = { A: xDe(p, p.A), B: xDe(p, p.B), C: xDe(p, C) };
    });

    // instante zero: cartão reto, linhas no arranjo de repouso, sem borrão
    gsap.set(cartao, { rotation: 0 });
    pecas.forEach((p) => gsap.set(p.el, { x: p.x.A, '--borrao': 0 }));

    const tl = k.tl();
    const pula = (p, x, t, { duracao, ease }) => {
      tl.to(p.el, { x, duration: duracao, ease }, t);
      tl.to(p.el, { '--borrao': 1, duration: duracao * 0.3, ease: 'power2.out', yoyo: true, repeat: 1 }, t);
    };
    for (let n = 0; n < CICLOS; n += 1) {
      const t0 = n * CICLO;
      BALANCO.forEach(([t, angulo, duracao, ease]) => tl.to(cartao, { rotation: angulo, duration: duracao, ease }, t0 + t));
      pecas.forEach((p) => {
        if (p.x.B !== p.x.A) pula(p, p.x.B, t0 + p.partidaB, PULO_B);
        if (p.x.C !== p.x.B) pula(p, p.x.C, t0 + p.partidaC, PULO_C);
        if (p.x.C !== p.x.A) tl.to(p.el, { x: p.x.A, duration: VOLTA_A.duracao, ease: VOLTA_A.ease }, t0 + VOLTA_A.inicio);
      });
    }

    tl.eventCallback('onUpdate', () => {
      pecas.forEach((p, i) => {
        const b = Number(gsap.getProperty(p.el, '--borrao')) || 0;
        if (b > 0.03) {
          filtros[i].desfoque.setAttribute('stdDeviation', `${(b * BORRAO_MAXIMO * corpo).toFixed(1)} 0`);
          p.el.style.filter = `url(#${filtros[i].id})`;
        } else {
          p.el.style.filter = 'none';
        }
      });
    });
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
