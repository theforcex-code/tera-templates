// Logo na sala · Horizonte: a imagem toma a sala e uma faixa de luz branca dá a volta pelas três paredes, na altura
// dos olhos, dobrando as duas quinas; no fundo, dentro dela, o logo em preto. Na saída o logo sai e a faixa fecha
// para a sua linha do meio; na entrada ela abre de novo e o logo se monta. O laço começa com o logo inteiro.
// Original TÉRA (sem vídeo de referência). Na sala: js/logo-na-sala.js.

import { MARCA } from '../conteudo.js';
import { EMENDA_NA_QUINA, LUGAR, MEDIDAS, criaCamadas, criaFita, focoPara } from '../cubo.js';
import { ALTURA_DO_LOGO, CSS_DO_LOGO_NA_SALA, criaPe, criaSala, poeLogo } from '../logo-na-sala.js';

const FAIXA = 3.36;        // m de altura: sete gabinetes
const PAREDES = ['esquerda', 'fundo', 'direita'];
const FECHADA = 'inset(50% 0% 50% 0%)';
const ABERTA = 'inset(0% 0% 0% 0%)';

export default {
  id: 'logo-sala-horizonte',
  nome: 'Logo na sala · Horizonte',
  origem: 'original',
  familia: 'logo',
  leva: 4,
  usos: ['midia-interna', 'post', 'story', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    vista: '3d',
    fotos: ['materia__sala-rasgada-alta', 'materia__corredor-retrato', 'splat__fuga'],
    teto: 'splat__riscos',
    fases: ['Espera', 'Saída', 'Entrada'],
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
  },
  css: `
    --luz: 0.8;
    ${CSS_DO_LOGO_NA_SALA}
    .horizonte { position: absolute; left: 0; width: 100%; background: #fff; }
  `,
  monta(palco, c, k) {
    const sala = criaSala(k, c);
    const { metro } = sala;
    criaFita(sala, k, [c.fotos].flat(), { passo: 15.36 }).poe(EMENDA_NA_QUINA);
    sala.telas.teto.append(k.foto(c.teto));
    const camadas = criaCamadas(sala, k, PAREDES);
    const faixas = PAREDES.map((parede) => {
      const faixa = k.el('div.horizonte', { style: { top: `${(MEDIDAS[parede][1] - ALTURA_DO_LOGO - FAIXA / 2) * metro}px`, height: `${FAIXA * metro}px` } });
      camadas[parede].append(faixa);
      return faixa;
    });
    const logo = poeLogo(sala, k, camadas.fundo, { parede: 'fundo', largura: 10.4, cor: 'preto' });
    const pe = criaPe(k, c);
    palco.append(sala.cena, pe.raiz);

    const tl = k.tl();
    logo.idleAcento(tl, 1.3);
    const saida = 3.2;
    logo.sai(tl, saida);
    tl.fromTo(faixas, { clipPath: ABERTA }, { clipPath: FECHADA, duration: 0.9, ease: 'power3.inOut', immediateRender: false }, saida + 0.7);
    const entrada = saida + 0.7 + 0.9 + 1.0;
    tl.fromTo(faixas, { clipPath: FECHADA }, { clipPath: ABERTA, duration: 1.1, ease: 'expo.out', immediateRender: false }, entrada);
    const fim = logo.entra(tl, entrada + 0.55);
    logo.idleAcento(tl, fim + 1.5);
    const total = fim + 3.3;
    tl.to({}, { duration: 0 }, total);

    const marcos = [[0, 0], [saida, 1], [entrada, 2], [fim, 0]];
    const foco = focoPara(k, k.paisagem ? 0.84 : 0.58);
    const escreve = () => {
      const volta = (tl.time() / total) * Math.PI * 2;
      Object.assign(sala.cam, { x: 2.4 * Math.sin(volta), y: 4.0, z: -1.4, ax: 0.6 * Math.sin(volta), ay: 4.6, az: LUGAR.fundo, foco });
      sala.aplica();
      pe.mostra(tl, marcos);
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
