// Mergulho: um pôster escuro com o dia em três sílabas no meio e seis fotos em volta funciona como mapa.
// A câmera mergulha numa foto e viaja de foto em foto dando a volta no pôster (cada parada é um quadro do
// slideshow: foto + frase em legenda), com um soco de zoom em degraus na quarta, e no fim recua até o pôster.
// Referência: savee-tile-16-dynamic-zoom (11,29 s).

import { CANTOS, DIAS, FRASES } from '../conteudo.js';

const DURACAO_DO_LACO = 11.29;
// lugares das fotos no pôster, na ordem da visita: centro (% do palco), largura em fração do lado menor, razão L/A
const LUGARES = [
  { cx: 78, cy: 79.5, w: 0.36, razao: 1.92 },   // baixo-direita
  { cx: 84.5, cy: 41.5, w: 0.31, razao: 0.855 }, // direita
  { cx: 49.5, cy: 17.5, w: 0.21, razao: 0.885 }, // topo
  { cx: 10, cy: 29, w: 0.20, razao: 0.889 },     // topo-esquerda
  { cx: 19, cy: 57.5, w: 0.30, razao: 1.85 },    // esquerda
  { cx: 24.5, cy: 82, w: 0.15, razao: 0.60 },    // baixo-esquerda
];
// viagens da câmera: [lugar, partida, duração, curva, enquadramento (larg. máx, alt. máx, centro x, centro y), recua no meio]
const VIAGENS = [
  { lugar: 0, t: 0.79, dur: 0.46, ease: 'power3.inOut', quadro: [0.91, 0.72, 0.515, 0.455] },
  { lugar: 1, t: 2.70, dur: 0.40, ease: 'expo.out', quadro: [0.85, 0.85, 0.505, 0.44] },
  { lugar: 2, t: 3.65, dur: 0.55, ease: 'power3.inOut', quadro: [0.56, 0.60, 0.45, 0.46], recua: true },
  { lugar: 3, t: 5.20, dur: 0.30, ease: 'power2.out', quadro: [0.77, 0.80, 0.485, 0.49] },
  { lugar: 4, t: 6.45, dur: 0.50, ease: 'expo.out', quadro: [0.93, 0.62, 0.495, 0.47] },
  { lugar: 5, t: 7.55, dur: 0.85, ease: 'power3.inOut', quadro: [0.56, 0.75, 0.485, 0.50], recua: true },
];
const DERIVA = 1.025;                 // aproximação lenta enquanto a câmera para numa foto
// soco de zoom na quarta foto, quadro a quadro: [instante, tamanho] (1 = no cartão, 'cheia' = tela cheia, 'rosto' = colado)
const SOCO = [[5.54, 1.17], [5.58, 1], [5.62, 'cheia'], [5.66, 1], [5.70, 'rosto'], [5.91, 1]];
const AFASTA = { t: 8.45, dur: 1.38, ease: 'power1.in', escala: 0.9 };
const RECUO = { t: 9.83, dur: 1.30, ease: 'expo.out' };
const QUADRO = 1 / 24;
const FALHAS = { apagada: 0.04, invertida: 0.17, some: 0.25 };

const DIA = DIAS[5];

export default {
  id: '16-dynamic-zoom',
  nome: 'Mergulho',
  origem: 'savee-tile-16-dynamic-zoom',
  familia: 'zoom e câmera',
  usos: ['slideshow', 'post'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: {
    titulo: [DIA.slice(0, 2), DIA.slice(2, 4), DIA.slice(4)],
    // na ordem da visita, uma foto e uma frase por parada
    fotos: ['materia-luz__patrimonio-cru', 'mata__botanica-iridescente', 'plasma__macro-fluido-perlaceo',
      'materia-luz__limiar-de-luz', 'granular__subsolo-vagalumes', 'sacralidade-4'],
    legendas: [FRASES[5], FRASES[3], FRASES[1], FRASES[4], FRASES[6], FRASES[2]],
    cantos: CANTOS,
  },
  css: `
    background: #0b0b0b;
    .camera { position: absolute; inset: 0; background: #0b0b0b; transform-origin: 50% 50%; }
    .mapa { position: absolute; inset: 0; transform-origin: 0 0; }
    .lugar { position: absolute; margin: 0; }
    .lugar .foto { width: 100%; height: 100%; overflow: hidden; border-radius: 1.2cqmin; background: #151515; }
    .lugar figcaption { position: absolute; left: 0; right: 0; top: 100%; padding-top: 0.6cqmin; color: #fff;
      font-family: var(--m-mono); font-size: var(--legenda); letter-spacing: 0.05em; text-transform: uppercase; line-height: 1.35; }
    .titulo { position: absolute; left: 28%; top: 27%; z-index: 2; color: #fff; font-family: var(--m-titulo); font-weight: 400;
 font-size: min(20cqh, 30cqw); line-height: 0.74; letter-spacing: -0.03em; }
    .titulo span { display: block; }
  `,
  monta(palco, c, k) {
    const { gsap } = k;
    const fotos = [c.fotos].flat();
    const legendas = [c.legendas].flat();
    const lado = Math.min(k.L, k.A);
    // caixa de cada foto em px (o centro em % do palco, o tamanho pelo lado menor: a foto mantém a proporção)
    // em retrato a foto do topo sobe um pouco: no lugar original a legenda dela ficava atravessada pelo acento de "SÁ"
    const lugaresDoFormato = k.retrato ? LUGARES.map((p, i) => (i === 2 ? { ...p, cy: 14 } : p)) : LUGARES;
    const caixas = lugaresDoFormato.map((p) => {
      const w = p.w * lado;
      const h = w / p.razao;
      return { x: (p.cx / 100) * k.L - w / 2, y: (p.cy / 100) * k.A - h / 2, w, h };
    });
    const lugares = caixas.map((cx, i) => k.el('figure.lugar', {
      style: { left: `${cx.x}px`, top: `${cx.y}px`, width: `${cx.w}px`, height: `${cx.h}px` },
    }, k.el('div.foto', {}, k.foto(fotos[i % fotos.length])), k.el('figcaption', { texto: legendas[i % legendas.length] || '' })));
    const linhas = [c.titulo].flat().map((t) => k.el('span', { texto: t }));
    const titulo = k.el('div.titulo', {}, linhas);
    const mapa = k.el('div.mapa', {}, ...lugares, titulo);
    const camera = k.el('div.camera', {}, mapa);
    palco.append(camera, k.cantos(c.cantos));
    // a legenda acompanha o tamanho das fotos (que vem do lado menor), para caber no quadro quando a câmera chega
    gsap.set(mapa, { '--legenda': `${(0.0107 * lado).toFixed(2)}px` });

    // enquadramento: escala que cabe a foto no quadro pedido e x/y que levam o centro dela ao ponto pedido
    const foco = (i, [fw, fh, tx, ty], mais = 1) => {
      const cx = caixas[i];
      const scale = Math.min((fw * k.L) / cx.w, (fh * k.A) / cx.h) * mais;
      return { scale, x: tx * k.L - scale * (cx.x + cx.w / 2), y: ty * k.A - scale * (cx.y + cx.h / 2) };
    };
    const cheia = (i, quadro, mais = 1) => {
      const cx = caixas[i];
      const base = Math.min((quadro[0] * k.L) / cx.w, (quadro[1] * k.A) / cx.h);
      const cobre = Math.max(k.L / cx.w, k.A / cx.h);
      return foco(i, quadro, (cobre / base) * mais);
    };

    // instante zero: pôster inteiro
    gsap.set(mapa, { x: 0, y: 0, scale: 1 });
    gsap.set(camera, { scale: 1, filter: 'none' });
    const legendasNoMapa = lugares.map((lugar) => lugar.querySelector('figcaption'));
    gsap.set([titulo, ...linhas, ...legendasNoMapa], { autoAlpha: 1 });

    const tl = k.tl();
    // três falhas de um quadro para "ligar" a peça (uma só inversão)
    tl.set(linhas[0], { autoAlpha: 0.4 }, FALHAS.apagada);
    tl.set(linhas[0], { autoAlpha: 1 }, FALHAS.apagada + QUADRO);
    tl.set(camera, { filter: 'invert(1)' }, FALHAS.invertida);
    tl.set(camera, { filter: 'none' }, FALHAS.invertida + QUADRO);
    tl.set(linhas[linhas.length - 1], { autoAlpha: 0 }, FALHAS.some);
    tl.set(linhas[linhas.length - 1], { autoAlpha: 1 }, FALHAS.some + QUADRO);

    // viagens de foto em foto; o título some no primeiro mergulho
    // só a legenda da foto visitada fica acesa (as vizinhas apareceriam cortadas na borda)
    VIAGENS.forEach((v, n) => {
      tl.to(mapa, { ...foco(v.lugar, v.quadro), duration: v.dur, ease: v.ease }, v.t);
      tl.to(legendasNoMapa, { autoAlpha: (i) => (i === v.lugar ? 1 : 0), duration: 0.2, ease: 'none' }, v.t);
      if (v.recua) tl.to(camera, { scale: 0.88, duration: v.dur / 2, ease: 'power2.out', yoyo: true, repeat: 1 }, v.t);
      const proxima = VIAGENS[n + 1];
      const parada = v.t + v.dur;
      if (proxima && v.lugar !== 3) tl.to(mapa, { ...foco(v.lugar, v.quadro, DERIVA), duration: proxima.t - parada, ease: 'none' }, parada);
    });
    tl.to(titulo, { autoAlpha: 0, duration: 0.13, ease: 'power1.in' }, 0.95);

    // soco de zoom em degraus na quarta foto (sem interpolar)
    const roxa = VIAGENS[3];
    SOCO.forEach(([t, tamanho]) => {
      let alvo = foco(roxa.lugar, roxa.quadro, tamanho);
      if (tamanho === 'cheia') alvo = cheia(roxa.lugar, roxa.quadro);
      if (tamanho === 'rosto') alvo = cheia(roxa.lugar, roxa.quadro, 1.35);
      tl.set(mapa, alvo, t);
    });

    // a última foto se afasta devagar e a câmera recua até o pôster inteiro, com o título voltando
    const moto = VIAGENS[5];
    tl.to(mapa, { ...foco(moto.lugar, moto.quadro, AFASTA.escala), duration: AFASTA.dur, ease: AFASTA.ease }, AFASTA.t);
    tl.to(mapa, { x: 0, y: 0, scale: 1, duration: RECUO.dur, ease: RECUO.ease }, RECUO.t);
    tl.to(legendasNoMapa, { autoAlpha: 1, duration: 0.4, ease: 'none' }, RECUO.t);
    tl.set(titulo, { autoAlpha: 0.4 }, RECUO.t);
    tl.to(titulo, { autoAlpha: 1, duration: 0.45, ease: 'power1.out' }, RECUO.t + 0.07);
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
