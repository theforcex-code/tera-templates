// Atalhos que boiam: seis cartões-foto de tamanhos diferentes, cada um com o nome de uma página do site
// (Programação, Ingressos, A sala…) e uma seta de ligação, espalhados sobre branco; de tempos em tempos
// todos trocam de lugar ao mesmo tempo, cruzando o quadro e passando uns por cima dos outros, com
// aceleração e freada lentas, "em dois". Três arranjos (A → B → C → A).
// Referência: savee-tile-17-overlapping-moving-images (6,29 s).

import { CANTOS, LIGACOES } from '../conteudo.js';

const QPS = 24;
const DURACAO_DO_LACO = 6.29;
// cartões: largura em fração do lado de referência, razão L/A e camada (o maior fica atrás)
const CARTOES = [
  { w: 0.26, razao: 1.04, camada: 3 },
  { w: 0.42, razao: 0.99, camada: 1, legendaAcima: true },   // no arranjo A a quina de baixo fica sob outro cartão
  { w: 0.32, razao: 1.16, camada: 2 },
  { w: 0.21, razao: 0.99, camada: 3 },
  { w: 0.23, razao: 1.02, camada: 3 },
  { w: 0.17, razao: 0.91, camada: 3 },
];
// arranjos: canto superior esquerdo de cada cartão, em % do palco (mesma ordem de CARTOES)
const ARRANJOS = {
  A: [[1, 22], [46, 10], [19, 42], [77, 38], [2, 70], [72, 70]],
  B: [[5, 39], [51, 57], [66, 7], [22, 52], [36, 26], [6, 6]],
  C: [[36, 9], [0, 52], [47, 42], [72, 73], [75, 22], [8, 28]],
};
const VIAGENS = [
  { para: 'B', t: 0.40, dur: 1.75, ease: 'expo.inOut', adiantado: { indice: 5, t: 0.30 } },
  { para: 'C', t: 2.60, dur: 1.65, ease: 'tardio' },
  { para: 'A', t: 4.50, dur: 1.70, ease: 'power3.inOut' },
];

/** Ease "em dois": a curva só muda de 2 em 2 quadros (12 qps), como no vídeo. */
function emDois(ease, duracao) {
  const passos = Math.max(1, Math.round((duracao * QPS) / 2));
  return (p) => ease(Math.min(1, Math.round(p * passos) / passos));
}

/** power3.inOut com o pico deslocado para 2/3 da viagem: aceleração longa, freada curta. */
function tardio(p) {
  const meio = 0.67;
  return p < meio ? meio * (p / meio) ** 3 : 1 - (1 - meio) * ((1 - p) / (1 - meio)) ** 3;
}

export default {
  id: '17-overlapping-moving-images',
  nome: 'Atalhos que boiam',
  origem: 'savee-tile-17-overlapping-moving-images',
  familia: 'grade de imagens',
  usos: ['interface', 'post'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    fotos: ['silhuetas__silhuetas-contraluz', 'sacralidade-1', 'arquitetura__casarao-ambar',
      'arquitetura__rio-digital-arquitetura', 'plasma__ingresso-materia', 'sacralidade-5'],
    ligacoes: [LIGACOES[0], LIGACOES[2], LIGACOES[3], LIGACOES[4], LIGACOES[1], LIGACOES[6]],
    cantos: CANTOS,
  },
  css: `
    background: #fff;
    .cartao { position: absolute; left: 0; top: 0; margin: 0; will-change: transform; }
    .cartao .foto { width: 100%; height: 100%; overflow: hidden; border-radius: 1.4cqmin; background: #0b0b0b; }
    .cartao figcaption { position: absolute; left: 0; right: 0; top: 100%; display: flex; justify-content: space-between; gap: 1cqmin;
      padding-top: 0.7cqmin; color: #000; font-family: var(--m-mono); font-size: var(--rotulo); letter-spacing: 0.05em;
      text-transform: uppercase; white-space: nowrap; }
    .cartao.acima figcaption { top: auto; bottom: 100%; padding-top: 0; padding-bottom: 0.7cqmin; }
    .m-cantos .m-canto { mix-blend-mode: normal; color: #000; }   /* no branco os rótulos e o logo do canto vão em preto */
  `,
  monta(palco, c, k) {
    const { gsap } = k;
    const fotos = [c.fotos].flat();
    const ligacoes = [c.ligacoes].flat();
    // lado de referência: a largura num quadro de pé, 80 % da altura num quadro deitado (os cartões não estouram embaixo)
    const lado = Math.min(k.L, k.A * 0.8);
    const cartoes = CARTOES.map((cartao, i) => {
      const w = cartao.w * lado;
      return k.el(`figure.cartao${cartao.legendaAcima ? '.acima' : ''}`, { style: { width: `${w}px`, height: `${w / cartao.razao}px`, zIndex: String(cartao.camada) } },
        k.el('div.foto', {}, k.foto(fotos[i % fotos.length])),
        k.el('figcaption', {}, k.el('span', { texto: ligacoes[i % ligacoes.length] || '' }), k.el('span', { texto: '↗' })));
    });
    palco.append(...cartoes, k.cantos(c.cantos));
    gsap.set(cartoes, { '--rotulo': `${(0.017 * lado).toFixed(2)}px` });

    const posicao = (arranjo) => (i) => ({ x: (ARRANJOS[arranjo][i][0] / 100) * k.L, y: (ARRANJOS[arranjo][i][1] / 100) * k.A });
    const vai = (arranjo, eixo) => (i) => posicao(arranjo)(i)[eixo];

    // instante zero: arranjo A
    cartoes.forEach((cartao, i) => gsap.set(cartao, posicao('A')(i)));

    const tl = k.tl();
    VIAGENS.forEach((v) => {
      const curva = v.ease === 'tardio' ? tardio : gsap.parseEase(v.ease);
      const ease = emDois(curva, v.dur);
      const juntos = v.adiantado ? cartoes.filter((_, i) => i !== v.adiantado.indice) : cartoes;
      const indices = juntos.map((cartao) => cartoes.indexOf(cartao));
      tl.to(juntos, { x: (n) => vai(v.para, 'x')(indices[n]), y: (n) => vai(v.para, 'y')(indices[n]), duration: v.dur, ease }, v.t);
      if (v.adiantado) {
        const i = v.adiantado.indice;
        const fim = v.t + v.dur;
        tl.to(cartoes[i], { ...posicao(v.para)(i), duration: fim - v.adiantado.t, ease: emDois(curva, fim - v.adiantado.t) }, v.adiantado.t);
      }
    });
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
