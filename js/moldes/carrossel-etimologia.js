// AJUSTE DE 22/11/2026: sem fios; cada palavra cabe inteira na sua lâmina (não atravessa mais a emenda).
// Carrossel O nome: a origem do nome contada como um verbete de dicionário, em papel branco.
// Um fio de chão (o horizonte) corre por todas as lâminas, da capa ao fecho. Em cada lâmina de raiz o
// protagonista é a palavra de sentido em letras gigantes (PRODÍGIO, ESCALA, SOLO), tão grande que atravessa a
// emenda e termina na lâmina seguinte; as três descem em escada: o prodígio no alto, a escala de pé sobre o
// chão, o solo abaixo dele. A raiz (teras, tera, terra) aparece pequena, em mono, como verbete.
// Original TÉRA (sem vídeo de referência).

import { MARCA } from '../conteudo.js';

const MARGEM = 7;                 // cqw: respiro lateral de cada lâmina
const HORIZONTE = 0.56;           // fração da altura: o fio do chão
const TAMANHO_DE_MEDIDA = 200;    // px: tamanho em que a palavra é medida antes de ganhar o tamanho final
// onde mora cada palavra gigante (frações da altura): topo das maiúsculas ou linha de base, a altura que ela pode
// ocupar e o alcance (cqw desde a margem da sua lâmina: passa de 93, logo atravessa a emenda)
const ANDARES = Object.freeze([
  { topo: 0.14, altura: 0.115, alcance: 86 },               // prodígio: no alto
  { base: HORIZONTE, altura: 0.115, alcance: 86 },          // escala: no meio
  { topo: HORIZONTE + 0.03, altura: 0.115, alcance: 86 },   // solo: embaixo
]);

export default {
  id: 'carrossel-etimologia',
  tipo: 'carrossel',
  nome: 'O nome',
  origem: 'original',
  familia: 'carrossel de verbete',
  usos: ['carrossel'],
  formatos: ['4:5', '1:1'],
  conteudo: {
    sobre: 'O nome',
    titulo: 'De onde vem o nome',
    raizes: [
      { lingua: 'gr.', raiz: 'teras', sentido: 'Prodígio', texto: 'do grego teras: o extraordinário, o prodígio' },
      { lingua: 'pref.', raiz: 'tera', sentido: 'Escala', texto: 'do prefixo tera: a escala monumental' },
      { lingua: 'lat.', raiz: 'terra', sentido: 'Solo', texto: 'e soa como terra: o solo, a origem, a matéria' },
    ],
    manifesto: 'Do prodígio, teras. Da escala, tera. Do solo, terra.',
    perfil: MARCA.perfil,
    arraste: 'Arraste',
  },
  css: `
    background: #fff;
    .c-lamina { background: #fff; color: #000; }
    .gigante { position: absolute; z-index: 2; margin: 0; white-space: nowrap; line-height: 1; color: #000;
      font-family: var(--m-titulo); font-weight: 500; letter-spacing: -0.035em; }
    .gigante .base { display: inline-block; width: 0; height: 0; vertical-align: baseline; }
    .chao { position: absolute; z-index: 1; top: ${HORIZONTE * 100}cqh; height: 0.2cqw; background: #000; }

    .cabeca { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; top: 5cqh; display: flex; justify-content: space-between; align-items: center;
      font-family: var(--m-mono); font-size: 2.5cqw; letter-spacing: 0.08em; text-transform: uppercase; }
    .cabeca .m-logo { width: 27cqw; }
    .rodape { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; bottom: 4.6cqh; display: flex; justify-content: space-between; align-items: baseline;
      font-family: var(--m-mono); font-size: 2.5cqw; letter-spacing: 0.08em; text-transform: uppercase; }

    .titulo { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; bottom: ${(1 - HORIZONTE) * 100 + 5}cqh; margin: 0;
      font-family: var(--m-titulo); font-weight: 300; font-size: 15cqw; line-height: 0.98; letter-spacing: -0.04em; text-wrap: balance; }
    .indice { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; top: ${HORIZONTE * 100 + 5}cqh; margin: 0; padding: 0; list-style: none;
      display: grid; gap: 1.6cqh; font-family: var(--m-mono); font-size: 3cqw; letter-spacing: 0.02em; }
    .indice li { display: grid; grid-template-columns: 11cqw 14cqw auto; align-items: baseline; }
    .indice .num, .indice .lingua { font-size: 2.5cqw; letter-spacing: 0.08em; text-transform: uppercase; }

    .bloco { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; display: grid; gap: 2.6cqh; }
    .bloco.baixo { top: ${HORIZONTE * 100 + 8}cqh; }
    .bloco.alto { top: 11cqh; }
    .verbete { display: flex; align-items: baseline; gap: 3cqw; font-family: var(--m-mono); }
    .verbete .num, .verbete .lingua { font-size: 2.5cqw; letter-spacing: 0.08em; text-transform: uppercase; }
    .verbete .raiz { font-size: 3.6cqw; letter-spacing: 0.02em; }
    .verbete .fiozinho { flex: 0 0 8cqw; height: 0.2cqw; background: #000; align-self: center; }
    .definicao { margin: 0; max-width: 80cqw; font-family: var(--m-titulo); font-weight: 300; font-size: 6.6cqw; line-height: 1.08; letter-spacing: -0.025em; text-wrap: balance; }

    .fecho { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; top: 10cqh; display: grid; gap: 6cqh; justify-items: start; }
    .fecho .m-logo { width: 44cqw; }
    .fecho .linhas { margin: 0; font-family: var(--m-titulo); font-weight: 300; font-size: 6.6cqw; line-height: 1.12; letter-spacing: -0.025em; }
    .fecho .linhas span { display: block; }

    @container (aspect-ratio > 0.9) {
      .titulo { font-size: 11.6cqw; }
      .indice { gap: 1.2cqh; font-size: 2.7cqw; }
      .bloco { gap: 2cqh; }
      .bloco.baixo { top: ${HORIZONTE * 100 + 6}cqh; }
      .bloco.alto { top: 9cqh; }
      .definicao { font-size: 5.6cqw; }
      .fecho { top: 8cqh; gap: 4.5cqh; }
      .fecho .m-logo { width: 34cqw; }
      .fecho .linhas { font-size: 5.4cqw; }
    }
    /* ajuste de 22/11/2026 */
    .chao, .verbete .fiozinho { display: none; }
  `,
  monta(palco, c, k) {
    const raizes = [c.raizes].flat();
    const n = raizes.length + 2;
    const { trilho, laminas, tl } = k.carrossel(n);
    const rodape = (i, direita) => k.el('div.rodape', {}, k.el('span', { texto: k.pagina(i, n) }), k.el('span', { texto: direita }));

    // capa: o logo, a pergunta acima do chão e, abaixo dele, o índice das três raízes
    laminas[0].append(
      k.el('div.cabeca', {}, k.logo('linha', 'preto'), k.el('span', { texto: c.sobre })),
      k.el('h2.titulo', { texto: c.titulo }),
      k.el('ol.indice', {}, raizes.map((r, i) => k.el('li', {},
        k.el('span.num', { texto: String(i + 1).padStart(2, '0') }), k.el('span.lingua', { texto: r.lingua }), k.el('span.raiz', { texto: r.raiz })))),
      rodape(0, `${c.arraste} →`));

    // uma lâmina por raiz: o verbete (mono, pequeno) e a definição; a palavra gigante mora no trilho
    raizes.forEach((r, i) => {
      laminas[i + 1].append(
        k.el(`div.bloco.${i === raizes.length - 1 ? 'alto' : 'baixo'}`, {},
          k.el('div.verbete', {}, k.el('span.num', { texto: String(i + 1).padStart(2, '0') }), k.el('span.fiozinho'),
            k.el('span.lingua', { texto: r.lingua }), k.el('span.raiz', { texto: r.raiz })),
          k.el('p.definicao', { texto: r.texto })),
        rodape(i + 1, '→'));
    });

    // fecho: o logo e a linha do manifesto, uma frase por linha
    const frases = String(c.manifesto).split(/(?<=\.)\s+/);
    laminas[n - 1].append(
      k.el('div.fecho', {}, k.logo('empilhada', 'preto'), k.el('p.linhas', {}, frases.map((f) => k.el('span', { texto: f })))),
      rodape(n - 1, c.perfil));

    // o chão: um fio que vai da margem da capa à margem do fecho
    trilho.append(k.el('div.chao', { style: { left: `${MARGEM}cqw`, width: `${n * 100 - 2 * MARGEM}cqw` } }));

    // as palavras gigantes: cada uma nasce na margem da sua lâmina e só termina na seguinte
    const pincel = document.createElement('canvas').getContext('2d');
    raizes.forEach((r, i) => {
      const andar = ANDARES[Math.min(i, ANDARES.length - 1)];
      const marca = k.el('span.base');
      const palavra = k.el('h2.gigante', { style: { left: `${(i + 1) * 100 + MARGEM}cqw`, fontSize: `${TAMANHO_DE_MEDIDA}px` } }, r.sentido, marca);
      trilho.append(palavra);
      pincel.font = `500 ${TAMANHO_DE_MEDIDA}px ${getComputedStyle(palavra).fontFamily}`;
      const maiuscula = (pincel.measureText('H').actualBoundingBoxAscent || TAMANHO_DE_MEDIDA * 0.7) / TAMANHO_DE_MEDIDA;
      const largura = palavra.getBoundingClientRect().width || 1;
      const pelaLargura = (TAMANHO_DE_MEDIDA * andar.alcance * k.L) / 100 / largura;
      const pelaAltura = (andar.altura * k.A) / maiuscula;
      const tamanho = Math.min(pelaLargura, pelaAltura);
      palavra.style.fontSize = `${tamanho}px`;
      const base = marca.getBoundingClientRect().top - palavra.getBoundingClientRect().top;
      const linhaDeBase = andar.base != null ? andar.base * k.A : andar.topo * k.A + maiuscula * tamanho;
      palavra.style.top = `${linhaDeBase - base}px`;
    });
    return tl;
  },
};
