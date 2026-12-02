// Logo na sala · Travessia: o logo anda pela tira esquerda | fundo | direita. Entra pela boca da lateral esquerda,
// corre a parede, dobra a quina e para inteiro no meio do fundo; na saída segue pela direita, dobra a outra quina e
// sai pela boca. A câmera acompanha o logo. Nas paredes, imagem em quadro cheio, escurecida. Na espera, só o acento.
// O laço começa com o logo inteiro. Original TÉRA (sem vídeo de referência). Na sala: js/logo-na-sala.js.

import { MARCA } from '../conteudo.js';
import { EMENDA_NA_QUINA, MEDIDAS, TIRA, criaCamadas, criaFita, focoPara, naTira } from '../cubo.js';
import { CSS_DO_LOGO_NA_SALA, criaPe, criaSala, poeLogo } from '../logo-na-sala.js';

const LARGURA = 9.6;                                        // m
const MEIO = TIRA.fundo + MEDIDAS.fundo[0] / 2;             // onde o logo para: o meio do fundo, em metros de tira
const FORA_A_ESQUERDA = -LARGURA / 2 - 0.4;
const FORA_A_DIREITA = TIRA.comprimento + LARGURA / 2 + 0.4;
const PAREDES = ['esquerda', 'fundo', 'direita'];
const FOLGA_DA_MIRA = 1.2;                                  // m

export default {
  id: 'logo-sala-travessia',
  nome: 'Logo na sala · Travessia',
  origem: 'original',
  familia: 'logo',
  leva: 3,
  usos: ['midia-interna', 'post', 'story', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    vista: '3d',
    fotos: ['materia-pb__ondas', 'materia-pb__escadas-rasgadas', 'splat-pb__riscos-r'],   // uma por parede
    teto: 'splat-pb__sala',
    fases: ['Espera', 'Saída', 'Entrada'],
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
  },
  css: `
    --luz: 0.58;
    ${CSS_DO_LOGO_NA_SALA}
  `,
  monta(palco, c, k) {
    const sala = criaSala(k, c);
    criaFita(sala, k, [c.fotos].flat(), { passo: 15.36 }).poe(EMENDA_NA_QUINA);
    sala.telas.teto.append(k.foto(c.teto));
    // o mesmo logo em cada parede, na mesma posição da tira: cada tela mostra o pedaço que lhe cabe
    const camadas = criaCamadas(sala, k, PAREDES);
    const logos = PAREDES.map((parede) => ({ parede, logo: poeLogo(sala, k, camadas[parede], { parede, largura: LARGURA, cor: 'branco' }) }));
    const pe = criaPe(k, c);
    palco.append(sala.cena, pe.raiz);

    const lugar = { s: MEIO };
    const tl = k.tl();
    for (const { logo } of logos) logo.idleAcento(tl, 1.3);
    const saida = 3.2;
    tl.to(lugar, { s: FORA_A_DIREITA, duration: 1.9, ease: 'power3.in' }, saida);
    const entrada = saida + 1.9 + 0.5;
    tl.fromTo(lugar, { s: FORA_A_ESQUERDA }, { s: MEIO, duration: 2.6, ease: 'expo.out', immediateRender: false }, entrada);
    const fim = entrada + 2.6;
    for (const { logo } of logos) logo.idleAcento(tl, fim + 1.4);
    const total = fim + 3.2;
    tl.to({}, { duration: 0 }, total);

    const marcos = [[0, 0], [saida, 1], [entrada, 2], [fim, 0]];
    const foco = focoPara(k, k.paisagem ? 0.9 : 0.72);
    const escreve = () => {
      for (const { parede, logo } of logos) logo.vaiPara(lugar.s - TIRA[parede]);
      // a mira vai atrás do logo, mas menos do que ele: o logo sai do quadro antes de a câmera chegar à boca
      // parado, o olhar fica um pouco à direita do logo: a quina direita entra no quadro
      const mira = Math.max(9, Math.min(TIRA.comprimento - 9, MEIO + FOLGA_DA_MIRA + (lugar.s - MEIO) * 0.62));
      Object.assign(sala.cam, { x: -4.5, y: 4.1, z: -2.0, foco }, naTira(mira, 4.7));
      sala.aplica();
      pe.mostra(tl, marcos);
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
