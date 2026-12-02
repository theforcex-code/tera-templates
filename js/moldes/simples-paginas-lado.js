// Simples · Páginas de lado: páginas preta e branca alternadas; a página inteira empurra a anterior para a esquerda.
// Original TÉRA (sem vídeo de referência). Família "simples": js/simples.js.

import { POSTS } from '../conteudo.js';
import { POSTS_DA_PROGRAMACAO, moldeSimples } from '../simples.js';

export default moldeSimples({
  id: 'simples-paginas-lado',
  nome: 'Simples · Páginas de lado',
  vem: 'direita', paginas: true, posts: [POSTS[7], POSTS[0], POSTS[1], POSTS[2]],
});
