// Passarela: carrossel de quadros com uma frase cada. A cada 2 s o quadro do centro desliza para a esquerda
// e encolhe enquanto o da direita cresce até o centro; a frase apaga e acende com a nova; sob o quadro ativo,
// um brilho tirado da própria foto (a luz da imagem vazando no preto).
// Referência: savee-tile-slide (5 trocas × 2 s = 10 s, expo.inOut com arranque lento, laço fechado).

import { CANTOS, FRASES } from '../conteudo.js';

const PASSO = 2;                 // um quadro novo a cada 2 s
const PRIMEIRA_TROCA = 1.04;
const TROCA = { duracao: 0.96, ease: 'expo.inOut' };
const VIZINHO = { escala: 0.65, distancia: 0.932 };   // distância entre centros, em lados do quadro ativo
const FRASE = { some: 0.25, aparece: 0.54, duracao: 0.12 };   // depois do início da troca
const BRILHO = { atraso: 0.29, duracao: 0.4 };

export default {
  id: 'slide',
  nome: 'Passarela',
  origem: 'savee-tile-slide',
  familia: 'carrossel',
  usos: ['slideshow', 'post'],
  formatos: ['4:5', '1:1', '9:16', '16:9'],
  conteudo: {
    quadros: [
      { foto: 'materia-luz__limiar-de-luz', frase: FRASES[0] },
      { foto: 'sacralidade-5', frase: FRASES[6] },
      { foto: 'plasma__macro-fluido-perlaceo', frase: FRASES[3] },
      { foto: 'materia-luz__vigas-contra-rocha', frase: FRASES[2] },
      { foto: 'silhuetas__silhuetas-contraluz', frase: FRASES[7] },
    ],
    cantos: CANTOS,
  },
  css: `
    background: #000;
    --lado: 56cqmin;
    --centro: 49cqh;
    .quadro { position: absolute; left: calc(50cqw - var(--lado) / 2); top: calc(var(--centro) - var(--lado) / 2);
      width: var(--lado); height: var(--lado); will-change: transform; }
    .quadro .janela { position: absolute; inset: 0; overflow: hidden; border-radius: 3cqmin; background: #111; }
    .quadro .brilho { position: absolute; inset: 6% 4% -10% 4%; filter: blur(7cqmin) saturate(1.3); opacity: 0; }
    .quadro .brilho img { border-radius: 8cqmin; }
    .frase { position: absolute; left: 6cqw; right: 6cqw; top: calc(var(--centro) + var(--lado) / 2 + 9cqmin); translate: 0 -50%;
      text-align: center; font-family: var(--m-titulo); font-weight: 300; font-size: 5.4cqmin; letter-spacing: -0.02em; color: #fff; opacity: 0; }
    @container (aspect-ratio < 0.7) { .frase { font-size: 6.4cqmin; } }
    /* ajuste de 22/11/2026 */
    .quadro .brilho { display: none; }
  `,
  monta(palco, c, k) {
    const total = c.quadros.length;
    const lado = 0.56 * Math.min(k.L, k.A);
    const brilhos = [];
    const quadros = c.quadros.map((q) => {
      const brilho = k.el('div.brilho', {}, k.foto(q.foto));
      brilhos.push(brilho);
      return k.el('div.quadro', {}, brilho, k.el('div.janela', {}, k.foto(q.foto)));
    });
    const frases = c.quadros.map((q) => k.el('p.frase', { texto: q.frase }));
    palco.append(...quadros, ...frases, k.cantos(c.cantos));

    // lugar de um quadro a "d" posições do ativo (d negativo = à esquerda); fora de ±2 ele está fora do quadro
    const lugar = (d) => ({ x: d * VIZINHO.distancia * lado, scale: d === 0 ? 1 : VIZINHO.escala });
    const distancia = (i, ativo) => {
      const d = (((i - ativo) % total) + total) % total;
      return d > total / 2 ? d - total : d;
    };

    k.gsap.set(quadros, { transformOrigin: '50% 50%' });
    quadros.forEach((q, i) => k.gsap.set(q, lugar(distancia(i, 0))));
    k.gsap.set(frases, { opacity: (i) => (i === 0 ? 1 : 0) });
    k.gsap.set(brilhos, { opacity: (i) => (i === 0 ? 1 : 0) });

    const tl = k.tl();
    for (let passo = 0; passo < total; passo += 1) {
      const inicio = PRIMEIRA_TROCA + passo * PASSO;
      const ativo = passo % total;
      const proximo = (passo + 1) % total;
      quadros.forEach((q, i) => {
        const d = distancia(i, ativo);
        // o que estava na ponta esquerda segue para fora e reaparece, já fora do quadro, na ponta direita
        tl.fromTo(q, lugar(d), { ...lugar(d - 1), duration: TROCA.duracao, ease: TROCA.ease, immediateRender: false }, inicio);
        if (d - 1 < -Math.floor(total / 2)) tl.set(q, lugar(d - 1 + total), inicio + TROCA.duracao);
      });
      tl.fromTo(frases[ativo], { opacity: 1 }, { opacity: 0, duration: FRASE.duracao, ease: 'power1.inOut', immediateRender: false }, inicio + FRASE.some);
      tl.fromTo(frases[proximo], { opacity: 0 }, { opacity: 1, duration: FRASE.duracao, ease: 'power1.inOut', immediateRender: false }, inicio + FRASE.aparece);
      tl.fromTo(brilhos[ativo], { opacity: 1 }, { opacity: 0, duration: BRILHO.duracao, ease: 'power2.out', immediateRender: false }, inicio + BRILHO.atraso);
      tl.fromTo(brilhos[proximo], { opacity: 0 }, { opacity: 1, duration: BRILHO.duracao, ease: 'power2.out', immediateRender: false }, inicio + BRILHO.atraso);
    }
    tl.to({}, { duration: 0 }, total * PASSO);
    return tl;
  },
};
