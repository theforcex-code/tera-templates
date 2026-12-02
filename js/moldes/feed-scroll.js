// Feed: três colunas de cartões (fotos e peças de interface do site da TÉRA) rolam para cima sem parar, em
// velocidade constante, e o que sai pelo topo volta por baixo. A palavra fica fixa no meio e inverte as
// cores do que passa por baixo. Alguns cartões têm vida própria: relógio girando, logo com tremor.
// Referência: savee-tile-feed-scroll (12 s, ≈180 % da altura do quadro por laço, linear, laço fechado).

import { HORAS, LIGACOES, PROGRAMA } from '../conteudo.js';

const DURACAO_DO_LACO = 12;
const PERCURSO = 1.8; // quanto cada coluna sobe por laço, em alturas de palco
const MARGEM_DE_CIMA = 0.5; // cartão que sai pelo topo só volta por baixo depois de sumir de vez
const VAO = 0.01; // vão entre colunas e entre cartões, em larguras de palco
const TREMOR = { cada: 0.5, dura: 2 / 24, desvio: 7 };

// colunas: cada cartão com um peso de altura (as alturas são escaladas para a coluna medir o percurso)
const COLUNAS = [
  [['foto', 0, 0.3], ['relogio', null, 0.24], ['foto', 1, 0.4], ['botao', 0, 0.12], ['foto', 2, 0.26], ['foto', 3, 0.22]],
  [['foto', 4, 0.42], ['foto', 5, 0.36], ['botao', 1, 0.12], ['foto', 6, 0.3], ['foto', 7, 0.34]],
  [['foto', 8, 0.2], ['marca', null, 0.16], ['foto', 9, 0.22], ['cartaz', null, 0.36], ['botao', 2, 0.12], ['foto', 10, 0.4], ['foto', 11, 0.24]],
];
// no palco deitado entram mais duas colunas, refeitas com os mesmos cartões em outra ordem
const COLUNAS_DEITADAS = [...COLUNAS, [...COLUNAS[1]].reverse(), [...COLUNAS[0]].reverse()];

export default {
  id: 'feed-scroll',
  nome: 'Feed',
  origem: 'savee-tile-feed-scroll',
  familia: 'grade de imagens',
  usos: ['interface', 'midia-interna'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    palavra: LIGACOES[0],
    botoes: [LIGACOES[1], LIGACOES[2], LIGACOES[3]],
    hora: HORAS[2],
    programa: PROGRAMA.slice(0, 3),
    fotos: [
      'plasma__macro-fluido-perlaceo', 'sacralidade-1', 'granular__pointcloud-granular', 'materia-luz__vao-das-portas',
      'sacralidade-banco-1', 'plasma__plasma-rocha-macro', 'arquitetura__casarao-ambar', 'mata__botanica-iridescente',
      'ineditismo-banco-1', 'silhuetas__silhuetas-contraluz', 'materia-luz__limiar-de-luz', 'plasma__tubos-organicos-mata',
    ],
  },
  css: `
    background: #111;
    .cartao { position: absolute; left: 0; top: 0; overflow: hidden; border-radius: 1.4cqmin; will-change: transform; }
    .botao { display: flex; align-items: flex-end; justify-content: space-between; padding: 1.8cqmin;
      font-family: var(--m-titulo); font-weight: 500; font-size: max(2.4cqw, 1.7cqh); letter-spacing: -0.01em; }
    .botao.claro { background: #fff; color: #000; }
    .botao.escuro { background: #000; color: #fff; box-shadow: inset 0 0 0 0.2cqmin #fff; }
    .relogio { background: #fff; display: grid; place-items: center; }
    .relogio .mostrador { position: relative; width: 70%; aspect-ratio: 1; border-radius: 50%; box-shadow: inset 0 0 0 0.25cqmin #000; }
    .relogio .ponteiro { position: absolute; left: calc(50% - 0.3cqmin); bottom: 50%; width: 0.6cqmin; height: 40%; background: #000;
      border-radius: 0.3cqmin; transform-origin: 50% 100%; }
    .relogio .curto { height: 26%; }
    .relogio .hora { position: absolute; left: 1.6cqmin; bottom: 1.4cqmin; font-family: var(--m-mono); font-size: max(1.5cqw, 1.1cqh); color: #000; }
    .marca { background: #000; display: grid; place-items: center; }
    .marca .m-logo { width: 62%; }
    .cartaz { background: #000; padding: 1.8cqmin; display: flex; flex-direction: column; justify-content: space-between;
      font-family: var(--m-mono); font-size: max(1.35cqw, 1cqh); letter-spacing: 0.04em; text-transform: uppercase; color: #fff; line-height: 1.35; }
    .cartaz b { display: block; font-family: var(--m-titulo); font-weight: 500; font-size: 1.5em; letter-spacing: -0.01em; }
    .palavra { position: absolute; inset: 0; z-index: 10; display: grid; place-items: center; pointer-events: none;
      font-family: var(--m-titulo); font-weight: 500; font-size: min(7.6cqw, 7cqh); letter-spacing: -0.035em;
      color: #fff; mix-blend-mode: difference; }
    /* ajuste de 22/11/2026 */
    .relogio .mostrador { border-radius: 0; box-shadow: none; }
    .relogio .ponteiro { border-radius: 0; }
  `,
  monta(palco, c, k) {
    const colunas = k.paisagem ? COLUNAS_DEITADAS : COLUNAS;
    const vao = VAO * k.L;
    const largura = (k.L - vao * (colunas.length + 1)) / colunas.length;
    const periodo = PERCURSO * k.A;
    const tl = k.tl();
    const animados = { ponteiros: [], logos: [] };

    const fazCartao = ([tipo, qual]) => {
      if (tipo === 'foto') return k.el('div.cartao', {}, k.foto(c.fotos[qual % c.fotos.length]));
      if (tipo === 'botao') return k.el(`div.cartao.botao.${qual % 2 ? 'escuro' : 'claro'}`, {}, k.el('span', { texto: c.botoes[qual % c.botoes.length] }), k.el('span', { texto: '→' }));
      if (tipo === 'relogio') {
        const longo = k.el('i.ponteiro');
        const curto = k.el('i.ponteiro.curto');
        animados.ponteiros.push([longo, curto]);
        return k.el('div.cartao.relogio', {}, k.el('div.mostrador', {}, curto, longo), k.el('span.hora', { texto: c.hora }));
      }
      if (tipo === 'marca') {
        const logo = k.logo('marca', 'branco');
        animados.logos.push(logo);
        return k.el('div.cartao.marca', {}, logo);
      }
      return k.el('div.cartao.cartaz', {}, c.programa.map((p) => k.el('span', {}, k.el('b', { texto: p.o_que }), p.quando)));
    };

    // cada cartão guarda a sua altura de base na coluna; a rolagem é a mesma para todos
    const cartoes = colunas.flatMap((coluna, n) => {
      const pesos = coluna.reduce((soma, [, , peso]) => soma + peso, 0);
      const util = periodo - vao * coluna.length;
      let topo = vao;
      return coluna.map((def) => {
        const altura = (def[2] / pesos) * util;
        const no = fazCartao(def);
        Object.assign(no.style, { width: `${largura}px`, height: `${altura}px` });
        const cartao = { no, x: vao + n * (largura + vao), base: topo };
        topo += altura + vao;
        return cartao;
      });
    });
    palco.append(...cartoes.map((x) => x.no), k.el('div.palavra', { texto: c.palavra }));

    const dobra = k.gsap.utils.wrap(-MARGEM_DE_CIMA * k.A, periodo - MARGEM_DE_CIMA * k.A);
    const rolagem = { y: 0 };
    const posiciona = () => cartoes.forEach(({ no, x, base }) => k.gsap.set(no, { x, y: dobra(base - rolagem.y) }));
    posiciona();
    tl.to(rolagem, { y: periodo, duration: DURACAO_DO_LACO, ease: 'none' }, 0);
    tl.eventCallback('onUpdate', posiciona);

    // vida própria dos cartões: o relógio dá voltas inteiras no laço e o logo treme a cada meio segundo
    animados.ponteiros.forEach(([longo, curto]) => {
      tl.fromTo(longo, { rotation: 0 }, { rotation: 720, duration: DURACAO_DO_LACO, ease: 'none', immediateRender: false }, 0);
      // o curto também fecha volta inteira (com 60° ele saltava para trás na emenda, com o relógio à vista)
      tl.fromTo(curto, { rotation: 0 }, { rotation: 360, duration: DURACAO_DO_LACO, ease: 'none', immediateRender: false }, 0);
    });
    const tremores = Math.floor(DURACAO_DO_LACO / TREMOR.cada);
    for (let i = 0; i < tremores; i += 1) {
      const t = 0.25 + i * TREMOR.cada;
      // o logo só desliza de lado: inclinação deformaria a marca
      tl.set(animados.logos, { xPercent: i % 2 ? -TREMOR.desvio : TREMOR.desvio }, t);
      tl.set(animados.logos, { xPercent: 0 }, t + TREMOR.dura);
    }
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
