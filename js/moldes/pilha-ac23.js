// Pilha: sobre uma foto de fundo, oito cartões (fotos e dois cartazes) aparecem um a um por corte seco,
// em posições fixas e desencontradas, ficam um segundo todos juntos e saem na ordem inversa, em rajada no fim.
// Referência: ac23e48698b84aef8bb660cc2518fb71 (6,03 s, nada interpola: só aparecer e sumir).

import { MARCA, PALAVRAS } from '../conteudo.js';

// instantes de entrada (montagem) e de saída (desmontagem, ordem inversa), iguais aos do vídeo
const ENTRADAS = [0.20, 0.63, 0.93, 1.27, 1.73, 2.17, 2.53, 2.90];
const SAIDAS = [5.53, 5.43, 5.33, 5.13, 5.03, 4.80, 4.23, 3.93];
const DURACAO_DO_LACO = 6.03;

// caixa de cada cartão em % do palco (esquerda, topo, largura, altura), na ordem em que entram
const CAIXAS = [
  { l: 0, t: 0, w: 54, h: 52 },
  { l: 44, t: 47, w: 54, h: 49 },
  { l: 27, t: 25, w: 47, h: 58 },
  { l: 12, t: 14, w: 77, h: 72 },
  { l: 16, t: 15, w: 69, h: 67 },
  { l: 47, t: 47, w: 50, h: 53 },
  { l: 9, t: 9, w: 43, h: 49 },
  { l: 25, t: 25, w: 52, h: 52 },
];
const CARTAZ_ESCURO = 2;
const CARTAZ_CLARO = 4;
const TIRA = 6;

export default {
  id: 'pilha-ac23',
  nome: 'Pilha',
  origem: 'ac23e48698b84aef8bb660cc2518fb71.SD-480p-1.5Mbps-88468583',
  familia: 'pilha de cartões',
  usos: ['post', 'story'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    fundo: 'materia-luz__limiar-de-luz',
    // fotos dos cartões que não são cartaz, na ordem de entrada (a tira leva três)
    fotos: ['mata__botanica-iridescente', 'sacralidade-4', 'plasma__macro-fluido-perlaceo', 'silhuetas__silhuetas-contraluz', 'materia-luz__vao-das-portas'],
    tira: ['plasma__materia-plasma-hero', 'sacralidade-2', 'plasma__tubos-organicos-mata'],
    cartazEscuro: { alto: [MARCA.nome, MARCA.conceito], lista: PALAVRAS.slice(0, 9), base: [MARCA.lugar, MARCA.perfil] },
    cartazClaro: { alto: [MARCA.nome, MARCA.endereco, MARCA.cidade], base: MARCA.conceito },
  },
  css: `
    background: #000;
    .fundo { position: absolute; inset: 0; }
    .fundo img { filter: brightness(0.9); }
    .cartao { position: absolute; overflow: hidden; border-radius: 1.8cqmin; background: #0b0b0b; }
    .cartaz { display: flex; flex-direction: column; justify-content: space-between; padding: 2.4cqmin 2.6cqmin; font-family: var(--m-mono); text-transform: uppercase; letter-spacing: 0.06em; }
    .cartaz .fila { display: flex; justify-content: space-between; gap: 2cqmin; font-size: max(1.5cqw, 1.2cqh); line-height: 1.3; }
    .escuro { background: #050505; color: #fff; }
    .escuro .lista { display: flex; flex-direction: column; gap: 0.6cqh; font-size: max(1.7cqw, 1.3cqh); }
    .claro { background: #fff; color: #000; }
    .claro .miolo { position: absolute; left: 50%; top: 46%; width: min(30cqw, 33cqh); aspect-ratio: 1; translate: -50% -50%; background: #000; border-radius: 1.2cqmin; display: grid; place-items: center; }
    .claro .miolo .m-logo { width: 62%; }
    .tira { background: #111; display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.6cqmin; padding: 3cqmin 2.4cqmin; }
    .tira .tela { overflow: hidden; border-radius: 1.4cqmin; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const tira = [c.tira].flat();
    const fundo = k.el('figure.fundo', {}, k.foto(c.fundo));
    const fila = (textos) => k.el('div.fila', {}, [textos].flat().map((t) => k.el('span', { texto: t })));

    let proximaFoto = 0;
    const cartoes = CAIXAS.map((caixa, i) => {
      const estilo = { left: `${caixa.l}%`, top: `${caixa.t}%`, width: `${caixa.w}%`, height: `${caixa.h}%`, zIndex: String(i + 1) };
      if (i === CARTAZ_ESCURO) {
        const cartaz = c.cartazEscuro;
        return k.el('div.cartao.cartaz.escuro', { style: estilo },
          fila(cartaz.alto), k.el('div.lista', {}, [cartaz.lista].flat().map((t) => k.el('span', { texto: t }))), fila(cartaz.base));
      }
      if (i === CARTAZ_CLARO) {
        const cartaz = c.cartazClaro;
        return k.el('div.cartao.cartaz.claro', { style: estilo },
          fila(cartaz.alto), k.el('div.miolo', {}, k.logo('marca', 'branco')), fila(cartaz.base));
      }
      if (i === TIRA) {
        return k.el('div.cartao.tira', { style: estilo }, tira.slice(0, 3).map((f) => k.el('div.tela', {}, k.foto(f))));
      }
      const foto = fotos[proximaFoto % fotos.length];
      proximaFoto += 1;
      return k.el('div.cartao', { style: estilo }, k.foto(foto));
    });
    palco.append(fundo, ...cartoes);

    const tl = k.tl();
    // instante zero: só o fundo
    k.gsap.set(cartoes, { autoAlpha: 0 });
    cartoes.forEach((cartao, i) => {
      tl.set(cartao, { autoAlpha: 1 }, ENTRADAS[i]);
      tl.set(cartao, { autoAlpha: 0 }, SAIDAS[i]);
    });
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
