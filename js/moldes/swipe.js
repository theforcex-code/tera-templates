// Mural inclinado: uma parede de fotos em retrato, girada, surge do preto já subindo e se aproximando; repousa
// com uma legenda, dá dois grandes arrastões na diagonal (cada um troca o conjunto de fotos e a legenda) e
// volta ao preto. Cada repouso é um quadro do slideshow: frase grande, contador e rótulo.
// Referência: savee-tile-swipe (16 s, começa e termina no preto).

import { CANTOS, FRASES, MARCA } from '../conteudo.js';

const DURACAO_DO_LACO = 16;
const INCLINACAO = 0;                      // graus; mural reto (ajuste de 22/11/2026: antes tombava 16°)
const CARTAO = { largura: 0.31, vao: 0.02, proporcao: 4 / 3 };   // em lados menores do palco
const DESLOCA = [0, 0.45, 0.15, 0.6, 0.3, 0.75, 0.05, 0.5, 0.2];   // desencontro das colunas, em passos de linha
// a câmera anda ao longo das colunas (em alturas do palco)
const PERCURSO = [
  { de: 0, para: 0.78, inicio: 1.25, fim: 3.95, ease: 'power2.inOut' },
  { de: 0.78, para: 0.88, inicio: 3.95, fim: 6, ease: 'none' },             // deriva lenta
  { de: 0.88, para: 2.44, inicio: 6, fim: 9.5, ease: 'power3.inOut' },      // primeiro arrastão
  { de: 2.44, para: 2.5, inicio: 9.5, fim: 10.9, ease: 'none' },
  { de: 2.5, para: 4.06, inicio: 10.9, fim: 14.2, ease: 'power3.inOut' },   // segundo arrastão
  { de: 4.06, para: 4.12, inicio: 14.2, fim: DURACAO_DO_LACO, ease: 'none' },
];
const SURGE = { inicio: 0.7, duracao: 2.1, ease: 'power2.in' };
const APROXIMA = { de: 0.8, inicio: 0.7, duracao: 3.2, ease: 'power2.out' };
const SOME = { inicio: 14.6, duracao: 1.25, ease: 'power1.in' };
const LEGENDAS = [{ entra: 3.3, sai: 6 }, { entra: 9.3, sai: 10.9 }, { entra: 13.9, sai: SOME.inicio }];

export default {
  id: 'swipe',
  nome: 'Mural inclinado',
  origem: 'savee-tile-swipe',
  familia: 'grade de imagens',
  usos: ['slideshow', 'midia-interna'],
  formatos: ['4:5', '1:1', '9:16', '16:9'],
  conteudo: {
    legendas: [FRASES[1], FRASES[3], FRASES[0]],
    rotulo: MARCA.lugar,
    fotos: [
      'sacralidade-1', 'materia-luz__limiar-de-luz', 'plasma__macro-fluido-perlaceo', 'sacralidade-banco-1',
      'arquitetura__casarao-ambar', 'sacralidade-2', 'mata__botanica-iridescente', 'comunhao-banco-2',
      'granular__subsolo-vagalumes', 'sacralidade-3', 'silhuetas__silhuetas-contraluz', 'ineditismo-banco-1',
      'materia-luz__vao-das-portas', 'sacralidade-4', 'ineditismo-banco-2', 'sacralidade-5',
    ],
    cantos: CANTOS,
  },
  css: `
    background: #000;
    .mural { position: absolute; left: 50%; top: 50%; width: 0; height: 0; }
    .cartao { position: absolute; left: 0; top: 0; overflow: hidden; border-radius: 1.9cqmin; background: #1a1a1a; will-change: transform; }
    .cartao img { position: absolute; inset: 0; }
    .veu { position: absolute; left: 0; right: 0; bottom: 0; height: 55%; background: linear-gradient(to top, rgba(0,0,0,0.88), rgba(0,0,0,0)); opacity: 0; }
    .penumbra { position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(0,0,0,0.66), rgba(0,0,0,0) 15%, rgba(0,0,0,0) 86%, rgba(0,0,0,0.66)); }   /* o logo e os rótulos de canto ficam legíveis sobre foto clara */
    .legenda { position: absolute; left: 6cqmin; right: 6cqmin; bottom: 9cqmin; color: #fff; opacity: 0; }
    .legenda p { font-family: var(--m-mono); font-size: max(1.9cqw, 1.5cqh); letter-spacing: 0.08em; text-transform: uppercase; }
    .legenda h2 { margin-top: 2cqmin; font-family: var(--m-titulo); font-weight: 500; font-size: min(9cqw, 7cqh); letter-spacing: -0.03em; line-height: 1; text-wrap: balance; max-width: 16ch; }
  `,
  monta(palco, c, k) {
    const lado = Math.min(k.L, k.A);
    const largura = CARTAO.largura * lado;
    const altura = largura * CARTAO.proporcao;
    const vao = CARTAO.vao * lado;
    const passoX = largura + vao;
    const passoY = altura + vao;
    // quantas colunas e linhas cobrem o palco girado, já com o recuo do começo (escala 0,8)
    const rad = (INCLINACAO * Math.PI) / 180;
    const vistaL = (k.L * Math.cos(rad) + k.A * Math.sin(rad)) / APROXIMA.de;
    const vistaA = (k.L * Math.sin(rad) + k.A * Math.cos(rad)) / APROXIMA.de;
    const colunas = Math.ceil(vistaL / passoX) + 1;
    const linhas = Math.ceil(vistaA / passoY) + 2;
    const periodo = linhas * passoY;
    const fotos = [c.fotos].flat();

    const cartoes = [];
    for (let i = 0; i < colunas; i += 1) {
      for (let j = 0; j < linhas; j += 1) {
        const no = k.el('div.cartao', { style: { width: `${largura}px`, height: `${altura}px` } }, k.foto(fotos[(i * 7 + j * 3) % fotos.length]));
        cartoes.push({ no, x: (i - (colunas - 1) / 2) * passoX - largura / 2, y: (j + DESLOCA[i % DESLOCA.length]) * passoY });
      }
    }
    const mural = k.el('div.mural', {}, cartoes.map((m) => m.no));
    const veu = k.el('div.veu');
    const legendas = c.legendas.map((frase, i) => k.el('div.legenda', {},
      k.el('p', { texto: `${String(i + 1).padStart(2, '0')} / ${String(c.legendas.length).padStart(2, '0')} · ${c.rotulo}` }),
      k.el('h2', { texto: frase })));
    palco.append(mural, k.el('div.penumbra'), veu, ...legendas, k.cantos(c.cantos));

    // a câmera: quanto o mural já rolou ao longo das colunas; os cartões dão a volta (o mural não acaba)
    const camera = { anda: 0 };
    const atualiza = () => {
      const rolou = camera.anda * k.A;
      cartoes.forEach(({ no, x, y }) => {
        const yy = k.gsap.utils.wrap(-periodo / 2, periodo / 2, y - rolou) - altura / 2;
        no.style.transform = `translate(${x.toFixed(2)}px, ${yy.toFixed(2)}px)`;
      });
    };
    // instante zero: preto, o mural recuado e apagado
    k.gsap.set(mural, { rotation: INCLINACAO, scale: APROXIMA.de, autoAlpha: 0 });
    atualiza();

    const tl = k.tl();
    PERCURSO.forEach(({ de, para, inicio, fim, ease }) => {
      tl.fromTo(camera, { anda: de }, { anda: para, duration: fim - inicio, ease, immediateRender: false }, inicio);
    });
    tl.fromTo(mural, { autoAlpha: 0 }, { autoAlpha: 1, duration: SURGE.duracao, ease: SURGE.ease, immediateRender: false }, SURGE.inicio);
    tl.fromTo(mural, { scale: APROXIMA.de }, { scale: 1, duration: APROXIMA.duracao, ease: APROXIMA.ease, immediateRender: false }, APROXIMA.inicio);
    tl.fromTo(mural, { autoAlpha: 1 }, { autoAlpha: 0, duration: SOME.duracao, ease: SOME.ease, immediateRender: false }, SOME.inicio);
    // cada repouso é um quadro: o véu escurece a base e a legenda sobe; sai quando o mural volta a correr
    LEGENDAS.forEach(({ entra, sai }, i) => {
      const legenda = legendas[i];
      if (!legenda) return;
      tl.fromTo([veu, legenda], { opacity: 0, y: (n) => (n === 1 ? 0.03 * k.A : 0) },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', immediateRender: false }, entra);
      tl.fromTo([veu, legenda], { opacity: 1 }, { opacity: 0, duration: 0.4, ease: 'power2.in', immediateRender: false }, sai);
    });
    tl.eventCallback('onUpdate', atualiza);
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
