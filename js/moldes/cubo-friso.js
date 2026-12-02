// Cubo · Friso: tipografia como arquitetura. A sala aparece só por tom (o fundo mais escuro, as laterais um passo
// acima) e uma frase por vez mora na parede do fundo, inteira e parada para ser lida. Na troca, a frase sai pela
// lateral esquerda e a seguinte chega pela direita, dobrando a quina, na tira contínua esquerda | fundo | direita.
// Preto, branco e um único tamanho de texto miúdo. Original TÉRA (sem vídeo de referência). Família "cubo":
// js/sala3d.js. Refeito em 22/11/2026: antes a frase corria sem parar em corpo gigante e ficava cortada nas quinas,
// e a sala era desenhada com fios brancos.

import { FRASES, MARCA } from '../conteudo.js';
import { CSS_DA_SALA, SALA, criaSala } from '../sala3d.js';

const PARADA = 2.4;        // s com a frase parada no fundo
const PASSA = 2.6;         // s da troca de uma frase pela seguinte
const CABE = 0.84;         // a frase mais comprida ocupa esta fração da largura do fundo
const CORPO_MAXIMO = 0.42; // teto do corpo do texto, em fração da altura da parede
const ENTRE = SALA.fundura + 1.5;   // m entre uma frase e outra: com uma no fundo, as vizinhas ficam fora da sala
const COPIAS = 4;          // voltas da sequência de frases na tira, para a emenda nunca aparecer
const MEDIDA = 100;        // px do corpo de prova, só para medir a largura das frases
const MARGEM = 5;          // cqw
const INICIO = { esquerda: 0, fundo: SALA.fundura, direita: SALA.fundura + SALA.largura };   // m ao longo da tira

export default {
  id: 'cubo-friso',
  nome: 'Friso',
  origem: 'original',
  familia: 'cubo',
  usos: ['midia-interna', 'ooh', 'post', 'story', 'sinalizacao'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    frases: [FRASES[0], FRASES[2], FRASES[3]],
    lugar: MARCA.lugar,
    endereco: MARCA.endereco,
    perfil: MARCA.perfil,
  },
  css: `
    background: #000; color: #fff;
    ${CSS_DA_SALA}
    .sala-face { background: #161616; }
    .sala-fundo { background: #0a0a0a; }
    .friso { position: absolute; left: 0; top: 50%; margin: 0; white-space: nowrap; line-height: 1; will-change: transform;
      font-family: var(--m-titulo); font-weight: 500; letter-spacing: -0.04em; }
    .friso span { display: inline-block; }
    .cabeca { position: absolute; left: ${MARGEM}cqw; top: ${MARGEM}cqw; }
    .cabeca .m-logo { width: 25cqw; }
    .pe { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; bottom: ${MARGEM}cqw; display: grid; grid-template-columns: 1fr 1fr; align-items: end; }
    .miudo { margin: 0; font-family: var(--m-titulo); font-weight: 500; font-size: 2.5cqw; line-height: 1.22; }
    /* fora do retrato as arestas das laterais iriam dar no canto do logo: fica só o retângulo do fundo */
    @container (aspect-ratio > 0.9) { .cabeca .m-logo { width: 21cqw; } .miudo { font-size: 2.1cqw; } }
    @container (aspect-ratio > 1.2) {
      .cabeca { left: 3cqw; top: 3cqw; }
      .cabeca .m-logo { width: 15cqw; }
      .pe { left: 3cqw; right: 3cqw; bottom: 3cqw; }
      .miudo { font-size: 1.3cqw; }
    }
  `,
  monta(palco, c, k) {
    const frases = [c.frases].flat();
    const sala = criaSala(k, { metro: k.L / 13, faces: ['fundo', 'esquerda', 'direita'] });
    const frisos = Object.keys(INICIO).map((parede) => {
      const friso = k.el('p.friso', { style: { fontSize: `${MEDIDA}px` } },
        Array.from({ length: COPIAS }).flatMap(() => frases.map((frase) => k.el('span', { texto: frase, style: { marginRight: `${ENTRE * sala.metro}px` } }))));
      sala.faces[parede].append(friso);
      return { parede, friso };
    });
    palco.append(
      sala.cena,
      k.el('div.cabeca', {}, k.logo('linha', 'branco')),
      k.el('div.pe', {},
        k.el('p.miudo', {}, k.el('span', { texto: c.lugar }), k.el('br'), k.el('span', { texto: c.endereco })),
        k.el('p.miudo', { texto: c.perfil })));

    // a câmera fica na boca da sala, lente aberta: o fundo no meio, as laterais fugindo até a borda do quadro
    Object.assign(sala.cam, { z: SALA.fundura / 2 - 0.4, foco: k.paisagem ? 0.6 : 0.74 });
    // o corpo sai da frase mais comprida: ela tem de caber inteira na parede do fundo
    const palavras = [...frisos[0].friso.children];
    const maisLarga = Math.max(1, ...palavras.slice(0, frases.length).map((p) => p.offsetWidth));
    const corpo = Math.min(SALA.altura * sala.metro * CORPO_MAXIMO, (MEDIDA * CABE * SALA.largura * sala.metro) / maisLarga);
    frisos.forEach(({ friso }) => { friso.style.fontSize = `${corpo}px`; });
    // posição da tira (px, do começo dela) que deixa cada frase no meio do fundo; trabalha-se na segunda volta
    const meioDoFundo = (INICIO.fundo + SALA.largura / 2) * sala.metro;
    const paradas = palavras.map((p) => meioDoFundo - (p.offsetLeft + p.offsetWidth / 2));
    const n = frases.length;
    const tira = { x: paradas[n] };
    const tl = k.tl();
    let t = 0;
    frases.forEach((_, i) => {
      t += PARADA;
      tl.fromTo(tira, { x: paradas[n + i] }, { x: paradas[n + i + 1], duration: PASSA, ease: 'expo.inOut', immediateRender: false }, t);
      t += PASSA;
    });
    tl.to({}, { duration: 0 }, t);

    const escreve = () => {
      for (const { parede, friso } of frisos) {
        friso.style.transform = `translate3d(${tira.x - INICIO[parede] * sala.metro}px, -50%, 0)`;
      }
      sala.aplica();
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
