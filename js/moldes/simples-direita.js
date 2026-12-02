// Simples · Para a direita: fundo branco; as linhas entram pela esquerda e saem pela direita.
// Original TÉRA (sem vídeo de referência). Família "simples": js/simples.js.

import { POSTS } from '../conteudo.js';
import { POSTS_DA_PROGRAMACAO, moldeSimples } from '../simples.js';

export default moldeSimples({
  id: 'simples-direita',
  nome: 'Simples · Para a direita',
  vem: 'esquerda', fundo: 'branco', posts: POSTS_DA_PROGRAMACAO.slice(1, 4),
});
