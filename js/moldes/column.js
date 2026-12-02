// Coluna: o destino e a seta parados no meio do quadro e, no vão entre eles, uma coluna estreita de fotos
// que sobe sem parar, em velocidade constante, como uma esteira. A placa vira "PLATEIA [foto] →".
// Referência: savee-tile-column (30 s de subida linear a ~8,5 % da altura por segundo, laço perfeito).

import { MARCA, SINAIS, FOTOS } from '../conteudo.js';

const DURACAO_DO_LACO = 15;
// proporção altura/largura de cada forma de foto do banco
const PROPORCAO = { r: 1.25, p: 0.66, q: 1 };

export default {
  id: 'column',
  nome: 'Coluna',
  origem: 'savee-tile-column',
  familia: 'grade de imagens',
  usos: ['sinalizacao', 'midia-interna'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: {
    antes: SINAIS[2].destino,
    depois: SINAIS[2].seta,
    cantos: [MARCA.nome, 'Sinalização', MARCA.lugar, MARCA.endereco],
    fotos: ['sacralidade-5', 'materia-luz__vigas-contra-rocha', 'plasma__macro-fluido-perlaceo', 'arquitetura__fita-digital-escadaria', 'sacralidade-banco-1'],
  },
  css: `
    background: #000;
    .frase { position: absolute; left: 0; right: 0; top: 50%; translate: 0 -50%; z-index: 2;
      display: flex; align-items: center; justify-content: center; gap: 2.4cqw; white-space: nowrap; }
    .palavra { font-family: var(--m-titulo); font-weight: 500; letter-spacing: -0.03em;
      line-height: 0.8; color: #fff; }
    .vao { flex: none; height: 1px; }
    .trilho { position: absolute; top: 0; display: flex; flex-direction: column; gap: 2.4cqmin; will-change: transform; }
    .trilho figure { overflow: hidden; border-radius: 2cqmin; background: #111; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const largura = k.paisagem ? 18 : 26; // largura da coluna em cqw
    const antes = k.el('span.palavra', { texto: c.antes });
    const depois = k.el('span.palavra', { texto: c.depois });
    const vao = k.el('div.vao', { style: { width: `${largura}cqw` } });
    const frase = k.el('div.frase', {}, antes, vao, depois);
    // duas voltas iguais da coluna, uma atrás da outra: a subida de uma volta inteira emenda sem costura
    const figuras = [0, 1].flatMap(() => fotos.map((foto) => k.el('figure', {
      style: { width: `${largura}cqw`, height: `${largura * (PROPORCAO[FOTOS[foto]?.forma] ?? 1)}cqw` },
    }, k.foto(foto))));
    const trilho = k.el('div.trilho', {}, figuras);
    palco.append(trilho, frase, k.cantos(c.cantos));

    // a letra cresce até a frase ocupar a largura (como SAVE + IT no vídeo), sem passar de 24 % da altura
    const medida = 10;
    frase.style.fontSize = `${medida}cqw`;
    const larguraDasPalavras = ((antes.offsetWidth + depois.offsetWidth) / k.L) * 100;
    const folga = 96 - largura - 2 * 2.4;
    const corpo = Math.min((medida * folga) / Math.max(larguraDasPalavras, 1), (24 * k.A) / k.L);
    frase.style.fontSize = `${corpo}cqw`;

    // a coluna fica exatamente no vão entre as palavras
    const caixaDoPalco = palco.getBoundingClientRect();
    const caixaDoVao = vao.getBoundingClientRect();
    trilho.style.left = `${((caixaDoVao.left - caixaDoPalco.left) / k.L) * 100}%`;
    const umaVolta = figuras[fotos.length].offsetTop - figuras[0].offsetTop;

    const tl = k.tl();
    // começa com a primeira foto já atravessando a linha da frase
    const partida = -0.12 * k.A;
    k.gsap.set(trilho, { y: partida });
    tl.fromTo(trilho, { y: partida }, { y: partida - umaVolta, duration: DURACAO_DO_LACO, ease: 'none' }, 0);
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
