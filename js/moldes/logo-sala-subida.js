// Logo na sala · Subida: a imagem toma a sala e o logo descansa no fundo. Na saída ele sobe pela parede, dobra para
// o teto e segue por cima de quem olha, até sair pela boca; na entrada vem do piso e sobe até o lugar. O logo anda
// inteiro, sem deformar: é a tela que dobra. A câmera acompanha com o olhar. O laço começa com o logo inteiro.
// Original TÉRA (sem vídeo de referência). Na sala: js/logo-na-sala.js.

import { MARCA } from '../conteudo.js';
import { EMENDA_NA_QUINA, LUGAR, MEDIDAS, TELAS, criaFita, focoPara } from '../cubo.js';
import { ALTURA_DO_LOGO, CSS_DO_LOGO_NA_SALA, criaPe, criaSala, poeLogo } from '../logo-na-sala.js';

const LARGURA = 10.4;                                   // m do logo
const FUNDO = MEDIDAS.fundo[1];                         // m: a subida mede do piso, pelo fundo, e continua pelo teto
const DESCANSO = ALTURA_DO_LOGO;
const SAI_POR = FUNDO + MEDIDAS.teto[1] + 2.4;          // além da boca do teto
const ENTRA_DE = -2.4;                                  // abaixo do piso

/** Ponto da sala a `v` metros de subida (pelo fundo e depois pelo teto), para a mira da câmera. */
function naSubida(v) {
  if (v <= FUNDO) return { ax: 0, ay: LUGAR.piso + Math.max(0, v), az: LUGAR.fundo };
  const f = Math.min(1, (v - FUNDO) / MEDIDAS.teto[1]);
  const { o, v: sobe } = TELAS.teto;
  return { ax: 0, ay: o[1] + sobe[1] * f, az: o[2] + sobe[2] * f };
}

export default {
  id: 'logo-sala-subida',
  nome: 'Logo na sala · Subida',
  origem: 'original',
  familia: 'logo',
  leva: 4,
  usos: ['midia-interna', 'post', 'story', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    vista: '3d',
    fotos: ['materia-pb__escadas-rasgadas', 'materia-pb__ondas', 'splat-pb__riscos-r'],
    teto: 'splat-pb__sala',
    fases: ['Espera', 'Saída', 'Entrada'],
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
  },
  css: `
    --luz: 0.55;
    ${CSS_DO_LOGO_NA_SALA}
  `,
  monta(palco, c, k) {
    const sala = criaSala(k, c);
    criaFita(sala, k, [c.fotos].flat(), { passo: 15.36 }).poe(EMENDA_NA_QUINA);
    sala.telas.teto.append(k.foto(c.teto));
    // o mesmo logo no fundo e no teto: cada tela mostra o pedaço que lhe cabe
    const noFundo = poeLogo(sala, k, sala.telas.fundo, { parede: 'fundo', largura: LARGURA });
    const noTeto = poeLogo(sala, k, sala.telas.teto, { parede: 'teto', largura: LARGURA });
    const logos = [noFundo, noTeto];
    const pe = criaPe(k, c);
    palco.append(sala.cena, pe.raiz);

    const lugar = { v: DESCANSO };
    const tl = k.tl();
    for (const logo of logos) logo.idleAcento(tl, 1.3);
    const saida = 3.2;
    tl.to(lugar, { v: SAI_POR, duration: 2.6, ease: 'power3.in' }, saida);
    const entrada = saida + 2.6 + 0.5;
    tl.fromTo(lugar, { v: ENTRA_DE }, { v: DESCANSO, duration: 2.4, ease: 'expo.out', immediateRender: false }, entrada);
    const fim = entrada + 2.4;
    for (const logo of logos) logo.idleAcento(tl, fim + 1.4);
    const total = fim + 3.2;
    tl.to({}, { duration: 0 }, total);

    const marcos = [[0, 0], [saida, 1], [entrada, 2], [fim, 0]];
    const foco = focoPara(k, k.paisagem ? 0.84 : 0.6);
    const escreve = () => {
      noFundo.poe(MEDIDAS.fundo[0] / 2, FUNDO - lugar.v);
      noTeto.poe(MEDIDAS.teto[0] / 2, MEDIDAS.teto[1] - (lugar.v - FUNDO));
      // o olhar acompanha o logo, sem chegar a alcançá-lo
      const mira = naSubida(Math.max(4.2, Math.min(FUNDO + 2.6, DESCANSO + 1.2 + (lugar.v - DESCANSO) * 0.6)));
      const volta = (tl.time() / total) * Math.PI * 2;
      Object.assign(sala.cam, { x: 0.7 * Math.sin(volta), y: 1.7, z: -6.0, foco }, mira);
      sala.aplica();
      pe.mostra(tl, marcos);
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
