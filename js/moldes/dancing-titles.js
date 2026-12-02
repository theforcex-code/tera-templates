// Sílabas: a palavra se parte na sílaba e as duas metades se afastam em diagonal enquanto uma foto nasce
// do vão e cresce entre elas; a cada ~0,8 s a foto encolhe e a palavra seguinte salta para a diagonal
// espelhada. Duas voltas, a tela se inverte e o fim é uma sequência de fotos em tela cheia.
// Referência: savee-tile-dancing-titles (ciclo de 3,67 s repetido 2 vezes; inversão em 6,62–6,83;
// rajadas de fotos de 7,04 a 13,33).

import { MARCA, PALAVRAS } from '../conteudo.js';

const PERIODO = 3.67;
const ABERTURA = 0.12;            // a primeira palavra se parte aqui
const TROCAS = [0.95, 1.62, 2.45]; // as palavras seguintes, dentro de cada volta
const FECHO = 3.33;               // a foto some e a primeira palavra se junta de novo
const INVERSAO = 6.62;
const FIM_DAS_PALAVRAS = 7.04;
const DURACAO_DO_LACO = 13.33;
// rajadas de fotos: [início, fim] — dentro de cada uma a foto troca a cada 1/6 s
const RAJADAS = [[7.25, 7.67], [8.25, 8.67], [9.08, 9.5], [10.0, 11.25], [11.67, 11.92], [12.54, 12.96]];
const FOTO_A_CADA = 1 / 6;
const DERIVA = 0.04;              // deriva lenta do grupo depois de cada salto, em fração da largura

export default {
  id: 'dancing-titles',
  nome: 'Sílabas',
  origem: 'savee-tile-dancing-titles',
  familia: 'tipografia',
  usos: ['ooh', 'slideshow'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: {
    // cada palavra partida na sílaba, com a sua foto (vocabulário: PALAVRAS)
    palavras: [
      { silabas: ['Ma', 'téria'], foto: 'sacralidade-3', inteira: PALAVRAS[0] },
      { silabas: ['Pre', 'sença'], foto: 'silhuetas__silhuetas-contraluz', inteira: PALAVRAS[2] },
      { silabas: ['Ri', 'tual'], foto: 'materia-luz__patrimonio-cru', inteira: PALAVRAS[4] },
      { silabas: ['Pe', 'dra'], foto: 'sacralidade-1', inteira: PALAVRAS[9] },
    ],
    extras: ['plasma__macro-fluido-perlaceo', 'materia-luz__limiar-de-luz'],
    cantos: [MARCA.nome, MARCA.conceito, MARCA.lugar, MARCA.perfil],
  },
  css: `
    background: #000;
    .cena { position: absolute; inset: 0; background: #000; }
    .grupo { position: absolute; inset: 0; will-change: transform; }
    .silaba { position: absolute; left: 0; top: 0; white-space: nowrap; will-change: transform;
      font-family: var(--m-titulo); font-weight: 500; font-size: min(10.5cqw, 8.4cqh); letter-spacing: -0.03em; line-height: 0.8;
 color: #fff; }
    .foto { position: absolute; left: 0; top: 0; width: 46%; height: 44%; overflow: hidden; border-radius: 2cqmin; background: #111; will-change: transform; }
    .tela { position: absolute; inset: 0; }
    .tela img { position: absolute; inset: 0; }
  `,
  monta(palco, c, k) {
    const palavras = [c.palavras].flat();
    const grupos = palavras.map((p) => {
      const a = k.el('span.silaba', { texto: p.silabas[0] });
      const b = k.el('span.silaba', { texto: p.silabas[1] });
      const foto = k.el('figure.foto', {}, k.foto(p.foto));
      return { el: k.el('div.grupo', {}, foto, a, b), a, b, foto };
    });
    const telas = [...palavras.map((p) => p.foto), ...[c.extras].flat()].map((f) => k.foto(f));
    const cena = k.el('div.cena', {}, grupos.map((g) => g.el));
    const tela = k.el('div.tela', {}, telas);
    palco.append(cena, tela, k.cantos(c.cantos));

    // posições de cada pose em px: esquerda (sílaba de cima à esquerda), direita (espelhada) e junta
    const larguraFoto = 0.46 * k.L;
    const alturaFoto = 0.44 * k.A;
    const pose = (g, lado) => {
      const wa = g.a.offsetWidth;
      const wb = g.b.offsetWidth;
      const h = g.a.offsetHeight;
      if (lado === 'junta') {
        const x = (k.L - wa - wb) / 2;
        const y = 0.5 * k.A - h / 2;
        return { a: { x, y }, b: { x: x + wa, y }, foto: { x: x + wa - larguraFoto / 2, y: 0.5 * k.A - alturaFoto / 2, scale: 0 } };
      }
      const esq = lado === 'esq';
      // a sílaba da direita para 4 % antes da margem: a deriva (+4 %) a leva até 97 %, sem cortar na borda
      const direita = 0.97 * k.L - DERIVA * k.L;
      return {
        a: { x: esq ? 0.03 * k.L : direita - wa, y: 0.19 * k.A - h },
        b: { x: esq ? direita - wb : 0.03 * k.L, y: 0.75 * k.A },
        foto: { x: esq ? 0.1 * k.L : 0.9 * k.L - larguraFoto, y: 0.28 * k.A, scale: 1 },
      };
    };
    const ladoDe = (i) => (i % 2 === 0 ? 'esq' : 'dir');

    // instante zero: só a primeira palavra, inteira, no meio
    const junta = pose(grupos[0], 'junta');
    grupos.forEach((g, i) => {
      k.gsap.set(g.el, { autoAlpha: i === 0 ? 1 : 0, x: 0 });
      const p = i === 0 ? junta : pose(g, ladoDe(i));
      k.gsap.set(g.a, p.a);
      k.gsap.set(g.b, p.b);
      k.gsap.set(g.foto, { ...p.foto, transformOrigin: '50% 50%' });
    });
    k.gsap.set(telas, { autoAlpha: 0 });
    k.gsap.set(cena, { filter: 'none' });

    const tl = k.tl();
    const borrao = (alvos, t) => {
      tl.set(alvos, { filter: 'none' }, t); // o desfoque do corte saiu no ajuste de 22/11/2026
      tl.set(alvos, { filter: 'none' }, t + 0.08);
    };
    const deriva = (g, t) => {
      tl.to(g.el, { x: DERIVA * k.L, duration: 0.45, ease: 'power1.inOut' }, t);
      tl.to(g.foto, { x: `+=${0.05 * k.L}`, duration: 0.45, ease: 'power1.inOut' }, t);
    };

    const volta = (o, ultima) => {
      // abertura: a palavra inteira se parte e a foto nasce do vão
      const g0 = grupos[0];
      const alvo0 = pose(g0, 'esq');
      tl.fromTo(g0.a, junta.a, { ...alvo0.a, duration: 0.38, ease: 'expo.inOut', immediateRender: false }, o + ABERTURA);
      tl.fromTo(g0.b, junta.b, { ...alvo0.b, duration: 0.38, ease: 'expo.inOut', immediateRender: false }, o + ABERTURA);
      tl.fromTo(g0.foto, junta.foto, { ...alvo0.foto, duration: 0.38, ease: 'expo.inOut', immediateRender: false }, o + ABERTURA);
      borrao(g0.el, o + 0.29);
      deriva(g0, o + 0.5);

      TROCAS.forEach((troca, n) => {
        const t = o + troca;
        const velho = grupos[n];
        const novo = grupos[n + 1];
        const de = pose(velho, ladoDe(n));
        const para = pose(novo, ladoDe(n + 1));
        tl.to(velho.foto, { scale: 0.3, duration: 0.12, ease: 'power3.in' }, t - 0.08);
        tl.set(velho.el, { autoAlpha: 0 }, t + 0.04);
        tl.set(novo.el, { autoAlpha: 1, x: 0 }, t + 0.04);
        // as sílabas novas saem do canto onde estavam as velhas e saltam para a diagonal espelhada
        tl.fromTo(novo.a, { x: de.a.x, y: de.a.y }, { ...para.a, duration: 0.3, ease: 'expo.out', immediateRender: false }, t + 0.04);
        tl.fromTo(novo.b, { x: de.b.x, y: de.b.y }, { ...para.b, duration: 0.3, ease: 'expo.out', immediateRender: false }, t + 0.04);
        tl.fromTo(novo.foto, { ...para.foto, scale: 0.25 }, { ...para.foto, duration: 0.29, ease: 'expo.out', immediateRender: false }, t + 0.04);
        borrao(novo.el, t + 0.04);
        deriva(novo, t + 0.4);
      });
      if (ultima) return;

      // fecho: a última foto some e a primeira palavra volta a ficar inteira
      const g3 = grupos[3];
      const fim = pose(g3, ladoDe(3));
      tl.to(g3.foto, { scale: 0, duration: 0.17, ease: 'power3.in' }, o + FECHO);
      tl.set(g3.el, { autoAlpha: 0 }, o + FECHO + 0.04);
      tl.set(g0.el, { autoAlpha: 1, x: 0 }, o + FECHO + 0.04);
      tl.set(g0.foto, junta.foto, o + FECHO + 0.04);
      tl.fromTo(g0.b, { x: fim.a.x, y: fim.a.y }, { ...junta.b, duration: 0.17, ease: 'expo.out', immediateRender: false }, o + FECHO + 0.08);
      tl.fromTo(g0.a, { x: fim.b.x, y: fim.b.y }, { ...junta.a, duration: 0.17, ease: 'expo.out', immediateRender: false }, o + FECHO + 0.16);
    };
    volta(0, false);
    volta(PERIODO, true);

    // a tela inteira se inverte durante a última palavra e corta para as fotos
    tl.to(cena, { filter: 'invert(1)', duration: 0.21, ease: 'power2.in' }, INVERSAO);
    tl.set(cena, { autoAlpha: 0 }, FIM_DAS_PALAVRAS);
    let atual = 0;
    const mostra = (i, t) => {
      tl.set(telas[atual], { autoAlpha: 0 }, t);
      tl.set(telas[i], { autoAlpha: 1 }, t);
      atual = i;
    };
    tl.set(telas[3], { autoAlpha: 1 }, FIM_DAS_PALAVRAS);
    atual = 3;
    let proxima = 0;
    RAJADAS.forEach(([de, ate]) => {
      for (let t = de; t < ate - 0.01; t += FOTO_A_CADA) {
        proxima = (proxima + 1) % telas.length;
        if (proxima === atual) proxima = (proxima + 1) % telas.length;
        mostra(proxima, t);
      }
    });
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
