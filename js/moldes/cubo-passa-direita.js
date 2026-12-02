// Cubo · Passa para a direita: a imagem toma a sala e troca andando uma imagem inteira para a direita, dobrando as duas quinas; o texto entra pela esquerda.
// Original TÉRA (sem vídeo de referência). Movimento simples: js/cubo-empurra.js.

import { POSTS } from '../conteudo.js';
import { cuboPassa } from '../cubo-empurra.js';

export default cuboPassa({
  id: 'cubo-passa-direita',
  nome: 'Passa para a direita',
  vem: 'esquerda',
  fotos: ['materia-pb__escadas-rasgadas', 'splat-pb__riscos-r', 'materia-pb__ondas'],
  posts: [POSTS[2], POSTS[3], POSTS[6]],
});
