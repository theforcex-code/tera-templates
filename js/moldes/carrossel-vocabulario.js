// Carrossel Vocabulário: um verbete por lâmina. Cada palavra da marca vem em letras da largura da lâmina, e as
// letras são janelas de luz: cada palavra abre para a sua foto (nítida, do tamanho da palavra), somada a uma
// cor que corre em coordenadas do trilho, então a cor que sai pela última letra de uma lâmina continua na
// primeira letra da seguinte. Atrás de tudo, apagada, uma mesma foto atravessa o trilho inteiro (o véu), e um
// fio branco (o horizonte) atravessa todas as emendas, da capa ao fecho; as palavras pousam nele, a frase fica
// embaixo. A capa diz o conceito com a última palavra acesa (LUZ) e lista os verbetes; o fecho põe
// o logo no lugar da palavra.
// Original TÉRA (sem vídeo de referência).

import { FOTOS, MARCA } from '../conteudo.js';

const MARGEM = 7;              // cqw: respiro lateral de cada lâmina
const FIO = 69;                // cqh: altura do horizonte, igual em todas as lâminas
const MEDIDA = 200;            // px: tamanho em que a palavra é medida antes de ser esticada à largura da lâmina
const RESPIRO = 0.06;          // em: folga lateral da área de fundo (a última letra não perde a ponta)
const FOLGA_DO_FIO = 0.12;     // em: a linha de base da palavra fica pelo menos esta fração da letra acima do fio
const FOLGA_DA_TINTA = 0.07;   // em: e o ponto mais baixo da tinta (a cedilha do Ç) fica esta fração acima dele
const FOLGA_DO_LOGO = 3;       // cqw: a base do logo fica isto acima do fio
// a luz por baixo da foto: onde a foto é escura a letra ainda se lê (a foto entra somada, em "screen")
const LUZ = 'linear-gradient(90deg, #1d3cb0, #4a2fb8 20%, #8a2aa8 40%, #b0285e 58%, #7a2ab8 74%, #2f3cc8 88%, #1d4cb0)';
// proporção provável enquanto a foto não chegou (a medida certa entra assim que ela carrega)
const PROPORCAO_PROVAVEL = { p: 1.79, r: 0.8, q: 1 };
// logo em linha: caixa de 947,82 × 190,55, com a base das letras a 189,52 do alto
const LOGO = { largura: 947.816, altura: 190.551, base: 189.517 };

/** Posição de um nó em px dentro do trilho (soma os deslocamentos até o trilho; ignora a ampliação da galeria). */
function noTrilho(no, trilho) {
  let x = 0;
  let y = 0;
  for (let p = no; p && p !== trilho; p = p.offsetParent) { x += p.offsetLeft; y += p.offsetTop; }
  return { x, y };
}

const CORPO_MAXIMO = 0.15; // da largura: o teto do corpo da palavra (ajuste de 22/11/2026)

export default {
  id: 'carrossel-vocabulario',
  tipo: 'carrossel',
  nome: 'Vocabulário',
  origem: 'original',
  familia: 'carrossel de palavra',
  usos: ['carrossel'],
  formatos: ['4:5', '1:1'],
  conteudo: {
    sobre: 'Vocabulário',
    foto: 'plasma__macro-fluido-perlaceo',   // o véu, atrás de tudo
    // a luz dentro das letras: uma foto por palavra, na ordem das lâminas (capa primeiro)
    fotos: ['plasma__materia-plasma-hero', 'plasma__plasma-rocha-macro', 'silhuetas__silhuetas-contraluz', 'arquitetura__rio-digital-arquitetura', 'plasma__tubos-organicos-mata'],
    focoDaFoto: 0.42,         // fração da altura da foto que passa na linha do fio
    // a capa diz o conceito com a última palavra acesa: "Da matéria à" + LUZ
    capa: { linha: 'Da matéria à', palavra: 'Luz' },
    verbetes: [
      { palavra: 'Matéria', frase: 'A terra é a origem' },
      { palavra: 'Presença', frase: 'Estar junto é o acontecimento' },
      { palavra: 'Imagem', frase: 'A luz é a possibilidade' },
      { palavra: 'Mistério', frase: 'O que não se mostra também se deseja' },
    ],
    assinatura: MARCA.lugar,
    perfil: MARCA.perfil,
    arraste: 'Arraste',
  },
  css: `
    background: #000;
    /* as lâminas são transparentes: atrás delas corre o véu, a mesma foto apagada, só acima do horizonte */
    .c-lamina { background: transparent; color: #fff; }
    .veu { position: absolute; z-index: -1; left: 0; top: 0; height: ${FIO}cqh; background-repeat: no-repeat; opacity: 0.32;
      -webkit-mask-image: linear-gradient(180deg, transparent 6cqh, #000 ${FIO}cqh); mask-image: linear-gradient(180deg, transparent 6cqh, #000 ${FIO}cqh); }
    .cabeca, .rodape { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; display: flex; justify-content: space-between; align-items: center;
      font-family: var(--m-mono); font-size: 2.5cqw; line-height: 1; letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap; }
    .cabeca { top: 5cqh; height: 5.7cqw; }
    .rodape { bottom: 4.6cqh; }
    .cabeca .m-logo { width: 27cqw; }
    /* o respiro em volta da letra é área de fundo: o acento e o Ç ficam dentro dela e recebem a luz */
    .luz { position: absolute; z-index: 1; left: calc(${MARGEM}cqw - ${RESPIRO}em); top: 0; margin: 0; white-space: nowrap;
      font-family: var(--m-titulo); font-weight: 500; letter-spacing: -0.035em; line-height: 1;
      padding: 0.22em ${RESPIRO}em 0.26em; color: transparent; background-repeat: no-repeat; background-blend-mode: screen;
      -webkit-background-clip: text; background-clip: text; }
    .base { display: inline-block; width: 0; height: 0; vertical-align: baseline; }
    .frase { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; top: ${FIO + 3.6}cqh; margin: 0;
      font-family: var(--m-titulo); font-weight: 300; font-size: 6.6cqw; line-height: 1.07; letter-spacing: -0.025em; text-wrap: balance; }
    .linha { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; margin: 0;
      font-family: var(--m-titulo); font-weight: 300; font-size: 6.6cqw; line-height: 1; letter-spacing: -0.025em; }
    .indice { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; top: ${FIO + 4.2}cqh; margin: 0; padding: 0; list-style: none;
      display: grid; grid-template-columns: 1fr 1fr; grid-auto-flow: column; grid-template-rows: auto auto; gap: 2.2cqw 4cqw;
      font-family: var(--m-mono); font-size: 2.6cqw; line-height: 1; letter-spacing: 0.08em; text-transform: uppercase; }
    .indice li { display: flex; gap: 2.4cqw; }
    .fio { position: absolute; z-index: 2; top: ${FIO}cqh; height: 0.22cqw; background: #fff; transform: translateY(-50%); }
    .marco { position: absolute; z-index: 2; top: ${FIO}cqh; width: 1.5cqw; height: 1.5cqw; border-radius: 50%; background: #fff; transform: translate(-50%, -50%); }
    .m-logo.assina { position: absolute; left: ${MARGEM}cqw; width: 58cqw; }
    .pre { position: absolute; left: 0; top: 0; width: 1cqw; height: 1cqw; opacity: 0; pointer-events: none; }
    @container (aspect-ratio > 0.9) {
      .cabeca { top: 4.4cqh; }
      .rodape { bottom: 4.2cqh; }
      .frase { font-size: 5.6cqw; top: ${FIO + 3.4}cqh; }
      .linha { font-size: 5.6cqw; }
      .indice { top: ${FIO + 4}cqh; gap: 1.8cqw 4cqw; }
      .m-logo.assina { width: 50cqw; }
    }
    /* ajuste de 22/11/2026: a palavra em branco (sem foto nem degradê dentro da letra), menor; saem o fio e os marcos */
    .luz { color: #fff; background-image: none !important; }
    .fio, .marco { display: none; }
    .frase, .linha { font-weight: 500; }
  `,
  monta(palco, c, k) {
    const verbetes = [c.verbetes].flat().filter((v) => v && v.palavra);
    const n = verbetes.length + 2;
    const { trilho, laminas, tl } = k.carrossel(n);
    const fioPx = (FIO / 100) * k.A;
    const larguraUtil = ((100 - 2 * MARGEM) / 100) * k.L;
    const rodape = (i, direita) => k.el('div.rodape', {}, k.el('span', { texto: k.pagina(i, n) }), k.el('span', { texto: direita }));

    // uma palavra acesa: esticada à largura útil da lâmina, com a linha de base logo acima do fio
    const pincel = document.createElement('canvas').getContext('2d');
    const pousa = (lamina, texto) => {
      const base = k.el('span.base');
      const palavra = k.el('h2.luz', { texto, style: { fontSize: `${MEDIDA}px` } }, base);
      lamina.append(palavra);
      const medida = palavra.offsetWidth - 2 * RESPIRO * MEDIDA || 1;
      const tamanho = Math.min((MEDIDA * larguraUtil) / medida, CORPO_MAXIMO * k.L); // tamanho de título, não de faixa
      palavra.style.fontSize = `${tamanho}px`;
      // o que desce da linha de base (a cedilha do Ç) também tem de ficar acima do fio
      const estilo = getComputedStyle(palavra);
      pincel.font = `${estilo.fontWeight} ${tamanho}px ${estilo.fontFamily}`;
      const descida = pincel.measureText(String(texto).toLocaleUpperCase('pt-BR')).actualBoundingBoxDescent || 0;
      const folga = Math.max(FOLGA_DO_FIO * tamanho, descida + FOLGA_DA_TINTA * tamanho);
      palavra.style.top = `${fioPx - folga - base.offsetTop}px`;
      return { palavra, tamanho };
    };

    // capa: o logo; o conceito com a última palavra acesa, pousada no fio; embaixo, o índice dos verbetes
    const capa = laminas[0];
    capa.append(k.el('div.cabeca', {}, k.logo('linha', 'branco'), k.el('span', { texto: c.sobre })));
    const { palavra: luz } = pousa(capa, c.capa?.palavra);
    const linha = k.el('p.linha', { texto: c.capa?.linha });
    capa.append(linha,
      k.el('ol.indice', {}, verbetes.map((v, i) => k.el('li', {}, k.el('span', { texto: String(i + 1).padStart(2, '0') }), k.el('span', { texto: v.palavra })))),
      rodape(0, `${c.arraste} →`));
    // a linha do conceito fica logo acima do topo das letras de LUZ (o topo da versal mede ~0,7 da letra)
    const tamanhoDaLuz = parseFloat(luz.style.fontSize);
    const topoDaVersal = luz.offsetTop + luz.querySelector('.base').offsetTop - 0.72 * tamanhoDaLuz;
    linha.style.top = `${topoDaVersal - linha.offsetHeight - 0.06 * tamanhoDaLuz}px`;

    // um verbete por lâmina
    verbetes.forEach((v, j) => {
      const lamina = laminas[j + 1];
      lamina.append(k.el('div.cabeca', {}, k.el('span', { texto: c.sobre }), k.el('span', { texto: String(j + 1).padStart(2, '0') })));
      pousa(lamina, v.palavra);
      lamina.append(k.el('p.frase', { texto: v.frase }), rodape(j + 1, '→'));
    });

    // fecho: o logo toma o lugar da palavra, pousado no mesmo fio
    const fecho = laminas[n - 1];
    const assina = k.logo('linha', 'branco', { class: 'm-logo assina' });
    fecho.append(k.el('div.cabeca', {}, k.el('span', { texto: c.sobre })), assina, k.el('p.frase', { texto: c.assinatura }), rodape(n - 1, c.perfil));
    const larguraDoLogo = assina.getBoundingClientRect().width / (palco.getBoundingClientRect().width / k.L || 1);
    const alturaDoLogo = (larguraDoLogo * LOGO.altura) / LOGO.largura;
    assina.style.top = `${fioPx - (FOLGA_DO_LOGO / 100) * k.L - (alturaDoLogo * LOGO.base) / LOGO.altura}px`;

    // o horizonte: um fio da margem da capa à margem do fecho, com um marco no começo de cada lâmina
    trilho.append(k.el('div.fio', { style: { left: `${MARGEM}cqw`, width: `${n * 100 - 2 * MARGEM}cqw` } }));
    for (let i = 0; i < n; i += 1) trilho.append(k.el('div.marco', { style: { left: `${i * 100 + MARGEM}cqw` } }));
    trilho.append(k.el('div.marco', { style: { left: `${n * 100 - MARGEM}cqw` } }));

    // a mesma foto atrás do trilho inteiro: o trilho é sempre mais largo que a foto, então a largura dele manda.
    // Ela aparece apagada no véu (vidro fumê acima do horizonte) e acesa dentro das letras.
    const pre = k.foto(c.foto, { class: 'pre' });
    const veu = k.el('div.veu', { style: { width: `${n * 100}cqw` } });
    trilho.append(pre, veu);
    const endereco = pre.getAttribute('src');
    const fotos = [c.fotos].flat().filter(Boolean);
    const luzes = [...palco.querySelectorAll('.luz')].map((no, i) => {
      // a foto de cada palavra entra como <img> escondida para o motor esperar por ela antes da primeira lâmina
      const dela = k.foto(fotos.length ? fotos[i % fotos.length] : c.foto, { class: 'pre' });
      trilho.append(dela);
      return { no, endereco: dela.getAttribute('src'), ...noTrilho(no, trilho) };
    });
    const inicio = 0;
    const larguraDaLuz = n * k.L;
    const foco = Number(c.focoDaFoto ?? 0.5);
    const acende = (proporcao) => {
      const alturaDaFoto = larguraDaLuz / proporcao;
      const topoDaFoto = fioPx - foco * alturaDaFoto;
      for (const { no, endereco: dela, x, y } of luzes) {
        no.style.backgroundImage = `url("${dela}"), ${LUZ}`;
        no.style.backgroundSize = `cover, ${larguraDaLuz}px ${k.A}px`;
        no.style.backgroundPosition = `50% 50%, ${inicio - x}px ${-y}px`;
      }
      veu.style.backgroundImage = `url("${endereco}")`;
      veu.style.backgroundSize = `${larguraDaLuz}px ${alturaDaFoto}px`;
      veu.style.backgroundPosition = `${inicio}px ${topoDaFoto}px`;
    };
    acende(PROPORCAO_PROVAVEL[FOTOS[c.foto]?.forma] ?? PROPORCAO_PROVAVEL.p);
    const exata = () => { if (pre.naturalWidth && pre.naturalHeight) acende(pre.naturalWidth / pre.naturalHeight); };
    if (pre.complete) exata();
    else pre.addEventListener('load', exata, { once: true });
    return tl;
  },
};
