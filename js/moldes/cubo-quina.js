// Cubo · Quina: a imagem toma o quadro inteiro e a única arquitetura que se vê é a quina, onde a imagem dobra do
// fundo para a lateral como um livro aberto. Cada conteúdo abraça uma quina do cubo (direita, esquerda). Trocar de
// conteúdo é a câmera atravessar a parede do fundo de uma quina à outra. Por cima, de frente, um post: título,
// texto de apoio e pé. Original TÉRA (sem vídeo de referência). Família "cubo", medidas exatas: js/cubo.js.

import { MARCA, POSTS } from '../conteudo.js';
import { CSS_DO_CUBO, CSS_DO_POST, EMENDA_NA_QUINA, LUGAR, criaCubo, criaFita, criaPost, focoPara, trocaLinhas } from '../cubo.js';

const PARADA = 3.8;        // s de leitura em cada quina
const TRAVESSIA = 2.3;     // s da câmera de uma quina à outra
const RECUO = 6.0;         // m do olho até a quina, na diagonal
const FORA = 0.7;          // m que a mira fica para dentro do fundo: a quina sai um pouco do meio do quadro

export default {
  id: 'cubo-quina',
  nome: 'Quina',
  origem: 'original',
  familia: 'cubo',
  leva: 2,
  usos: ['post', 'story', 'slideshow', 'midia-interna', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    // a ordem é a do passeio: quina direita, quina esquerda; as vizinhas ficam no meio do fundo e nas laterais
    fotos: ['materia__sala-rasgada-alta', 'materia-pb__escadas-rasgadas'],
    vizinhas: ['splat__riscos-r', 'splat__fuga'],
    teto: 'splat__riscos',
    posts: [POSTS[0], POSTS[2]],
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
    perfil: MARCA.perfil,
  },
  css: `
    --luz: 0.82;
    ${CSS_DO_CUBO}
    ${CSS_DO_POST}
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const vizinhas = [c.vizinhas].flat();
    const posts = [c.posts].flat();
    const cubo = criaCubo(k);
    // em pé, cada imagem ocupa meia parede (7,68 m) e fica centrada na quina; em quadro largo, a parede inteira
    const passo = k.paisagem ? 15.36 : 7.68;
    const lista = k.paisagem ? [fotos[0], fotos[1 % fotos.length]] : [fotos[0], vizinhas[0], fotos[1 % fotos.length], vizinhas[1 % vizinhas.length]];
    criaFita(cubo, k, lista, { passo }).poe(EMENDA_NA_QUINA + passo / 2);
    cubo.telas.teto.append(k.foto(c.teto));

    const post = criaPost(k, posts, c);
    palco.append(cubo.cena, post.cabeca, post.base);
    const linhas = post.parte();

    // o olho fica na diagonal da quina, um pouco acima do meio do fundo, e olha de leve para cima: aparece o alto da quina
    const recuo = (RECUO * (k.paisagem ? 1.3 : 1)) / Math.SQRT2;
    const vista = (lado) => ({
      x: lado * (LUGAR.quinaDireita - recuo), z: LUGAR.fundo + recuo,
      ax: lado * (LUGAR.quinaDireita - FORA), az: LUGAR.fundo,
    });
    Object.assign(cubo.cam, { y: 4.7, ay: 5.3, foco: focoPara(k, k.paisagem ? 0.9 : 0.76) }, vista(1));

    const tl = k.tl();
    let t = 0;
    [1, -1].forEach((lado, i) => {
      const seguinte = (i + 1) % 2;
      t += PARADA;
      tl.to(cubo.cam, { ...vista(-lado), duration: TRAVESSIA, ease: 'power3.inOut' }, t);
      trocaLinhas(tl, linhas[i % linhas.length], linhas[seguinte % linhas.length], t + 0.1, { espera: TRAVESSIA * 0.5 });
      t += TRAVESSIA;
    });
    tl.to({}, { duration: 0 }, t);
    tl.eventCallback('onUpdate', cubo.aplica);
    cubo.aplica();
    return tl;
  },
};
