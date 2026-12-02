// Mergulho: zoom infinito de cartazes. Do centro de cada cartaz nasce o próximo, pequeno, que cresce até
// encher o quadro enquanto o seguinte já brota no meio dele; cada volta fecha numa frase revelada por recorte.
// Referência: savee-tile-showcase-05 (11 nascimentos a cada 0,25 s em 3 s); aqui duas voltas = laço de 6 s,
// a primeira fecha na frase e a segunda no logotipo (que é também o quadro zero).

import { FRASES, PALAVRAS } from '../conteudo.js';

const BATIDA = 0.25;           // um nascimento a cada 6 quadros
const CRESCE = 0.5;            // cada cartaz leva meio segundo para encher o quadro (power3.out)
const NASCIMENTOS = 11;        // 10 cartazes + o fecho da volta
const VOLTA = 3;               // 11 batidas e um respiro no fecho
const JANELA_INICIAL = 37.5;   // o recorte do fecho nasce com 25 % do quadro (37,5 % de margem de cada lado)

export default {
  id: 'showcase-05',
  nome: 'Imersão',
  origem: 'savee-tile-showcase-05',
  familia: 'zoom e câmera',
  usos: ['ooh', 'story'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: {
    frase: FRASES[0],
    // duas voltas de 10 cartazes; um texto no lugar da foto vira cartaz de palavra (branco, letra preta)
    fotos: [
      ['sacralidade-1', 'plasma__macro-fluido-perlaceo', { palavra: PALAVRAS[0] }, 'sacralidade-2', 'materia-luz__limiar-de-luz',
        'sacralidade-5', { palavra: PALAVRAS[1] }, 'plasma__plasma-rocha-macro', 'ineditismo-banco-1', 'mata__botanica-iridescente'],
      ['sacralidade-banco-1', 'arquitetura__fita-digital-escadaria', { palavra: PALAVRAS[9] }, 'comunhao-banco-2', 'silhuetas__silhuetas-contraluz',
        'sacralidade-3', { palavra: PALAVRAS[7] }, 'plasma__materia-plasma-hero', 'sacralidade-4', 'granular__pointcloud-granular'],
    ],
  },
  css: `
    background: #000;
    .cartaz { position: absolute; inset: 0; overflow: hidden; border-radius: 2.4cqmin; background: #000; will-change: transform; }
    .cartaz img { position: absolute; inset: 0; }
    .cartaz.palavra { background: #fff; display: grid; place-items: center; }
    .cartaz.palavra span { font-family: var(--m-titulo); font-weight: 500; letter-spacing: -0.04em;
      font-size: min(24cqw, 19cqh); line-height: 0.85; color: #000; }
    .fecho { position: absolute; inset: 0; background: #000; display: grid; place-items: center; }
    .fecho h2 { font-family: var(--m-titulo); font-weight: 500; letter-spacing: -0.03em; text-align: center;
      font-size: min(13cqw, 10cqh); line-height: 0.92; color: #fff; padding: 0 6cqw; text-wrap: balance; }
    .fecho .m-logo { width: min(64cqw, 70cqh); }
    @container (aspect-ratio > 1.2) { .fecho h2 { font-size: 15cqh; } }
  `,
  monta(palco, c, k) {
    const cartaz = (item) => (typeof item === 'string'
      ? k.el('div.cartaz', {}, k.foto(item))
      : k.el('div.cartaz.palavra', {}, k.el('span', { texto: item.palavra })));
    const fechoFrase = () => k.el('div.fecho', {}, k.el('h2', { texto: c.frase }));
    const fechoMarca = () => k.el('div.fecho', {}, k.logo('marca', 'branco'));
    // pilha de baixo para cima: o fecho da última volta (fundo do quadro zero), e cada nascimento por cima do anterior
    const fundo = fechoMarca();
    const voltas = c.fotos.map((itens, v) => ({
      cartazes: itens.map(cartaz),
      fecho: v === c.fotos.length - 1 ? fechoMarca() : fechoFrase(),
    }));
    palco.append(fundo, ...voltas.flatMap((v) => [...v.cartazes, v.fecho]));

    const todosOsCartazes = voltas.flatMap((v) => v.cartazes);
    const fechos = voltas.map((v) => v.fecho);
    const janela = `inset(${JANELA_INICIAL}% ${JANELA_INICIAL}% ${JANELA_INICIAL}% ${JANELA_INICIAL}%)`;
    // instante zero: só o fundo (o fecho da última volta); cartazes em escala zero, fechos escondidos
    k.gsap.set(todosOsCartazes, { scale: 0, transformOrigin: '50% 50%' });
    k.gsap.set(fechos, { autoAlpha: 0, clipPath: janela });

    const tl = k.tl();
    voltas.forEach((volta, v) => {
      const inicio = v * VOLTA;
      volta.cartazes.forEach((no, i) => {
        tl.fromTo(no, { scale: 0 }, { scale: 1, duration: CRESCE, ease: 'power3.out', immediateRender: false }, inicio + i * BATIDA);
      });
      // o fecho não cresce: fica parado e é descoberto por um recorte que se abre no mesmo ritmo
      const nasce = inicio + (NASCIMENTOS - 1) * BATIDA;
      tl.set(volta.fecho, { autoAlpha: 1 }, nasce);
      tl.fromTo(volta.fecho, { clipPath: janela }, { clipPath: 'inset(0% 0% 0% 0%)', duration: CRESCE, ease: 'power3.out', immediateRender: false }, nasce);
    });
    tl.to({}, { duration: 0 }, voltas.length * VOLTA);
    return tl;
  },
};
