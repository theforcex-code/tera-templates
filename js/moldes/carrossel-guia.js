// AJUSTE DE 22/11/2026: o caminho em escada saiu; o número da parada vai no cabeçalho.
// Carrossel Guia da noite: o percurso da noite em quatro paradas (Bilheteria, Chapelaria, Foyer, Plateia). UM caminho
// branco, sinuoso, atravessa o trilho inteiro, da capa ao fecho, passando por um disco numerado em cada parada:
// é ele que cruza todas as emendas. Embaixo do caminho, cada lâmina é uma placa: a seta grande de sinalização,
// o destino e uma palavra da marca. Nada de horário nem regra da casa: só número, destino, seta e palavra.
// Original TÉRA (sem vídeo de referência).

import { MARCA, SINAIS } from '../conteudo.js';

const MARGEM = 7;               // cqw: respiro lateral de cada lâmina
const MEDIDA = 200;             // px: tamanho em que os destinos são medidos antes de caberem na largura útil
const SVG_NS = 'http://www.w3.org/2000/svg';
const GIRO_DA_SETA = { '→': 0, '↓': 90, '←': 180, '↑': -90 };
// o caminho: duas ondas somadas (em cqw), com a faixa do percurso no terço de cima de cada lâmina
const ONDAS = [[0.8, 172, 1.1], [0.27, 61, 2.4]]; // [amplitude em fração da faixa, período, fase]
const FAIXA = { centro: 0.3, meia: 0.13 };        // em fração da altura da lâmina
const DEGRAU = 25;               // cqw: comprimento de cada degrau do caminho
const TRACO = 1.15;             // cqw: espessura do caminho
const RAIO = 7.2;               // cqw: disco de cada parada
const PARADA_X = 27;            // cqw: onde fica o disco dentro da lâmina

const sinal = (destino) => SINAIS.find((s) => s.destino === destino) ?? { destino, seta: '→' };

/** Elemento SVG com atributos. */
function svgEl(tag, atributos = {}, ...filhos) {
  const no = document.createElementNS(SVG_NS, tag);
  for (const [chave, valor] of Object.entries(atributos)) no.setAttribute(chave, String(valor));
  no.append(...filhos);
  return no;
}

/**
 * Seta de placa, com o traço da letra. Desenhada apontando para a direita num comprimento × altura e girada
 * dentro da própria caixa (de pé, a caixa vira altura × comprimento: a placa não se desarruma).
 */
function seta(comprimento, altura, traco, giro) {
  const meio = altura / 2;
  const ponta = comprimento - traco * 0.72;
  const aba = Math.min(meio, comprimento * 0.6);
  const d = `M${traco / 2} ${meio} H${ponta} M${ponta - aba + traco * 0.2} ${meio - aba + traco * 0.55} L${ponta} ${meio} L${ponta - aba + traco * 0.2} ${meio + aba - traco * 0.55}`;
  const dePe = Math.abs(giro) === 90;
  const [largura, alto] = dePe ? [altura, comprimento] : [comprimento, altura];
  const giroNaCaixa = `translate(${largura / 2} ${alto / 2}) rotate(${giro}) translate(${-comprimento / 2} ${-altura / 2})`;
  return svgEl('svg', { class: 'seta', viewBox: `0 0 ${largura} ${alto}`, width: largura, height: alto },
    svgEl('path', { d, transform: giroNaCaixa, fill: 'none', stroke: '#fff', 'stroke-width': traco, 'stroke-linecap': 'butt', 'stroke-linejoin': 'miter' }));
}

export default {
  id: 'carrossel-guia',
  tipo: 'carrossel',
  nome: 'Guia da noite',
  origem: 'original',
  familia: 'carrossel de percurso',
  usos: ['carrossel', 'sinalizacao'],
  formatos: ['4:5', '1:1'],
  conteudo: {
    titulo: 'Guia da noite',
    // destino e seta vêm da sinalização da casa (SINAIS); a palavra é opcional
    paradas: [
      { destino: 'Bilheteria', seta: sinal('Bilheteria').seta, palavra: 'Origem' },
      { destino: 'Chapelaria', seta: sinal('Chapelaria').seta, palavra: 'Ritual' },
      { destino: 'Foyer', seta: sinal('Foyer').seta, palavra: 'Presença' },
      { destino: 'Plateia', seta: sinal('Plateia').seta, palavra: 'Mistério' },
    ],
    lugar: MARCA.lugar,
    perfil: MARCA.perfil,
    arraste: 'Arraste',
  },
  css: `
    background: #000;
    .c-lamina { background: #000; color: #fff; }
    .cabeca, .rodape { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; display: flex; justify-content: space-between; align-items: center;
      font-family: var(--m-mono); font-size: 2.5cqw; line-height: 1; letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap; }
    .cabeca { top: 5cqh; height: 5.7cqw; }
    .rodape { bottom: 4.6cqh; }
    .cabeca .m-logo { width: 27cqw; }
    .percurso { position: absolute; left: 0; top: 0; height: 100cqh; z-index: 2; overflow: visible; pointer-events: none; }
    .percurso .num { font-family: var(--m-titulo); font-weight: 500; letter-spacing: -0.02em; }
    .placa { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; bottom: 15cqh; display: flex; flex-direction: column; align-items: flex-start; }
    .seta { display: block; overflow: visible; margin-bottom: 4.2cqw; }
    .destino { margin: 0; white-space: nowrap; font-family: var(--m-titulo); font-weight: 500;
      letter-spacing: -0.03em; line-height: 0.8; }
    .palavra { margin: 3.4cqw 0 0; font-family: var(--m-titulo); font-weight: 300; font-size: 6.4cqw; line-height: 1; letter-spacing: -0.02em; }
    .titulo { margin: 0; font-family: var(--m-titulo); font-weight: 500; letter-spacing: -0.03em; line-height: 0.86; }
    .itinerario { display: flex; flex-wrap: wrap; gap: 1.6cqw 4.4cqw; margin: 5cqw 0 0; padding: 0; list-style: none;
      font-family: var(--m-mono); font-size: 2.5cqw; line-height: 1; letter-spacing: 0.08em; text-transform: uppercase; }
    .itinerario li { display: flex; gap: 1.6cqw; }
    .fecho { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; bottom: 15cqh; display: flex; flex-direction: column; align-items: flex-start; gap: 4.4cqw; }
    .fecho .m-logo { width: 44cqw; }
    .fecho p { margin: 0; font-family: var(--m-titulo); font-weight: 300; font-size: 6.4cqw; line-height: 1; letter-spacing: -0.02em; }
    @container (aspect-ratio > 0.9) {
      .cabeca { top: 4.4cqh; }
      .rodape { bottom: 4.2cqh; }
      .placa, .fecho { bottom: 13cqh; }
      .seta { margin-bottom: 3cqw; }
      .palavra, .fecho p { font-size: 5.4cqw; margin-top: 2.6cqw; }
      .itinerario { margin-top: 3.6cqw; }
      .fecho { gap: 3.2cqw; }
      .fecho .m-logo { width: 36cqw; }
    }
    /* ajuste de 22/11/2026 */
    .percurso { display: none; }
  `,
  monta(palco, c, k) {
    const paradas = [c.paradas].flat().filter((p) => p && p.destino);
    const n = paradas.length + 2;
    const { trilho, laminas, tl } = k.carrossel(n);
    const H = (100 * k.A) / k.L;                 // altura da lâmina em cqw (125 em 4:5, 100 em 1:1)
    const quadrado = H < 110;
    const rodape = (i, direita) => k.el('div.rodape', {}, k.el('span', { texto: k.pagina(i, n) }), k.el('span', { texto: direita }));

    // ---- o caminho: uma curva só, da capa ao fecho ----
    const centro = FAIXA.centro * H;
    const meia = FAIXA.meia * H;
    const y = (x) => centro + ONDAS.reduce((soma, [a, p, f]) => soma + a * meia * Math.sin((2 * Math.PI * x) / p + f), 0);
    const inicio = 15;                            // cqw: o caminho nasce na capa
    const fim = (n - 1) * 100 + 50;               // e chega no meio do fecho
    const pontos = [];
    // nada redondo: o caminho anda em degraus retos (deita, sobe ou desce, deita), passando por cada parada
    const nos = [...new Set([...Array.from({ length: Math.floor((fim - inicio) / DEGRAU) + 1 }, (_, i) => inicio + i * DEGRAU), ...paradas.map((_, j) => (j + 1) * 100 + PARADA_X), fim])].sort((a, b) => a - b);
    pontos.push(`${inicio.toFixed(2)} ${y(inicio).toFixed(2)}`);
    for (const x of nos.slice(1)) pontos.push(`${x.toFixed(2)} ${y(x - 0.001 > inicio ? nos[nos.indexOf(x) - 1] : inicio).toFixed(2)}`, `${x.toFixed(2)} ${y(x).toFixed(2)}`);
    const percurso = svgEl('svg', { class: 'percurso', viewBox: `0 0 ${n * 100} ${H.toFixed(3)}`, preserveAspectRatio: 'none' });
    percurso.style.width = `${n * 100}cqw`;
    percurso.append(svgEl('path', { d: `M${pontos.join(' L')}`, fill: 'none', stroke: '#fff', 'stroke-width': TRACO, 'stroke-linecap': 'square', 'stroke-linejoin': 'miter' }));
    // partida: um anel pequeno; chegada: um anel do tamanho dos discos
    const caixa = (cx, cy, meio, atributos) => svgEl('rect', { x: cx - meio, y: cy - meio, width: 2 * meio, height: 2 * meio, ...atributos });
    percurso.append(caixa(inicio, y(inicio), 2.2, { fill: '#000', stroke: '#fff', 'stroke-width': TRACO }));
    percurso.append(caixa(fim, y(fim), RAIO, { fill: '#000', stroke: '#fff', 'stroke-width': TRACO }));
    percurso.append(caixa(fim, y(fim), 2.2, { fill: '#fff' }));
    paradas.forEach((_, j) => {
      const cx = (j + 1) * 100 + PARADA_X;
      const cy = y(cx);
      percurso.append(caixa(cx, cy, RAIO, { fill: '#fff' }));
      percurso.append(svgEl('text', { class: 'num', x: cx, y: cy + 2.25, 'text-anchor': 'middle', 'font-size': 6.4, fill: '#000' }, String(j + 1).padStart(2, '0')));
    });
    trilho.append(percurso);

    // ---- capa: o logo, o título como placa, e o itinerário ----
    const titulo = k.el('h2.titulo', { texto: c.titulo });
    laminas[0].append(
      k.el('div.cabeca', {}, k.logo('linha', 'branco'), k.el('span', { texto: c.lugar })),
      k.el('div.placa', {}, titulo,
        k.el('ol.itinerario', {}, paradas.map((p, j) => k.el('li', {}, k.el('span', { texto: String(j + 1).padStart(2, '0') }), k.el('span', { texto: p.destino }))))),
      rodape(0, `${c.arraste} →`));

    // ---- uma placa por parada: seta grande, destino, palavra ----
    const destinos = paradas.map((p) => k.el('h2.destino', { texto: p.destino, style: { fontSize: `${MEDIDA}px` } }));
    paradas.forEach((p, j) => {
      const lamina = laminas[j + 1];
      lamina.append(k.el('div.cabeca', {}, k.el('span', { texto: c.titulo }), k.el('span', { texto: String(j + 1).padStart(2, '0') })),
        k.el('div.placa', {}, destinos[j], p.palavra ? k.el('p.palavra', { texto: p.palavra }) : null),
        rodape(j + 1, '→'));
    });
    // todos os destinos no mesmo corpo: o mais longo cabe na largura útil
    const util = ((100 - 2 * MARGEM) / 100) * k.L;
    const maior = Math.max(...destinos.map((d) => d.offsetWidth), 1);
    const corpo = Math.min((MEDIDA * util) / maior, (quadrado ? 0.15 : 0.17) * k.L);
    for (const d of destinos) d.style.fontSize = `${corpo}px`;
    // a seta tem o traço da haste da letra e a altura de duas versais
    const regua = document.createElement('canvas').getContext('2d');
    const estilo = getComputedStyle(destinos[0] ?? titulo);
    regua.font = `${estilo.fontWeight} ${corpo}px ${estilo.fontFamily}`;
    const versal = regua.measureText('H').actualBoundingBoxAscent || 0.7 * corpo;
    const i = regua.measureText('I');
    const haste = (i.actualBoundingBoxLeft + i.actualBoundingBoxRight) || 0.16 * corpo;
    const alto = (quadrado ? 1.45 : 1.75) * versal;
    paradas.forEach((p, j) => {
      const giro = GIRO_DA_SETA[p.seta] ?? 0;
      const deitada = giro === 0 || giro === 180;
      const comprimento = deitada ? (quadrado ? 0.4 : 0.46) * k.L : (quadrado ? 1.3 : 1.55) * alto;
      destinos[j].before(seta(comprimento, alto, haste, giro));
    });
    // o título da capa: duas linhas na mesma letra das placas, só que maior
    titulo.style.fontSize = `${(quadrado ? 0.165 : 0.2) * k.L}px`;

    // ---- fecho: o caminho chega; embaixo, o logo e o lugar ----
    const fecho = laminas[n - 1];
    fecho.append(k.el('div.cabeca', {}, k.el('span', { texto: c.titulo })),
      k.el('div.fecho', {}, k.logo('empilhada', 'branco'), k.el('p', { texto: c.lugar })),
      rodape(n - 1, c.perfil));
    return tl;
  },
};
