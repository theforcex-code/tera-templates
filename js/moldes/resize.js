// Tiras: uma foto grande no meio e as vizinhas como tiras finas nas bordas; a cada batida a foto do meio
// encolhe até virar a tira da esquerda enquanto a tira da direita cresce até o meio, ancoradas
// alternadamente embaixo e em cima. Cada quadro do slideshow leva a sua frase e o seu rótulo.
// Referência: savee-tile-resize (padrão principal: 8 trocas de 1,667 s = 13,33 s, power3.inOut 0,46 s).

import { CANTOS, FRASES, PALAVRAS } from '../conteudo.js';

const BATIDA = 5 / 3;           // 40 quadros a 24 q/s
const PRIMEIRA_TROCA = 0.79;    // como em 14,79 s no vídeo, 0,79 s depois do início do ciclo
const TROCA = 0.46;             // power3.inOut
const SAIDA = 0.3;              // a tira da esquerda sai pela borda (power3.in)
const ENTRADA_DA_TIRA = 0.33;   // a próxima tira aparece à direita quando a troca já assentou
// casas em % do palco: o meio, as tiras (ancoradas em cima ou embaixo) e fora do quadro
const MEIO = { left: 11, top: 11, width: 78, height: 78 };
const TIRA = { width: 8, height: 39 };
const TOPO_DA_TIRA = { cima: 11, baixo: 50 };
const ESQUERDA = 0;
const DIREITA = 92;
const FORA_ESQ = -9;
const FORA_DIR = 101;

const pct = (casa) => Object.fromEntries(Object.entries(casa).map(([k, v]) => [k, `${v}%`]));
const tira = (left, ancora) => pct({ left, top: TOPO_DA_TIRA[ancora], ...TIRA });
const oposta = (ancora) => (ancora === 'cima' ? 'baixo' : 'cima');

export default {
  id: 'resize',
  nome: 'Tiras',
  origem: 'savee-tile-resize',
  familia: 'carrossel',
  usos: ['slideshow', 'post'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    frases: FRASES,
    rotulos: PALAVRAS.slice(0, 8),
    cantos: CANTOS,
    fotos: [
      'sacralidade-banco-1', 'materia-luz__limiar-de-luz', 'sacralidade-2', 'plasma__macro-fluido-perlaceo',
      'sacralidade-4', 'arquitetura__casarao-ambar', 'comunhao-banco-2', 'mata__botanica-iridescente',
    ],
  },
  css: `
    background: #000;
    .quadro { position: absolute; overflow: hidden; border-radius: 2cqmin; background: #0b0b0b; }
    .quadro img { position: absolute; inset: 0; }
    .quadro::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, #0008 0%, #0000 26%, #0000 58%, #000b 100%); }
    .legenda { position: absolute; left: 0; top: 0; width: 78cqw; height: 78cqh; z-index: 1; padding: 4cqmin; display: flex; flex-direction: column; justify-content: space-between; }
    .rotulo { font-family: var(--m-mono); font-size: max(1.9cqw, 1.5cqh); letter-spacing: 0.06em; text-transform: uppercase; color: #fff; }
    .titulo { font-family: var(--m-titulo); font-weight: 300; font-size: min(7cqw, 5.4cqh); letter-spacing: -0.02em; line-height: 1.02; color: #fff; max-width: 15ch; }
    .m-canto-1 { right: 50%; translate: 50% 0; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const total = fotos.length;
    const legendas = [];
    const quadros = fotos.map((foto, i) => {
      const legenda = k.el('div.legenda', {},
        k.el('span.rotulo', { texto: c.rotulos[i % c.rotulos.length] }),
        k.el('p.titulo', { texto: c.frases[i % c.frases.length] }));
      legendas.push(legenda);
      return k.el('figure.quadro', {}, k.foto(foto), legenda);
    });
    palco.append(...quadros, k.cantos(c.cantos));

    const ancora = (troca) => (((troca % 2) + 2) % 2 === 0 ? 'baixo' : 'cima');
    // instante zero: foto 0 no meio, a última como tira da esquerda (em cima), a 1 como tira da direita (embaixo)
    quadros.forEach((q, i) => {
      if (i === 0) k.gsap.set(q, pct(MEIO));
      else if (i === total - 1) k.gsap.set(q, tira(ESQUERDA, ancora(-1)));
      else if (i === 1) k.gsap.set(q, tira(DIREITA, ancora(0)));
      else k.gsap.set(q, tira(FORA_DIR, 'cima'));
    });
    k.gsap.set(legendas, { autoAlpha: (i) => (i === 0 ? 1 : 0) });

    const tl = k.tl();
    for (let troca = 0; troca < total; troca += 1) {
      const t = PRIMEIRA_TROCA + troca * BATIDA;
      const atual = troca % total;
      const proxima = (troca + 1) % total;
      const anterior = (troca - 1 + total) % total;
      const seguinte = (troca + 2) % total;
      const a = ancora(troca);
      const ini = { immediateRender: false };
      // a do meio encolhe para a tira da esquerda; a tira da direita cresce até o meio, presa na mesma borda
      tl.fromTo(quadros[atual], pct(MEIO), { ...tira(ESQUERDA, a), duration: TROCA, ease: 'power3.inOut', ...ini }, t);
      tl.fromTo(quadros[proxima], tira(DIREITA, a), { ...pct(MEIO), duration: TROCA, ease: 'power3.inOut', ...ini }, t);
      // o destino repete topo, largura e altura: eixo só no "de" some na 2ª volta do laço (regra 10 do guia)
      tl.fromTo(quadros[anterior], tira(ESQUERDA, ancora(troca - 1)), { ...tira(FORA_ESQ, ancora(troca - 1)), duration: SAIDA, ease: 'power3.in', ...ini }, t);
      tl.fromTo(quadros[seguinte], tira(FORA_DIR, oposta(a)), { ...tira(DIREITA, oposta(a)), duration: 0.14, ease: 'power2.out', ...ini }, t + ENTRADA_DA_TIRA);
      // a frase sai logo no começo da troca e a nova aparece quando a foto chega ao meio
      tl.fromTo(legendas[atual], { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.12, ease: 'none', ...ini }, t);
      tl.fromTo(legendas[proxima], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: 'none', ...ini }, t + TROCA - 0.08);
    }
    tl.to({}, { duration: 0 }, total * BATIDA);
    return tl;
  },
};
