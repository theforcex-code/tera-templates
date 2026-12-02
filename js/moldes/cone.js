// Tambor: um prisma de dez lados, visto de fora, enche o quadro; das suas faces aparecem quatro, cada uma
// uma coluna de fotos empilhadas que rola na vertical, sem parar, em sentido contrário ao da vizinha
// (uma sobe, a outra desce). O prisma não gira; perspectiva e sombra nas faces de lado dão o volume.
// Por cima, a frase da marca em branco.
// Referência: savee-tile-cone (15,96 s; uma cena só; faces 1 e 3 sobem e 2 e 4 descem a ~8 % da altura
// por segundo, linear; aresta entre a 2ª e a 3ª face no meio do quadro).

import { MARCA, FRASES } from '../conteudo.js';

const DURACAO_DO_LACO = 16;
const LADOS = 10;
const LARGURA_DA_FACE = 0.36;  // em fração da largura do quadro
const PERSPECTIVA = 4;         // distância do olho, em larguras do quadro
const ALTURA_DA_FOTO = 0.38;   // em fração da altura do quadro
const VAO = 0.006;             // vão entre fotos da mesma coluna, em fração da altura
const FOTOS_POR_COLUNA = 3;    // em 16 s cada coluna anda exatamente três fotos
// cada face: ângulo no prisma, sentido (−1 sobe, +1 desce), deslocamento inicial (emendas desencontradas) e sombra
const FACES = [
  { angulo: -54, sentido: -1, partida: 0.42, sombra: ['0.6', '0.28'] },
  { angulo: -18, sentido: 1, partida: 0.1, sombra: ['0.22', '0.04'] },
  { angulo: 18, sentido: -1, partida: 0.67, sombra: ['0.04', '0.22'] },
  { angulo: 54, sentido: 1, partida: 0.25, sombra: ['0.28', '0.6'] },
];

export default {
  id: 'cone',
  nome: 'Cone',
  origem: 'savee-tile-cone',
  familia: '3D',
  usos: ['midia-interna', 'ooh'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: {
    frase: [FRASES[0].split(' ').slice(0, 2).join(' '), FRASES[0].split(' ').slice(2).join(' ')],
    colunas: [
      ['sacralidade-1', 'plasma__plasma-rocha-macro', 'materia-luz__patrimonio-cru'],
      ['silhuetas__silhuetas-contraluz', 'sacralidade-3', 'plasma__tubos-organicos-mata'],
      ['materia-luz__limiar-de-luz', 'mata__botanica-iridescente', 'sacralidade-banco-1'],
      ['arquitetura__casarao-ambar', 'sacralidade-5', 'granular__subsolo-vagalumes'],
    ],
    cantos: [MARCA.nome, MARCA.conceito, MARCA.lugar, MARCA.perfil],
  },
  css: `
    background: #000;
    .cena { position: absolute; inset: 0; perspective-origin: 50% 50%; }
    .tambor { position: absolute; left: 50%; top: 0; width: 0; height: 100%; transform-style: preserve-3d; }
    .face { position: absolute; top: 0; height: 100%; overflow: hidden; background: #000; backface-visibility: hidden; }
    .trilho { position: absolute; left: 0; right: 0; top: 0; will-change: transform; }
    .trilho figure { height: ${ALTURA_DA_FOTO * 100}cqh; margin-bottom: ${VAO * 100}cqh; overflow: hidden; border-radius: 1.2cqmin; background: #111; }
    .sombra { position: absolute; inset: 0; pointer-events: none; }
    .frase { position: absolute; left: 0; right: 0; top: 50%; translate: 0 -50%; z-index: 10; text-align: center;
      font-family: var(--m-titulo); font-weight: 500; font-size: min(13.5cqw, 10cqh); letter-spacing: -0.03em; line-height: 0.88;
 color: #fff; text-shadow: 0 0 5cqmin rgba(0,0,0,0.5); }
    .frase span { display: block; }
  `,
  monta(palco, c, k) {
    // aceita uma lista de colunas (cada uma uma lista de fotos) ou uma lista só de fotos
    const colunas = Array.isArray(c.colunas?.[0]) ? c.colunas : [[c.colunas].flat()];
    const largura = LARGURA_DA_FACE * k.L;
    const apotema = largura / (2 * Math.tan(Math.PI / LADOS));
    const raio = apotema / Math.cos(Math.PI / LADOS);
    const passo = (ALTURA_DA_FOTO + VAO) * k.A;

    const trilhos = [];
    const faces = FACES.map((face, i) => {
      const fotos = [colunas[i % colunas.length]].flat();
      // duas voltas da coluna, mais uma foto, cobrem a janela da face durante todo o laço
      const figuras = [...fotos, ...fotos, fotos[0]].map((foto) => k.el('figure', {}, k.foto(foto)));
      const trilho = k.el('div.trilho', {}, figuras);
      trilhos.push(trilho);
      const lado = face.angulo < 0 ? 'right' : 'left';
      const sombra = k.el('div.sombra', { style: { background: `linear-gradient(to ${lado}, rgba(0,0,0,${face.sombra[0]}), rgba(0,0,0,${face.sombra[1]}))` } });
      return k.el('div.face', { style: { width: `${largura}px`, left: `${-largura / 2}px`,
        transform: `rotateY(${face.angulo}deg) translateZ(${apotema}px)` } }, trilho, sombra);
    });
    const tambor = k.el('div.tambor', { style: { transform: `translateZ(${-raio}px)` } }, faces);
    const cena = k.el('div.cena', { style: { perspective: `${PERSPECTIVA * k.L}px` } }, tambor);
    const frase = k.el('div.frase', {}, [c.frase].flat().map((linha) => k.el('span', { texto: linha })));
    palco.append(cena, frase, k.cantos(c.cantos));

    // instante zero: cada coluna no seu ponto de partida
    const volta = FOTOS_POR_COLUNA * passo;
    const inicio = (face) => -face.partida * passo - (face.sentido > 0 ? volta : 0);
    FACES.forEach((face, i) => k.gsap.set(trilhos[i], { y: inicio(face) }));

    const tl = k.tl();
    // rolagem linear: as colunas 1 e 3 sobem, 2 e 4 descem, cada uma exatamente três fotos por laço
    FACES.forEach((face, i) => {
      tl.fromTo(trilhos[i], { y: inicio(face) }, { y: inicio(face) + face.sentido * volta, duration: DURACAO_DO_LACO, ease: 'none', immediateRender: false }, 0);
    });
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
