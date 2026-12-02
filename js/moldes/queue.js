// Fila: um cartão de foto sobre o preto multiplicado numa fila 3D de vinte cópias, como dominós. A câmera
// passeia em volta da fila (de lado, de frente, de baixo, rente às cópias) com chicotadas que trocam a
// foto de todas as cópias de uma vez; a fila some no escuro, volta pequena ao longe, vira um cartão só e
// corta para o cartão do começo. O logo fica no alto, no centro, o tempo todo.
// Referência: savee-tile-queue (11,67 s; mesmas cenas e tempos, com os ângulos lidos a olho).

import { MARCA } from '../conteudo.js';

const DURACAO_DO_LACO = 11.67;
const COPIAS = 20;
const ESPACO = 0.15;            // entre cópias, em larguras de cartão
const BORRAO_MAXIMO = 0.012;    // fração da largura do palco
const SOMBRA_DE_LADO = 0.35;    // o cartão visto de lado escurece
// câmera: x e y em fração do palco, s escala, rx/ry/rz em graus. Cada passo vai do estado anterior ao novo
// em `d` segundos (d = 0 é corte seco); só as chaves que mudam são escritas.
const CAMERA = [
  { t: 0, d: 0, x: 0, y: 0, s: 1, rx: 0, ry: 0, rz: 0 },
  { t: 0.25, d: 0.2, ease: 'power2.in', rx: 35, s: 1.05 },
  { t: 0.45, d: 0.17, ease: 'power2.in', rx: 70, ry: -30, s: 1.3 },
  { t: 0.67, d: 0, x: 0.22, y: 0.05, s: 1.5, rx: -12, ry: 70, rz: 0 },
  { t: 0.67, d: 1.23, ease: 'none', x: 0.18, ry: 60 },
  { t: 1.9, d: 0.35, ease: 'power2.inOut', x: 0, y: 0, s: 1, rx: 0, ry: 0 },
  { t: 2.25, d: 0.62, ease: 'sine.inOut', rx: 22, ry: -8, s: 0.95 },
  { t: 2.88, d: 0.55, ease: 'power3.inOut', x: -0.12, y: 0.06, s: 1.1, rx: 18, ry: -55 },
  { t: 3.43, d: 0.27, ease: 'none', ry: -50 },
  { t: 3.7, d: 0.2, ease: 'power2.in', ry: -95, rz: 20 },
  { t: 3.95, d: 0, x: 0, y: 0.1, s: 1.1, rx: 40, ry: -30, rz: 0 },
  { t: 4.0, d: 0, x: -0.1, y: -0.05, s: 1.05, rx: -25, ry: 40 },
  { t: 4.0, d: 0.4, ease: 'none', ry: 30 },
  { t: 4.42, d: 0, x: 0, y: 0, s: 1.6, rx: 10, ry: 10, rz: -8 },
  { t: 4.62, d: 0, x: 0.1, y: -0.05, s: 0.5, rx: 15, ry: -45, rz: 0 },
  { t: 4.8, d: 0, x: 0, y: 0, s: 1, rx: 0, ry: 0, rz: 25 },
  { t: 4.98, d: 0, y: -0.05, s: 0.9, rx: -35, ry: 30, rz: 0 },
  { t: 5.14, d: 0, y: 0, s: 1.1, rx: 10, ry: -20, rz: -10 },
  { t: 5.28, d: 0.16, ease: 'power2.in', rz: -40, s: 1.5 },
  { t: 5.46, d: 0, x: 0.15, y: 0.05, s: 1.2, rx: 15, ry: 55, rz: -25 },
  { t: 5.46, d: 0.58, ease: 'none', ry: 50 },
  { t: 6.04, d: 0.16, ease: 'power2.in', ry: 75, rz: -35 },
  { t: 6.25, d: 0, x: 0.1, y: 0, s: 1.3, rx: 10, ry: 50, rz: -20 },
  { t: 6.41, d: 0.13, ease: 'power2.in', rz: -45 },
  { t: 6.58, d: 0, x: 0.2, y: 0.1, s: 1.4, rx: 20, ry: 60, rz: -15 },
  { t: 6.75, d: 0.25, ease: 'power2.in', ry: 85 },
  { t: 7.04, d: 0, x: 0.35, y: 0, s: 2.4, rx: 5, ry: 78, rz: -10 },
  { t: 7.04, d: 0.91, ease: 'none', x: -0.1 },
  { t: 7.98, d: 0, x: 0, y: 0.05, s: 1.1, rx: 20, ry: -60, rz: 0 },
  { t: 8.12, d: 0, rx: 25, ry: -50 },
  { t: 8.25, d: 0, rx: 15, ry: -40, s: 1.2 },
  { t: 8.37, d: 0, rx: 30, ry: -55, s: 1.1 },
  { t: 8.5, d: 0, x: 0, y: 0, s: 1.1, rx: 25, ry: -45, rz: 20 },
  { t: 8.5, d: 0.7, ease: 'none', ry: -40 },
  { t: 9.2, d: 0.46, ease: 'power2.in', ry: -85, rz: 0 },
  { t: 9.79, d: 0, x: 0.38, y: -0.3, s: 0.4, rx: 0, ry: 60, rz: 0 },
  { t: 9.79, d: 0.61, ease: 'power2.out', x: 0, y: -0.15, s: 0.6, ry: 0 },
  { t: 10.4, d: 0.6, ease: 'sine.out', y: -0.08, s: 0.75 },
  { t: 11.0, d: 0, x: 0, y: 0, s: 1, rx: 0, ry: 12, rz: 0 },
  { t: 11.0, d: 0.2, ease: 'power2.out', ry: 0 },
];
// foto de todas as cópias: instante do corte e índice da foto
const FOTOS = [
  [0, 0], [0.04, 1], [0.08, 2], [0.12, 3], [0.2, 0], [0.29, 1], [0.37, 2], [0.41, 3], [0.45, 2], [0.67, 1],
  [3.75, 2], [3.85, 3], [3.95, 1], [4.0, 2], [4.42, 0], [4.62, 3], [4.8, 2], [4.98, 1], [5.14, 2], [5.28, 0],
  [5.46, 4], [7.98, 2], [8.12, 1], [8.25, 0], [8.37, 1], [8.5, 3], [11.0, 0],
];
// chicotadas: borrão em sino dentro de cada janela; escuro: o quadro apaga (só uma chicotada escura no meio,
// para não piscar demais) e a fila some no preto antes de voltar pequena
const BORROES = [[0.45, 0.67], [3.16, 3.37], [3.7, 3.95], [4.42, 4.6], [5.28, 5.46], [6.04, 6.25], [6.41, 6.58], [6.75, 7.04], [10.95, 11.2]];
const ESCUROS = [{ de: 0.45, ate: 0.67, pico: 0.6 }, { de: 6.41, ate: 6.58, pico: 0.75 }];
const APAGA = { de: 9.2, preto: 9.79, volta: 9.95 };

const sino = (t, de, ate) => (t > de && t < ate ? Math.sin((Math.PI * (t - de)) / (ate - de)) : 0);

export default {
  id: 'queue',
  nome: 'Fila',
  origem: 'savee-tile-queue',
  familia: '3D',
  usos: ['story', 'midia-interna', 'post'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    lugar: MARCA.lugar,
    baixo: ['Da', 'matéria', 'à luz'],
    fotos: ['materia-luz__limiar-de-luz', 'materia-luz__vao-das-portas', 'plasma__tubos-organicos-mata', 'arquitetura__casarao-ambar', 'sacralidade-2'],
  },
  css: `
    background: #000;
    .cena { position: absolute; inset: 0; }
    .camera { position: absolute; left: 50%; top: 50%; width: 0; height: 0; transform-style: preserve-3d; will-change: transform; }
    .copia { position: absolute; border-radius: 1.6cqmin; overflow: hidden; background: #111 center / cover no-repeat; }
    .copia::after { content: ''; position: absolute; inset: 0; background: #000; opacity: var(--sombra, 0); }
    .apagao { position: absolute; inset: 0; background: #000; opacity: 0; pointer-events: none; }
    .carga { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
    .rotulo { position: absolute; z-index: 5; color: #fff; font-family: var(--m-mono); font-size: max(1.4cqw, 1.1cqh); letter-spacing: 0.06em; text-transform: uppercase; }
    .alto-0 { top: 3cqmin; left: 50%; translate: -50% 0; }
    .m-logo.alto-0 { height: max(1.9cqw, 1.5cqh); width: auto; }
    .alto-1 { top: 3cqmin; right: 3.4cqmin; }
    .baixo-0 { bottom: 3cqmin; left: 3.4cqmin; }
    .baixo-1 { bottom: 3cqmin; left: 50%; translate: -50% 0; }
    .baixo-2 { bottom: 3cqmin; right: 3.4cqmin; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    // as fotos entram como imagens de fundo das cópias; as <img> escondidas só servem para carregá-las antes
    const cargas = fotos.map((foto) => k.foto(foto, { class: 'carga' }));
    const fundos = cargas.map((img) => `url("${img.src}")`);
    const largura = Math.min(0.49 * k.L, 0.39 * k.A);
    const altura = largura / 0.87;
    const copias = Array.from({ length: COPIAS }, (_, i) => {
      const copia = k.el('div.copia');
      k.gsap.set(copia, { width: largura, height: altura, left: -largura / 2, top: -altura / 2, z: -i * ESPACO * largura });
      return copia;
    });
    // a da frente por último no DOM, para empatar a favor dela
    const camera = k.el('div.camera', {}, [...copias].reverse());
    const cena = k.el('div.cena', { style: { perspective: `${2.4 * largura}px` } }, camera);
    const apagao = k.el('i.apagao');
    const rotulos = [
      k.logo('linha', 'branco', { class: 'm-logo rotulo alto-0' }),
      k.el('span.rotulo.alto-1', { texto: c.lugar }),
      ...[c.baixo].flat().map((t, i) => k.el(`span.rotulo.baixo-${i}`, { texto: t })),
    ];
    palco.append(...cargas, cena, apagao, ...rotulos);

    // a câmera: cada passo da lista vira um tween (ou um corte) do estado anterior para o novo
    const emPx = (estado) => ({
      x: estado.x * k.L, y: estado.y * k.A, scale: estado.s, rotationX: estado.rx, rotationY: estado.ry, rotation: estado.rz,
    });
    const tl = k.tl();
    let atual = { ...CAMERA[0] };
    k.gsap.set(camera, emPx(atual));
    CAMERA.slice(1).forEach(({ t, d, ease, ...mudanca }) => {
      const proximo = { ...atual, ...mudanca };
      if (d > 0) tl.fromTo(camera, emPx(atual), { ...emPx(proximo), duration: d, ease, immediateRender: false }, t);
      else tl.set(camera, emPx(proximo), t);
      atual = proximo;
    });

    let fotoAtual = -1;
    const aplica = (t) => {
      const foto = FOTOS.filter(([inicio]) => inicio <= t + 1e-6).pop()[1];
      if (foto !== fotoAtual) {
        fotoAtual = foto;
        copias.forEach((copia) => { copia.style.backgroundImage = fundos[foto % fundos.length]; });
      }
      const ry = (Number(k.gsap.getProperty(camera, 'rotationY')) * Math.PI) / 180;
      camera.style.setProperty('--sombra', (SOMBRA_DE_LADO * Math.abs(Math.sin(ry))).toFixed(3));
      const borrao = Math.max(...BORROES.map(([de, ate]) => sino(t, de, ate))) * BORRAO_MAXIMO * k.L;
      cena.style.filter = borrao > 0.05 ? `blur(${borrao.toFixed(2)}px)` : 'none';
      let escuro = Math.max(...ESCUROS.map(({ de, ate, pico }) => sino(t, de, ate) * pico));
      if (t > APAGA.de && t < APAGA.preto) escuro = Math.max(escuro, ((t - APAGA.de) / (APAGA.preto - APAGA.de)) ** 2);
      else if (t >= APAGA.preto && t < APAGA.volta) escuro = 1 - (t - APAGA.preto) / (APAGA.volta - APAGA.preto);
      apagao.style.opacity = escuro.toFixed(3);
    };
    aplica(0);
    tl.eventCallback('onUpdate', () => aplica(tl.time()));
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
