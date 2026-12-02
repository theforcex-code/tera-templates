// Pontinhos de um carrossel: um por lâmina, aceso o da lâmina que está na janela.
// Servem ao azulejo da galeria (só mostram) e à ficha (cada ponto leva à sua lâmina).

import { el } from './motor.js';

/**
 * @param {HTMLElement} caixa onde os pontos são desenhados (o conteúdo anterior é trocado)
 * @param {{ n: number, posicao: () => number, aoMudar: (ouve: (i: number) => void) => () => void }} carrossel
 * @param {{ aoEscolher?: (i: number) => void, aoAcender?: (i: number) => void }} [opcoes]
 * @returns {() => void} desliga: para de ouvir o carrossel e esvazia a caixa
 */
export function ligaPontos(caixa, carrossel, { aoEscolher = null, aoAcender = null } = {}) {
  const pontos = Array.from({ length: carrossel.n }, (_, i) => {
    if (!aoEscolher) return el('i.ponto');
    const ponto = el('button.ponto', { type: 'button', 'aria-label': `Lâmina ${i + 1} de ${carrossel.n}` });
    ponto.addEventListener('click', () => aoEscolher(i));
    return ponto;
  });
  const acende = (i) => {
    pontos.forEach((ponto, j) => ponto.toggleAttribute('data-aceso', j === i));
    aoAcender?.(i);
  };
  caixa.replaceChildren(...pontos);
  acende(Math.max(0, Math.min(carrossel.n - 1, Math.round(carrossel.posicao()))));
  const paraDeOuvir = carrossel.aoMudar(acende);
  return () => {
    paraDeOuvir();
    caixa.replaceChildren();
  };
}
