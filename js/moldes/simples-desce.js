// Simples · Desce: fundo branco; as linhas do post descem de cima e saem por baixo.
// Original TÉRA (sem vídeo de referência). Família "simples": js/simples.js.

import { POSTS } from '../conteudo.js';
import { POSTS_DA_PROGRAMACAO, moldeSimples } from '../simples.js';

export default moldeSimples({
  id: 'simples-desce',
  nome: 'Simples · Desce',
  vem: 'cima', fundo: 'branco', posts: [POSTS[0], POSTS[1], POSTS[7]],
});
