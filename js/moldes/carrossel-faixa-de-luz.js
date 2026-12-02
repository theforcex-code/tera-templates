// AJUSTE DE 22/11/2026: a borda iridescente e o halo saíram; fica uma borda reta só entre o preto e o branco.
// Carrossel Faixa de luz: "Da matéria à luz" contado pelo próprio fundo. A capa é preta (matéria); uma faixa de luz,
// faixa diagonal clara de borda iridescente discreta, nasce fina na capa e vai abrindo de lâmina em lâmina,
// atravessando todas as emendas, até a última ser toda branca, com o logo em preto. Uma palavra por lâmina
// (Terra → Escavação → Subsolo → Luz) e uma frase curta. A cor do texto sai da geometria da faixa: cada bloco
// procura um lugar todo no escuro (texto branco) ou todo na luz (texto preto), nunca em cima da borda.
// Original TÉRA (sem vídeo de referência).
// Ajuste de 22/11/2026: a luz deixou de abrir em curva, com borda de cor e halo. Agora é uma linha reta só, da
// base da capa ao alto da última lâmina: acima dela, preto; abaixo, branco. Nada redondo, nenhuma cor.

import { FRASES, MARCA } from '../conteudo.js';

const MARGEM = 7;          // cqw: respiro lateral de cada lâmina
// A faixa, em unidades do trilho: x em cqw desde a capa, y em cqh. u = x / (início da última lâmina).
const ABERTURA = Object.freeze({ nasce: 0.03 }); // em que ponto da capa a luz começa
const FORA = 130;          // cqh: abaixo do quadro
const HALO = 0;            // sem halo: a borda da luz é seca
const PASSO = 2;           // cqw: de quanto em quanto se desenha a borda
const FOLGA = 2.8;         // cqh: distância mínima entre um texto e a borda da luz

/** As bordas da luz em x (cqw do trilho): { alto, baixo } em cqh. A luz é tudo o que fica abaixo de uma reta. */
function bordas(x, total) {
  const u = x / total;
  if (u <= ABERTURA.nasce) return { alto: FORA, baixo: FORA };
  return { alto: 100 - (100 * (u - ABERTURA.nasce)) / (1 - ABERTURA.nasce), baixo: FORA };
}

/**
 * Polígono (clip-path, em % do trilho) entre duas linhas da faixa. Cada linha é [borda, desvio em cqh]: a borda
 * ('alto' | 'baixo') e quanto se afasta dela (negativo = para cima). O desvio cresce junto com a luz desde que
 * ela nasce, para a borda e o halo afinarem na ponta em vez de terminar cegos.
 */
function poligono(n, [bordaDeCima, desvioDeCima], [bordaDeBaixo, desvioDeBaixo]) {
  const total = (n - 1) * 100;
  const largura = n * 100;
  const nasce = ABERTURA.nasce * total;
  const xs = [];
  for (let x = nasce; x < largura + PASSO; x += PASSO) xs.push(Math.min(x, largura + 4));
  const afina = (x) => Math.min(1, Math.max(0, (x - nasce) / 30));
  const prende = (y) => Math.max(-20, Math.min(120, y));
  const ponto = (x, borda, desvio) => `${(x / largura) * 100}% ${prende(bordas(x, total)[borda] + desvio * afina(x))}%`;
  const cima = xs.map((x) => ponto(x, bordaDeCima, desvioDeCima));
  const baixo = xs.slice().reverse().map((x) => ponto(x, bordaDeBaixo, desvioDeBaixo));
  return `polygon(${[...cima, ...baixo].join(', ')})`;
}

export default {
  id: 'carrossel-faixa-de-luz',
  tipo: 'carrossel',
  nome: 'Faixa de luz',
  origem: 'original',
  familia: 'carrossel de fundo contínuo',
  usos: ['carrossel'],
  formatos: ['4:5', '1:1'],
  conteudo: {
    laminas: [
      { palavra: 'Terra', frase: FRASES[2] },
      { palavra: 'Escavação', frase: FRASES[6] },
      { palavra: 'Subsolo', frase: FRASES[4] },
      { palavra: 'Luz', frase: FRASES[3] },
    ],
    assinatura: MARCA.conceito,
    perfil: MARCA.perfil,
    arraste: 'Arraste',
  },
  css: `
    background: #000;
    .c-lamina { background: transparent; z-index: 2; color: #fff; }
    .c-lamina.toda-luz { background: #fff; color: #000; }
    .faixa, .borda, .halo, .halo .dentro { position: absolute; left: 0; top: 0; height: 100cqh; z-index: 1; pointer-events: none; }

    .escuro { color: #fff; }
    .claro { color: #000; }
    .cabeca { position: absolute; left: ${MARGEM}cqw; top: 5cqh; }
    .cabeca .m-logo { width: 27cqw; }
    .rodape span { position: absolute; bottom: 4.6cqh; font-family: var(--m-mono); font-size: 2.5cqw; letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap; }
    .rodape span:first-child { left: ${MARGEM}cqw; }
    .rodape span:last-child { right: ${MARGEM}cqw; }

    .bloco { position: absolute; left: ${MARGEM}cqw; display: grid; gap: 2.6cqh; justify-items: start; }
    .bloco.meio { top: 27cqh; }
    .bloco.alto { top: 12cqh; }
    .bloco.baixo { bottom: 13.5cqh; }
    .palavra { margin: 0; font-family: var(--m-titulo); font-weight: 500; font-size: 11.5cqw; line-height: 0.96; letter-spacing: -0.035em; margin-left: -0.03em; }
    .frase { margin: 0; max-width: 66cqw; font-family: var(--m-titulo); font-weight: 300; font-size: 5cqw; line-height: 1.12; letter-spacing: -0.02em; text-wrap: balance; }

    .fecho { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 5cqh; }
    .fecho .m-logo { width: 54cqw; }
    .fecho span { font-family: var(--m-mono); font-size: 2.7cqw; letter-spacing: 0.1em; text-transform: uppercase; }

    @container (aspect-ratio > 0.9) {
      .bloco { gap: 2cqh; }
      .bloco.meio { top: 24cqh; }
      .bloco.alto { top: 11cqh; }
      .bloco.baixo { bottom: 12.8cqh; }
      .palavra { font-size: 10cqw; }
      .frase { font-size: 4.4cqw; }
      .fecho .m-logo { width: 42cqw; }
    }
  `,
  monta(palco, c, k) {
    const textos = [c.laminas].flat();
    const n = textos.length + 1;
    const total = (n - 1) * 100;
    const { trilho, laminas, tl } = k.carrossel(n);

    // o fundo, num trilho só: o halo desfocado (o desfoque fica na caixa de fora, senão o recorte o corta seco),
    // as duas bordas iridescentes e a luz branca por cima
    const camada = (classe, fundo, cima, baixo) => k.el(`div.${classe}`, { style: { width: `${n * 100}cqw`, background: fundo, clipPath: poligono(n, cima, baixo) } });
    trilho.append(camada('faixa', '#fff', ['alto', 0], ['baixo', 0]));

    // onde fica um retângulo (em px da lâmina i): 'escuro', 'claro' ou null se encosta na borda da faixa
    const lado = (no, i) => {
      const r = no.getBoundingClientRect();
      const base = laminas[i].getBoundingClientRect();
      const x0 = i * 100 + ((r.left - base.left) / k.L) * 100;
      const x1 = i * 100 + ((r.right - base.left) / k.L) * 100;
      const y0 = ((r.top - base.top) / k.A) * 100;
      const y1 = ((r.bottom - base.top) / k.A) * 100;
      let veredito = '';
      for (let x = x0; x <= x1 + 0.01; x += Math.max(0.5, (x1 - x0) / 40)) {
        const { alto, baixo } = bordas(Math.min(x, x1), total);
        const aberta = baixo - alto > 0.01;
        const fora = !aberta || y1 < alto - FOLGA - HALO || y0 > baixo + FOLGA + HALO;
        const dentro = aberta && y0 > alto + FOLGA && y1 < baixo - FOLGA;
        const aqui = fora ? 'escuro' : dentro ? 'claro' : null;
        if (!aqui || (veredito && aqui !== veredito)) return null;
        veredito = aqui;
      }
      return veredito || 'escuro';
    };
    const pinta = (no, i) => { const cor = lado(no, i) ?? 'escuro'; no.classList.add(cor); return cor; };

    const rodape = (i, direita) => {
      const r = k.el('div.rodape', {}, k.el('span', { texto: k.pagina(i, n) }), k.el('span', { texto: direita }));
      laminas[i].append(r);
      [...r.children].forEach((s) => pinta(s, i));
    };

    textos.forEach((t, i) => {
      if (i === 0) laminas[0].append(k.el('div.cabeca', {}, k.logo('linha', 'branco')));
      const bloco = k.el('div.bloco', {}, k.el('h2.palavra', { texto: t.palavra }), t.frase ? k.el('p.frase', { texto: t.frase }) : null);
      laminas[i].append(bloco);
      // a capa guarda o meio (o logo está no alto); as outras tentam o alto e depois a base
      const lugares = i === 0 ? ['meio', 'baixo'] : ['alto', 'baixo', 'meio'];
      const procura = () => lugares.find((lugar) => {
        bloco.classList.remove('meio', 'alto', 'baixo');
        bloco.classList.add(lugar);
        return lado(bloco, i) != null;
      });
      // texto trocado que não cabe longe da borda: fica só a palavra, que é mais curta
      const certo = procura() ?? (bloco.children.length > 1 ? (bloco.lastElementChild.remove(), procura()) : null);
      if (!certo) { bloco.classList.remove('meio', 'alto', 'baixo'); bloco.classList.add(lugares[0]); }
      pinta(bloco, i);
      rodape(i, i === 0 ? `${c.arraste} →` : '→');
    });

    // fecho: a lâmina toda na luz, o logo em preto
    const ultima = laminas[n - 1];
    ultima.classList.add('toda-luz');
    ultima.append(k.el('div.fecho', {}, k.logo('empilhada', 'preto'), k.el('span', { texto: c.assinatura })));
    const fim = k.el('div.rodape', {}, k.el('span', { texto: k.pagina(n - 1, n) }), k.el('span', { texto: c.perfil }));
    ultima.append(fim);
    return tl;
  },
};
