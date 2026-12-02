// AJUSTE DE 22/11/2026: a faixa de letras e o cartão do logo saíram; o logo assina embaixo. As fotos ficam como estavam.
// Camadas: a frase fica parada no meio e um mural de miniaturas passa por cima dela em três empurrões,
// cada miniatura numa velocidade (paralaxe), como uma câmera subindo por um mural em camadas.
// Referência: savee-tile-showcase-03 (17,92 s; aqui as duas pausas foram encurtadas para o laço caber em 16 s).

import { FRASES } from '../conteudo.js';

const DURACAO_DO_LACO = 16;
// quanto a câmera anda num laço, em alturas do palco, para a camada de profundidade 1 (o mural repete aí)
const PERIODO = 1.6;
// a câmera: x em larguras, y em alturas do palco (y positivo = o mural desce)
const EMPURROES = [
  { inicio: 0.9, duracao: 2.1, x: 0.05, y: 0.38, ease: 'power2.inOut' },
  { inicio: 3.0, duracao: 3.0, x: 0.05, y: 0.45, ease: 'none' },            // deriva quase parada
  { inicio: 6.0, duracao: 3.5, x: -0.12, y: 0.73, ease: 'power3.out' },
  { inicio: 11.25, duracao: 3.5, x: 0, y: PERIODO, ease: 'power2.inOut' },  // volta ao arranjo do início
];
// miniaturas no instante zero: x e y em % do palco (canto alto-esquerdo), w em % do lado menor, r = largura/altura,
// d = profundidade (quanto anda em relação à câmera). As que começam fora do quadro entram nos empurrões.
// (ajuste de 22/11/2026: saíram o cartão do logo e a faixa de letras; as fotos ficam com os tamanhos e lugares de antes)
const CARTOES = [
  { foto: 0, x: 36, y: -2, w: 28, r: 1, d: 1 },
  { foto: 1, x: 62, y: 66, w: 36, r: 1, d: 1.3, respira: true },
  { foto: 2, x: 2, y: 80, w: 30, r: 1, d: 1.35 },
  { foto: 3, x: 85, y: 22, w: 19, r: 0.8, d: 1.1 },
  { foto: 4, x: 84, y: -4, w: 12, r: 1.1, d: 0.8 },
  { foto: 5, x: -5, y: 52, w: 15, r: 1, d: 1.2 },
  { foto: 6, x: 67, y: -86, w: 34, r: 0.82, d: 1.25, respira: true },
  { foto: 7, x: 19, y: -33, w: 12, r: 1, d: 0.75 },
  { foto: 8, x: 72, y: -31, w: 14, r: 0.8, d: 1 },
  { foto: 9, x: 24, y: -48, w: 20, r: 0.75, d: 1.15 },
];
const FOLGA = 0.04;            // margem fora do quadro antes de a miniatura dar a volta, em alturas

export default {
  id: 'showcase-03',
  nome: 'Camadas',
  origem: 'savee-tile-showcase-03',
  familia: 'zoom e câmera',
  usos: ['midia-interna', 'post'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: {
    titulo: FRASES[0],
    fotos: [
      'sacralidade-1', 'silhuetas__silhuetas-contraluz', 'sacralidade-banco-1', 'plasma__macro-fluido-perlaceo',
      'materia-luz__vigas-contra-rocha', 'granular__subsolo-vagalumes', 'materia-luz__limiar-de-luz',
      'mata__botanica-iridescente', 'sacralidade-4', 'plasma__ooh-plasma-borda',
    ],
  },
  css: `
    background: #000;
    .titulo { position: absolute; left: 0; right: 0; top: 50%; translate: 0 -50%; z-index: 3; /* à frente das miniaturas: a frase se lê o laço inteiro */ text-align: center; white-space: nowrap;
      font-family: var(--m-titulo); font-weight: 300; font-size: min(9.4cqw, 9cqh); letter-spacing: -0.03em; color: #fff; }
    .cartao { position: absolute; left: 0; top: 0; z-index: 2; overflow: hidden; border-radius: 1.5cqmin; background: #111; will-change: transform; }
    .cartao img { position: absolute; inset: 0; }
    .cartao.marca { z-index: 4; /* à frente da frase: letra branca sobre o cartão branco sumia e riscava o logo */ background: #fff; display: grid; place-items: center; }
    .cartao.marca .m-logo { position: static; width: 74%; height: auto; }
    .cartao.faixa { display: grid; grid-template-rows: repeat(3, 1fr); place-items: center; border-radius: 1cqmin; }
    .faixa span { font-family: var(--m-titulo); font-weight: 500; font-size: 6cqmin; line-height: 1; }
    /* ajuste de 22/11/2026 */
    .titulo { font-weight: 500; filter: drop-shadow(0 0 1.4cqmin rgba(0, 0, 0, 0.6)); }
    .assinatura { position: absolute; left: 50%; bottom: 4cqmin; z-index: 5; translate: -50% 0; height: max(2.6cqmin, 1.6cqh); width: auto;
      filter: drop-shadow(0 0 1cqmin rgba(0, 0, 0, 0.6)); }
  `,
  monta(palco, c, k) {
    const lado = Math.min(k.L, k.A);
    const fotos = [c.fotos].flat();
    const titulo = k.el('h2.titulo', { texto: c.titulo });

    const internas = [];
    const cartoes = CARTOES.map((cartao) => {
      const largura = (cartao.w / 100) * lado;
      const altura = largura / cartao.r;
      const conteudo = k.foto(fotos[cartao.foto % fotos.length]);
      if (cartao.respira) internas.push(conteudo);
      const no = k.el('div.cartao', { style: { width: `${largura}px`, height: `${altura}px` } }, conteudo);
      // cada miniatura dá a volta num período proporcional à sua profundidade: o laço fecha para todas juntas
      const baixo = -altura - FOLGA * k.A;
      const volta = k.gsap.utils.wrap(baixo, baixo + PERIODO * cartao.d * k.A);
      return {
        no, cartao, volta,
        poeX: k.gsap.quickSetter(no, 'x', 'px'),
        poeY: k.gsap.quickSetter(no, 'y', 'px'),
      };
    });
    palco.append(titulo, ...cartoes.map((m) => m.no), k.logo('linha', 'branco', { class: 'm-logo assinatura' }));

    const camera = { x: 0, y: 0 };
    const tl = k.tl();
    const atualiza = () => {
      cartoes.forEach(({ cartao, volta, poeX, poeY }) => {
        poeX((cartao.x / 100) * k.L + camera.x * k.L * cartao.d);
        poeY(volta((cartao.y / 100) * k.A + camera.y * k.A * cartao.d));
      });
    };

    k.gsap.set(internas, { scale: 1, transformOrigin: '50% 50%' });
    atualiza();

    let antes = { x: 0, y: 0 };
    EMPURROES.forEach(({ inicio, duracao, x, y, ease }) => {
      tl.fromTo(camera, { ...antes }, { x, y, duration: duracao, ease, immediateRender: false }, inicio);
      antes = { x, y };
    });
    // duas fotos respiram por dentro (aproximam e voltam) para o quadro não parar nas pausas
    tl.fromTo(internas, { scale: 1 }, { scale: 1.14, duration: DURACAO_DO_LACO / 2, ease: 'sine.inOut', repeat: 1, yoyo: true, immediateRender: false }, 0);
    tl.eventCallback('onUpdate', atualiza);
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
