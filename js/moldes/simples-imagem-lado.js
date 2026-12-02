// Simples · Imagem de lado: a foto toma o quadro inteiro e a seguinte a empurra para a esquerda; o texto vai junto.
// Original TÉRA (sem vídeo de referência). Família "simples": js/simples.js.

import { POSTS } from '../conteudo.js';
import { POSTS_DA_PROGRAMACAO, moldeSimples } from '../simples.js';

export default moldeSimples({
  id: 'simples-imagem-lado',
  nome: 'Simples · Imagem de lado',
  vem: 'direita', fundo: 'imagem', posts: POSTS_DA_PROGRAMACAO.slice(0, 3),
  fotos: ['materia-pb__escadas-rasgadas', 'materia-pb__ondas', 'splat-pb__riscos-r'],
});
