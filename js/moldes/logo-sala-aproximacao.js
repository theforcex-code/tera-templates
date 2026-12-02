// Logo na sala · Aproximação: a entrada e a saída são só da câmera. Na espera o logo está no fundo, perto, com a
// imagem tomando o quadro. Na saída o logo sai e a câmera recua até fora da boca, com a sala inteira à vista; na
// entrada ela volta a entrar na sala e o logo se monta na chegada. Só em 3D (planificado não há câmera).
// Original TÉRA (sem vídeo de referência). Na sala: js/logo-na-sala.js.

import { MARCA } from '../conteudo.js';
import { EMENDA_NA_QUINA, LUGAR, criaFita, focoPara } from '../cubo.js';
import { CSS_DO_LOGO_NA_SALA, criaPe, criaSala, poeLogo } from '../logo-na-sala.js';
import { EMPURRA, criaCurvas } from '../simples.js';

const PERTO = Object.freeze({ y: 4.3, z: -5.4 });
const LONGE = Object.freeze({ y: 5.0, z: 7.5 });

export default {
  id: 'logo-sala-aproximacao',
  nome: 'Logo na sala · Aproximação',
  origem: 'original',
  familia: 'logo',
  leva: 4,
  usos: ['midia-interna', 'post', 'story', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    vista: '3d',
    fotos: ['materia__corredor-retrato', 'materia__sala-rasgada-alta', 'splat__fuga'],
    teto: 'splat__riscos',
    fases: ['Espera', 'Saída', 'Entrada'],
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
  },
  css: `
    --luz: 0.6;
    ${CSS_DO_LOGO_NA_SALA}
  `,
  monta(palco, c, k) {
    criaCurvas(k);
    const sala = criaSala(k, { ...c, vista: '3d' });
    criaFita(sala, k, [c.fotos].flat(), { passo: 15.36 }).poe(EMENDA_NA_QUINA);
    sala.telas.teto.append(k.foto(c.teto));
    const logo = poeLogo(sala, k, sala.telas.fundo, { parede: 'fundo', largura: 8 });
    const pe = criaPe(k, c);
    palco.append(sala.cena, pe.raiz);

    const olho = { ...PERTO };
    const tl = k.tl();
    logo.idleAcento(tl, 1.3);
    const saida = 3.2;
    logo.sai(tl, saida);
    tl.to(olho, { ...LONGE, duration: 2.6, ease: EMPURRA }, saida + 0.35);
    const entrada = saida + 0.35 + 2.6 + 0.6;
    tl.to(olho, { ...PERTO, duration: 2.8, ease: EMPURRA }, entrada);
    const fim = logo.entra(tl, entrada + 1.9);
    logo.idleAcento(tl, fim + 1.5);
    const total = Math.max(fim, entrada + 2.8) + 3.3;
    tl.to({}, { duration: 0 }, total);

    const marcos = [[0, 0], [saida, 1], [entrada, 2], [fim, 0]];
    const foco = focoPara(k, k.paisagem ? 0.9 : 0.66);
    const escreve = () => {
      const volta = (tl.time() / total) * Math.PI * 2;
      Object.assign(sala.cam, { x: 0.8 * Math.sin(volta), y: olho.y, z: olho.z, ax: 0, ay: 4.6, az: LUGAR.fundo, foco });
      sala.aplica();
      pe.mostra(tl, marcos);
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
