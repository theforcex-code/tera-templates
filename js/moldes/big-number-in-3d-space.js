// Número: um número gigante e imóvel no meio do quadro, em branco com mistura "difference", no meio de uma
// colagem que pisca: miniaturas aparecem, trocam de lugar e somem em cortes secos a cada 1/6 s, umas
// atrás do número (vistas em negativo dentro da letra), outras na frente. No começo e no fim uma foto grande
// à esquerda troca a cada 0,5 s.
// Referência: savee-tile-big-number-in-3d-space (13,96 s; tique de 4 quadros; foto grande em 0–1,5 e 11–14 s).

import { MARCA } from '../conteudo.js';

const TIQUE = 1 / 6;
const DURACAO_DO_LACO = 14;
// foto grande: quando troca (e qual mostra) e quando some
const GRANDE = [
  { t: 0, i: 0 }, { t: 0.5, i: 1 }, { t: 1.0, i: 2 }, { t: 1.5, i: -1 },
  { t: 11.0, i: 3 }, { t: 11.5, i: 4 }, { t: 12.0, i: 5 }, { t: 12.5, i: 1 }, { t: 13.0, i: 2 }, { t: 13.5, i: 3 },
];
// lugares possíveis das miniaturas: esquerda e topo em %, largura em cqmin, proporção largura/altura,
// e se fica atrás (no negativo da letra) ou na frente do número
const LUGARES = [
  { l: 62, t: 13, w: 15, r: 0.8, frente: false }, { l: 81, t: 17, w: 17, r: 1.25, frente: true },
  { l: 16, t: 24, w: 10, r: 1, frente: false }, { l: 70, t: 31, w: 12, r: 1.3, frente: true },
  { l: 43, t: 21, w: 13, r: 0.75, frente: false }, { l: 84, t: 45, w: 14, r: 0.8, frente: false },
  { l: 55, t: 46, w: 17, r: 1.33, frente: false }, { l: 29, t: 45, w: 11, r: 1, frente: true },
  { l: 65, t: 63, w: 15, r: 1.25, frente: true }, { l: 15, t: 75, w: 28, r: 1.4, frente: false },
  { l: 47, t: 70, w: 13, r: 0.8, frente: false }, { l: 82, t: 69, w: 15, r: 1, frente: true },
  { l: 35, t: 83, w: 12, r: 1.33, frente: false }, { l: 71, t: 85, w: 10, r: 1, frente: false },
  { l: 4, t: 9, w: 11, r: 0.8, frente: true }, { l: 23, t: 58, w: 9, r: 1, frente: false },
];

export default {
  id: 'big-number-in-3d-space',
  nome: 'Número',
  origem: 'savee-tile-big-number-in-3d-space',
  familia: 'grade de imagens',
  usos: ['ooh', 'midia-interna'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: {
    numero: '538',
    cantos: [MARCA.nome, MARCA.endereco, MARCA.lugar, MARCA.cidade],
    grandes: ['materia-luz__vao-das-portas', 'sacralidade-5', 'plasma__ooh-plasma-borda', 'materia-luz__limiar-de-luz', 'sacralidade-banco-1', 'arquitetura__fita-digital-escadaria'],
    miniaturas: ['sacralidade-1', 'plasma__macro-fluido-perlaceo', 'granular__pointcloud-granular', 'sacralidade-3', 'mata__botanica-iridescente',
      'plasma__tubos-organicos-mata', 'comunhao-banco-2', 'silhuetas__silhuetas-contraluz', 'materia-luz__vigas-contra-rocha',
      'sacralidade-4', 'plasma__materia-plasma-hero', 'ineditismo-banco-2'],
  },
  css: `
    background: #000;
    .grande { position: absolute; left: 0; bottom: 0; width: 42%; height: 72%; z-index: 1; overflow: hidden; border-radius: 0 2.4cqmin 0 0; }
    .grande img { position: absolute; inset: 0; }
    .mini { position: absolute; overflow: hidden; border-radius: 1.4cqmin; background: #111; }
    .numero { position: absolute; left: 0; right: 0; top: 51%; translate: 0 -50%; z-index: 5; text-align: center; white-space: nowrap;
      font-family: var(--m-titulo); font-weight: 500; font-size: min(30cqw, 38cqh); letter-spacing: -0.04em; line-height: 0.8;
      color: #fff; mix-blend-mode: difference; }
    @container (aspect-ratio > 1.2) { .grande { width: 30%; height: 86%; } }
    /* a foto grande encosta no canto de baixo à esquerda: nas fotos claras (escada, ~11,9 s) o rótulo branco
       perdia contraste; a sombra curta segura a leitura sem mudar a cor */
    div.m-cantos { filter: drop-shadow(0 0 0.8cqmin rgba(0, 0, 0, 0.6)); }
  `,
  monta(palco, c, k) {
    const grandes = [c.grandes].flat().map((foto) => k.foto(foto));
    const minis = [c.miniaturas].flat().map((foto) => k.el('figure.mini', {}, k.foto(foto)));
    const numero = k.el('div.numero', { texto: c.numero });
    palco.append(k.el('div.grande', {}, grandes), ...minis, numero, k.cantos(c.cantos));

    const lugarDe = (j) => {
      const lugar = LUGARES[j];
      return { left: `${lugar.l}%`, top: `${lugar.t}%`, width: `${lugar.w}cqmin`, height: `${lugar.w / lugar.r}cqmin`, zIndex: 2 }; // nenhuma miniatura passa na frente do número: a letra invertida fica sempre por cima (22/11/2026)
    };

    // a colagem é um roteiro sorteado com semente: em cada tique, 1 a 3 miniaturas aparecem, trocam de lugar ou somem
    const sorteio = k.sorte(538);
    const ocupado = new Map(); // miniatura → lugar
    const livres = () => LUGARES.map((_, j) => j).filter((j) => ![...ocupado.values()].includes(j));
    const roteiro = []; // { t, i, estado }
    const mostra = (t, i) => {
      const opcoes = livres();
      const j = opcoes[Math.floor(sorteio() * opcoes.length)];
      ocupado.set(i, j);
      roteiro.push({ t, i, estado: { ...lugarDe(j), autoAlpha: 1 } });
    };
    const esconde = (t, i) => { ocupado.delete(i); roteiro.push({ t, i, estado: { autoAlpha: 0 } }); };
    // quadro inicial: 9 miniaturas postas
    minis.forEach((_, i) => { if (i < 9) mostra(0, i); });
    for (let passo = 1; passo * TIQUE < DURACAO_DO_LACO - 0.01; passo += 1) {
      const t = Math.round(passo * TIQUE * 1000) / 1000;
      // no fecho a colagem anda junto com a foto grande, de meio em meio segundo
      const lento = t >= 11 && Math.abs(t * 2 - Math.round(t * 2)) > 0.01;
      if (lento) continue;
      const mudancas = 1 + Math.floor(sorteio() * 3);
      for (let m = 0; m < mudancas; m += 1) {
        const visiveis = [...ocupado.keys()];
        const escondidas = minis.map((_, i) => i).filter((i) => !ocupado.has(i));
        const quer = visiveis.length > 10 ? 'some' : visiveis.length < 7 ? 'surge' : ['some', 'surge', 'muda'][Math.floor(sorteio() * 3)];
        if (quer === 'surge' && escondidas.length) mostra(t, escondidas[Math.floor(sorteio() * escondidas.length)]);
        else if (quer === 'some' && visiveis.length) esconde(t, visiveis[Math.floor(sorteio() * visiveis.length)]);
        else if (visiveis.length) { const i = visiveis[Math.floor(sorteio() * visiveis.length)]; ocupado.delete(i); mostra(t, i); }
      }
    }

    // instante zero posto de saída
    k.gsap.set(minis, { autoAlpha: 0 });
    roteiro.filter((r) => r.t === 0).forEach((r) => k.gsap.set(minis[r.i], r.estado));
    k.gsap.set(grandes, { autoAlpha: (i) => (i === 0 ? 1 : 0) });

    const tl = k.tl();
    roteiro.filter((r) => r.t > 0).forEach((r) => tl.set(minis[r.i], r.estado, r.t));
    GRANDE.forEach(({ t, i }, n) => {
      if (n === 0) return;
      tl.set(grandes, { autoAlpha: (j) => (j === i ? 1 : 0) }, t);
    });
    // o último quadro fica como está até o corte do laço (o vídeo também volta por corte)
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
