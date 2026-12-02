// Carrossel Folha de contato: UMA fileira de fotos corre por todas as lâminas, sobre papel branco, como uma folha
// de contato: fotos grandes em preto e branco (da escavação, da luz e as duas da sala de verdade), cada uma com o
// seu número em mono embaixo. O passo do quadro é de 2/3 de lâmina (três quadros a cada duas lâminas), então
// nenhuma emenda cai entre quadros: elas cortam os quadros a 1/4 e a 3/4, alternando, e as lâminas alternam um
// quadro inteiro ao centro e duas metades. Acima da fileira, uma palavra grande por lâmina (Da matéria à luz:
// Matéria, Escavação, Subsolo, Pedra, Luz); abaixo, um rótulo em mono. O fecho assina com o logo.
// Original TÉRA (sem vídeo de referência). Refeito em 22/11/2026: saíram a película preta e os furos de filme,
// e as fotos cresceram para ocupar a lâmina.

import { FRASES, LIGACOES, MARCA, PALAVRAS } from '../conteudo.js';

const MARGEM = 7;                 // cqw: respiro lateral de cada lâmina
const MEDIDA = 200;               // px: tamanho em que as palavras são medidas antes de ajustar o corpo
const PASSO = 200 / 3;            // cqw: de um quadro ao seguinte (três quadros a cada duas lâminas)
const LARGO = 62;                 // cqw: largura do quadro; o resto do passo é o papel entre quadros
const FAIXA_DO_NUMERO = 5;        // cqw: abaixo dos quadros, onde fica o número de cada um
const NUMERO_ABAIXO = 1.7;        // cqw: do pé do quadro ao número
const RESPIRO = 3;                // cqw: do pé da letra mais funda (a cedilha) até a tira
const PRIMEIRO_NUMERO = 11;       // o quadro inteiro da capa é o 12
// medidas que mudam com o formato (cqw): altura do quadro, onde a tira começa, corpo máximo da palavra
const FORMATO = {
  retrato: { quadro: 63, tira: 38, palavra: 0.17 },
  quadrado: { quadro: 50, tira: 27, palavra: 0.135 },
};

export default {
  id: 'carrossel-contato',
  tipo: 'carrossel',
  nome: 'Folha de contato',
  origem: 'original',
  familia: 'carrossel de tira de filme',
  usos: ['carrossel'],
  formatos: ['4:5', '1:1'],
  conteudo: {
    // um quadro por foto, na ordem da tira (o 1º só aparece em lasca na borda da capa). Os quadros inteiros,
    // ao centro das lâminas 1, 3 e 5, são o 2º, o 5º e o 8º; as duas da sala de verdade ficam no 5º e no 9º.
    fotos: [
      'sacralidade-5', 'sacralidade-3', 'sacralidade-banco-1', 'sacralidade-2', 'sala__escada-rolante',
      'sacralidade-4', 'sacralidade-1', 'comunhao-banco-2', 'sala__pilares', 'ineditismo-banco-1',
    ],
    // uma por lâmina antes do fecho: a palavra grande acima da tira e o rótulo abaixo
    paginas: [
      { palavra: PALAVRAS[0], rotulo: MARCA.conceito },                  // Matéria · Da matéria à luz
      { palavra: PALAVRAS[11], rotulo: FRASES[2] },                      // Escavação · A terra é a origem
      { palavra: PALAVRAS[8], rotulo: `${LIGACOES[2]} · ${MARCA.lugar}` }, // Subsolo · A sala · Mata São Paulo
      { palavra: PALAVRAS[9], rotulo: FRASES[4] },                       // Pedra · O que não se mostra também se deseja
      { palavra: PALAVRAS[1], rotulo: FRASES[3] },                       // Luz · A luz é a possibilidade
    ],
    lugar: MARCA.lugar,
    endereco: `${MARCA.endereco} · ${MARCA.cidade}`,
    perfil: MARCA.perfil,
    arraste: 'Arraste',
  },
  css: `
    background: #fff;
    .c-lamina { background: #fff; color: #000; }
    .cabeca, .rodape, .rotulo { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; display: flex; justify-content: space-between; align-items: center;
      font-family: var(--m-mono); font-size: 2.5cqw; line-height: 1; letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap; }
    .cabeca { top: 5cqh; height: 5.7cqw; }
    .cabeca .m-logo { width: 27cqw; }
    .rodape { bottom: 4.6cqh; }
    .palavra { position: absolute; left: ${MARGEM}cqw; margin: 0; white-space: nowrap; font-family: var(--m-titulo); font-weight: 500;
      line-height: 1; letter-spacing: -0.035em; }
    .base { display: inline-block; width: 0; height: 0; vertical-align: baseline; }
    .m-logo.assina { position: absolute; left: ${MARGEM}cqw; width: 40cqw; }
    .tira { position: absolute; z-index: 2; left: 0; overflow: hidden; }
    .quadro { position: absolute; top: 0; width: ${LARGO}cqw; overflow: hidden; background: #1a1a1a; }
    .quadro img { filter: grayscale(1) contrast(1.12) brightness(0.96); }
    .numero { position: absolute; font-family: var(--m-mono); font-size: 2.4cqw; line-height: 1; letter-spacing: 0.06em; color: #000; white-space: nowrap; }
    @container (aspect-ratio > 0.9) {
      .cabeca { top: 4.4cqh; }
      .rodape { bottom: 4.2cqh; }
      .m-logo.assina { width: 30cqw; }
    }
  `,
  monta(palco, c, k) {
    const paginas = [c.paginas].flat().filter(Boolean);
    const fotos = [c.fotos].flat().filter(Boolean);
    const n = paginas.length + 1;
    const { trilho, laminas, tl } = k.carrossel(n);
    const forma = k.A / k.L > 1.1 ? FORMATO.retrato : FORMATO.quadrado;
    const altoDaTira = forma.quadro + FAIXA_DO_NUMERO;
    const abaixoDaTira = forma.tira + altoDaTira + 3.4;

    // ---- o que é de cada lâmina: palavra, rótulo, rodapé (a capa ganha o logo; o fecho, a assinatura) ----
    const palavras = paginas.map((p, i) => {
      const palavra = k.el('p.palavra', { texto: p.palavra }, k.el('span.base'));
      laminas[i].append(
        palavra,
        k.el('div.rotulo', { style: { top: `${abaixoDaTira}cqw` } }, k.el('span', { texto: p.rotulo })),
        k.el('div.rodape', {}, k.el('span', { texto: k.pagina(i, n) }), k.el('span', { texto: i === 0 ? `${c.arraste} →` : '→' })),
      );
      return palavra;
    });
    laminas[0].append(k.el('div.cabeca', {}, k.logo('linha', 'preto'), k.el('span', { texto: c.lugar })));
    const ultima = laminas[n - 1];
    const assinatura = k.logo('empilhada', 'preto', { class: 'm-logo assina' });
    ultima.append(
      assinatura,
      k.el('div.rotulo', { style: { top: `${abaixoDaTira}cqw` } }, k.el('span', { texto: c.endereco })),
      k.el('div.rodape', {}, k.el('span', { texto: k.pagina(n - 1, n) }), k.el('span', { texto: c.perfil })),
    );

    // todas as palavras no mesmo corpo: o maior que deixa a mais longa dentro da margem
    palavras.forEach((p) => { p.style.fontSize = `${MEDIDA}px`; });
    const maisLarga = Math.max(...palavras.map((p) => p.offsetWidth), 1);
    const corpo = Math.min(forma.palavra * k.L, (MEDIDA * ((100 - 2 * MARGEM) / 100) * k.L) / maisLarga);
    // a linha de base é a mesma em todas as lâminas: a letra mais funda (a cedilha de Escavação) para um respiro
    // acima da tira; o logo do fecho pousa nessa mesma linha
    const regua = document.createElement('canvas').getContext('2d');
    const estilo = getComputedStyle(palavras[0]);
    regua.font = `${estilo.fontWeight} 100px ${estilo.fontFamily}`;
    const desce = Math.max(0, ...paginas.map((p) => (regua.measureText(p.palavra).actualBoundingBoxDescent || 0) / 100));
    const linhaDeBase = ((forma.tira - RESPIRO) / 100) * k.L - desce * corpo;
    palavras.forEach((p) => {
      p.style.fontSize = `${corpo}px`;
      p.style.top = `${linhaDeBase - p.querySelector('.base').offsetTop}px`;
    });
    assinatura.style.bottom = `${k.A - linhaDeBase}px`;

    // ---- a fileira de fotos, no trilho: de ponta a ponta, sangrando nas duas bordas ----
    // o quadro que contém a 1ª emenda é cortado a 1/4 dele; daí para trás até o primeiro que aparece
    const ancora = 100 - (LARGO - (100 % PASSO)) / 2;
    let x = ancora - Math.floor((ancora + LARGO) / PASSO) * PASSO;
    const tira = k.el('div.tira', { style: { top: `${forma.tira}cqw`, width: `${n * 100}cqw`, height: `${altoDaTira}cqw` } });
    const baseDosNumeros = forma.quadro + NUMERO_ABAIXO;
    for (let q = 0; x < n * 100; q += 1, x += PASSO) {
      const id = fotos[q % fotos.length];
      const numero = PRIMEIRO_NUMERO + q;
      tira.append(
        k.el('div.quadro', { style: { left: `${x.toFixed(3)}cqw`, height: `${forma.quadro}cqw` } }, k.foto(id)),
        k.el('span.numero', { texto: String(numero).padStart(2, '0'), style: { left: `${x.toFixed(3)}cqw`, top: `${baseDosNumeros}cqw` } }),
      );
    }
    trilho.append(tira);
    return tl;
  },
};
