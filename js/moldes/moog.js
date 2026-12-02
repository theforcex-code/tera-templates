// Batida: bloco de três linhas (DOMINGO / NA / logo TÉRA) que a cada 0,5 s troca o alinhamento de cada linha com um
// deslize desfocado. Começa gigante, cortado pelas bordas, sobre preto e branco que se alternam numa fusão
// desfocada; encolhe em degraus enquanto as fotos entram por trás (com um negativo e um quadro de fantasma),
// passa por cortes rápidos e cartões dentro de cartões, e cresce de volta até o gigante para fechar o laço.
// Referência: savee-tile-moog (26,96 s; aqui o mesmo arco em 16 s, com cada parte encurtada).

import { DIAS, MARCA, CANTOS } from '../conteudo.js';

const DURACAO = 16;
const QUADRO = 1 / 24;
// corpo da letra em cqh (e 1,24 × isso em cqw, o que for menor)
const TAMANHO = { gigante: 39, grande: 25, medio: 12.5, pequeno: 7 };
// alinhamento de cada linha: [âncora em % da largura do quadro, deslocamento em % da própria linha]
const VARIANTES = {
  g0: [[50, -55], [-4, 0], [100, -88]],
  g1: [[0, -40], [50, -50], [0, -10]],
  g2: [[100, -75], [100, -100], [50, -60]],
  g3: [[0, -15], [-8, 0], [100, -100]],
  g4: [[50, -35], [60, -30], [0, -45]],
  G0: [[0, -25], [100, -100], [0, -5]],
  G1: [[100, -85], [0, 0], [100, -100]],
  G2: [[15, -25], [115, -100], [15, -5]],
  m0: [[10, 0], [90, -100], [33, 0]],
  m1: [[98, -100], [50, -50], [2, 0]],
  m2: [[50, -50], [10, 0], [95, -100]],
  m3: [[4, 0], [60, -50], [96, -100]],
  p0: [[50, -50], [40, -50], [42, -50]],
  p1: [[34, 0], [35, 0], [28, 0]],
  p2: [[25, 0], [25, 0], [35, 0]],
  p3: [[70, -100], [70, -100], [50, -50]],
  p4: [[30, 0], [70, -100], [50, -50]],
};
// batidas: [instante, fundo, tamanho, variante, letra escura?, jeito] — jeito: 'fusao' (pelo cinza, tela desfocada),
// 'surge' (a foto nasce do escuro), 'some' (a foto apaga no escuro), 'fantasma' (1 quadro de foto e negativo
// sobrepostos e deslocados); sem jeito é corte seco
const BATIDAS = [
  [0, 'preto', 'gigante', 'g0', false],
  [0.5, 'branco', 'gigante', 'g1', true, 'fusao'],
  [1.0, 'preto', 'gigante', 'g2', false, 'fusao'],
  [1.5, 'branco', 'gigante', 'g3', true, 'fusao'],
  [2.0, 'preto', 'gigante', 'g4', false, 'fusao'],
  [2.5, 'V', 'grande', 'G0', false],
  [2.54, 'V', 'grande', 'G0', false, 'fantasma'],
  [2.58, 'N', 'grande', 'G1', true],
  [3.0, 'V', 'grande', 'G2', false],
  [3.5, 'B', 'medio', 'm0', false],
  [4.0, 'B', 'medio', 'm1', false],
  [4.5, 'L', 'medio', 'm2', false],
  [5.0, 'L', 'medio', 'm3', false],
  [5.5, 'C', 'pequeno', 'p0', false],
  [6.0, 'preto', 'pequeno', 'p1', false],
  [6.5, 'V', 'pequeno', 'p2', false, 'surge'],
  [7.0, 'V', 'pequeno', 'p2', false, 'fantasma'],
  [7.04, 'N', 'pequeno', 'p3', true],
  [7.5, 'B', 'pequeno', 'p4', false],
  [8.0, 'V', 'pequeno', 'p0', false],
  [8.21, 'preto', 'pequeno', 'p0', false],
  [8.42, 'B', 'pequeno', 'p0', false],
  [8.63, 'L', 'pequeno', 'p0', false],
  [8.67, 'C', 'pequeno', 'p0', false],
  [8.83, 'preto', 'pequeno', 'p0', false],
  [9.0, 'V', 'pequeno', 'p2', false],
  [9.5, 'B', 'pequeno', 'p3', false],
  [10.0, 'L', 'pequeno', 'p4', false],
  [10.5, 'C', 'pequeno', 'p0', false],
  [10.66, 'V', 'pequeno', 'p0', false],
  [11.08, 'preto', 'pequeno', 'p0', false],
  [11.41, 'C', 'pequeno', 'p0', false],
  [11.5, 'L', 'pequeno', 'p1', false],
  [12.0, 'C', 'pequeno', 'p2', false],
  [12.5, 'V', 'pequeno', 'p3', false],
  [13.0, 'B', 'pequeno', 'p4', false],
  [13.5, 'preto', 'pequeno', 'p0', false, 'some'],
  [14.0, 'branco', 'medio', 'm0', true, 'fusao'],
  [14.5, 'preto', 'medio', 'm1', false, 'fusao'],
  [15.0, 'branco', 'grande', 'G0', true, 'fusao'],
  [15.5, 'preto', 'gigante', 'g0', false, 'fusao'],
];
// clímax de cartões dentro de cartões (sobre a foto V e depois sobre o preto): [instante, cartão de fora, de dentro]
// cada cartão: [foto, left, top, largura, altura] em % (o de dentro, em % do de fora)
const CARTOES = [
  [10.66, ['B', 20, 10, 65, 80], null],
  [10.83, ['L', 5, 10, 90, 80], null],
  [11.0, ['L', 5, 10, 90, 80], ['C', 20, 15, 60, 70]],
  [11.08, ['C', 28, 22, 45, 56], null],
  [11.12, null, null],
  [11.25, ['C', 22, 18, 55, 64], null],
  [11.41, null, null],
];
const FOTOS = ['V', 'B', 'L', 'C'];
// a linha do nome da casa é o logo oficial (desenho em peças, na cor da letra): altura em em, largura máxima no quadro
const LOGO_EM = 0.9;
const RAZAO_DO_LOGO = 456.612 / 189.517;
const ALTURA_DO_T = 139.742 / 456.612; // altura das letras do logo / largura do logo
const LOGO_MAX_LARGURA = 0.8; // fração da largura do quadro
// altura máxima do logo, em fração da altura do quadro: no gigante em 16:9 e 1:1 as duas linhas de texto já ocupam
// ~70 % da altura e o logo, sem esse teto, saía cortado pela borda de baixo
const LOGO_MAX_ALTURA = 0.27;
const LOGO_MAX_RESPIRO = 0.05; // fração da largura do quadro: folga mínima até a borda, limitada no gigante

export default {
  id: 'moog',
  nome: 'Batida',
  origem: 'savee-tile-moog',
  familia: 'tipografia',
  usos: ['ooh', 'midia-interna'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    linhas: [DIAS[6], 'na', MARCA.nome],
    // só os cantos de cima: embaixo o logo gigante precisa de respiro
    cantos: ['', CANTOS[1]],
    // V (a que vira negativo), B, L, C
    fotos: ['materia-luz__limiar-de-luz', 'granular__pointcloud-granular', 'materia-luz__patrimonio-cru', 'plasma__macro-fluido-perlaceo'],
  },
  css: `
    background: #000;
    .m-cantos { mix-blend-mode: difference; }   /* o fundo alterna entre claro e escuro: os cantos invertem junto */
    .reserva { position: absolute; width: 1px; height: 1px; opacity: 0; overflow: hidden; pointer-events: none; }
    .cena { position: absolute; inset: 0; background: #000; }
    .branco { position: absolute; inset: 0; background: #fff; opacity: 0; }
    .fundo { position: absolute; inset: 0; background: #000 var(--foto) center / cover no-repeat; }
    .fundo.negativo, .fantasma { filter: invert(1) hue-rotate(180deg); }
    .fantasma { position: absolute; inset: 0; background: var(--foto) center / cover no-repeat; translate: 2.5% 0; opacity: 0.55; mix-blend-mode: screen; }
    .cartao { position: absolute; border-radius: 2cqmin; overflow: hidden; background: #111 var(--foto) center / cover no-repeat; }
    .bloco { --t: ${TAMANHO.gigante}; position: absolute; left: 0; top: 50%; width: 100%; translate: 0 -52.5%; color: #fff;
      font-family: var(--m-titulo); font-weight: 400; font-size: min(calc(var(--t) * 1cqh), calc(var(--t) * 1.24cqw));
      line-height: 0.86; letter-spacing: -0.03em; }
    .linha { display: block; width: max-content; white-space: nowrap; }
    .linha.logo { margin-top: 0.06em; }
    .linha.logo svg { display: block; width: min(${(LOGO_EM * RAZAO_DO_LOGO).toFixed(3)}em, ${LOGO_MAX_LARGURA * 100}cqw, ${(LOGO_MAX_ALTURA * RAZAO_DO_LOGO * 100).toFixed(2)}cqh); height: auto; }
  `,
  monta(palco, c, k) {
    const g = k.gsap;
    const fotos = [c.fotos].flat();
    const reserva = k.el('div.reserva', {}, fotos.map((f) => k.foto(f)));
    const url = Object.fromEntries(FOTOS.map((chave, i) => [chave, `url("${reserva.children[i % reserva.children.length].getAttribute('src')}")`]));

    const branco = k.el('div.branco');
    const fundos = {
      V: k.el('div.fundo', { vars: { foto: url.V } }),
      N: k.el('div.fundo.negativo', { vars: { foto: url.V } }),
      B: k.el('div.fundo', { vars: { foto: url.B } }),
      L: k.el('div.fundo', { vars: { foto: url.L } }),
      C: k.el('div.fundo', { vars: { foto: url.C } }),
    };
    const fantasma = k.el('div.fantasma', { vars: { foto: url.V } });
    const dentro = k.el('div.cartao');
    const fora = k.el('div.cartao', {}, dentro);
    // o nome da casa nunca vai digitado: a linha dele entra como o logo oficial, que muda de cor com a letra
    const ehNome = (t) => /^t[ée]ra( bradesco)?$/i.test(String(t).trim());
    const textos = [c.linhas].flat().slice(0, 3);
    const linhas = textos.map((t) => (ehNome(t) ? k.el('span.linha.logo', {}, k.logoVivo().svg) : k.el('span.linha', { texto: t })));
    const bloco = k.el('div.bloco', {}, linhas);
    const cena = k.el('div.cena', {}, branco, Object.values(fundos), fantasma, fora, bloco);
    palco.append(reserva, cena, k.cantos(c.cantos));

    const corpo = (tam) => Math.min((TAMANHO[tam] * k.A) / 100, (TAMANHO[tam] * 1.24 * k.L) / 100);
    // o logo nunca é cortado pela borda: a posição dele é a da variante, presa dentro do quadro com folga
    const posicaoDoLogo = (variante, tam, i) => {
      const largura = Math.min(LOGO_EM * RAZAO_DO_LOGO * corpo(tam), LOGO_MAX_LARGURA * k.L, LOGO_MAX_ALTURA * RAZAO_DO_LOGO * k.A);
      const folga = Math.min(ALTURA_DO_T * largura, LOGO_MAX_RESPIRO * k.L);
      const desejada = (VARIANTES[variante][i][0] / 100) * k.L + (VARIANTES[variante][i][1] / 100) * largura;
      const maxima = k.L - largura - folga;
      const x = maxima < folga ? (k.L - largura) / 2 : Math.min(maxima, Math.max(folga, desejada));
      return { x, xPercent: 0 };
    };
    const posicao = (variante, tam) => (i) => (ehNome(textos[i])
      ? posicaoDoLogo(variante, tam, i)
      : { x: (VARIANTES[variante][i][0] / 100) * k.L, xPercent: VARIANTES[variante][i][1] });
    const poeCartao = (el, dados) => (dados
      ? { autoAlpha: 1, '--foto': url[dados[0]], left: `${dados[1]}%`, top: `${dados[2]}%`, width: `${dados[3]}%`, height: `${dados[4]}%` }
      : { autoAlpha: 0 });

    // instante zero: gigante sobre preto
    const [, , tam0, var0] = BATIDAS[0];
    g.set(Object.values(fundos), { autoAlpha: 0 });
    g.set([fantasma, fora, dentro], { autoAlpha: 0 });
    g.set(bloco, { '--t': TAMANHO[tam0], '--borrao': 0, color: '#fff' });
    g.set(cena, { '--borrao': 0 });
    linhas.forEach((l, i) => g.set(l, posicao(var0, tam0)(i)));

    const tl = k.tl();
    let antes = { fundo: 'preto', tam: tam0, variante: var0, escuro: false };
    BATIDAS.slice(1).forEach(([t, fundo, tam, variante, escuro, jeito]) => {
      const meio = jeito === 'fusao' ? QUADRO : 0;
      // fundo
      const ehFoto = (f) => f in fundos;
      if (jeito === 'fusao') {
        tl.to(branco, { opacity: fundo === 'branco' ? 1 : 0, duration: 2 * QUADRO, ease: 'power1.inOut' }, t);
        tl.fromTo(cena, { '--borrao': 0 }, { '--borrao': 1, duration: QUADRO, ease: 'power1.in', yoyo: true, repeat: 1, immediateRender: false }, t);
      } else {
        tl.set(branco, { opacity: fundo === 'branco' ? 1 : 0 }, t);
      }
      if (ehFoto(antes.fundo) && antes.fundo !== fundo) {
        if (jeito === 'some') tl.to(fundos[antes.fundo], { autoAlpha: 0, duration: 0.16, ease: 'power1.in' }, t);
        else tl.set(fundos[antes.fundo], { autoAlpha: 0 }, t);
      }
      if (ehFoto(fundo) && antes.fundo !== fundo) {
        if (jeito === 'surge') tl.fromTo(fundos[fundo], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: 'power1.out', immediateRender: false }, t);
        else tl.set(fundos[fundo], { autoAlpha: 1 }, t);
      }
      if (jeito === 'fantasma') {
        tl.set(fantasma, { autoAlpha: 1 }, t);
        tl.set(fantasma, { autoAlpha: 0 }, t + QUADRO);
      }
      // letra: cor, tamanho e alinhamento, com o bloco desfocado no primeiro quadro
      if (escuro !== antes.escuro) tl.set(bloco, { color: escuro ? '#000' : '#fff' }, t + meio);
      if (tam !== antes.tam) tl.to(bloco, { '--t': TAMANHO[tam], duration: 0.12, ease: 'expo.out' }, t + meio);
      if (variante !== antes.variante || tam !== antes.tam) {
        linhas.forEach((l, i) => tl.to(l, { ...posicao(variante, tam)(i), duration: 0.12, ease: 'expo.out' }, t + meio));
        tl.fromTo(bloco, { '--borrao': 1 }, { '--borrao': 0, duration: 0.1, ease: 'power2.out', immediateRender: false }, t + meio);
      }
      antes = { fundo, tam, variante, escuro };
    });
    CARTOES.forEach(([t, a, b]) => {
      tl.set(fora, poeCartao(fora, a), t);
      tl.set(dentro, poeCartao(dentro, b), t);
    });

    tl.eventCallback('onUpdate', () => {
      const bb = Number(g.getProperty(bloco, '--borrao')) || 0;
      const bt = Number(g.getProperty(cena, '--borrao')) || 0;
      bloco.style.filter = bb > 0.02 ? `blur(${(bb * 0.7).toFixed(2)}cqmin)` : 'none';
      cena.style.filter = bt > 0.02 ? `blur(${(bt * 0.9).toFixed(2)}cqmin)` : 'none';
    });
    tl.to({}, { duration: 0 }, DURACAO);
    return tl;
  },
};
