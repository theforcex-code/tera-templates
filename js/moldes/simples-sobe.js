// Simples · Sobe: fundo preto; as linhas do post sobem de baixo, cada uma na sua máscara, e saem por cima.
// Original TÉRA (sem vídeo de referência). Família "simples": js/simples.js.

import { POSTS } from '../conteudo.js';
import { POSTS_DA_PROGRAMACAO, moldeSimples } from '../simples.js';

export default moldeSimples({
  id: 'simples-sobe',
  nome: 'Simples · Sobe',
  vem: 'baixo', fundo: 'preto', posts: POSTS_DA_PROGRAMACAO.slice(0, 3),
});
