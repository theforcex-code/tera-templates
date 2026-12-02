// Simples · Imagem sobe: a foto toma o quadro inteiro e a seguinte a empurra para cima; o texto sobe junto.
// Original TÉRA (sem vídeo de referência). Família "simples": js/simples.js.

import { POSTS } from '../conteudo.js';
import { POSTS_DA_PROGRAMACAO, moldeSimples } from '../simples.js';

export default moldeSimples({
  id: 'simples-imagem-sobe',
  nome: 'Simples · Imagem sobe',
  vem: 'baixo', fundo: 'imagem', posts: [POSTS[0], POSTS[1], POSTS[7]],
  fotos: ['materia__corredor-retrato', 'materia__sala-rasgada-alta', 'splat__riscos'],
});
