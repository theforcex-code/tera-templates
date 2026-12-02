// Interferência: cinco fotos em tela cheia que trocam por corte seco, com rajadas curtas feitas só de cortes
// (preto, uma janela reta com outra foto, uma miniatura em cinza). Por cima, parada, a programação da semana em
// texto limpo: o dia em destaque e as linhas da grade, sem faixa correndo, sem letra vazada, sem fios.
// Referência: savee-tile-glitchy (22,29 s; aqui os primeiros 14 s). Refeito em 22/11/2026: saíram as duas faixas
// do dia em negrito gigante, a letra vazada, as letras recortadas, a troca de cor e o tremor ("fogem da
// identidade", direção). Estrobo contido: nenhum trecho passa de 3 inversões fortes por segundo.

import { PROGRAMA } from '../conteudo.js';

const QUADROS_POR_SEGUNDO = 24;
const DURACAO_DO_LACO = 14;
const [A, B, C, D, E] = [0, 1, 2, 3, 4]; // as cinco fotos, na ordem da ficha

// a linha do tempo inteira, quadro a quadro (24 q/s). base = foto da cena; f = foto só neste estado;
// p = quadro preto; m = miniatura [foto, largura %, x %, y %, cinza]; r = janela [foto, x %, y %, largura %, altura %]
const SEQUENCIA = [
  [0, { base: D }], [1, { f: A }], [2, { f: C }], [3, { f: E }], [4, { f: B }],
  [6, { p: 1 }], [13, { p: 1, m: [B, 45, 4, 6, 1] }],
  [15, { base: A }],
  [36, { r: [A, 6, 55, 100, 45] }], [38, {}],
  [54, { p: 1 }],
  [58, { base: D, r: [D, 25, 28, 50, 45] }], [59, { r: [D, 4, 6, 50, 45] }], [61, { r: [D, 46, 50, 50, 45] }],
  [62, { r: [D, 46, 6, 50, 45] }], [64, {}],
  [72, { p: 1 }], [73, {}], [78, { p: 1 }], [79, {}],
  [102, { p: 1 }], [104, { p: 1, m: [D, 45, 27.5, 30, 1] }], [106, { p: 1 }],
  [110, { p: 1, m: [C, 50, 25, 25, 0] }], [112, { p: 1, m: [C, 65, 17.5, 17.5, 0] }],
  [114, { base: C }],
  [117, { r: [D, 4, 6, 55, 50] }], [118, { r: [C, 50, 55, 46, 40] }], [119, { r: [A, 38, 6, 60, 50] }], [120, {}],
  [134, { p: 1 }], [135, { f: A }], [138, { p: 1 }],
  [139, { f: A, r: [B, 55, 0, 45, 100] }], [141, { f: B }], [142, { f: B, r: [D, 60, 0, 40, 100] }],
  [143, { f: B, r: [E, 10, 30, 60, 45] }], [144, { f: B }],
  [145, { base: E, r: [C, 0, 0, 12, 100] }], [146, {}],
  [182, { p: 1 }], [186, { f: A }], [192, { base: E }], [198, { p: 1 }],
  [202, { base: B }], [215, { base: A }], [236, { base: C }], [254, { base: E }],
  [316, { f: D }], [317, { f: A }], [319, { f: E }], [320, { f: B }],
  [322, { p: 1 }], [323, { f: E }], [324, { p: 1, r: [E, 50, 0, 50, 100] }],
  [326, { p: 1 }], [329, { p: 1, m: [B, 45, 4, 28, 1] }], [331, { p: 1 }],
];

export default {
  id: 'glitchy',
  nome: 'Interferência',
  origem: 'savee-tile-glitchy',
  familia: 'grade de imagens',
  usos: ['midia-interna', 'story'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    palavra: 'Terça',
    tabela: PROGRAMA.map((p) => [p.quando, p.o_que, p.onde]),
    fotos: ['sacralidade-1', 'materia-luz__limiar-de-luz', 'plasma__macro-fluido-perlaceo', 'arquitetura__fita-digital-escadaria', 'silhuetas__silhuetas-contraluz'],
  },
  css: `
    background: #000;
    .fotos { position: absolute; inset: 0; z-index: 1; overflow: hidden; }
    .fotos figure, .janela figure { position: absolute; inset: 0; }
    .preto { position: absolute; inset: 0; z-index: 2; background: #000; }
    .janela { position: absolute; overflow: hidden; background: #000; }
    .janela img { filter: grayscale(var(--cinza, 0)); }
    .retangulo { z-index: 3; }
    .mini { z-index: 4; }
    /* segura a leitura do texto sobre qualquer foto, sem caixa */
    .sombra { position: absolute; inset: 38% 0 0; z-index: 5; background: linear-gradient(rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.78)); }
    .assinatura { position: absolute; left: 3.4cqmin; top: 3cqmin; z-index: 7; }
    .assinatura img { display: block; width: auto; height: max(3.6cqw, 2.8cqh); }
    .programa { position: absolute; left: 3.4cqmin; right: 3.4cqmin; bottom: 3.4cqmin; z-index: 7; color: #fff;
      font-family: var(--m-titulo); font-weight: 500; }
    .programa h2 { margin-bottom: 2.6cqh; font-weight: 500; font-size: min(11cqw, 9cqh); line-height: 1; letter-spacing: -0.03em; }
    .programa div { display: grid; grid-template-columns: 1fr 1.5fr 0.8fr; column-gap: 2cqw; padding: 0.7cqh 0;
      font-size: min(3.4cqw, 2.8cqh); line-height: 1.2; letter-spacing: -0.005em; }
    .programa div span:last-child { text-align: right; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const janelaCom = (classe) => k.el(`div.janela.${classe}`, {}, fotos.map((f) => k.el('figure', {}, k.foto(f))));
    const camadaDeFotos = k.el('div.fotos', {}, fotos.map((f) => k.el('figure', {}, k.foto(f))));
    const preto = k.el('div.preto');
    const retangulo = janelaCom('retangulo');
    const mini = janelaCom('mini');
    const assinatura = k.el('div.assinatura', {}, k.logo('linha', 'branco'));
    const programa = k.el('div.programa', {}, k.el('h2', { texto: c.palavra }),
      c.tabela.map((linha) => k.el('div', {}, [linha].flat().slice(0, 3).map((celula) => k.el('span', { texto: celula })))));
    palco.append(camadaDeFotos, preto, retangulo, mini, k.el('div.sombra'), assinatura, programa);

    const g = k.gsap;
    const tl = k.tl();
    const figurasDe = (camada) => [...camada.children];
    const fotosPrincipais = figurasDe(camadaDeFotos);
    const fotosDoRetangulo = figurasDe(retangulo);
    const fotosDaMini = figurasDe(mini);

    // cada estado é completo: diz o que aparece em todas as camadas (assim a linha do tempo pode ir e voltar)
    const poe = (alvo, valores, instante) => (instante === null ? g.set(alvo, valores) : tl.set(alvo, valores, instante));
    const aplica = (e, foto, instante) => {
      poe(fotosPrincipais, { autoAlpha: (i) => (i === foto ? 1 : 0) }, instante);
      poe(preto, { autoAlpha: e.p ? 1 : 0 }, instante);
      const [rf, rx, ry, rw, rh] = e.r ?? [0, 0, 0, 0, 0];
      poe(retangulo, { autoAlpha: e.r ? 1 : 0, left: `${rx}%`, top: `${ry}%`, width: `${rw}%`, height: `${rh}%` }, instante);
      poe(fotosDoRetangulo, { autoAlpha: (i) => (i === rf ? 1 : 0) }, instante);
      const [mf, mw, mx, my, mcinza] = e.m ?? [0, 0, 0, 0, 0];
      poe(mini, { autoAlpha: e.m ? 1 : 0, left: `${mx}%`, top: `${my}%`, width: `${mw}%`, height: `${mw}%`, '--cinza': mcinza }, instante);
      poe(fotosDaMini, { autoAlpha: (i) => (i === mf ? 1 : 0) }, instante);
    };

    let fotoDaCena = 0;
    SEQUENCIA.forEach(([quadro, e]) => {
      if (e.base !== undefined) fotoDaCena = e.base;
      const foto = e.f ?? fotoDaCena;
      if (quadro === 0) aplica(e, foto, null);
      aplica(e, foto, quadro / QUADROS_POR_SEGUNDO);
    });
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
