// Inclinação: uma frase branca no meio do preto, cinco fotos em volta que trocam de lugar a seco a cada
// ~0,3 s; a cada 2 s o plano inteiro inclina como papel por ~1 s, alternando dois golpes: A, em perspectiva,
// com a segunda palavra recuando e deixando um rastro de cópias; B, girando no plano, com um rastro curto
// saindo da primeira palavra para baixo. Os rótulos miúdos ficam retos, fora do plano.
// Referência: savee-tile-9-3d-skew-typography (12 s = 3 ciclos de 4 s; A entra em 0,43 em 0,17 s power3.out
// e volta em 1,37–1,54 power3.in; B entra em 2,46 em 0,15 s expo.out e volta em 3,37–3,50 power2.in).

import { MARCA, PROGRAMA } from '../conteudo.js';

const CICLO = 4;
const CICLOS = 3;
const DURACAO = CICLO * CICLOS;
const TROCAS = 39; // trocas de leiaute no laço (múltiplo de 3, ~0,31 s cada)
const PASSO = DURACAO / TROCAS;
const PRIMEIRA_TROCA = 0.66 - 2 * PASSO; // fase escolhida para cair uma troca em 0,66, como no vídeo
const COPIAS_A = 8; // rastro da segunda palavra (poucas e espaçadas, para virar traços e não mancha)
const COPIAS_B = 6; // rastro da primeira palavra
const ALTURA_DA_MAIUSCULA = 0.042; // em fração da altura do 4:5

// três leiautes das cinco fotos, em fração do quadro 4:5 (x, y, largura, altura)
const LEIAUTES = [
  [[0.02, 0.15, 0.29, 0.17], [0.64, 0.09, 0.34, 0.22], [0.02, 0.57, 0.24, 0.29], [0.4, 0.64, 0.33, 0.28], [0.75, 0.57, 0.15, 0.13]],
  [[0.01, 0.61, 0.31, 0.19], [0.62, 0.73, 0.35, 0.21], [0.86, 0.25, 0.24, 0.29], [0.09, 0.08, 0.33, 0.27], [0.5, 0.31, 0.14, 0.12]],
  [[0.53, 0.7, 0.32, 0.24], [0.17, 0.66, 0.33, 0.21], [0.05, 0.09, 0.21, 0.27], [0.67, 0.07, 0.33, 0.27], [0.91, 0.79, 0.12, 0.13]],
];

export default {
  id: '9-3d-skew-typography',
  nome: 'Inclinação',
  origem: 'savee-tile-9-3d-skew-typography',
  familia: 'tipografia',
  usos: ['post', 'story'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    palavras: ['Da matéria', 'à luz'],
    topo: [MARCA.nome, 'Programa', MARCA.lugar],
    base: [MARCA.endereco, PROGRAMA[1].quando, MARCA.perfil],
    fotos: ['materia-luz__patrimonio-cru', 'silhuetas__silhuetas-contraluz', 'mata__botanica-iridescente', 'sacralidade-2',
      'plasma__macro-fluido-perlaceo'],
  },
  css: `
    background: #000;
    .vista { position: absolute; inset: 0; }
    .plano { position: absolute; inset: 0; transform-origin: 50% 50%; }
    .foto { position: absolute; overflow: hidden; border-radius: 1.2cqmin; }
    .linha { position: absolute; left: 50%; top: 50%; translate: -50% -50%; z-index: 2; display: flex; gap: 0.28em; white-space: nowrap;
      color: #fff; font-family: var(--m-titulo); font-weight: 500; line-height: 1; letter-spacing: -0.025em; }
    .caixa { position: relative; }
    /* o rastro de letra vazada saiu no ajuste de 22/11/2026: a palavra recua sozinha */
    .caixa .eco { display: none; }
    .caixa .principal { position: relative; display: block; transform-origin: 0 50%; }
    .rotulos { position: absolute; left: 0; right: 0; z-index: 5; font-family: var(--m-mono); font-size: max(1.6cqw, 1.2cqh);
      letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; color: #fff; }
    .rotulos span { position: absolute; top: 0; }
    .rotulos.topo { top: 2.4cqh; }
    .rotulos.base { bottom: 2.4cqh; height: 1em; }
    .rotulos .rotulo-logo { position: absolute; top: 0; height: max(2.6cqh, 2cqw); }
    .rotulos.base .rotulo-logo { top: auto; bottom: 0; }
  `,
  monta(palco, c, k) {
    // as fotos guardam o tamanho do 4:5 (pela largura de um cartaz que cabe no quadro); os centros se espalham pelo quadro
    const u = Math.min(k.L, 0.8 * k.A);
    const [um, dois] = [c.palavras].flat().map((p) => String(p));

    // corpo: a maiúscula com ~4 % da altura do cartaz, sem passar de 82 % da largura dele
    const familia = getComputedStyle(palco).getPropertyValue('--m-titulo').trim() || 'sans-serif';
    const regua = document.createElement('canvas').getContext('2d');
    regua.font = `500 100px ${familia}`;
    const maiuscula = regua.measureText('H').actualBoundingBoxAscent / 100;
    const frase = `${um} ${dois ?? ''}`;
    const largura = regua.measureText(frase).width / 100 - 0.02 * frase.length + 0.28;
    const corpo = Math.min((ALTURA_DA_MAIUSCULA * 1.25 * u) / maiuscula, (0.82 * u) / largura);

    // cada palavra numa caixa com as suas cópias por baixo (o rastro)
    const caixa = (texto, copias) => {
      const ecos = Array.from({ length: copias }, () => k.el('span.eco', { texto }));
      const principal = k.el('span.principal', { texto });
      return { no: k.el('span.caixa', {}, ...ecos, principal), ecos, principal };
    };
    const primeira = caixa(um, COPIAS_B);
    const segunda = caixa(dois ?? '', COPIAS_A);
    const linha = k.el('div.linha', { style: { fontSize: `${corpo}px` } }, primeira.no, segunda.no);

    const fotos = [c.fotos].flat();
    const quadros = Array.from({ length: 5 }, (_, n) => k.el('div.foto', {}, k.foto(fotos[n % fotos.length])));
    const plano = k.el('div.plano', {}, ...quadros, linha);
    const vista = k.el('div.vista', { style: { perspective: `${(0.85 * u).toFixed(0)}px` } }, plano);

    const rotulos = (classe, textos, xs) => k.el(`div.rotulos.${classe}`, {}, [textos].flat().slice(0, 3).map((t, n) => {
      const ancora = n === 2 ? { right: `${0.03 * k.L}px` } : { left: `${xs[n] * k.L}px` };
      const style = { ...ancora, translate: n === 1 ? '-50% 0' : '0 0' };
      // o nome da casa nunca vai digitado: no lugar dele entra o logo em linha
      return /^t[ée]ra( bradesco)?$/i.test(String(t).trim())
        ? k.logo('linha', 'branco', { class: 'm-logo rotulo-logo', style }) : k.el('span', { texto: t, style });
    }));
    palco.append(vista, rotulos('topo', c.topo, [0.03, 0.5]), rotulos('base', c.base, [0.03, 0.5]));

    // trocas secas de leiaute: a posição de cada foto vem da tabela do leiaute da vez
    let atual = -1;
    const leiaute = (t) => {
      const trocas = t < PRIMEIRA_TROCA - 1e-3 ? 0 : Math.floor((t - PRIMEIRA_TROCA) / PASSO + 1e-3) + 1;
      const n = trocas % LEIAUTES.length;
      if (n === atual) return;
      atual = n;
      LEIAUTES[n].forEach(([x, y, w, h], i) => {
        const largo = w * u;
        const alto = h * 1.25 * u;
        Object.assign(quadros[i].style, {
          left: `${(x + w / 2) * k.L - largo / 2}px`, top: `${(y + h / 2) * k.A - alto / 2}px`, width: `${largo}px`, height: `${alto}px`,
        });
      });
    };

    const tl = k.tl();
    const relogio = { t: 0 };
    const ecosA = segunda.ecos;
    const ecosB = primeira.ecos;
    const recuo = { x: 0.16 * u, y: -0.04 * u, scale: 0.88, rotation: -8 };
    // cópia i do rastro A para a uma fração do caminho da palavra, deixando um vão antes dela
    const parteA = (i) => (0.8 * (i + 1)) / COPIAS_A;
    k.gsap.set(plano, { rotationX: 0, rotationY: 0, rotation: 0 });
    k.gsap.set([...ecosA, ...ecosB, segunda.principal], { x: 0, y: 0, scale: 1, rotation: 0 });
    k.gsap.set([...ecosA, ...ecosB], { autoAlpha: 0 });

    tl.to(relogio, { t: DURACAO, duration: DURACAO, ease: 'none' }, 0);
    for (let ciclo = 0; ciclo < CICLOS; ciclo += 1) {
      const t0 = ciclo * CICLO;
      // golpe A: perspectiva, a segunda palavra recua e estica um rastro
      tl.to(plano, { rotationY: 25, rotationX: 15, rotation: -10, duration: 0.15, ease: 'power3.out' }, t0 + 0.45);
      tl.to(segunda.principal, { ...recuo, duration: 0.17, ease: 'power3.out' }, t0 + 0.43);
      tl.set(ecosA, { autoAlpha: 1 }, t0 + 0.45);
      tl.to(ecosA, {
        x: (i) => recuo.x * parteA(i), y: (i) => recuo.y * parteA(i), scale: (i) => 1 - (1 - recuo.scale) * parteA(i),
        rotation: (i) => recuo.rotation * parteA(i), duration: 0.14, ease: 'power2.out',
      }, t0 + 0.48);
      tl.to(plano, { rotationY: 0, rotationX: 0, rotation: 0, duration: 0.17, ease: 'power3.in' }, t0 + 1.37);
      tl.to(segunda.principal, { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.17, ease: 'power3.in' }, t0 + 1.37);
      tl.to(ecosA, { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.1, ease: 'power3.in' }, t0 + 1.37);
      tl.set(ecosA, { autoAlpha: 0 }, t0 + 1.47);
      // golpe B: o plano gira subindo à direita e a primeira palavra solta um rastro curto para baixo
      tl.to(plano, { rotation: -15, rotationX: 10, duration: 0.15, ease: 'expo.out' }, t0 + 2.46);
      tl.set(ecosB, { autoAlpha: 1 }, t0 + 2.55);
      tl.to(ecosB, { x: (i) => -0.005 * u * (i + 1), y: (i) => 0.015 * u * (i + 1), duration: 0.1, ease: 'power2.out' }, t0 + 2.55);
      tl.to(plano, { rotation: 0, rotationX: 0, duration: 0.13, ease: 'power2.in' }, t0 + 3.37);
      tl.to(ecosB, { x: 0, y: 0, duration: 0.08, ease: 'power2.in' }, t0 + 3.37);
      tl.set(ecosB, { autoAlpha: 0 }, t0 + 3.45);
    }
    leiaute(0);
    tl.eventCallback('onUpdate', () => leiaute(relogio.t));
    tl.to({}, { duration: 0 }, DURACAO);
    return tl;
  },
};
