// Simples · Páginas sobem: páginas preta e branca alternadas; a página inteira empurra a anterior para cima.
// Original TÉRA (sem vídeo de referência). Família "simples": js/simples.js.

import { POSTS } from '../conteudo.js';
import { POSTS_DA_PROGRAMACAO, moldeSimples } from '../simples.js';

export default moldeSimples({
  id: 'simples-paginas-sobe',
  nome: 'Simples · Páginas sobem',
  vem: 'baixo', paginas: true, posts: POSTS_DA_PROGRAMACAO,
});
