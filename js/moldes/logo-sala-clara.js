// Logo na sala · Matéria e luz: as laterais e o teto são imagem em quadro cheio (a matéria) e a parede do fundo é
// luz, branca, com o logo preto. Na saída o logo sobe e some, e a luz deixa o fundo de baixo para cima: a imagem
// volta a tomar a sala inteira. Na entrada a luz sobe do piso e o logo se monta (as letras sobem da linha de base, o
// acento sai do É, "bradesco" corre). Na espera só o acento se mexe, e a câmera, de frente, dá uma volta lenta.
// O laço começa com o logo inteiro. Original TÉRA (sem vídeo de referência). Na sala: js/logo-na-sala.js.

import { MARCA } from '../conteudo.js';
import { EMENDA_NA_QUINA, LUGAR, criaFita, focoPara } from '../cubo.js';
import { CSS_DO_LOGO_NA_SALA, RECORTE, criaPe, criaSala, poeLogo, poeLuz } from '../logo-na-sala.js';

export default {
  id: 'logo-sala-clara',
  nome: 'Logo na sala · Matéria e luz',
  origem: 'original',
  familia: 'logo',
  leva: 3,
  usos: ['midia-interna', 'post', 'story', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    vista: '3d',                              // '3d' = na sala; 'tela' = planificado, no formato do arquivo do LED
    fotos: ['materia__corredor-retrato', 'materia__sala-rasgada-alta', 'splat__fuga'],   // uma por parede
    teto: 'splat__riscos',
    fases: ['Espera', 'Saída', 'Entrada'],
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
  },
  css: `
    --luz: 0.86;
    ${CSS_DO_LOGO_NA_SALA}
  `,
  monta(palco, c, k) {
    const sala = criaSala(k, c);
    criaFita(sala, k, [c.fotos].flat(), { passo: 15.36 }).poe(EMENDA_NA_QUINA);
    sala.telas.teto.append(k.foto(c.teto));
    const luz = poeLuz(k, sala.telas.fundo);
    const logo = poeLogo(sala, k, sala.telas.fundo, { parede: 'fundo', largura: 12, cor: 'preto' });
    const pe = criaPe(k, c);
    palco.append(sala.cena, pe.raiz);

    const tl = k.tl();
    logo.idleAcento(tl, 1.3);
    const saida = 3.2;
    logo.sai(tl, saida);
    tl.fromTo(luz, { clipPath: RECORTE.inteira }, { clipPath: RECORTE.semEmbaixo, duration: 1.0, ease: 'power3.inOut', immediateRender: false }, saida + 0.7);
    const entrada = saida + 0.7 + 1.0 + 1.1;
    tl.fromTo(luz, { clipPath: RECORTE.semEmCima }, { clipPath: RECORTE.inteira, duration: 1.1, ease: 'power3.inOut', immediateRender: false }, entrada);
    const fim = logo.entra(tl, entrada + 0.75);
    logo.idleAcento(tl, fim + 1.5);
    const total = fim + 3.3;
    tl.to({}, { duration: 0 }, total);

    const marcos = [[0, 0], [saida, 1], [entrada, 2], [fim, 0]];
    const foco = focoPara(k, k.paisagem ? 0.84 : 0.58);
    const escreve = () => {
      // a volta da câmera dura o laço inteiro: termina onde começou
      const volta = (tl.time() / total) * Math.PI * 2;
      Object.assign(sala.cam, {
        x: 1.3 * Math.sin(volta), y: 3.9, z: -0.9 + 0.5 * Math.cos(volta),
        ax: 0, ay: 4.6, az: LUGAR.fundo, foco,
      });
      sala.aplica();
      pe.mostra(tl, marcos);
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
