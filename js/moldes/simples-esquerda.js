// Simples · Para a esquerda: fundo preto; as linhas entram pela direita e saem pela esquerda.
// Original TÉRA (sem vídeo de referência). Família "simples": js/simples.js.

import { POSTS } from '../conteudo.js';
import { POSTS_DA_PROGRAMACAO, moldeSimples } from '../simples.js';

export default moldeSimples({
  id: 'simples-esquerda',
  nome: 'Simples · Para a esquerda',
  vem: 'direita', fundo: 'preto', posts: [POSTS[2], POSTS[3], POSTS[6]],
});
