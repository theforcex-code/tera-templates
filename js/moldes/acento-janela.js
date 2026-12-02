// Acento · Janela: o acento abre em branco e traz a imagem seguinte atrás dele, até o quadro inteiro.
// Original TÉRA (sem vídeo de referência). A transição é o acento do logo: js/acento.js.

import { moldeAcento } from '../acento.js';

export default moldeAcento({
  id: 'acento-janela',
  nome: 'Acento · Janela',
  caminho: 'abre', fundo: 'imagem',
  fotos: ['materia__corredor-retrato', 'materia-pb__escadas-rasgadas', 'materia__sala-rasgada-alta', 'splat-pb__riscos-r'],
});
