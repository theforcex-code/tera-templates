// Mosaico: uma seta gigante e fina ocupa o quadro sobre uma foto; cada cena é um destino da casa (seta + nome)
// e as cenas se trocam por mosaico: faixas e blocos da cena seguinte, presos a uma grade de 6 faixas × 4 colunas,
// pipocam um por quadro do canto de cima à direita até o de baixo à esquerda. Abre com rajada, acelera até o
// caos e volta à calma.
// Referência: savee-tile-images-tiles (17,96 s; aqui 15 s: o trecho agitado ficou com 3 s em vez de 6).

import { SINAIS, CANTOS } from '../conteudo.js';

const LINHAS = 6;
const COLUNAS = 4;
const QUADROS_POR_SEGUNDO = 24;
const DURACAO_DO_LACO_Q = 360; // 15 s
const GIRO = { '→': '0deg', '↓': '90deg', '←': '180deg', '↑': '-90deg' };
const [A, B, C, D, E] = [0, 1, 2, 3, 4];

const celulasVazias = () => Array(LINHAS * COLUNAS).fill(-1);
// ordem do mosaico: do canto de cima à direita para o de baixo à esquerda
const ORDEM_DIAGONAL = Array.from({ length: LINHAS * COLUNAS }, (_, i) => i)
  .sort((p, q) => {
    const chave = (i) => Math.floor(i / COLUNAS) + (COLUNAS - 1 - (i % COLUNAS));
    return chave(p) - chave(q) || p - q;
  });

/** Gera a lista de estados [quadro, { base, cel, neg }] do laço inteiro. */
function roteiro(sorte) {
  const quadros = [];
  let atual = { base: A, cel: celulasVazias(), neg: celulasVazias() };
  const poe = (q, mudanca) => { atual = { ...atual, ...mudanca }; quadros.push([q, atual]); };
  const corte = (q, cena) => poe(q, { base: cena, cel: celulasVazias(), neg: celulasVazias() });
  const faixas = (q, pares) => {
    const cel = celulasVazias();
    pares.forEach(([cena, linha, de = 0, ate = COLUNAS]) => { for (let c = de; c < ate; c += 1) cel[linha * COLUNAS + c] = cena; });
    poe(q, { cel });
  };
  const mosaico = (q, para, quadrosDaTroca) => {
    const porQuadro = Math.ceil(ORDEM_DIAGONAL.length / quadrosDaTroca);
    let cel = celulasVazias();
    for (let passo = 0; passo < quadrosDaTroca; passo += 1) {
      cel = cel.slice();
      ORDEM_DIAGONAL.slice(passo * porQuadro, (passo + 1) * porQuadro).forEach((i) => { cel[i] = para; });
      poe(q + passo, { cel });
    }
    corte(q + quadrosDaTroca, para);
  };

  // rajada de abertura: as cinco cenas inteiras, um quadro cada, depois faixas sobre A
  [A, B, C, C, D, E, A].forEach((cena, q) => corte(q, cena));
  faixas(7, [[C, 1], [D, 3]]); faixas(8, []); faixas(10, [[D, 3]]); faixas(11, []);
  faixas(14, [[C, 4]]); faixas(16, [[D, 3]]); faixas(17, [[E, 2]]); faixas(18, []); faixas(19, [[C, 1]]);
  faixas(20, [[B, 0]]); faixas(21, []); faixas(22, [[B, 5]]); faixas(23, []); faixas(24, [[C, 4]]); faixas(25, [[D, 3]]); faixas(26, []);
  // trocas calmas por mosaico (tempos do vídeo)
  mosaico(50, B, 7);
  mosaico(82, C, 5);
  // golpe de negativo: seta preta sobre branco em três lugares, um quadro cada
  const neg = (indices) => { const n = celulasVazias(); indices.forEach((i) => { n[i] = 1; }); return n; };
  poe(95, { neg: neg([12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]) });
  poe(96, { neg: neg([9, 10, 11, 13, 14, 15]) });
  poe(97, { neg: neg([0, 1, 2, 4, 5, 6]) });
  poe(98, { neg: celulasVazias() });
  mosaico(105, D, 7);
  mosaico(130, E, 10);
  mosaico(152, A, 8);
  faixas(180, [[C, 2, 0, 2]]); faixas(181, [[B, 4, 2, 4]]); faixas(182, []);
  mosaico(202, B, 5);
  mosaico(234, C, 13);
  // trecho agitado: faixas e blocos de várias cenas por 1–3 quadros, sorteados
  let q = 250;
  while (q < 312) {
    const pares = Array.from({ length: 1 + Math.floor(sorte() * 3) }, () => {
      const largura = [1, 2, 4][Math.floor(sorte() * 3)];
      const de = Math.floor(sorte() * (COLUNAS - largura + 1));
      return [Math.floor(sorte() * 5), Math.floor(sorte() * LINHAS), de, de + largura];
    });
    faixas(q, pares);
    q += 2 + Math.floor(sorte() * 2);
    if (sorte() < 0.18) { corte(q, Math.floor(sorte() * 5)); q += 2; }
  }
  [D, B, E, C].forEach((cena, i) => corte(312 + i * 2, cena));
  mosaico(320, A, 6);
  return quadros;
}

export default {
  id: 'images-tiles',
  nome: 'Mosaico',
  origem: 'savee-tile-images-tiles',
  familia: 'máscara e revelação',
  usos: ['sinalizacao', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    sinais: SINAIS.slice(0, 5),
    cantos: CANTOS,
    fotos: ['sacralidade-banco-1', 'materia-luz__patrimonio-cru', 'plasma__plasma-rocha-macro', 'sacralidade-4', 'materia-luz__vao-das-portas'],
  },
  css: `
    background: #000;
    .reserva { position: absolute; width: 1px; height: 1px; opacity: 0; overflow: hidden; }
    .cena { position: absolute; width: 100cqw; height: 100cqh; background: #000 var(--foto) center / cover no-repeat; }
    .cena::before { content: ''; position: absolute; inset: 0; background: #000; opacity: 0.28; }
    .seta { position: absolute; left: 50%; top: 50%; width: 94cqmin; height: 94cqmin; translate: -50% -50%; rotate: var(--giro, 0deg); overflow: visible; }
    .seta path { fill: none; stroke: var(--traco, #fff); stroke-width: 2.6; stroke-linecap: butt; stroke-linejoin: miter; }
    .cena::after { content: var(--destino, ''); position: absolute; left: 5cqw; bottom: max(6cqh, 9cqmin); font-family: var(--m-titulo); font-weight: 500;
      font-size: min(10cqw, 7cqh); letter-spacing: -0.02em; line-height: 0.9; color: var(--traco, #fff); }
    .cena.negativo { background: #fff; --traco: #000; }
    .cena.negativo::before { display: none; }
    .bloco { position: absolute; overflow: hidden; width: 25%; height: calc(100% / 6); }
    .bloco .cena { left: calc(var(--c) * -25cqw); top: calc(var(--l) * -100cqh / 6); }
    .grade, .grade-neg { position: absolute; inset: 0; }
  `,
  monta(palco, c, k) {
    const g = k.gsap;
    const sinais = [c.sinais].flat();
    const fotos = [c.fotos].flat();
    const reserva = k.el('div.reserva', {}, fotos.map((f) => k.foto(f)));
    const enderecos = [...reserva.children].map((img) => `url("${img.getAttribute('src')}")`);
    const varsDaCena = (i) => ({ '--foto': enderecos[i % enderecos.length], '--giro': GIRO[sinais[i % sinais.length].seta] ?? '0deg', '--destino': JSON.stringify(sinais[i % sinais.length].destino) });

    const seta = () => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 100 100');
      svg.setAttribute('class', 'seta');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M4 50 H95 M66 21 L95 50 L66 79');
      svg.append(path);
      return svg;
    };
    const cena = (classe = '') => k.el(`div.cena${classe}`, {}, seta());
    const base = cena();
    const blocos = (classe) => Array.from({ length: LINHAS * COLUNAS }, (_, i) => k.el('div.bloco', {
      style: { left: `${(i % COLUNAS) * 25}%`, top: `${(Math.floor(i / COLUNAS) * 100) / LINHAS}%` },
      vars: { c: String(i % COLUNAS), l: String(Math.floor(i / COLUNAS)) },
    }, cena(classe)));
    const celulas = blocos('');
    const negativos = blocos('.negativo');
    palco.append(reserva, base, k.el('div.grade', {}, celulas), k.el('div.grade-neg', {}, negativos), k.cantos(c.cantos));

    const quadros = roteiro(k.sorte(7));
    const tl = k.tl();
    const cenaDe = (bloco) => bloco.firstChild;
    // estado inicial posto de saída
    const [, primeiro] = quadros[0];
    g.set(base, varsDaCena(primeiro.base));
    g.set(celulas, { autoAlpha: 0 });
    g.set(negativos, { autoAlpha: 0 });
    g.set(negativos.map(cenaDe), { '--giro': GIRO[sinais[0].seta] ?? '0deg', '--destino': JSON.stringify(sinais[0].destino) });

    // só o que muda de um estado para o outro vira um set (a linha do tempo volta sozinha ao valor anterior)
    let antes = { base: primeiro.base, cel: celulasVazias(), neg: celulasVazias() };
    quadros.forEach(([q, estado]) => {
      const t = q / QUADROS_POR_SEGUNDO;
      if (estado.base !== antes.base) tl.set(base, varsDaCena(estado.base), t);
      estado.cel.forEach((cenaDaCelula, i) => {
        if (cenaDaCelula === antes.cel[i]) return;
        if (cenaDaCelula < 0) tl.set(celulas[i], { autoAlpha: 0 }, t);
        else {
          tl.set(cenaDe(celulas[i]), varsDaCena(cenaDaCelula), t);
          tl.set(celulas[i], { autoAlpha: 1 }, t);
        }
      });
      estado.neg.forEach((ligado, i) => { if (ligado !== antes.neg[i]) tl.set(negativos[i], { autoAlpha: ligado > 0 ? 1 : 0 }, t); });
      antes = estado;
    });
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO_Q / QUADROS_POR_SEGUNDO);
    return tl;
  },
};
