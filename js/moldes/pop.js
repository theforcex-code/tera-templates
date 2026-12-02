// Placa: o destino em letra gigante no alto e a seta embaixo, fixos, brancos em modo diferença; por trás,
// uma coluna de fotos de largura total sobe devagar e sem parar, e a cor das letras muda com a foto.
// Cada foto leva o logo no canto e o lugar no outro, e sobe junto com eles.
// Referência: savee-tile-pop (12,5 % da altura por segundo, uma foto a cada 6,25 s, laço perfeito).

import { MARCA, SINAIS } from '../conteudo.js';

const VELOCIDADE = 12.5;      // % da altura do palco por segundo, constante
const PASSO = 78.125;         // altura de cada foto com a divisória, em % da altura (6,25 s por foto)
const MINIMO_DE_PAINEIS = 3;  // 3 painéis de 78 % cobrem o quadro inteiro sem buraco em qualquer instante
const PALAVRA_MAXIMA = 0.5;   // a palavra mais larga ocupa no máximo metade da largura
const BRILHO_DAS_FOTOS = 0.6; // as letras em diferença precisam de foto escura por trás para ler

export default {
  id: 'pop',
  nome: 'Placa',
  origem: 'savee-tile-pop',
  familia: 'carrossel',
  usos: ['sinalizacao', 'midia-interna', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    destino: SINAIS[0].destino,
    seta: SINAIS[0].seta,
    legendas: [MARCA.lugar],
    fotos: ['sacralidade-2', 'materia-luz__limiar-de-luz'],
  },
  css: `
    background: #000;
    .coluna { position: absolute; inset: 0; }
    .painel { position: absolute; left: 0; top: 0; width: 100%; height: ${PASSO}cqh; padding-top: 1.4cqmin; will-change: transform; }
    /* ajuste de 22/11/2026: sai o fio entre as fotos; a palavra fica menor e inteira (a letra invertida fica) */
    .painel figure { position: relative; height: 100%; border-radius: 2cqmin; overflow: hidden; background: #111; }
    /* fotos um pouco mais escuras: em modo diferença, o branco sobre meio-tom (o concreto cinza) virava cinza sobre cinza */
    .painel figure > img:first-child { position: absolute; inset: 0; filter: brightness(${BRILHO_DAS_FOTOS}); }
    .painel .m-logo.selo { position: absolute; left: 3cqmin; top: 3cqmin; height: 2.4cqmin; width: auto; }
    .credito { position: absolute; right: 3cqmin; top: 3cqmin; font-family: var(--m-mono); font-size: max(1.6cqw, 1.3cqh); letter-spacing: 0.06em; text-transform: uppercase; color: #fff; }
    .palavra { position: absolute; left: 0; right: 0; z-index: 5; text-align: center; white-space: nowrap; color: #fff; mix-blend-mode: difference;
      font-family: var(--m-titulo); font-weight: 500; line-height: 0.9; letter-spacing: -0.03em; }
    .alto { top: 9cqh; }
    .baixo { bottom: 7cqh; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const legendas = [c.legendas].flat();
    // painéis em número múltiplo das fotos: a coluna repete a cada volta das fotos e o laço fecha
    const quantos = fotos.length * Math.ceil(MINIMO_DE_PAINEIS / fotos.length);
    const paineis = Array.from({ length: quantos }, (_, i) => k.el('div.painel', {},
      k.el('figure', {}, k.foto(fotos[i % fotos.length]), k.logo('linha', 'branco', { class: 'm-logo selo' }),
        k.el('span.credito', { texto: legendas[i % legendas.length] }))));
    const coluna = k.el('div.coluna', {}, paineis);
    const alto = k.el('div.palavra.alto', {}, k.el('span', { texto: c.destino }));
    const baixo = k.el('div.palavra.baixo', {}, k.el('span', { texto: c.seta }));
    palco.append(coluna, alto, baixo);

    // as duas palavras com o mesmo corpo: o maior que couber (no vídeo, a altura das maiúsculas é ~15 % do quadro)
    const corpoBase = 100;
    [alto, baixo].forEach((p) => { p.style.fontSize = `${corpoBase}px`; });
    const maisLarga = Math.max(...[alto, baixo].map((p) => p.firstChild.getBoundingClientRect().width));
    const corpo = Math.min(corpoBase * ((PALAVRA_MAXIMA * k.L) / maisLarga), 0.11 * k.A);
    [alto, baixo].forEach((p) => { p.style.fontSize = `${corpo}px`; });

    // cada painel dá a volta na coluna; a divisória da 2ª foto começa no meio do quadro, como no vídeo
    const passo = (PASSO / 100) * k.A;
    const volta = k.gsap.utils.wrap(-passo, -passo + quantos * passo);
    const inicio = 0.5 * k.A - passo;
    const estado = { y: 0 };
    const layout = () => paineis.forEach((p, i) => k.gsap.set(p, { y: volta(inicio + i * passo - estado.y) }));
    layout();

    const tl = k.tl();
    const duracao = (fotos.length * PASSO) / VELOCIDADE;
    tl.fromTo(estado, { y: 0 }, { y: fotos.length * passo, duration: duracao, ease: 'none', immediateRender: false }, 0);
    tl.eventCallback('onUpdate', layout);
    return tl;
  },
};
