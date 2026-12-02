// Grade viva (programação): título fixo no centro sobre um fundo de índice miúdo; a cada batida as cinco imagens em volta
// trocam de lugar deslizando rápido e o título dá um golpe de 2 quadros (gira 90°, se parte, cresce) e volta.
// Referência: savee-tile-dynamic-grid (abertura a cada 0,5 s, rajada em 3,0–4,75 s com um quadro vazio,
// depois metrônomo de 1 s em x,50; o arranjo volta ao inicial no fim). Laço de 16 s (o vídeo tem 16,25 s).

import { PROGRAMA } from '../conteudo.js';

const DURACAO_DO_LACO = 16;
const LINHAS_DO_INDICE = 40;

// tamanho de cada imagem: largura em fração do lado menor do palco e proporção (largura / altura)
const IMAGENS = {
  abstrato: { largura: 0.35, proporcao: 1.75 },
  poltrona: { largura: 0.27, proporcao: 0.85 },
  piscina: { largura: 0.11, proporcao: 1 },
  monolito: { largura: 0.28, proporcao: 0.82 },
  cubo: { largura: 0.26, proporcao: 0.95 },
};

// arranjos em volta do título: canto superior esquerdo de cada imagem, em % do palco
const ARRANJOS = [
  { abstrato: [13, 10], poltrona: [70, 3], piscina: [3, 32], monolito: [3, 70], cubo: [62, 70] },
  { poltrona: [13, 2], cubo: [62, 3], piscina: [84, 33], abstrato: [3, 73], monolito: [67, 70] },
  { cubo: [30, 4], monolito: [68, 2], poltrona: [4, 69], abstrato: [60, 76], piscina: [86, 63] },
  { monolito: [4, 3], abstrato: [58, 8], cubo: [5, 72], poltrona: [40, 70], piscina: [85, 72] },
  { poltrona: [14, 1], abstrato: [56, 5], piscina: [4, 31], cubo: [24, 72], monolito: [70, 68] },
  { cubo: [5, 4], monolito: [66, 3], piscina: [6, 64], abstrato: [34, 79], poltrona: [72, 70] },
  { poltrona: [4, 2], abstrato: [44, 7], piscina: [88, 30], monolito: [8, 69], cubo: [64, 73] },
  { cubo: [4, 7], monolito: [40, 1], abstrato: [62, 20], piscina: [5, 66], poltrona: [70, 70] },
];
const MEIO = { abstrato: [32, 42], poltrona: [36, 36], piscina: [44, 46], monolito: [40, 38], cubo: [38, 44] };

// trocas de arranjo: [instante, arranjo, duração]; power3.out, todas as imagens juntas
const TROCAS = [
  [0.46, 1, 0.35], [0.96, 2, 0.35], [1.46, 3, 0.35], [1.96, 4, 0.35],
  [2.96, 5, 0.22], [3.21, 6, 0.22], [3.5, 7, 0.2], [3.75, 0, 0.17], [4.46, 1, 0.3],
  [5.46, 2, 0.35], [6.46, 3, 0.35], [7.46, 4, 0.35], [8.46, 5, 0.35], [9.46, 6, 0.35], [10.46, 7, 0.35],
  [11.46, 1, 0.35], [12.46, 3, 0.35], [13.46, 5, 0.35], [14.46, 2, 0.35], [15.26, 6, 0.3],
  [15.4, 'meio', 0.2], [15.62, 0, 0.38],
];

// golpes do título: [início, fim, pose]. Dois quadros (0,09 s) no regime estável; encadeados na rajada.
const GOLPES = [
  [1.0, 1.09, 'partido'], [1.48, 1.57, 'girado'], [1.98, 2.07, 'grande'],
  [2.96, 3.25, 'girado'], [3.25, 3.46, 'grande'], [3.46, 3.54, 'vazio'], [3.54, 3.75, 'giradoMaior'], [3.75, 3.92, 'partido'],
  [4.46, 4.58, 'giradoMaior'], [4.58, 4.75, 'partido'],
  [5.48, 5.57, 'girado'], [6.48, 6.57, 'partidoLeve'], [7.48, 7.57, 'partidoLeve'], [8.48, 8.57, 'cruzado'], [9.48, 9.57, 'canto'],
  [10.48, 10.57, 'girado'], [11.48, 11.57, 'girado'], [12.48, 12.57, 'partido'], [13.48, 13.57, 'partido'], [14.48, 14.57, 'cruzado'],
];

const NORMAL = { x: 0, y: 0, scale: 1, rotation: 0 };

/** Valores de cada pose para o bloco e as duas linhas, em px do palco. */
function poses(L, A) {
  return {
    girado: { bloco: { rotation: 90, scale: 1.55 } },
    giradoMaior: { bloco: { rotation: 90, scale: 1.95 } },
    grande: { bloco: { scale: 1.35, x: 0.1 * L } },
    partido: { um: { y: -0.33 * A, scale: 1.9 }, dois: { y: 0.33 * A, scale: 1.9 } },
    partidoLeve: { um: { y: -0.36 * A }, dois: { y: 0.36 * A } },
    cruzado: { um: { x: 0.28 * L, y: -0.08 * A, scale: 1.2 }, dois: { x: -0.22 * L, scale: 1.2 } },
    canto: { um: { x: -0.22 * L, y: -0.4 * A }, dois: { x: 0.1 * L, y: 0.38 * A } },
    vazio: {},
  };
}

/** Linhas do índice miúdo do fundo: a programação repetida até cobrir o palco, numerada. */
function indice(c) {
  return Array.from({ length: LINHAS_DO_INDICE }, (_, i) => {
    const sessao = c.programa[i % c.programa.length];
    return [sessao.quando, sessao.o_que, sessao.onde, String(i + 1).padStart(2, '0')];
  });
}

export default {
  id: 'dynamic-grid',
  nome: 'Em cartaz',
  origem: 'savee-tile-dynamic-grid',
  familia: 'grade de imagens',
  usos: ['midia-interna', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    linhas: ['Em', 'cartaz'],
    fotos: {
      abstrato: 'plasma__materia-plasma-hero',
      poltrona: 'sacralidade-4',
      piscina: 'granular__pointcloud-granular',
      monolito: 'materia-luz__limiar-de-luz',
      cubo: 'arquitetura__casarao-ambar',
    },
    programa: PROGRAMA,
  },
  css: `
    background: #0b0b0b;
    .indice { position: absolute; inset: 0; display: flex; flex-direction: column; }
    .indice .linha { flex: 1; display: flex; justify-content: space-between; align-items: center; padding: 0 1.6cqw;
      border-bottom: 0.14cqmin solid #1a1a1a; font-family: var(--m-mono); font-size: max(1.05cqw, 0.8cqh);
      letter-spacing: 0.04em; text-transform: uppercase; white-space: nowrap; color: #fff; }
    .indice .linha span { width: 24%; overflow: hidden; }
    .indice .linha span:nth-child(2n) { text-align: center; }
    .indice .linha span:last-child { width: 4%; text-align: right; }
    .imagem { position: absolute; left: 0; top: 0; overflow: hidden; border-radius: 1.4cqmin; will-change: transform; }
    .titulo { position: absolute; inset: 0; z-index: 5; display: grid; place-items: center; pointer-events: none; }
    .bloco { text-align: center; will-change: transform; }
    .bloco span { display: block; font-family: var(--m-titulo); font-weight: 500; font-size: min(21cqw, 16.5cqh);
      line-height: 0.84; letter-spacing: -0.045em; color: #fff; will-change: transform; }
    .assinatura { position: absolute; right: 0; bottom: 0; z-index: 6; padding: 2.6cqmin 2.8cqmin; background: #0b0b0b;
      border-top-left-radius: 1.4cqmin; }
    .assinatura .m-logo { display: block; width: auto; height: 3cqmin; }
  `,
  monta(palco, c, k) {
    const menor = Math.min(k.L, k.A);
    const fundo = k.el('div.indice', {}, indice(c).map((celulas) => k.el('div.linha', {}, celulas.map((t) => k.el('span', { texto: t })))));
    const imagens = Object.entries(IMAGENS).map(([chave, def]) => {
      const largura = def.largura * menor;
      return { chave, no: k.el('div.imagem', { style: { width: `${largura}px`, height: `${largura / def.proporcao}px` } }, k.foto(c.fotos[chave])) };
    });
    const [um, dois] = c.linhas.map((t) => k.el('span', { texto: t }));
    const bloco = k.el('div.bloco', {}, um, dois);
    // assinatura: o logo oficial num respiro escuro no canto, por cima do índice
    palco.append(fundo, ...imagens.map((x) => x.no), k.el('div.titulo', {}, bloco), k.el('div.assinatura', {}, k.logo('linha', 'branco')));

    const lugar = (arranjo, chave) => {
      const [esq, topo] = (arranjo === 'meio' ? MEIO : ARRANJOS[arranjo])[chave];
      return { x: (esq / 100) * k.L, y: (topo / 100) * k.A };
    };
    const tl = k.tl();
    imagens.forEach(({ chave, no }) => k.gsap.set(no, { ...lugar(0, chave), autoAlpha: 1 }));
    k.gsap.set([bloco, um, dois], { ...NORMAL, autoAlpha: 1 });

    // as imagens trocam de lugar todas juntas, com freada forte
    TROCAS.forEach(([instante, arranjo, duracao]) => {
      imagens.forEach(({ chave, no }) => tl.to(no, { ...lugar(arranjo, chave), duration: duracao, ease: 'power3.out' }, instante));
    });

    // o golpe do título é corte seco: pose posta num instante, normal de volta no outro
    const POSES = poses(k.L, k.A);
    const nos = imagens.map((x) => x.no);
    GOLPES.forEach(([inicio, fim, nome]) => {
      const pose = POSES[nome];
      if (nome === 'vazio') {
        tl.set([bloco, ...nos], { autoAlpha: 0 }, inicio);
        tl.set([bloco, ...nos], { autoAlpha: 1 }, fim);
        return;
      }
      tl.set(bloco, { ...NORMAL, ...pose.bloco }, inicio);
      tl.set(um, { ...NORMAL, ...pose.um }, inicio);
      tl.set(dois, { ...NORMAL, ...pose.dois }, inicio);
      tl.set([bloco, um, dois], NORMAL, fim);
    });
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
