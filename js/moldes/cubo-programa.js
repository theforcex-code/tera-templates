// Cubo · Programa: um post de agenda. A imagem toma o quadro inteiro e, de frente, a grade da programação em tarjas
// chapadas (preto com letra branca; a linha da vez inverte para branco com letra preta). Cada linha da grade tem o
// seu trecho de parede: quando a vez passa para a linha seguinte, a câmera vira até o trecho dela, atravessando as
// quinas. Original TÉRA (sem vídeo de referência). Família "cubo", medidas exatas: js/cubo.js.

import { MARCA, PROGRAMA } from '../conteudo.js';
import { CSS_DO_CUBO, CSS_DO_POST, EMENDA_NA_QUINA, criaCubo, criaFita, focoPara, naTira } from '../cubo.js';

const PARADA = 2.8;        // s em cada linha da grade
const VIRA = 1.4;          // s da câmera de um trecho ao seguinte
const VOLTA = 2.2;         // s da volta do último trecho ao primeiro
const TRECHOS = [10.88, 18.56, 26.24, 33.92];   // m na tira: lateral esquerda, fundo, fundo, lateral direita (em pé, o meio de cada imagem)

export default {
  id: 'cubo-programa',
  nome: 'Programa',
  origem: 'original',
  familia: 'cubo',
  leva: 2,
  usos: ['post', 'story', 'midia-interna', 'slideshow', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    fotos: ['materia__corredor-retrato', 'materia__sala-rasgada-alta', 'splat__riscos-r', 'materia-pb__escadas-rasgadas'],
    teto: 'splat__riscos',
    titulo: 'Programação',
    nota: 'Exemplo de grade. A agenda da sala sai em @terasaopaulo.',
    linhas: PROGRAMA,
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
  },
  css: `
    ${CSS_DO_CUBO}
    ${CSS_DO_POST}
    /* a grade fica no centro do quadro, com a imagem em volta */
    .grade { position: absolute; left: 5cqw; right: 5cqw; top: 50%; translate: 0 -50%; display: grid; grid-template-columns: max-content minmax(0, 1fr) max-content; gap: 0.7cqw; font-family: var(--m-titulo); font-weight: 500; }
    .grade-cabeca { grid-column: 1 / -1; background: #000; color: #fff; padding: 3cqw 3cqw 3.4cqw; display: grid; gap: 1.6cqw; }
    .grade-topo { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 4cqw; align-items: start; margin-bottom: 6cqw; }
    .grade-topo p { justify-self: end; text-align: right; max-width: none; text-wrap: balance; }
    .grade-topo .m-logo { width: 25cqw; }
    .grade-cabeca h2 { margin: 0; font-weight: 500; font-size: 8.6cqw; line-height: 1; letter-spacing: -0.035em; }
    .grade-cabeca p { margin: 0; font-size: 3.1cqw; line-height: 1.24; max-width: 62cqw; }
    .grade-linha { background: #000; color: #fff; padding: 2.1cqw 3cqw; grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; column-gap: 2cqw; align-items: baseline;
      font-size: 3.25cqw; line-height: 1.1; font-variant-numeric: tabular-nums; }
    .grade-linha span { white-space: nowrap; } .grade-linha span:last-child { text-align: right; }
    .grade-linha.da-vez { background: #fff; color: #000; }
    @container (aspect-ratio < 0.65) {
      .grade-cabeca h2 { font-size: 10.4cqw; } .grade-cabeca p { font-size: 3.8cqw; max-width: 76cqw; }
      .grade-linha { padding: 2.8cqw 3cqw; }
    }
    @container (aspect-ratio > 0.9) {
      .grade-cabeca h2 { font-size: 7.2cqw; } .grade-cabeca p { font-size: 2.7cqw; }
      .grade-linha { font-size: 3cqw; padding: 1.7cqw 3cqw; }
      .grade-topo .m-logo { width: 21cqw; }
    }
    @container (aspect-ratio > 1.2) {
      .grade { left: 50%; right: auto; width: 46cqw; translate: -50% -50%; gap: 0.4cqw; }
      .grade-cabeca { padding: 1.6cqw 1.8cqw 1.9cqw; gap: 0.9cqw; }
      .grade-topo { margin-bottom: 3cqw; } .grade-topo .m-logo { width: 15cqw; }
      .grade-cabeca h2 { font-size: 4.4cqw; } .grade-cabeca p { font-size: 1.5cqw; max-width: 34cqw; }
      .grade-linha { font-size: 1.65cqw; padding: 1cqw 1.8cqw; column-gap: 1cqw; }
    }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const itens = [c.linhas].flat().slice(0, TRECHOS.length);
    const cubo = criaCubo(k);
    criaFita(cubo, k, fotos, { passo: k.paisagem ? 15.36 : 7.68 }).poe(EMENDA_NA_QUINA);
    cubo.telas.teto.append(k.foto(c.teto));

    const linhas = itens.map((item) => k.el('div.grade-linha', {},
      k.el('span', { texto: item.quando }), k.el('span', { texto: item.o_que }), k.el('span', { texto: item.onde })));
    palco.append(
      cubo.cena,
      k.el('div.grade', {},
        k.el('div.grade-cabeca', {},
          k.el('div.grade-topo', {}, k.logo('linha', 'branco'), k.el('p.post-miudo', { texto: c.lugar })),
          k.el('h2', { texto: c.titulo }), k.el('p', { texto: c.nota })),
        linhas));

    const mira = { s: TRECHOS[0] };
    Object.assign(cubo.cam, { x: 0, y: 4.5, z: -8.3, foco: focoPara(k, k.paisagem ? 0.92 : 0.76) });

    const tl = k.tl();
    const vezes = [];   // instante em que cada linha passa a ser a da vez
    let t = 0;
    itens.forEach((_, i) => {
      vezes.push(t);
      t += PARADA;
      const ultimo = i === itens.length - 1;
      const dura = ultimo ? VOLTA : VIRA;
      tl.to(mira, { s: TRECHOS[(i + 1) % itens.length], duration: dura, ease: 'power3.inOut' }, t);
      t += dura;
    });
    tl.to({}, { duration: 0 }, t);
    const total = t;

    const escreve = () => {
      const agora = tl.time() % total;
      // a vez passa para a linha seguinte no meio da virada
      const vez = itens.reduce((achada, _, i) => (agora >= vezes[i] - VIRA / 2 ? i : achada), 0);
      const daVez = agora >= total - VOLTA / 2 ? 0 : vez;
      linhas.forEach((linha, i) => linha.classList.toggle('da-vez', i === daVez));
      Object.assign(cubo.cam, naTira(mira.s, k.paisagem ? 4.6 : 6.6));
      cubo.aplica();
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
