// Catraca: carrossel de seis fotos verticais em três posições fixas (pequena baixa à esquerda, grande no meio,
// pequena alta à direita), cada uma com o nome de uma seção do site. Começa girando disparado como roleta,
// desacelera e passa a andar uma casa por clique (corridinha + estalo com desfoque + assentamento); no fim
// acelera de novo e corta para o logo em fundo preto, que se desdobra a partir do T, letra por letra.
// Referência: savee-tile-clicks (27 s; cliques a cada 0,966 s: corrida power2.in 0,17 s e estalo expo.out
// 0,37 s; arranque expo.out e fechamento acelerando; corte para o logotipo que se desdobra em 0,21 s).
// O laço comprime a roleta (6,9 s → 3 s), faz 8 cliques em vez de 17 e acelera em 2,4 s.

import { MARCA, LIGACOES } from '../conteudo.js';

const ROLETA = 3;                 // a desaceleração inicial termina aqui
const VOLTAS_DA_ROLETA = 12;      // casas percorridas na roleta (duas voltas)
const PRIMEIRO_CLIQUE = 3.5;      // instante do estalo do primeiro clique
const PERIODO = 0.966;
const CLIQUES = 8;
const CORRIDA = 0.17;             // a corridinha antes do estalo
const ESTALO = 0.37;
const ACELERA = 10.9;
const DURACAO_ACELERA = 2.4;
const CASAS_ACELERANDO = 6;
const CORTE = ACELERA + DURACAO_ACELERA; // 13,3: fundo preto e marca
const DURACAO_DO_LACO = 14.5;
// posições: para cada distância s da foto ao meio (−3…3), deslocamento em casas, centro vertical (fração de A) e escala
const POSICOES = [
  { s: -3, dx: -3.2, cy: 0.66, escala: 0.45 },
  { s: -2, dx: -2.1, cy: 0.62, escala: 0.5 },
  { s: -1, dx: -1, cy: 0.54, escala: 0.62 },
  { s: 0, dx: 0, cy: 0.475, escala: 1 },
  { s: 1, dx: 1, cy: 0.255, escala: 0.6 },
  { s: 2, dx: 2.1, cy: 0.15, escala: 0.5 },
  { s: 3, dx: 3.2, cy: 0.1, escala: 0.45 },
];

export default {
  id: 'clicks',
  nome: 'Catraca',
  origem: 'savee-tile-clicks',
  familia: 'carrossel',
  usos: ['interface', 'slideshow'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: {
    fotos: ['materia-luz__vao-das-portas', 'plasma__tubos-organicos-mata', 'sacralidade-2', 'silhuetas__silhuetas-contraluz',
      'arquitetura__casarao-ambar', 'sacralidade-4'],
    secoes: LIGACOES.slice(0, 6),
    rodape: [[LIGACOES[0], LIGACOES[1]], [MARCA.endereco, MARCA.cidade], [MARCA.perfil, MARCA.lugar]],
  },
  css: `
    background: #fff;
    color: #000;
    .carrossel { position: absolute; inset: 0; }
    .foto { position: absolute; left: 0; top: 0; height: min(69cqh, 86cqw); aspect-ratio: 2 / 3; transform-origin: 50% 50%; will-change: transform; }
    .foto .janela { position: absolute; inset: 0; overflow: hidden; border-radius: 1.4cqmin; background: #111; }
    .foto figcaption { position: absolute; left: 0; top: calc(100% + 1.4cqmin); white-space: nowrap;
      font-family: var(--m-mono); font-size: max(2.4cqw, 1.8cqh); letter-spacing: 0.06em; text-transform: uppercase; line-height: 1; color: #000; }
    .rodape { position: absolute; left: 3cqw; right: 3cqw; bottom: 3cqh; z-index: 30; display: flex; align-items: flex-end; justify-content: space-between; }
    .rodape .m-logo { height: max(2.2cqw, 1.7cqh); }
    .rodape p { font-family: var(--m-mono); font-size: max(1.25cqw, 1cqh); letter-spacing: 0.06em; text-transform: uppercase; line-height: 1.4; color: #000; }
    .rodape p span { display: block; }
    .final { position: absolute; inset: 0; z-index: 40; background: #000; }
    .final .m-logo-vivo { position: absolute; left: 50%; top: 50%; width: min(34cqw, 40cqh); height: auto; translate: -50% -50%; color: #fff; overflow: visible; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const secoes = [c.secoes].flat();
    const n = fotos.length;
    const figuras = fotos.map((foto, i) => k.el('figure.foto', {},
      k.el('div.janela', {}, k.foto(foto)),
      k.el('figcaption', { texto: `${String(i + 1).padStart(2, '0')} — ${secoes[i % secoes.length]}` })));
    const carrossel = k.el('div.carrossel', {}, figuras);
    const rodape = k.el('div.rodape', {}, k.logo('marca', 'preto'),
      ...[c.rodape].flat().map((bloco) => k.el('p', {}, [bloco].flat().map((linha) => k.el('span', { texto: linha })))));
    const { svg: logo, pecas } = k.logoVivo();
    const final = k.el('div.final', {}, logo);
    palco.append(carrossel, rodape, final);

    // medidas: a foto do meio e a distância de uma casa
    const alturaFoto = figuras[0].offsetHeight;
    const larguraFoto = figuras[0].offsetWidth;
    const casa = Math.min(0.44 * k.L, 1.3 * larguraFoto);
    const meioX = 0.52 * k.L;
    const legendas = figuras.map((f) => f.querySelector('figcaption'));
    const naPosicao = (s) => {
      const i = Math.max(0, Math.min(POSICOES.length - 2, Math.floor(s + 3)));
      const a = POSICOES[i];
      const b = POSICOES[i + 1];
      const f = Math.max(0, Math.min(1, s - a.s));
      return { dx: a.dx + (b.dx - a.dx) * f, cy: a.cy + (b.cy - a.cy) * f, escala: a.escala + (b.escala - a.escala) * f };
    };
    // o carrossel é desenhado a partir de dois números: a casa atual (p) e a corridinha antes do estalo (d)
    const estado = { p: 0, d: 0 };
    const desenha = () => {
      figuras.forEach((fig, j) => {
        let s = (((j - estado.p) % n) + n) % n;
        if (s >= n / 2) s -= n;
        const pos = naPosicao(s);
        const x = meioX + pos.dx * casa + estado.d * k.L - larguraFoto / 2;
        const y = pos.cy * k.A - alturaFoto / 2;
        fig.style.transform = `translate(${x}px, ${y}px) scale(${pos.escala})`;
        fig.style.zIndex = String(Math.round(10 - Math.abs(s) * 3));
        legendas[j].style.opacity = String(Math.max(0, Math.min(1, 1 - Math.abs(s) * 2.5)));
      });
    };

    // instante zero: roleta disparada, borrada; fundo preto escondido
    const borrao = 0.012 * Math.min(k.L, k.A);
    k.gsap.set(carrossel, { filter: `blur(${borrao}px)` });
    k.gsap.set(final, { autoAlpha: 0 });
    // peças do logo (T, E, R, A, acento): cada uma parte de trás do T, em unidades do desenho
    const t0 = pecas[0].getBBox().x;
    const recuo = pecas.map((peca) => t0 - peca.getBBox().x);
    k.gsap.set(pecas, { x: 0, autoAlpha: 1 });
    desenha();

    const tl = k.tl();
    tl.eventCallback('onUpdate', desenha);
    // roleta: desacelera de ~25 casas por segundo até parar
    tl.fromTo(estado, { p: 0 }, { p: VOLTAS_DA_ROLETA, duration: ROLETA, ease: 'expo.out', immediateRender: false }, 0);
    tl.to(carrossel, { filter: 'blur(0px)', duration: 1.1, ease: 'power2.out' }, 0);
    // cliques: corridinha que acelera e estalo com desfoque de um quadro
    for (let i = 0; i < CLIQUES; i += 1) {
      const t = PRIMEIRO_CLIQUE + i * PERIODO;
      tl.to(estado, { d: -0.15, duration: CORRIDA, ease: 'power2.in' }, t - CORRIDA);
      tl.to(estado, { p: VOLTAS_DA_ROLETA + i + 1, d: 0, duration: ESTALO, ease: 'expo.out' }, t);
      tl.set(carrossel, { filter: `blur(${0.45 * borrao}px)` }, t);
      tl.set(carrossel, { filter: 'blur(0px)' }, t + 0.08);
    }
    // aceleração final: as casas passam cada vez mais rápido, borradas
    tl.to(estado, { p: VOLTAS_DA_ROLETA + CLIQUES + CASAS_ACELERANDO, duration: DURACAO_ACELERA, ease: 'power2.in' }, ACELERA);
    tl.to(carrossel, { filter: `blur(${borrao}px)`, duration: 1, ease: 'power2.in' }, CORTE - 1);
    // corte: o T branco no preto, e as outras peças do logo saem de trás dele, a mais distante por último
    tl.set(final, { autoAlpha: 1 }, CORTE);
    pecas.slice(1).forEach((peca, i) => {
      const t = CORTE + 0.04 + i * 0.02;
      tl.set(peca, { autoAlpha: 0, x: recuo[i + 1] }, CORTE);
      tl.set(peca, { autoAlpha: 1 }, t);
      tl.fromTo(peca, { x: recuo[i + 1] }, { x: 0, duration: 0.21, ease: 'expo.out', immediateRender: false }, t);
    });
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
