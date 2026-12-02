// Cubo · Passa para a esquerda: a imagem toma a sala e troca andando uma imagem inteira para a esquerda, dobrando as duas quinas; o texto entra pela direita.
// Original TÉRA (sem vídeo de referência). Movimento simples: js/cubo-empurra.js.

import { POSTS } from '../conteudo.js';
import { cuboPassa } from '../cubo-empurra.js';

export default cuboPassa({
  id: 'cubo-passa-esquerda',
  nome: 'Passa para a esquerda',
  vem: 'direita',
  fotos: ['materia__sala-rasgada-alta', 'splat__riscos-r', 'materia__corredor-retrato'],
  posts: [POSTS[0], POSTS[1], POSTS[7]],
});
