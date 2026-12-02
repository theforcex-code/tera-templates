// Logo · Placar: a mesma entrada e a mesma saída do cartão "Logo · entrada, espera, saída", em papel branco, com a
// outra espera: cada letra de TÉRA dá uma volta (sai por cima, volta por baixo), uma depois da outra, como um
// placar de estação. O logo nunca fica sem mais de uma letra, e termina sempre inteiro. Original TÉRA (sem vídeo de referência). Movimento em js/logo-movimento.js.

import { MARCA } from '../conteudo.js';
import { CSS_DA_ASSINATURA, criaAssinatura } from '../logo-movimento.js';

const MARGEM = 5;   // cqw

export default {
  id: 'logo-placar',
  nome: 'Logo · placar',
  origem: 'original',
  familia: 'logo',
  usos: ['midia-interna', 'post', 'story', 'ooh', 'interface'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    fases: ['Espera', 'Saída', 'Entrada'],
    conceito: MARCA.conceito,
    lugar: MARCA.lugar,
    endereco: MARCA.endereco,
  },
  css: `
    background: #fff; color: #000;
    ${CSS_DA_ASSINATURA}
    .assina { position: absolute; left: ${MARGEM}cqw; top: 50%; width: 78cqw; transform: translateY(-58%); }
    .miudo { margin: 0; font-family: var(--m-titulo); font-weight: 500; font-size: 2.5cqw; line-height: 1.22; }
    .alto { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; top: ${MARGEM}cqw; display: grid; grid-template-columns: 1fr 1fr; }
    .pe { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; bottom: ${MARGEM}cqw; display: grid; grid-template-columns: 1fr 1fr; align-items: end; }
    @container (aspect-ratio > 0.9) { .miudo { font-size: 2.1cqw; } .assina { width: 70cqw; } }
    @container (aspect-ratio > 1.2) {
      .assina { left: 3cqw; width: 46cqw; }
      .alto { left: 3cqw; right: 3cqw; top: 3cqw; }
      .pe { left: 3cqw; right: 3cqw; bottom: 3cqw; }
      .miudo { font-size: 1.3cqw; }
    }
  `,
  monta(palco, c, k) {
    const fases = [c.fases].flat();
    const assina = criaAssinatura(k, { cor: 'preto' });
    const fase = k.el('p.miudo');
    palco.append(
      k.el('div.alto', {}, k.el('p.miudo', { texto: c.conceito }), fase),
      assina.raiz,
      k.el('div.pe', {}, k.el('p.miudo', {}, k.el('span', { texto: c.lugar }), k.el('br'), k.el('span', { texto: c.endereco }))));

    const tl = k.tl();
    assina.idleRolo(tl, 1.2);
    const saida = 4.4;
    const fimDaSaida = assina.sai(tl, saida);
    const entrada = fimDaSaida + 0.7;
    const fimDaEntrada = assina.entra(tl, entrada);
    assina.idleRolo(tl, fimDaEntrada + 1.2);
    tl.to({}, { duration: 0 }, fimDaEntrada + 4.4);

    const marcos = [[0, 0], [saida, 1], [entrada, 2], [fimDaEntrada, 0]];
    const escreve = () => {
      const agora = tl.time();
      const [, qual] = marcos.findLast(([quando]) => agora >= quando) ?? marcos[0];
      fase.textContent = fases[qual] ?? '';
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
