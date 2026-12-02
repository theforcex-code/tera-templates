// Veste a galeria antes da primeira pintura (script comum, no <head>): a pele e o modo embutido vêm do endereço.
// A galeria tem duas tintas (escuro, claro) e uma roupa a mais, o vidro, que é a pele translúcida do estúdio:
//   ?pele=escuro | claro | vidro | vidro-claro     (as outras peles do estúdio, cinza e pb, caem no escuro)
//   ?embutida=1   dentro do estúdio: sem a barra do alto (quem navega é o menu lateral do estúdio)
// js/galeria.js usa a mesma regra (window.teraPele) quando a pele troca com a página aberta.

(function () {
  var ROUPAS = { claro: ['claro', false], vidro: ['escuro', true], 'vidro-claro': ['claro', true] };
  var raiz = document.documentElement;

  function veste(nome) {
    var roupa = ROUPAS[nome] || ['escuro', false];
    raiz.dataset.pele = roupa[0];
    if (roupa[1]) raiz.dataset.vidro = '';
    else delete raiz.dataset.vidro;
  }

  /** A pele da galeria que corresponde ao nome pedido (o do estúdio ou o dela). */
  function nomeValido(nome) {
    return ROUPAS[nome] ? nome : 'escuro';
  }

  var pedido = new URLSearchParams(location.search);
  var embutida = pedido.get('embutida') === '1';
  if (embutida) raiz.dataset.embutida = '';
  veste(pedido.get('pele'));
  window.teraPele = { veste: veste, nomeValido: nomeValido, embutida: embutida };
})();
