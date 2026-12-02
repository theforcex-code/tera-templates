// Logo na sala: o logo TÉRA Bradesco como conteúdo das telas de LED, com entrada, espera e saída, visto na sala em
// 3D (js/cubo.js, medidas exatas) ou planificado, no formato do arquivo que vai para a tela (criaPlanta).
// Pedido da direção em 22/11/2026. Dentro da tela o logo continua inteiro, na horizontal, só em preto ou branco e
// sem deformar; a perspectiva é da câmera. O movimento das letras é o de js/logo-movimento.js.
//
//   const sala = criaSala(k, c);                              // c.vista: '3d' (padrão) | 'tela'
//   const logo = poeLogo(sala, k, sala.telas.fundo, { parede: 'fundo', largura: 9.6, cor: 'preto' });
//   logo.entra(tl, 1); logo.idleAcento(tl, 3); logo.sai(tl, 6);
//   const pe = criaPe(k, c);  palco.append(sala.cena, pe.raiz);  pe.segue(tl, [[0, 0], [3.2, 1], [5.8, 2]]);

import { CSS_DO_CUBO, MEDIDAS, criaCubo, criaPlanta } from './cubo.js';
import { CSS_DA_ASSINATURA, criaAssinatura } from './logo-movimento.js';

/** Altura do meio das letras acima do piso das telas, em metros: a linha dos olhos de quem está de pé no palco alto. */
export const ALTURA_DO_LOGO = 4.4;
const MEIO_DAS_LETRAS = 62.8;   // % da altura da caixa do logo em linha onde fica o meio das letras (o acento sobra em cima)

export const CSS_DO_LOGO_NA_SALA = `
  color: #fff; background: #000;
  ${CSS_DO_CUBO}
  ${CSS_DA_ASSINATURA}
  .sala-logo.assina { position: absolute; left: 0; top: 0; }
  .sala-luz { position: absolute; inset: 0; background: #fff; }
  .sala-pe { position: absolute; left: 5cqw; right: 5cqw; bottom: 5cqw; display: grid; grid-template-columns: 1fr auto; align-items: end;
    font-family: var(--m-titulo); font-weight: 500; font-size: 2.5cqw; line-height: 1.24; mix-blend-mode: difference; color: #fff; }
  .sala-pe p { margin: 0; }
  .sala-pe > :last-child { text-align: right; }
  @container (aspect-ratio < 0.65) { .sala-pe { bottom: 12cqw; font-size: 3cqw; } }
  @container (aspect-ratio > 0.9) { .sala-pe { font-size: 2.1cqw; } }
  @container (aspect-ratio > 1.2) { .sala-pe { left: 3cqw; right: 3cqw; bottom: 3cqw; font-size: 1.3cqw; } }
`;

/** A sala na vista pedida: em 3D (o cubo) ou planificada (o formato da tela). */
export const criaSala = (k, c = {}) => (c.vista === 'tela' ? criaPlanta(k) : criaCubo(k));

/**
 * Põe o logo com movimento dentro de uma tela ou camada. `parede` diz de quem é a altura (o logo fica a `acima`
 * metros do piso); `cx` é o meio do logo em metros a partir da borda esquerda do recipiente (padrão: o meio da parede).
 * Devolve a assinatura de logo-movimento.js mais `vaiPara(x)`, que move o meio do logo para x metros.
 */
export function poeLogo(sala, k, onde, { parede = 'fundo', largura = 9.6, cx = MEDIDAS[parede][0] / 2, acima = ALTURA_DO_LOGO, cor = 'branco' } = {}) {
  const { metro } = sala;
  const assina = criaAssinatura(k, { cor });
  assina.raiz.classList.add('sala-logo');
  assina.raiz.style.width = `${largura * metro}px`;
  const y = (MEDIDAS[parede][1] - acima) * metro;
  // poe(x, doTopo): o meio das letras a x metros da borda esquerda e a `doTopo` metros da borda de cima do recipiente
  const poe = (x, doTopo) => { assina.raiz.style.transform = `translate3d(${x * metro}px, ${doTopo * metro}px, 0) translate(-50%, -${MEIO_DAS_LETRAS}%)`; };
  const vaiPara = (x) => poe(x, y / metro);
  vaiPara(cx);
  onde.append(assina.raiz);
  return { ...assina, vaiPara, poe };
}

/** Uma placa de luz (branco) cobrindo a tela inteira, para acender e apagar por recorte. */
export function poeLuz(k, tela) {
  const luz = k.el('div.sala-luz');
  tela.append(luz);
  return luz;
}

/**
 * O pé de frente: à esquerda a fase do movimento (c.fases = [espera, saída, entrada]), à direita o lugar.
 * pe.segue(tl, marcos) troca a fase pelo relógio: marcos = [[instante, índice da fase], …].
 */
export function criaPe(k, c = {}) {
  const fases = [c.fases ?? []].flat();
  const fase = k.el('p');
  const raiz = k.el('div.sala-pe', {}, fase, k.el('p', { texto: c.lugar ?? '' }));
  const mostra = (tl, marcos) => {
    const agora = tl.time();
    const [, qual] = marcos.findLast(([quando]) => agora >= quando) ?? marcos[0];
    fase.textContent = fases[qual] ?? '';
  };
  return { raiz, mostra };
}

/** Os movimentos de recorte reto de uma placa: de onde ela entra ou por onde sai. */
export const RECORTE = Object.freeze({
  inteira: 'inset(0% 0% 0% 0%)',
  semEmbaixo: 'inset(0% 0% 100% 0%)',     // só sobra a borda de cima: saiu para cima / vai entrar por cima
  semEmCima: 'inset(100% 0% 0% 0%)',      // só sobra a borda de baixo
  semDireita: 'inset(0% 100% 0% 0%)',     // só sobra a borda esquerda
  semEsquerda: 'inset(0% 0% 0% 100%)',    // só sobra a borda direita
});

/** Devolve o mesmo molde na vista planificada (o formato da tela), com outro id e outro nome. */
export function naTela(molde) {
  return {
    ...molde,
    id: molde.id.replace('logo-sala-', 'logo-tela-'),
    nome: `${molde.nome} · planificado`,
    leva: 2,   // as planificadas vêm depois de todas as 3D na porta do logo
    conteudo: { ...molde.conteudo, vista: 'tela' },
  };
}
