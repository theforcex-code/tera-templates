// Carrossel Contraste: lâminas alternando preto e branco, e uma frase da marca em letras gigantes que atravessam
// todas as emendas. A faixa é desenhada duas vezes no trilho: a cópia branca só aparece nas lâminas pretas e a
// preta só nas brancas (cada uma recortada por uma máscara do tamanho exato das lâminas), então a letra troca de
// cor exatamente na emenda. A frase quebra em duas linhas na pausa natural; a primeira vai da margem da capa à
// margem da última lâmina, a segunda acaba antes, e a última lâmina, preta, assina com o logo branco e o
// endereço (a resposta de "o extraordinário tem endereço"). Em cada lâmina, a frase inteira em mono no alto
// diz o que o pedaço gigante é.
// Original TÉRA (sem vídeo de referência).
// Ajuste de 22/11/2026: a frase deixou de atravessar as emendas em letra gigante e espaçada (cortava as palavras).
// Agora cada linha da frase cabe inteira numa lâmina, em tamanho de título; a alternância de preto e branco fica.

import { FRASES, LIGACOES, MARCA } from '../conteudo.js';

const MARGEM = 7;              // cqw: respiro lateral de cada lâmina
const MEDIDA = 200;            // px: tamanho em que a linha é medida antes de ser esticada
const ESPACO = -0.03;          // em: espacejamento da frase
const CORPO_MAXIMO = 0.13;     // da altura: a frase nunca passa de tamanho de título
const ALTURA_DA_LINHA = 0.48;  // da altura: onde fica o meio da linha

export default {
  id: 'carrossel-contraste',
  tipo: 'carrossel',
  nome: 'Contraste',
  origem: 'original',
  familia: 'carrossel de frase',
  usos: ['carrossel'],
  formatos: ['4:5', '1:1'],
  conteudo: {
    // "O extraordinário tem endereço", quebrada na pausa: O extraordinário | tem endereço
    linhas: FRASES[1].split(/ (?=tem )/),
    legenda: FRASES[1],
    chegada: LIGACOES[3],      // Como chegar
    endereco: MARCA.endereco,
    lugar: `${MARCA.lugar} · ${MARCA.cidade}`,
    perfil: MARCA.perfil,
    arraste: 'Arraste',
  },
  css: `
    background: #000;
    .c-lamina { background: #000; color: #fff; }
    .c-lamina.clara { background: #fff; color: #000; }
    .cabeca, .rodape { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; display: flex; justify-content: space-between; align-items: center;
      font-family: var(--m-mono); font-size: 2.5cqw; line-height: 1; letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap; }
    .cabeca { top: 5cqh; height: 5.7cqw; }
    .rodape { bottom: 4.6cqh; }
    .cabeca .m-logo { width: 27cqw; }
    .faixa { position: absolute; z-index: 2; left: 0; top: 0; height: 100cqh; pointer-events: none; }
    .faixa.branca { color: #fff; }
    .faixa.preta { color: #000; }
    .linha { position: absolute; left: ${MARGEM}cqw; top: 0; margin: 0; white-space: nowrap; font-family: var(--m-titulo); font-weight: 500;
 letter-spacing: ${ESPACO}em; word-spacing: -0.06em; line-height: 1; }
    .base { display: inline-block; width: 0; height: 0; vertical-align: baseline; }
    .assina { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; bottom: 13.5cqh; display: grid; justify-items: start; gap: 3.6cqw; }
    .assina .m-logo { width: 34cqw; margin-bottom: 1.4cqw; }
    .assina .endereco { margin: 0; font-family: var(--m-titulo); font-weight: 300; font-size: 6.4cqw; line-height: 1; letter-spacing: -0.02em; }
    .assina .lugar { font-family: var(--m-mono); font-size: 2.5cqw; line-height: 1; letter-spacing: 0.08em; text-transform: uppercase; }
    @container (aspect-ratio > 0.9) {
      .cabeca { top: 4.4cqh; }
      .rodape { bottom: 4.2cqh; }
      .assina { bottom: 11.5cqh; gap: 2.6cqw; }
      .assina .m-logo { width: 28cqw; margin-bottom: 0.6cqw; }
      .assina .endereco { font-size: 5.4cqw; }
    }
  `,
  monta(palco, c, k) {
    const linhas = [c.linhas].flat().filter(Boolean).slice(0, 6);
    const n = linhas.length + 1;               // uma linha da frase por lâmina, e a última assina
    const { trilho, laminas, tl } = k.carrossel(n);
    const clara = (i) => i % 2 === 1;          // começa no preto e alterna
    const tinta = (i) => (clara(i) ? 'preto' : 'branco');

    laminas.forEach((lamina, i) => {
      if (clara(i)) lamina.classList.add('clara');
      const direita = i === 0 ? `${c.arraste} →` : i === n - 1 ? c.perfil : '→';
      lamina.append(k.el('div.rodape', {}, k.el('span', { texto: k.pagina(i, n) }), k.el('span', { texto: direita })));
    });
    // no alto, a frase inteira: a legenda do pedaço gigante que a lâmina mostra
    laminas[0].append(k.el('div.cabeca', {}, k.logo('linha', tinta(0)), k.el('span', { texto: c.legenda })));
    for (let i = 1; i < n - 1; i += 1) laminas[i].append(k.el('div.cabeca', {}, k.el('span', { texto: c.legenda })));
    // a última assina: logo na cor do fundo dela, o endereço e o lugar
    laminas[n - 1].append(k.el('div.cabeca', {}, k.el('span', { texto: c.chegada })),
      k.el('div.assina', {}, k.logo('empilhada', tinta(n - 1)), k.el('p.endereco', { texto: c.endereco }), k.el('span.lugar', { texto: c.lugar })));

    // ---- a faixa: duas cópias, cada uma vista só pelas lâminas da cor oposta à da letra ----
    const mascara = (mostraClaras) => {
      const partes = [];
      for (let i = 0; i < n; i += 1) {
        const cor = clara(i) === mostraClaras ? '#000' : 'transparent';
        partes.push(`${cor} ${i * 100}cqw ${(i + 1) * 100}cqw`);
      }
      return `linear-gradient(90deg, ${partes.join(', ')})`;
    };
    const copia = (classe, mostraClaras) => {
      const faixa = k.el(`div.faixa.${classe}`, { style: { width: `${n * 100}cqw` } },
        linhas.map((texto) => k.el('p.linha', { texto }, k.el('span.base'))));
      faixa.style.webkitMaskImage = mascara(mostraClaras);
      faixa.style.maskImage = mascara(mostraClaras);
      trilho.append(faixa);
      return faixa;
    };
    const faixas = [copia('branca', false), copia('preta', true)];

    // ---- medidas: uma linha por lâmina, todas no mesmo corpo (o da linha mais larga cabendo na largura útil) ----
    const util = ((100 - 2 * MARGEM) / 100) * k.L;
    const amostras = [...faixas[0].querySelectorAll('.linha')];
    for (const linha of amostras) linha.style.fontSize = `${MEDIDA}px`;
    const maisLarga = Math.max(...amostras.map((linha) => linha.offsetWidth / MEDIDA - ESPACO), 1);
    const corpo = Math.min(util / maisLarga, CORPO_MAXIMO * k.A);
    for (const faixa of faixas) {
      [...faixa.querySelectorAll('.linha')].forEach((linha, j) => {
        linha.style.fontSize = `${corpo}px`;
        linha.style.left = `${j * 100 + MARGEM}cqw`;
        linha.style.top = `${ALTURA_DA_LINHA * k.A - corpo / 2}px`;
      });
    }
    return tl;
  },
};
