// Acento · Solta com imagem: o acento vai ao meio do quadro e abre, trazendo a imagem seguinte.
// Original TÉRA (sem vídeo de referência). A transição é o acento do logo: js/acento.js.

import { moldeAcento } from '../acento.js';

export default moldeAcento({
  id: 'acento-solta-imagem',
  nome: 'Acento · Solta com imagem',
  caminho: 'solta', fundo: 'imagem',
  fotos: ['splat__riscos-r', 'materia__sala-rasgada-alta', 'materia-pb__ondas', 'materia__corredor-retrato'],
});
