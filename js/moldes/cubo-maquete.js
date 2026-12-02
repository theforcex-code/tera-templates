// Cubo · Maquete: o cubo da sala visto de fora, pequeno e solto no preto, como uma maquete: três paredes de imagem
// e o contorno do chão. Trocar de conteúdo é entrar: a câmera avança pela boca até a parede do fundo tomar o quadro
// inteiro, fica, recua, a maquete gira um quarto de volta e a parede seguinte passa a ser o fundo. O título só
// existe com a maquete longe (muito preto, tipo grande); de perto a imagem fica sozinha, com o logo e a legenda.
// Original TÉRA (sem vídeo de referência). Família "cubo": js/sala3d.js.

import { FRASES } from '../conteudo.js';
import { CSS_DA_SALA, SALA, criaSala } from '../sala3d.js';

const LONGE = 1.3;         // s parado com a maquete longe
const AVANCO = 1.5;        // s para entrar (e para sair)
const PERTO = 2.0;         // s com a imagem em quadro cheio
const GIRO = 1.6;          // s do quarto de volta da maquete
const MARGEM = 5;          // cqw
const SAIDA = 130;         // % da altura da linha que o título anda para sumir da máscara
const CAMERA_LONGE = { z: 33, y: 9 };   // metros: fora da boca e acima
const SOBE = 5;            // graus a mais de mergulho, para a maquete ficar acima do meio do quadro
// giro que põe cada parede no fundo, e a meia-largura da sala nesse giro (distância do centro à parede)
const GIROS = { fundo: [0, SALA.fundura / 2], direita: [90, SALA.largura / 2], esquerda: [-90, SALA.largura / 2] };

export default {
  id: 'cubo-maquete',
  nome: 'Maquete',
  origem: 'original',
  familia: 'cubo',
  usos: ['slideshow', 'midia-interna', 'post', 'story', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    // a ordem é a do passeio: fundo, direita, esquerda
    fotos: ['splat__sala', 'materia__corredor-fuga', 'materia__faixas-diagonais'],
    titulos: [FRASES[6], FRASES[2], FRASES[3]],
    paredes: ['Parede do fundo', 'Parede direita', 'Parede esquerda'],
  },
  css: `
    background: #000; color: #fff;
    ${CSS_DA_SALA}
    .sala-chao { box-shadow: inset 0 0 0 max(0.16cqw, 1px) #fff; }
    .cabeca { position: absolute; left: ${MARGEM}cqw; top: ${MARGEM}cqw; }
    .cabeca .m-logo { width: 25cqw; }
    .legenda { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; top: ${MARGEM + 0.4}cqw; display: grid; grid-template-columns: 1fr 1fr; }
    .legenda p { grid-column: 2; }
    .miudo { margin: 0; font-family: var(--m-titulo); font-weight: 500; font-size: 2.5cqw; line-height: 1.22; font-variant-numeric: tabular-nums; }
    .titulos { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; bottom: ${MARGEM}cqw; display: grid; }
    .titulo { grid-area: 1 / 1; align-self: end; margin: 0; max-width: 84cqw; text-wrap: balance;
      font-family: var(--m-titulo); font-weight: 500; font-size: 10.6cqw; line-height: 1; letter-spacing: -0.04em; }
    @container (aspect-ratio < 0.65) { .titulo { font-size: 12.4cqw; max-width: 90cqw; } }
    @container (aspect-ratio > 0.9) {
      .titulo { font-size: 8.4cqw; max-width: 70cqw; }
      .cabeca .m-logo { width: 21cqw; }
      .miudo { font-size: 2.1cqw; }
    }
    @container (aspect-ratio > 1.2) {
      .cabeca { left: 3cqw; top: 3cqw; }
      .cabeca .m-logo { width: 15cqw; }
      .legenda { left: 3cqw; right: 3cqw; top: 3.2cqw; }
      .miudo { font-size: 1.3cqw; }
      .titulos { left: 3cqw; right: 3cqw; bottom: 3cqw; }
      .titulo { font-size: 5.2cqw; max-width: 46cqw; }
    }
    /* ajuste de 22/11/2026 */
    .sala-chao { box-shadow: none; }
  `,
  monta(palco, c, k) {
    const { gsap } = k;
    const fotos = [c.fotos].flat();
    const frases = [c.titulos].flat();
    const nomes = [c.paredes].flat();
    const ordem = ['fundo', 'direita', 'esquerda'];

    const sala = criaSala(k, { metro: k.L / 9, faces: ['fundo', 'esquerda', 'direita', 'chao'] });
    ordem.forEach((parede, i) => sala.faces[parede].append(k.foto(fotos[i % fotos.length])));
    const conta = k.el('span');
    const nome = k.el('span');
    const legenda = k.el('div.legenda', {}, k.el('p.miudo', {}, conta, k.el('br'), nome));
    const titulos = ordem.map((_, i) => k.el('h2.titulo', { texto: frases[i % frases.length] }));
    palco.append(
      sala.cena,
      k.el('div.cabeca', {}, k.logo('linha', 'branco')),
      legenda,
      k.el('div.titulos', {}, titulos));

    // de perto: a parede cobre a altura do quadro com uma folga; de longe: a câmera olha a maquete de cima
    const perto = (SALA.altura * (k.L / k.A)) / 1.05;
    // em paisagem a maquete fica menor e mais alta, para o título caber embaixo sem encostar nela
    const recuo = k.paisagem ? 1.5 : 1;
    const mergulho = -(Math.atan2(CAMERA_LONGE.y, CAMERA_LONGE.z) * 180) / Math.PI - (k.paisagem ? 4.4 : SOBE);
    const longe = { z: CAMERA_LONGE.z * recuo, y: CAMERA_LONGE.y * recuo, pitch: mergulho };
    Object.assign(sala.cam, longe);

    const linhas = titulos.map((titulo) => k.linhas(titulo));
    linhas.flat().forEach((linha) => Object.assign(linha.parentElement.style, { paddingBottom: '0.18em', marginBottom: '-0.18em' }));
    linhas.slice(1).forEach((grupo) => gsap.set(grupo, { yPercent: SAIDA }));

    const tl = k.tl();
    const marcos = [];
    let t = 0;
    ordem.forEach((parede, i) => {
      const seguinte = (i + 1) % ordem.length;
      const [, meia] = GIROS[parede];
      // entra
      t += LONGE;
      tl.to(linhas[i], { yPercent: -SAIDA, duration: 0.5, ease: 'power3.in', stagger: 0.05 }, t);
      tl.to(sala.cam, { z: -meia + perto, y: 0, pitch: 0, duration: AVANCO, ease: 'power3.inOut' }, t + 0.1);
      // de perto a imagem fica sozinha: a legenda sai num corte e volta com a maquete
      tl.set(legenda, { autoAlpha: 0 }, t + 0.1 + AVANCO * 0.45);
      tl.set(legenda, { autoAlpha: 1 }, t + AVANCO + 0.1 + PERTO + AVANCO * 0.6);
      t += AVANCO + 0.1 + PERTO;
      // sai, e a maquete gira para a parede seguinte
      tl.to(sala.cam, { ...longe, duration: AVANCO, ease: 'power3.inOut' }, t);
      tl.to(sala, { giro: GIROS[ordem[seguinte]][0], duration: GIRO, ease: 'power3.inOut' }, t + AVANCO * 0.55);
      tl.fromTo(linhas[seguinte], { yPercent: SAIDA }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, immediateRender: false }, t + AVANCO * 0.8);
      marcos.push({ quando: t + AVANCO * 0.7, qual: seguinte });
      t += AVANCO * 0.55 + GIRO;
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
