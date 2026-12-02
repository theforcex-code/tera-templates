// Elétrico (abertura de site): cinco fotos de tela cheia se alternam em ritmo de clipe (trechos parados cortados por rajadas
// de 2–3 quadros por imagem, com um quadro de dupla exposição entre elas), flashes de negativo, um quadro
// preto e zooms por corte, sob uma moldura fixa de texto editorial miúdo que às vezes se espelha de lado.
// Referência: savee-tile-electric (14,96 s; rajadas em 0,37 / 3,58 / 4,50 / 7,50 / 11,25; negativos em
// 6,04 / 6,88 / 8,33; preto em 9,50–9,83; dissolve final em 14,46).

import { FRASES, LIGACOES, MARCA } from '../conteudo.js';

const DURACAO_DO_LACO = 14.96;
const QUADRO = 1 / 24;
const [MULHER, BRILHOS, PERFIL, MAO, ONDA] = [0, 1, 2, 3, 4];
const NEGATIVO = 'invert(1) brightness(0.72)';
const NEGATIVO_GIRADO = 'invert(1) hue-rotate(180deg) brightness(0.72)';

// cortes: [instante, foto principal, opções]. fantasma = outra foto por cima, translúcida (dupla exposição).
// Em rajada, cada troca começa com um quadro de mistura entre a foto que sai e a que entra.
const CORTES = [
  [0, MULHER, { fantasma: BRILHOS, forca: 0.3 }],
  ...rajada([[0.31, BRILHOS], [0.41, ONDA], [0.48, PERFIL], [0.56, MAO], [0.77, PERFIL], [0.85, ONDA], [0.93, BRILHOS], [0.98, MULHER]]),
  [1.08, MULHER, { escala: 1.15 }],
  [2.0, BRILHOS],
  [2.25, ONDA, { fantasma: BRILHOS, forca: 0.4 }],
  [2.38, ONDA],
  [3.13, MULHER],
  ...rajada([[3.58, PERFIL], [3.75, ONDA], [3.92, MULHER]], ONDA),
  [4.08, MULHER, { fantasma: BRILHOS, forca: 0.3 }],
  [4.33, MULHER],
  ...rajada([[4.5, PERFIL], [4.63, ONDA], [4.75, BRILHOS], [4.92, PERFIL]], MULHER),
  // flash de negativo no perfil: mistura, negativo, negativo de matiz girado, negativo, normal
  [6.04, PERFIL, { filtro: 'invert(0.5) brightness(0.86)' }],
  [6.08, PERFIL, { filtro: NEGATIVO }],
  [6.17, PERFIL, { filtro: NEGATIVO_GIRADO }],
  [6.21, PERFIL, { filtro: NEGATIVO }],
  [6.25, PERFIL],
  [6.88, PERFIL, { filtro: NEGATIVO_GIRADO }],
  [6.92, PERFIL],
  ...rajada([[7.5, MAO], [7.63, MULHER], [7.75, BRILHOS], [7.88, ONDA], [8.0, MAO]], PERFIL),
  [8.33, MAO, { filtro: NEGATIVO }],
  [8.46, MAO, { filtro: NEGATIVO_GIRADO }],
  [8.62, MAO],
  [9.0, MULHER],
  [9.1, MULHER, { fantasma: ONDA, forca: 0.45 }],
  [9.25, MULHER],
  [9.5, null], // quadro preto: só a moldura de texto e o anel
  [9.83, ONDA],
  [10.0, BRILHOS],
  [10.25, BRILHOS, { escala: 1.12 }],
  [10.38, BRILHOS, { escala: 1.2 }],
  [10.92, MULHER, { fantasma: PERFIL, forca: 0.3 }],
  [11.25, ONDA, { escala: 1.4 }],
  [11.42, MAO],
  [11.58, PERFIL, { fantasma: MULHER, forca: 0.5 }],
  [11.75, MULHER, { escala: 1.2 }],
  [12.96, ONDA, { escala: 1.6 }],
  [13.04, ONDA, { escala: 1.3 }],
  [13.13, ONDA],
  [14.0, PERFIL],
];

// a moldura de texto troca de lado nestes trechos
const ESPELHOS = [[0.98, 1.25], [4.92, 7.45]];
const FANTASMA_DO_TEXTO = [6.25, 7.45];
const DISSOLVE = { inicio: 14.46, duracao: 0.29 };

/** Rajada: cada foto entra com um quadro misturada à anterior e depois fica sozinha. */
function rajada(passos, antes = MULHER) {
  return passos.flatMap(([instante, foto], i) => {
    const anterior = i === 0 ? antes : passos[i - 1][1];
    return [[instante, foto, { fantasma: anterior, forca: 0.5 }], [instante + QUADRO, foto]];
  });
}

/** Estado completo das cinco camadas de foto num corte: quem aparece, por cima, com que escala e filtro. */
function camadas(principal, { fantasma = null, forca = 0, escala = 1, filtro = 'none' } = {}) {
  return {
    autoAlpha: (i) => (i === principal ? 1 : i === fantasma ? forca : 0),
    zIndex: (i) => (i === fantasma ? 2 : i === principal ? 1 : 0),
    scale: (i) => (i === principal ? escala : 1),
    filter: (i) => (i === principal ? filtro : 'none'),
  };
}

export default {
  id: 'electric',
  nome: 'Elétrico',
  origem: 'savee-tile-electric',
  familia: 'outro',
  usos: ['interface', 'story'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    fotos: ['materia-luz__limiar-de-luz', 'granular__subsolo-vagalumes', 'silhuetas__silhuetas-contraluz', 'materia-luz__vigas-contra-rocha', 'plasma__materia-plasma-hero'],
    lista: LIGACOES.slice(0, 5),
    paragrafo: [FRASES[0], FRASES[6], FRASES[5], FRASES[7]],
    topo: [[MARCA.lugar], [MARCA.endereco, MARCA.cidade]],
    meio: ['Subsolo', 'Luz'],
    base: ['Matéria', 'Terra', 'Luz', MARCA.perfil],
  },
  css: `
    background: #000;
    .foto { position: absolute; inset: 0; overflow: hidden; }
    .foto img { will-change: transform; }
    .anel { position: absolute; left: 50%; top: 50%; width: 62cqmin; aspect-ratio: 1; translate: -50% -50%; z-index: 9;
      border: 0.18cqmin solid rgba(255,255,255,0.22); border-radius: 50%; pointer-events: none; }
    .texto { position: absolute; z-index: 10; font-family: var(--m-titulo); font-weight: 500;
      font-size: max(2.3cqw, 1.75cqh); line-height: 1.12; letter-spacing: 0.005em; color: #fff; white-space: nowrap; }
    .texto span { display: block; }
    .lista { left: 3cqw; top: 18cqh; text-align: left; }
    .paragrafo { right: 3cqw; top: 70cqh; text-align: right; }
    .rotulo { position: absolute; z-index: 10; font-family: var(--m-mono); font-size: max(1.3cqw, 1cqh); letter-spacing: 0.06em;
      line-height: 1.4; text-transform: uppercase; color: #fff; white-space: nowrap; }
    .rotulo span { display: block; }
    .topo-0 { left: 3cqw; top: 3cqmin; }
    .topo-0 .m-logo { display: block; width: auto; height: 3.6cqmin; margin-bottom: 2.8cqmin; }
    .topo-1 { right: 3cqw; top: 2cqh; text-align: right; }
    .meio-0 { left: 3cqw; top: 47cqh; }
    .meio-1 { right: 3cqw; top: 47cqh; }
    .base { position: absolute; left: 3cqw; right: 3cqw; bottom: 2cqh; z-index: 10; display: flex; justify-content: space-between;
      font-family: var(--m-mono); font-size: max(1.3cqw, 1cqh); letter-spacing: 0.06em; text-transform: uppercase; color: #fff; white-space: nowrap; }
    /* ajuste de 22/11/2026 */
    .anel { display: none; }
    .texto { font-size: max(3.3cqw, 2.5cqh); line-height: 1.14; }
    .rotulo, .base { font-size: max(1.9cqw, 1.45cqh); }
    @container (aspect-ratio > 1.2) { .texto { font-size: 2.1cqw; } .rotulo, .base { font-size: 1.3cqw; } }
  `,
  monta(palco, c, k) {
    const fotos = c.fotos.map((f) => k.el('figure.foto', {}, k.foto(f)));
    const linhas = (lista) => lista.map((t) => k.el('span', { texto: t }));
    const lista = k.el('div.texto.lista', {}, linhas(c.lista));
    const paragrafo = k.el('div.texto.paragrafo', {}, linhas(c.paragrafo));
    const eco = k.el('div.texto.paragrafo', {}, linhas(c.paragrafo));
    palco.append(
      ...fotos,
      k.el('div.anel'),
      lista, paragrafo, eco,
      // a assinatura: o logo oficial abre o bloco do alto à esquerda
      ...c.topo.map((bloco, i) => k.el(`div.rotulo.topo-${i}`, {}, i === 0 ? [k.logo('marca', 'branco'), ...linhas(bloco)] : linhas(bloco))),
      ...c.meio.map((t, i) => k.el(`div.rotulo.meio-${i}`, { texto: t })),
      k.el('div.base', {}, linhas(c.base)),
    );

    const tl = k.tl();
    const [, primeiro, opcoes] = CORTES[0];
    k.gsap.set(fotos, { transformOrigin: '50% 50%', ...camadas(primeiro, opcoes) });
    k.gsap.set(eco, { autoAlpha: 0, x: 0.004 * k.L, y: 0.003 * k.A });

    CORTES.slice(1).forEach(([instante, principal, extra]) => tl.set(fotos, camadas(principal, extra), instante));

    // dissolve final: a mulher volta por cima do perfil e fica até o fim do laço
    tl.set(fotos, camadas(PERFIL, { fantasma: MULHER, forca: 0 }), DISSOLVE.inicio);
    tl.fromTo(fotos[MULHER], { autoAlpha: 0 }, { autoAlpha: 1, duration: DISSOLVE.duracao, ease: 'power1.inOut', immediateRender: false }, DISSOLVE.inicio);

    // espelho da moldura: a lista vai para a direita e o parágrafo para a esquerda, em corte seco
    ESPELHOS.forEach(([inicio, fim]) => {
      tl.set(lista, { left: 'auto', right: '3cqw', textAlign: 'right' }, inicio);
      tl.set([paragrafo, eco], { right: 'auto', left: '3cqw', textAlign: 'left' }, inicio);
      tl.set(lista, { left: '3cqw', right: 'auto', textAlign: 'left' }, fim);
      tl.set([paragrafo, eco], { right: '3cqw', left: 'auto', textAlign: 'right' }, fim);
    });
    tl.set(eco, { autoAlpha: 0.5 }, FANTASMA_DO_TEXTO[0]);
    tl.set(eco, { autoAlpha: 0 }, FANTASMA_DO_TEXTO[1]);

    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
