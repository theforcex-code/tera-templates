// Pavilhão: um prisma octogonal oco, com uma foto em cada face, gira em 3D sobre o preto. Entra girando
// rápido e desacelera; depois avança uma face (45°) a cada 1,33 s, como um relógio, com a câmera ora de
// cima, ora baixando, ora inclinando; acelera até virar giro contínuo com um tombo completo, pousa na
// primeira foto e vira uma silhueta branca chapada. Os rótulos ficam fixos por cima, em modo diferença.
// Referência: savee-tile-polygon (43,67 s; aqui o mesmo arco em 16 s, com 6 passos regulares e 5 acelerando).

import { FRASES, MARCA } from '../conteudo.js';

const DURACAO_DO_LACO = 16;
const FACES = 8;
const GIRO_DE_ENTRADA = 1440;     // 4 voltas, expo.out
const BATIDA = 4 / 3;             // 32 quadros a 24 q/s
const PASSOS_REGULARES = [0, 1, 2, 3, 4, 5].map((n) => 3.08 + n * BATIDA);
const PASSOS_ACELERANDO = [10.67, 11.42, 11.92, 12.25, 12.58];
const PASSO = 0.25;               // power3.inOut
const CIMA = -12;                 // câmera um pouco de cima: vê-se o avesso das faces de trás pela borda de cima
const INICIO_DO_CLIMAX = 12.83;
const POUSO = 15;                 // fim do giro do clímax, de volta à primeira foto
const ESCURECE = 15.2;
const SILHUETA = 15.4;

export default {
  id: 'polygon',
  nome: 'Pavilhão',
  origem: 'savee-tile-polygon',
  familia: '3D',
  usos: ['midia-interna', 'interface'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    rotulos: [[MARCA.nome, MARCA.cidade], ['Da matéria', 'à luz'], [MARCA.lugar, MARCA.perfil]],
    lema: FRASES[1],
    fotos: [
      'arquitetura__casarao-ambar', 'mata__botanica-iridescente', 'silhuetas__silhuetas-contraluz', 'sacralidade-banco-1',
      'materia-luz__patrimonio-cru', 'materia-luz__limiar-de-luz', 'arquitetura__fita-digital-escadaria', 'sacralidade-2',
    ],
  },
  css: `
    background: #000;
    .cena { position: absolute; inset: 0; }
    .camera, .prisma { position: absolute; left: 50%; top: 50%; width: 0; height: 0; transform-style: preserve-3d; }
    .face { position: absolute; transform-style: preserve-3d; }
    .face > div { position: absolute; inset: 0; overflow: hidden; border-radius: 0.8cqmin; backface-visibility: hidden; background: #111; }
    .face img { position: absolute; inset: 0; }
    .verso { transform: rotateY(180deg); }
    .verso img { filter: brightness(0.42); }
    .veu { position: absolute; inset: 0; background: #000; opacity: 0; }
    .silhueta .face > div { background: #fff; }
    .silhueta .face img, .silhueta .veu { visibility: hidden; }
    .rotulo { position: absolute; top: 50%; translate: 0 -50%; z-index: 3; color: #fff; mix-blend-mode: difference;
      font-family: var(--m-titulo); font-weight: 500; font-size: max(1.7cqw, 1.3cqh); line-height: 1.05; letter-spacing: 0.02em; }
    .rotulo p { margin: 0; }
    .r0 { left: 2.5cqw; }
    .r1 { left: 50%; translate: -50% -50%; text-align: center; }
    .r2 { right: 2.5cqw; text-align: right; }
    .lema { position: absolute; left: 0; right: 0; top: 4cqh; z-index: 3; text-align: center; color: #fff; mix-blend-mode: difference;
      font-family: var(--m-titulo); font-weight: 500; font-size: max(1.3cqw, 1cqh); letter-spacing: 0.04em; }
    .marca { position: absolute; left: 50%; bottom: 4cqh; z-index: 3; translate: -50% 0; width: max(5cqw, 4cqh); mix-blend-mode: difference; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    // face com ~31,5 % do menor lado e 1,65 vez mais alta; o raio do octógono (apótema) é 1,207 × a face
    // (com 34 % o prisma ocupava 98 % da largura e a face da ponta saía do palco na inclinação de 8,3–9,3 s)
    const largura = 0.315 * Math.min(k.L, k.A);
    const altura = 1.65 * largura;
    const apotema = 1.207 * largura;
    const veus = [];
    const faces = Array.from({ length: FACES }, (_, i) => {
      const veu = k.el('i.veu');
      veus.push(veu);
      return k.el('div.face', {}, k.el('div.frente', {}, k.foto(fotos[i % fotos.length]), veu), k.el('div.verso', {}, k.foto(fotos[i % fotos.length])));
    });
    const prisma = k.el('div.prisma', {}, faces);
    const camera = k.el('div.camera', {}, prisma);
    const cena = k.el('div.cena', { style: { perspective: `${8.8 * largura}px` } }, camera);
    const rotulos = c.rotulos.map((linhas, i) => k.el(`div.rotulo.r${i}`, {}, [linhas].flat().map((l) => k.el('p', { texto: l }))));
    palco.append(cena, ...rotulos, k.el('p.lema', { texto: c.lema }), k.logo('marca', 'branco', { class: 'm-logo marca' }));

    // cada face em pé no seu lado do octógono (a face 0 de frente)
    faces.forEach((face, i) => {
      const angulo = i * (360 / FACES);
      const rad = (angulo * Math.PI) / 180;
      k.gsap.set(face, {
        width: largura, height: altura, left: -largura / 2, top: -altura / 2,
        x: apotema * Math.sin(rad), z: apotema * Math.cos(rad), rotationY: angulo,
      });
    });

    // escurecer e virar silhueta são estados do proxy, aplicados a cada quadro
    const estado = { escuro: 0, silhueta: 0 };
    const aplica = () => {
      veus.forEach((v) => { v.style.opacity = estado.escuro.toFixed(3); });
      cena.classList.toggle('silhueta', estado.silhueta > 0.5);
    };
    k.gsap.set(prisma, { rotationY: GIRO_DE_ENTRADA });
    k.gsap.set(camera, { rotationX: CIMA, rotation: 0 });
    aplica();

    const tl = k.tl();
    const ini = { immediateRender: false };
    // entrada: 4 voltas desacelerando até a primeira foto
    tl.fromTo(prisma, { rotationY: GIRO_DE_ENTRADA }, { rotationY: 0, duration: 2.2, ease: 'expo.out', ...ini }, 0);
    // passos de uma face: regulares e depois acelerando
    let angulo = 0;
    [...PASSOS_REGULARES, ...PASSOS_ACELERANDO].forEach((t) => {
      tl.fromTo(prisma, { rotationY: angulo }, { rotationY: angulo - 45, duration: PASSO, ease: 'power3.inOut', ...ini }, t);
      angulo -= 45;
    });
    // a câmera baixa até o nível e volta junto com o passo seguinte
    tl.fromTo(camera, { rotationX: CIMA }, { rotationX: 5, duration: 0.4, ease: 'power2.inOut', ...ini }, 5.85);
    tl.fromTo(camera, { rotationX: 5 }, { rotationX: CIMA, duration: 0.25, ease: 'power2.inOut', ...ini }, 6.75);
    // a câmera desce e o prisma inclina no sentido horário, segura e endireita
    tl.fromTo(camera, { rotationX: CIMA, rotation: 0 }, { rotationX: 0, rotation: 15, duration: 0.3, ease: 'power2.out', ...ini }, 8.33);
    tl.fromTo(camera, { rotation: 15 }, { rotation: 19, duration: 0.6, ease: 'sine.inOut', ...ini }, 8.63);
    tl.fromTo(camera, { rotationX: 0, rotation: 19 }, { rotationX: CIMA, rotation: 0, duration: 0.3, ease: 'power2.inOut', ...ini }, 9.25);
    // clímax: giro contínuo que desacelera até a primeira foto, com um tombo inteiro em X e um balanço em Z
    tl.fromTo(prisma, { rotationY: angulo }, { rotationY: -3 * 360, duration: POUSO - INICIO_DO_CLIMAX, ease: 'power2.out', ...ini }, INICIO_DO_CLIMAX);
    tl.fromTo(camera, { rotationX: CIMA }, { rotationX: CIMA + 360, duration: 1.5, ease: 'power2.inOut', ...ini }, 13.2);
    tl.fromTo(camera, { rotation: 0 }, { rotation: 16, duration: 0.8, ease: 'sine.inOut', ...ini }, 13.2);
    tl.fromTo(camera, { rotation: 16 }, { rotation: 0, duration: 0.8, ease: 'sine.inOut', ...ini }, 14);
    // pose, escurece e vira silhueta chapada, vista de nível
    tl.fromTo(estado, { escuro: 0 }, { escuro: 0.7, duration: 0.17, ease: 'none', ...ini }, ESCURECE);
    tl.set(estado, { silhueta: 1 }, SILHUETA);
    tl.set(camera, { rotationX: 360 }, SILHUETA);
    tl.eventCallback('onUpdate', aplica);
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
