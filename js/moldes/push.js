// Baralho: a programação como uma pilha de cartões em perspectiva. Os que vêm estão em pé atrás (só a
// borda de cima aparece), o da vez fica inteiro no meio e os que passaram deitam para a frente e saem
// pela base. A cada 1,33 s a pilha avança uma casa num empurrão que começa devagar e acaba num tranco.
// Referência: savee-tile-push (11 avanços de 1,333 s em 14,67 s; aqui 12 cartões, laço de 16 s).

import { MARCA, PROGRAMA } from '../conteudo.js';

const BATIDA = 4 / 3;            // 32 quadros a 24 q/s
const PRIMEIRO_AVANCO = 0.12;    // o 1º avanço do vídeo tem o pico em 0,58 s
const AVANCO = 0.63;
const CURVA = 'M0,0 C0.55,0 0.7,0.15 0.82,0.6 0.88,0.85 0.93,1 1,1';   // arranque longo, tranco curto
// casas da pilha: y = borda de cima (% da altura), s = escala da largura, r = deitado para a frente (graus), o = opacidade
const CASAS = {
  '-8': { y: -6, s: 0.66, r: 0, o: 0 },
  '-7': { y: 3.2, s: 0.69, r: 0, o: 1 },
  '-6': { y: 5.6, s: 0.725, r: 0, o: 1 },
  '-5': { y: 8, s: 0.76, r: 0, o: 1 },
  '-4': { y: 10.4, s: 0.795, r: 0, o: 1 },
  '-3': { y: 12.8, s: 0.83, r: 0, o: 1 },
  '-2': { y: 15.2, s: 0.865, r: 0, o: 1 },
  '-1': { y: 17.6, s: 0.9, r: 0, o: 1 },
  0: { y: 20, s: 1, r: 8, o: 1 },
  1: { y: 66, s: 1.67, r: 50, o: 1 },
  2: { y: 80, s: 1.92, r: 62, o: 1 },
  3: { y: 104, s: 2.1, r: 68, o: 1 },
};
const casa = (n) => CASAS[Math.max(-8, Math.min(3, n))];

export default {
  id: 'push',
  nome: 'Baralho',
  origem: 'savee-tile-push',
  familia: 'pilha de cartões',
  usos: ['midia-interna', 'slideshow'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    programa: PROGRAMA,
    cantos: ['Programação', MARCA.nome, MARCA.lugar, MARCA.perfil],
    fotos: [
      'ineditismo-banco-1', 'materia-luz__limiar-de-luz', 'sacralidade-2', 'plasma__plasma-rocha-macro',
      'comunhao-banco-2', 'silhuetas__silhuetas-contraluz', 'sacralidade-5', 'arquitetura__fita-digital-escadaria',
      'ineditismo-banco-2', 'plasma__tubos-organicos-mata', 'sacralidade-3', 'materia-luz__patrimonio-cru',
    ],
  },
  css: `
    background: #000;
    .cartao { position: absolute; left: 50%; top: 0; width: min(52cqw, 60cqh); aspect-ratio: 1.37; margin-left: calc(min(52cqw, 60cqh) / -2);
      border-radius: 2cqmin; overflow: hidden; background: #111; will-change: transform; }
    .cartao img { position: absolute; inset: 0; filter: brightness(0.86); }
    .cartao .texto { position: absolute; inset: 0; padding: 3cqmin; display: flex; flex-direction: column; justify-content: space-between; }
    .quando { font-family: var(--m-mono); font-size: max(1.9cqw, 1.5cqh); letter-spacing: 0.06em; text-transform: uppercase; color: #fff; }
    .oque { font-family: var(--m-titulo); font-weight: 500; font-size: min(5.6cqw, 6.4cqh); letter-spacing: -0.02em; line-height: 0.95; color: #fff; }
    .onde { display: block; margin-top: 0.8cqmin; font-family: var(--m-mono); font-weight: 400; font-size: max(1.6cqw, 1.3cqh); letter-spacing: 0.06em; }
    /* os cantos ficam por cima dos cartões da frente (z 100+): por baixo, os de baixo eram cortados no meio da palavra.
       A sombra curta segura a leitura quando o cartão que entra embaixo é uma foto clara (concreto, ~5,6 s) */
    div.m-cantos { z-index: 400; filter: drop-shadow(0 0 0.8cqmin rgba(0, 0, 0, 0.6)); }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const programa = [c.programa].flat();
    const total = fotos.length;
    const textos = [];
    const cartoes = fotos.map((foto, i) => {
      const item = programa[i % programa.length];
      const texto = k.el('div.texto', {},
        k.el('span.quando', { texto: item.quando }),
        k.el('p.oque', {}, item.o_que, k.el('span.onde', { texto: item.onde })));
      textos.push(texto);
      return k.el('figure.cartao', {}, k.foto(foto), texto);
    });
    palco.append(...cartoes, k.cantos(c.cantos));

    // p = quantos avanços a pilha já deu (contínuo); o cartão i é o da vez quando p = i
    const pilha = { p: 0 };
    const perspectiva = 2.2 * Math.max(k.L, k.A);
    const layout = () => {
      cartoes.forEach((cartao, i) => {
        let d = (((pilha.p - i) % total) + total) % total;
        if (d > 3) d -= total;
        const de = Math.floor(d);
        const f = d - de;
        const a = casa(de);
        const b = casa(de + 1);
        const mistura = (x) => a[x] + (b[x] - a[x]) * f;
        k.gsap.set(cartao, {
          xPercent: 0, y: (mistura('y') / 100) * k.A, scale: mistura('s'), rotationX: mistura('r'), autoAlpha: mistura('o'),
          transformOrigin: '50% 0%', transformPerspective: perspectiva, zIndex: Math.round(100 + d * 10),
        });
        // o texto só aparece quando o cartão chega à vez: nas bordas de trás fica só a foto
        textos[i].style.opacity = String(Math.min(1, Math.max(0, d + 1)));
      });
    };
    layout();

    const tl = k.tl();
    const empurra = k.CustomEase.create('push-empurra', CURVA);
    for (let n = 0; n < total; n += 1) {
      tl.fromTo(pilha, { p: n }, { p: n + 1, duration: AVANCO, ease: empurra, immediateRender: false }, PRIMEIRO_AVANCO + n * BATIDA);
    }
    tl.eventCallback('onUpdate', layout);
    tl.to({}, { duration: 0 }, total * BATIDA);
    return tl;
  },
};
