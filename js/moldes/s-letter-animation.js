// AJUSTE DE 22/11/2026: a peça solta do logo saiu; as fotos ficam com os tamanhos e lugares de antes.
// Inicial: o T do logo (a peça do desenho oficial, não letra de fonte) gigante, preto sobre branco, com seis
// fotos pequenas em volta. Tudo em corte seco, como colagem animada: o quadro troca de diagramação inteira
// (as fotos e a letra mudam de lugar) a cada 1 quadro no começo e a cada 2–4 depois; em 3,5 s as mesmas fotos
// viram tela cheia, folheadas na mesma ordem a cada ~0,2 s, com alguns quadros pretos no meio. O logo inteiro
// assina a colagem (sob a frase) e a parte das fotos (no pé).
// Referência: savee-tile-s-letter-animation (11,33 s, 272 quadros a 24 q/s, nada interpola).

import { FRASES } from '../conteudo.js';

// só o T do logoVivo (peça 0), recortado na caixa dele
const CAIXA_DO_T = '0 0 110.591 139.742';
const QUADROS_POR_SEGUNDO = 24;
const TOTAL_DE_QUADROS = 272;
// as quatro diagramações: deslocamento da letra (% do palco) e a janela [x, y, largura, altura] de cada foto (%)
const DIAGRAMACOES = {
  A: { letra: [0, 0], fotos: [[1, 1, 26, 23], [78, 1, 20, 14], [43, 23, 22, 12], [27, 36, 28, 34], [2, 82, 24, 15], [76, 75, 21, 21]] },
  B: { letra: [0, 4], fotos: [[62, 65, 25, 24], [79, 1, 18, 16], [57, 25, 23, 11], [1, 61, 37, 37], [6, 12, 26, 14], [29, 38, 20, 21]] },
  C: { letra: [0, 0], fotos: [[8, 32, 26, 23], [5, 81, 15, 16], [75, 86, 23, 11], [40, 40, 36, 37], [72, 1, 26, 14], [1, 1, 22, 21]] },
  D: { letra: [3, -3], fotos: [[39, 48, 26, 24], [81, 81, 17, 15], [2, 40, 22, 11], [7, 1, 31, 36], [23, 75, 25, 13], [55, 16, 21, 20]] },
};
// parte da colagem: um quadro por diagramação até o quadro 33, depois os cortes (quadro em que entra)
const FRENESI = 'AABCADCADBADBCADDBCCAADDDBBCCCAADD';
const CORTES_DA_COLAGEM = [[34, 'B'], [37, 'C'], [39, 'A'], [42, 'D'], [46, 'B'], [49, 'C'], [51, 'A'], [55, 'D'], [58, 'B'], [62, 'C'], [65, 'A'], [68, 'D'], [71, 'B'], [74, 'C'], [78, 'A'], [81, 'D']];
const INICIO_DAS_FOTOS = 84;
// parte das fotos em tela cheia: quadro em que cada foto entra (índice da foto; -1 = quadro preto).
// Pretos reduzidos aos três do vídeo que respeitam o limite de piscadas: 7,58 s, 8,88 s e 9,63–9,99 s.
const CORTES_DAS_FOTOS = [
  [84, 0], [89, 1], [94, 2], [99, 3], [104, 4], [108, 5], [114, 0], [118, 1], [122, 2], [128, 3], [133, 4], [138, 5],
  [142, 0], [147, 1], [152, 2], [157, 3], [162, 4], [166, 5], [171, 0], [175, 1], [180, 2], [182, -1], [183, 2],
  [186, 3], [189, 4], [193, 5], [199, 1], [203, 2], [213, -1], [214, 3], [218, 4], [224, 5], [231, -1], [240, 2],
  [246, 3], [250, 4], [256, 5], [261, 0], [266, 1],
];

/** O que está na tela no quadro q: { colagem: 'A'..'D' } ou { foto: índice | -1 }. */
function cena(q) {
  if (q < FRENESI.length) return { colagem: FRENESI[q] };
  if (q < INICIO_DAS_FOTOS) return { colagem: CORTES_DA_COLAGEM.filter(([inicio]) => inicio <= q).pop()[1] };
  return { foto: CORTES_DAS_FOTOS.filter(([inicio]) => inicio <= q).pop()[1] };
}

export default {
  id: 's-letter-animation',
  nome: 'Inicial',
  origem: 'savee-tile-s-letter-animation',
  familia: 'tipografia',
  usos: ['ooh', 'midia-interna', 'story'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    texto: FRASES[6],
    fotos: [
      'materia-luz__limiar-de-luz', 'plasma__macro-fluido-perlaceo', 'arquitetura__casarao-ambar',
      'sacralidade-2', 'materia-luz__vao-das-portas', 'silhuetas__silhuetas-contraluz',
    ],
  },
  css: `
    background: #000;
    .colagem, .cheia { position: absolute; inset: 0; }
    .colagem { background: #fff; }
    --t: min(96cqh, 112cqw);
    .letra { position: absolute; inset: 0; display: grid; place-items: center; color: #000; will-change: transform; }
    .letra .m-logo-vivo { height: var(--t); width: calc(var(--t) * 0.7914); translate: 0 -2%; }
    .janela { position: absolute; z-index: 2; border-radius: 1.6cqmin; overflow: hidden; background: #111; }
    .janela img { position: absolute; inset: 0; }
    .lado { position: absolute; right: 2cqw; top: 50%; translate: 0 -50%; z-index: 1; width: 24cqw;
      display: flex; flex-direction: column; align-items: flex-end; gap: 5cqmin; }
    .texto { margin: 0; text-align: right; color: #000;
      font-family: var(--m-titulo); font-weight: 500; font-size: min(max(2.2cqw, 1.8cqh), 2.4cqw); line-height: 0.95; letter-spacing: -0.01em; }
    .lado .m-logo { height: 2.6cqmin; width: auto; }
    .cheia figure { position: absolute; inset: 0; }
    .cheia figure img { position: absolute; inset: 0; }
    .cheia .m-logo { position: absolute; left: 50%; bottom: 5cqh; translate: -50% 0; z-index: 1; height: 3cqmin; width: auto; }
    /* ajuste de 22/11/2026: sai a peça solta do logo (o logo não se desmonta); as fotos ficam onde estavam */
    .letra { display: none; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const { svg: letraDoLogo, pecas } = k.logoVivo({ viewBox: CAIXA_DO_T });
    pecas.slice(1).forEach((peca) => peca.remove());
    const letra = k.el('div.letra', {}, letraDoLogo);
    const janelas = Array.from({ length: 6 }, (_, i) => k.el('figure.janela', {}, k.foto(fotos[i % fotos.length])));
    const lado = k.el('div.lado', {}, k.el('p.texto', { texto: c.texto }), k.logo('linha', 'preto'));
    const colagem = k.el('div.colagem', {}, letra, janelas, lado);
    const cheias = Array.from({ length: 6 }, (_, i) => k.el('figure', {}, k.foto(fotos[i % fotos.length])));
    const cheia = k.el('div.cheia', {}, cheias, k.logo('linha', 'branco'));
    palco.append(colagem, cheia);

    // cada instante é um quadro da lista: nada interpola, só se troca o que está na tela
    let ultima = '';
    const mostra = (t) => {
      const q = Math.min(TOTAL_DE_QUADROS - 1, Math.floor(t * QUADROS_POR_SEGUNDO + 1e-6));
      const agora = cena(q);
      const chave = JSON.stringify(agora);
      if (chave === ultima) return;
      ultima = chave;
      const naColagem = agora.colagem !== undefined;
      k.gsap.set(colagem, { autoAlpha: naColagem ? 1 : 0 });
      k.gsap.set(cheia, { autoAlpha: naColagem ? 0 : 1 });
      if (naColagem) {
        const { letra: [dx, dy], fotos: janelasDaVez } = DIAGRAMACOES[agora.colagem];
        k.gsap.set(letra, { xPercent: dx, yPercent: dy });
        janelas.forEach((janela, i) => {
          const [x, y, w, h] = janelasDaVez[i];
          k.gsap.set(janela, { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });
        });
      } else {
        cheias.forEach((figura, i) => k.gsap.set(figura, { autoAlpha: i === agora.foto ? 1 : 0 }));
      }
    };
    mostra(0);

    const tl = k.tl();
    const relogio = { t: 0 };
    const duracao = TOTAL_DE_QUADROS / QUADROS_POR_SEGUNDO;
    tl.fromTo(relogio, { t: 0 }, { t: duracao, duration: duracao, ease: 'none', immediateRender: false }, 0);
    tl.eventCallback('onUpdate', () => mostra(tl.time()));
    return tl;
  },
};
