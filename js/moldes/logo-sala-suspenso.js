// Logo na sala · Suspenso: o logo não está numa tela, está no ar, no meio do cubo, de frente para a plateia. As
// paredes e o teto são imagem em quadro cheio. Na entrada o logo se monta colado na parede do fundo e se solta dela,
// vindo para o meio da sala; na saída volta para a parede e some. Na espera a câmera dá a volta em torno dele: o
// logo fica parado e a sala passa por trás. Só existe em 3D. O laço começa com o logo inteiro.
// Original TÉRA (sem vídeo de referência). Na sala: js/logo-na-sala.js.

import { MARCA } from '../conteudo.js';
import { EMENDA_NA_QUINA, LUGAR, MEDIDAS, criaCubo, criaFita, focoPara } from '../cubo.js';
import { CSS_DO_LOGO_NA_SALA, criaPe, poeLogo } from '../logo-na-sala.js';

const NO_AR = -9.2;                    // z do logo suspenso, em metros
const NA_PAREDE = LUGAR.fundo + 0.12;  // colado no fundo
const ALTURA = 4.5;                    // m acima da origem
const LARGURA = 5.4;                   // m

export default {
  id: 'logo-sala-suspenso',
  nome: 'Logo na sala · Suspenso',
  origem: 'original',
  familia: 'logo',
  leva: 3,
  usos: ['midia-interna', 'post', 'story', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    fotos: ['splat__riscos-r', 'materia__sala-rasgada-alta', 'splat__fuga'],   // uma por parede
    teto: 'splat__riscos',
    fases: ['Espera', 'Saída', 'Entrada'],
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
  },
  css: `
    --luz: 0.55;
    ${CSS_DO_LOGO_NA_SALA}
    .suspenso { position: absolute; left: 0; top: 0; width: 0; height: 0; }
  `,
  monta(palco, c, k) {
    const sala = criaCubo(k);
    const { metro } = sala;
    criaFita(sala, k, [c.fotos].flat(), { passo: 15.36 }).poe(EMENDA_NA_QUINA);
    sala.telas.teto.append(k.foto(c.teto));
    // uma placa sem tamanho no meio do mundo: o logo fica centrado nela, paralelo ao fundo
    const placa = k.el('div.suspenso');
    sala.mundo.append(placa);
    const logo = poeLogo(sala, k, placa, { parede: 'fundo', largura: k.paisagem ? LARGURA * 1.25 : LARGURA, cx: 0, acima: MEDIDAS.fundo[1], cor: 'branco' });
    const pe = criaPe(k, c);
    palco.append(sala.cena, pe.raiz);

    const voo = { z: NO_AR };
    const tl = k.tl();
    logo.idleAcento(tl, 1.4);
    const saida = 3.4;
    tl.to(voo, { z: NA_PAREDE, duration: 1.3, ease: 'power3.inOut' }, saida);
    logo.sai(tl, saida + 0.8);
    const entrada = saida + 0.8 + 0.9 + 0.6;
    const fim = logo.entra(tl, entrada);
    tl.fromTo(voo, { z: NA_PAREDE }, { z: NO_AR, duration: 1.7, ease: 'power3.inOut', immediateRender: false }, entrada + 0.5);
    logo.idleAcento(tl, fim + 2.2);
    const total = fim + 4.0;
    tl.to({}, { duration: 0 }, total);

    const marcos = [[0, 0], [saida, 1], [entrada, 2], [entrada + 2.2, 0]];
    const foco = focoPara(k, k.paisagem ? 0.9 : 0.74);
    const escreve = () => {
      placa.style.transform = `translate3d(0px, ${-ALTURA * metro}px, ${voo.z * metro}px)`;
      // a câmera gira em torno do logo e termina a volta onde começou
      const volta = (tl.time() / total) * Math.PI * 2;
      Object.assign(sala.cam, {
        x: 2.6 * Math.sin(volta), y: 4.0 + 0.5 * Math.sin(2 * volta), z: -1.2 - 0.5 * Math.cos(volta),
        ax: 0, ay: ALTURA + 0.2, az: NO_AR, foco,
      });
      sala.aplica();
      pe.mostra(tl, marcos);
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
