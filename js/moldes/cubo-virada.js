// Cubo · Virada: a página é um cartaz suíço (logo, janela, legenda, título) e a janela olha de dentro do cubo da sala.
// Cada conteúdo mora numa parede de LED (esquerda, fundo, direita). Trocar de conteúdo é virar a câmera: a parede
// sai pela quina e a seguinte entra, com a lente abrindo um instante para a caixa aparecer. Da direita para a
// esquerda a câmera varre o U inteiro, passando pelo fundo. O título troca na vertical, por máscara, enquanto a
// sala vira na horizontal. Original TÉRA (sem vídeo de referência). Família "cubo": js/sala3d.js.

import { FRASES, MARCA } from '../conteudo.js';
import { CSS_DA_SALA, criaSala } from '../sala3d.js';

const PARADA = 3.4;        // s de leitura em cada parede
const VIRADA = 1.7;        // s de um quarto de volta
const VARREDURA = 2.9;     // s da meia-volta que atravessa o fundo
const FOLGA = 1.06;        // quanto a parede sobra da janela, em repouso
const ABERTURA = 0.66;     // quanto a lente abre no meio da virada (fração do foco de repouso)
const MARGEM = 5;          // cqw
const SAIDA = 130;         // % da altura da linha que o título anda para sumir da máscara
// de frente para cada parede, a partir do centro da sala: [yaw, largura da parede em m, distância em m]
const PAREDES = { fundo: 0, direita: 90, esquerda: -90 };

export default {
  id: 'cubo-virada',
  nome: 'Virada',
  origem: 'original',
  familia: 'cubo',
  usos: ['post', 'slideshow', 'midia-interna', 'ooh', 'story'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    // a ordem é a do passeio: fundo, direita, esquerda
    fotos: ['materia__corredor-fuga', 'splat__sala', 'splat__borrao'],
    titulos: [FRASES[2], FRASES[3], FRASES[5]],
    paredes: ['Parede do fundo', 'Parede direita', 'Parede esquerda'],
    lugar: MARCA.lugar,
    endereco: MARCA.endereco,
  },
  css: `
    background: #fff; color: #000;
    ${CSS_DA_SALA}
    .cabeca { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; top: ${MARGEM}cqw; display: grid; grid-template-columns: 1fr 1fr; align-items: start; }
    .cabeca .m-logo { width: 25cqw; }
    .miudo { margin: 0; font-family: var(--m-titulo); font-weight: 500; font-size: 2.5cqw; line-height: 1.22; letter-spacing: 0; font-variant-numeric: tabular-nums; }
    .janela { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; top: 15cqh; height: 46cqh; background: #000; overflow: hidden; }
    .sala-face { background: #000; }
    .legenda { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; top: 62.6cqh; display: grid; grid-template-columns: 1fr 1fr; }
    .titulos { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; bottom: ${MARGEM}cqw; display: grid; }
    .titulo { grid-area: 1 / 1; align-self: end; margin: 0; max-width: 82cqw; text-wrap: balance;
      font-family: var(--m-titulo); font-weight: 500; font-size: 10.6cqw; line-height: 1; letter-spacing: -0.04em; }
    @container (aspect-ratio < 0.65) {
      .janela { top: 12cqh; height: 52cqh; }
      .legenda { top: 65.4cqh; }
      .titulo { font-size: 13cqw; max-width: 90cqw; }
    }
    @container (aspect-ratio > 0.9) {
      .janela { top: 14cqh; height: 52cqh; }
      .legenda { top: 68cqh; }
      .titulo { font-size: 8.4cqw; max-width: 70cqw; }
      .cabeca .m-logo { width: 21cqw; }
      .miudo { font-size: 2.1cqw; }
    }
    @container (aspect-ratio > 1.2) {
      .cabeca { right: auto; width: 34cqw; grid-template-columns: 1fr; gap: 2.4cqw; top: 3cqw; left: 3cqw; }
      .cabeca .m-logo { width: 15cqw; }
      .miudo { font-size: 1.3cqw; }
      .janela { left: 40cqw; right: 3cqw; top: 3cqw; height: auto; bottom: 3cqw; }
      .legenda { left: 3cqw; right: auto; width: 34cqw; top: 13cqw; grid-template-columns: 1fr; gap: 0.3cqw; }
      .titulos { left: 3cqw; right: auto; width: 34cqw; bottom: 2.4cqw; }
      .titulo { font-size: 4.9cqw; max-width: 34cqw; }
    }
  `,
  monta(palco, c, k) {
    const { gsap } = k;
    const fotos = [c.fotos].flat();
    const frases = [c.titulos].flat();
    const nomes = [c.paredes].flat();
    const ordem = ['fundo', 'direita', 'esquerda'];

    const sala = criaSala(k, { metro: k.L / 11 });
    ordem.forEach((parede, i) => sala.faces[parede].append(k.foto(fotos[i % fotos.length])));
    const janela = k.el('div.janela', {}, sala.cena);
    const conta = k.el('p.miudo');
    const nome = k.el('p.miudo');
    const titulos = ordem.map((_, i) => k.el('h2.titulo', { texto: frases[i % frases.length] }));

    palco.append(
      k.el('div.cabeca', {}, k.logo('linha', 'preto'), k.el('p.miudo', {}, k.el('span', { texto: c.lugar }), k.el('br'), k.el('span', { texto: c.endereco }))),
      janela,
      k.el('div.legenda', {}, conta, nome),
      k.el('div.titulos', {}, titulos));

    // foco de repouso: a parede mais distante ainda cobre a janela inteira, com uma folga
    const { width: lj, height: aj } = janela.getBoundingClientRect();
    const cobre = (largura, distancia) => Math.max(lj / (largura / distancia), aj / (8.64 / distancia));
    const repouso = (FOLGA * Math.max(cobre(15.36, 7.36), cobre(14.72, 7.68))) / k.L;
    sala.cam.foco = repouso;

    const linhas = titulos.map((titulo) => k.linhas(titulo));
    // a máscara de cada linha ganha folga embaixo: sem ela a perna do g e do p é cortada
    linhas.flat().forEach((linha) => Object.assign(linha.parentElement.style, { paddingBottom: '0.18em', marginBottom: '-0.18em' }));
    linhas.slice(1).forEach((grupo) => gsap.set(grupo, { yPercent: SAIDA }));

    const tl = k.tl();
    const passos = [
      { para: 1, dura: VIRADA },      // fundo → direita
      { para: 2, dura: VARREDURA },   // direita → esquerda, passando pelo fundo
      { para: 0, dura: VIRADA },      // esquerda → fundo
    ];
    const marcos = [];   // instante em que a legenda passa a falar da parede seguinte
    let t = 0;
    let de = 0;
    passos.forEach(({ para, dura }) => {
      t += PARADA;
      tl.to(sala.cam, { yaw: PAREDES[ordem[para]], duration: dura, ease: 'power3.inOut' }, t);
      tl.to(sala.cam, { foco: repouso * ABERTURA, duration: dura / 2, ease: 'power2.inOut' }, t);
      tl.to(sala.cam, { foco: repouso, duration: dura / 2, ease: 'power2.inOut' }, t + dura / 2);
      tl.to(linhas[de], { yPercent: -SAIDA, duration: 0.5, ease: 'power3.in', stagger: 0.05 }, t + 0.05);
      tl.fromTo(linhas[para], { yPercent: SAIDA }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, immediateRender: false }, t + dura * 0.55);
      marcos.push({ quando: t + dura / 2, qual: para });
      t += dura;
      de = para;
    });
    tl.to({}, { duration: 0 }, t);

    const escreve = () => {
      const agora = tl.time();
      const qual = marcos.reduce((achado, marco) => (agora >= marco.quando ? marco.qual : achado), 0);
      conta.textContent = `${qual + 1}/${ordem.length}`;
      nome.textContent = nomes[qual % nomes.length] ?? '';
      sala.aplica();
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
