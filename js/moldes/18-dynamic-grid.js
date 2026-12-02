// Grade viva: um xadrez de 3 colunas × 4 linhas com seis fotos-atalho (cada casa leva o nome de uma página
// do site num selo) e um dia fixo no meio, em modo diferença (o logo fica no canto, como no topo de um site). A cada 1,5 s as larguras das colunas e
// as alturas das linhas mudam juntas, "em dois": uma foto ganha espaço, as outras se acomodam e cada foto
// muda de enquadramento com a casa. Quatro arranjos em laço.
// Referência: savee-tile-18-dynamic-grid (5,96 s; aqui 6,0 s, com 0,04 s a mais de pausa no fim).

import { CANTOS, DIAS, LIGACOES, MARCA } from '../conteudo.js';

const QPS = 24;
const DURACAO_DO_LACO = 6.0;
// trilhas de cada arranjo, em % do quadro: larguras das 3 colunas e alturas das 4 linhas
const COLUNAS = [[51, 22, 24], [26, 34, 36], [27, 24, 46], [30, 24, 43]];
const LINHAS = [[39, 26, 13, 13], [25, 33, 17, 15], [37, 15, 26, 12], [51, 14, 14, 11]];
const MUDANCAS = [
  { para: 1, t: 0.40, dur: 0.90 },
  { para: 2, t: 1.90, dur: 0.85 },
  { para: 3, t: 3.38, dur: 0.85 },
  { para: 0, t: 4.60, dur: 1.15 },
];
const CASAS = [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2], [3, 1]];   // [linha, coluna] das casas com foto (xadrez)
const CAIXA = { esq: 1.5, topo: 5, larg: 97, alt: 90 };           // área da grade, em % do quadro

/** Ease "em dois": a curva só muda de 2 em 2 quadros (12 qps), como no vídeo. */
function emDois(ease, duracao) {
  const passos = Math.max(1, Math.round((duracao * QPS) / 2));
  return (p) => ease(Math.min(1, Math.round(p * passos) / passos));
}

const trilhas = (n) => ({
  c0: COLUNAS[n][0], c1: COLUNAS[n][1], c2: COLUNAS[n][2],
  r0: LINHAS[n][0], r1: LINHAS[n][1], r2: LINHAS[n][2], r3: LINHAS[n][3],
});

/** Início e tamanho de cada trilha, em % da caixa da grade. */
function partes(tamanhos) {
  const soma = tamanhos.reduce((s, v) => s + v, 0) || 1;
  return tamanhos.reduce((lista, v) => {
    const inicio = lista.length ? lista[lista.length - 1].inicio + lista[lista.length - 1].tamanho : 0;
    return [...lista, { inicio, tamanho: v / soma }];
  }, []);
}

export default {
  id: '18-dynamic-grid',
  nome: 'Grade viva',
  origem: 'savee-tile-18-dynamic-grid',
  familia: 'grade de imagens',
  usos: ['interface', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    palavra: DIAS[4],
    // na ordem das casas: linha 1 esq., linha 1 dir., linha 2 meio, linha 3 esq., linha 3 dir., linha 4 meio
    fotos: ['materia-luz__vao-das-portas', 'plasma__macro-fluido-perlaceo', 'arquitetura__fita-digital-escadaria',
      'comunhao-banco-2', 'arquitetura__rio-digital-arquitetura', 'plasma__plasma-rocha-macro'],
    ligacoes: [LIGACOES[2], LIGACOES[1], LIGACOES[0], LIGACOES[3], LIGACOES[4], LIGACOES[6]],
    cantos: [CANTOS[0], 'Menu', MARCA.endereco, CANTOS[3]],
  },
  css: `
    background: #0b0b0b;
    .casa { position: absolute; overflow: hidden; border-radius: 1.2cqmin; background: #151515; }
    .selo { position: absolute; left: 1.2cqmin; bottom: 1.2cqmin; display: flex; gap: 0.8cqmin; padding: 0.7cqmin 1cqmin;
      border-radius: 0.8cqmin; background: #000; color: #fff; font-family: var(--m-mono); font-size: max(1.45cqw, 1.15cqh);
      letter-spacing: 0.05em; text-transform: uppercase; white-space: nowrap; }
    .palavra { position: absolute; left: 0; right: 0; top: 58%; translate: 0 -50%; z-index: 5; text-align: center; color: #fff;
      mix-blend-mode: difference; pointer-events: none; font-family: var(--m-titulo); font-weight: 400;
      font-size: min(21cqw, 15cqh); line-height: 0.8; letter-spacing: -0.03em; white-space: nowrap; }
  `,
  monta(palco, c, k) {
    const { gsap } = k;
    const fotos = [c.fotos].flat();
    const ligacoes = [c.ligacoes].flat();
    const casas = CASAS.map((_, i) => k.el('div.casa', {}, k.foto(fotos[i % fotos.length]),
      k.el('div.selo', {}, k.el('span', { texto: ligacoes[i % ligacoes.length] || '' }), k.el('span', { texto: '↗' }))));
    const palavra = k.el('div.palavra', { texto: c.palavra });
    const cantos = k.cantos(c.cantos);
    palco.append(...casas, palavra, cantos);

    // respiro do logo do canto: a grade começa abaixo dele, com ~0,6 da altura do logo livre (em tela larga o logo
    // fica mais alto que os 5 % do vídeo e encostava na primeira foto)
    const logo = cantos.querySelector('.m-canto-0');
    const fimDoLogo = logo ? ((logo.offsetTop + logo.offsetHeight * 1.6) / (k.A || 1)) * 100 : 0;
    const topo = Math.max(CAIXA.topo, fimDoLogo);
    const caixa = { ...CAIXA, topo, alt: CAIXA.alt - (topo - CAIXA.topo) };

    // as trilhas são números num objeto; a cada quadro viram posição e tamanho das casas (a foto se reenquadra)
    const estado = trilhas(0);
    const aplica = () => {
      const colunas = partes([estado.c0, estado.c1, estado.c2]);
      const linhas = partes([estado.r0, estado.r1, estado.r2, estado.r3]);
      casas.forEach((casa, i) => {
        const [linha, coluna] = CASAS[i];
        const x = colunas[coluna];
        const y = linhas[linha];
        casa.style.left = `${caixa.esq + caixa.larg * x.inicio}%`;
        casa.style.width = `${caixa.larg * x.tamanho}%`;
        casa.style.top = `${caixa.topo + caixa.alt * y.inicio}%`;
        casa.style.height = `${caixa.alt * y.tamanho}%`;
      });
    };
    aplica();

    const tl = k.tl();
    const expo = gsap.parseEase('expo.inOut');
    MUDANCAS.forEach((m) => tl.to(estado, { ...trilhas(m.para), duration: m.dur, ease: emDois(expo, m.dur) }, m.t));
    tl.eventCallback('onUpdate', aplica);
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
