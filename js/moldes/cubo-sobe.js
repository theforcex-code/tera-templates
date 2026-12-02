// Cubo · Sobe: a imagem nova vem do piso, empurra a anterior para cima e o teto segue, do fundo para a boca; o texto sobe junto.
// Original TÉRA (sem vídeo de referência). Movimento simples: js/cubo-empurra.js.

import { POSTS } from '../conteudo.js';
import { cuboSobe } from '../cubo-empurra.js';

export default cuboSobe({
  id: 'cubo-sobe',
  nome: 'Sobe',
  vem: 'baixo',
  conjuntos: [['materia__corredor-retrato', 'splat__fuga'], ['materia__sala-rasgada-alta', 'splat__riscos-r'], ['materia__fatias', 'materia__nuvem-marrom']],
  tetos: ['splat__riscos', 'splat__corredor-teto', 'splat__diagonais'],
  posts: [POSTS[7], POSTS[0], POSTS[1]],
});
