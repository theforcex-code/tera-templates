// Cubo · Desce: a imagem nova vem do teto (da boca para o fundo), desce pelas paredes e empurra a anterior para o piso; o texto desce junto.
// Original TÉRA (sem vídeo de referência). Movimento simples: js/cubo-empurra.js.

import { POSTS } from '../conteudo.js';
import { cuboSobe } from '../cubo-empurra.js';

export default cuboSobe({
  id: 'cubo-desce',
  nome: 'Desce',
  vem: 'cima',
  conjuntos: [['materia-pb__ondas', 'splat-pb__fuga'], ['materia-pb__escadas-rasgadas', 'splat-pb__riscos-r'], ['materia-pb__escadas-riscos', 'splat-pb__sala']],
  tetos: ['splat-pb__sala-r', 'splat-pb__borrao-r', 'splat-pb__relva-r'],
  posts: [POSTS[4], POSTS[3], POSTS[2]],
});
