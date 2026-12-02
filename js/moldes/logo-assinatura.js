// Logo · Assinatura: a entrada, a espera e a saída do logo TÉRA Bradesco, num cartão só. Preto, o logo grande à
// esquerda, na linha da margem; uma legenda miúda diz em que fase o movimento está. As letras sobem da linha de
// base por trás de uma máscara reta, o acento sai de dentro do É, "bradesco" corre da esquerda para a direita. Na
// espera só o acento se mexe: mergulha no É e volta. Na saída tudo segue para cima. O laço começa com o logo
// inteiro (serve de capa). Original TÉRA (sem vídeo de referência). Movimento em js/logo-movimento.js.

import { MARCA } from '../conteudo.js';
import { CSS_DA_ASSINATURA, criaAssinatura } from '../logo-movimento.js';

const MARGEM = 5;   // cqw

export default {
  id: 'logo-assinatura',
  nome: 'Logo · entrada, espera, saída',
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
    background: #000; color: #fff;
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
    const assina = criaAssinatura(k, { cor: 'branco' });
    const fase = k.el('p.miudo');
    palco.append(
      k.el('div.alto', {}, k.el('p.miudo', { texto: c.conceito }), fase),
      assina.raiz,
      k.el('div.pe', {}, k.el('p.miudo', {}, k.el('span', { texto: c.lugar }), k.el('br'), k.el('span', { texto: c.endereco }))));

    const tl = k.tl();
    assina.idleAcento(tl, 1.4);
    const saida = 3.6;
    const fimDaSaida = assina.sai(tl, saida);
    const entrada = fimDaSaida + 0.7;
    const fimDaEntrada = assina.entra(tl, entrada);
    assina.idleAcento(tl, fimDaEntrada + 1.6);
    tl.to({}, { duration: 0 }, fimDaEntrada + 3.6);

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
