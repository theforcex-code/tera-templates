// Mural: a página da TÉRA como um mural de cartões clicáveis (foto + botão de ligação) percorrido por uma câmera.
// A câmera dá um golpe rápido e desfocado a cada ~3 s (desce até a base, sobe até a Programação, vai aos
// Ingressos, volta ao Como chegar e se afasta até o mural inteiro) e, entre os golpes, deriva devagar em passo
// travado (6 poses por segundo). O logo oficial da TÉRA, branco e cheio, fica fixo atrás dos cartões.
// Referência: savee-tile-inspired (16 s, mesmo laço).

import { LIGACOES, MARCA } from '../conteudo.js';

const DURACAO = 16;
const POSES_POR_SEGUNDO = 6;
const BORRAO_CQMIN = 0.35;
// golpe de frente: arranca rápido (pico em ~1/5 da duração) e assenta com cauda longa; golpe de meio: expo.inOut
const CURVA_DO_GOLPE = 'M0,0 C0.13,0 0.2,0.84 0.35,0.92 C0.5,1 0.7,1 1,1';
const PICO = { frente: 0.2, meio: 0.5 };

// mural no enquadramento inicial, em % do quadro: x, y, largura, altura e a ligação do botão (-1 = só foto)
const MURAL = [
  { x: 7, y: 2, l: 18, a: 11, ligacao: -1 },
  { x: 45, y: 0, l: 25, a: 8, ligacao: -1 },
  { x: 79, y: 3, l: 20, a: 19, ligacao: 1 },
  { x: 0, y: 23, l: 8, a: 15, ligacao: -1 },
  { x: 43, y: 12, l: 17, a: 28, ligacao: 0 },
  { x: 63, y: 26, l: 12, a: 14, ligacao: 2 },
  { x: 18, y: 55, l: 20, a: 18, ligacao: 3 },
  { x: 65, y: 55, l: 25, a: 23, ligacao: -1 },
  { x: 8, y: 74, l: 14, a: 17, ligacao: 5 },
  { x: 48, y: 80, l: 39, a: 20, ligacao: 4 },
  { x: 12, y: 94, l: 25, a: 16, ligacao: 6 },
];

// enquadramentos da câmera: escala e deslocamento do mural (origem no canto de cima à esquerda), em % do quadro
const camera = (s, x, y) => ({ scale: s, xPercent: x, yPercent: y });
const INTEIRO = camera(1, 0, 0);
const BASE = camera(1.8, -8, -94);
const BASE_PERTO = camera(2.0, -13, -115);
const PROGRAMACAO = camera(3.2, -113, -36);
const PROGRAMACAO_PERTO = camera(3.5, -128, -44);
const INGRESSOS = camera(2.2, -126, 2);
const INGRESSOS_PERTO = camera(2.35, -138, -1);
const COMO_CHEGAR = camera(3.2, -56, -154);
const COMO_CHEGAR_PERTO = camera(3.4, -61, -167);

// [início, duração, destino, jeito]: golpe de 'frente' ou de 'meio', ou 'deriva' lenta entre golpes
const PERCURSO = [
  [1.33, 0.8, BASE, 'frente'],
  [2.13, 2.12, BASE_PERTO, 'deriva'],
  [4.25, 1.15, PROGRAMACAO, 'frente'],
  [5.4, 1.68, PROGRAMACAO_PERTO, 'deriva'],
  [7.08, 0.9, INGRESSOS, 'meio'],
  [7.98, 2.27, INGRESSOS_PERTO, 'deriva'],
  [10.25, 0.95, COMO_CHEGAR, 'frente'],
  [11.2, 1.85, COMO_CHEGAR_PERTO, 'deriva'],
  [13.05, 0.85, INTEIRO, 'meio'],
];

export default {
  id: 'inspired',
  nome: 'Sobrevoo',
  origem: 'savee-tile-inspired',
  familia: 'zoom e câmera',
  usos: ['interface', 'post'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    ligacoes: LIGACOES,
    rodape: [`${MARCA.nome} — ${MARCA.conceito}`, `${MARCA.endereco} · ${MARCA.cidade}`, MARCA.perfil],
    fotos: ['arquitetura__casarao-ambar', 'arquitetura__rio-digital-arquitetura', 'plasma__ingresso-materia', 'sacralidade-banco-1',
      'materia-luz__limiar-de-luz', 'sacralidade-2', 'materia-luz__vao-das-portas', 'granular__subsolo-vagalumes', 'sacralidade-4',
      'materia-luz__patrimonio-cru', 'plasma__ooh-plasma-borda'],
  },
  css: `
    background: #000;
    .palavra { position: absolute; left: 50%; top: 48.5%; z-index: 3; translate: -50% -50%; }   /* à frente dos cartões: o logo nunca aparece coberto nem cortado */
    .palavra img { display: block; width: min(46cqw, 52cqh); height: auto; }
    .mural { position: absolute; inset: 0; z-index: 1; transform-origin: 0 0; }
    .cartao { position: absolute; border-radius: 1.2cqmin; overflow: hidden; background: #111; }
    .botao { position: absolute; left: 0.7cqmin; bottom: 0.7cqmin; display: flex; align-items: center; gap: 0.35cqmin;
      padding: 0.4cqmin 0.55cqmin 0.4cqmin 0.8cqmin; border-radius: 9cqmin; background: #fff; color: #000;
      font-family: var(--m-titulo); font-weight: 500; font-size: 1.25cqmin; line-height: 1; letter-spacing: 0.02em;
 white-space: nowrap; }
    .botao svg { width: 1.05cqmin; height: 1.05cqmin; flex: none; }
    .botao path { fill: none; stroke: currentColor; stroke-width: 2.2; }
    .rodape { position: absolute; left: 35%; right: 2cqw; bottom: 2.2cqh; z-index: 2; margin: 0; font-family: var(--m-mono);
      font-size: 1.5cqmin; line-height: 1.4; letter-spacing: 0.06em; text-transform: uppercase; color: #fff; }
    .rodape span { display: block; }
    /* ajuste de 22/11/2026 */
    /* os botões cheios viram botões de linha em volta, arredondados (nada de texto sobre fundo sólido) */
    .botao { border: 0.14cqmin solid #fff; border-radius: 9cqmin !important; background: none; color: #fff; }
  `,
  monta(palco, c, k) {
    const g = k.gsap;
    const fotos = [c.fotos].flat();
    const ligacoes = [c.ligacoes].flat();
    const seta = () => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 16 16');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M3 13 L13 3 M5 3 H13 V11');
      svg.append(path);
      return svg;
    };
    const cartoes = MURAL.map((p, i) => k.el('div.cartao', {
      style: { left: `${p.x}%`, top: `${p.y}%`, width: `${p.l}%`, height: `${p.a}%` },
    }, k.foto(fotos[i % fotos.length]),
    ...(p.ligacao >= 0 && ligacoes[p.ligacao] ? [k.el('div.botao', {}, k.el('span', { texto: ligacoes[p.ligacao] }), seta())] : [])));
    const mural = k.el('div.mural', {}, cartoes);
    const rodape = k.el('p.rodape', {}, [c.rodape].flat().map((linha) => k.el('span', { texto: linha })));
    // a palavra fixa atrás dos cartões é o nome da casa: entra o logo oficial, nunca o nome digitado
    palco.append(k.el('div.palavra', {}, k.logo('marca', 'branco')), mural, rodape);

    const golpe = k.CustomEase.create('tera-mural-golpe', CURVA_DO_GOLPE);
    // deriva em passo travado: a curva só anda em degraus de 1/6 s
    const deriva = (duracao) => {
      const base = g.parseEase('power2.in');
      const degraus = Math.max(1, Math.round(duracao * POSES_POR_SEGUNDO));
      return (p) => base(Math.round(p * degraus) / degraus);
    };

    g.set(mural, { ...INTEIRO, '--borrao': 0 });
    const tl = k.tl();
    const curvas = { frente: golpe, meio: 'expo.inOut' };
    PERCURSO.forEach(([inicio, duracao, destino, jeito]) => {
      tl.to(mural, { ...destino, duration: duracao, ease: curvas[jeito] ?? deriva(duracao) }, inicio);
      if (jeito === 'deriva') return;
      const pico = inicio + duracao * PICO[jeito];
      tl.fromTo(mural, { '--borrao': 0 }, { '--borrao': 1, duration: 0.08, ease: 'power1.in', yoyo: true, repeat: 1, immediateRender: false }, pico - 0.08);
    });
    tl.eventCallback('onUpdate', () => {
      const b = Number(g.getProperty(mural, '--borrao')) || 0;
      mural.style.filter = b > 0.02 ? `blur(${(b * BORRAO_CQMIN).toFixed(3)}cqmin)` : 'none';
    });
    tl.to({}, { duration: 0 }, DURACAO);
    return tl;
  },
};
