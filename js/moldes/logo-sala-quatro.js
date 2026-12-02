// Logo na sala · Quatro telas: a sala escura e uma tela acesa por vez, em branco, com o logo preto. A luz passa de
// uma tela para a vizinha pela borda que as duas dividem (fundo, lateral direita, teto, lateral esquerda, fundo): sai
// pela quina e entra do outro lado dela. Em cada tela o logo entra, espera e sai, e a câmera vira para a tela da vez.
// É o laço de espera da sala: não tem começo. Original TÉRA (sem vídeo de referência). Na sala: js/logo-na-sala.js.

import { MARCA } from '../conteudo.js';
import { LUGAR, focoPara } from '../cubo.js';
import { CSS_DO_LOGO_NA_SALA, RECORTE, criaPe, criaSala, poeLogo, poeLuz } from '../logo-na-sala.js';

const PARADA = 1.9;        // s com o logo inteiro em cada tela
// `sai` é como a luz termina ao deixar a tela; `entra` é como ela começa ao chegar (a borda dividida com a tela anterior)
const ROTA = [
  { parede: 'fundo', largura: 9.6, acima: 4.4, sai: RECORTE.semEsquerda, entra: RECORTE.semDireita },
  { parede: 'direita', largura: 9.2, acima: 4.6, sai: RECORTE.semEmbaixo, entra: RECORTE.semDireita },
  { parede: 'teto', largura: 7.8, acima: 4.08, sai: RECORTE.semDireita, entra: RECORTE.semEsquerda },
  { parede: 'esquerda', largura: 9.2, acima: 4.6, sai: RECORTE.semEsquerda, entra: RECORTE.semEmbaixo },
];
const VISTAS = {
  fundo: { x: -1.8, y: 4.0, z: -3.0, ax: 0.3, ay: 4.6, az: LUGAR.fundo },
  direita: { x: -4.6, y: 4.0, z: -5.8, ax: 8.1, ay: 4.7, az: -8.0 },
  teto: { x: 0, y: 0.9, z: -5.2, ax: 0, ay: 9.15, az: -10.0 },
  esquerda: { x: 4.6, y: 4.0, z: -5.8, ax: -8.1, ay: 4.7, az: -8.0 },
};

export default {
  id: 'logo-sala-quatro',
  nome: 'Logo na sala · Quatro telas',
  origem: 'original',
  familia: 'logo',
  leva: 3,
  usos: ['midia-interna', 'post', 'story', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    vista: '3d',
    fases: ['Espera', 'Saída', 'Entrada'],
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
  },
  css: CSS_DO_LOGO_NA_SALA,
  monta(palco, c, k) {
    const sala = criaSala(k, c);
    const paradas = ROTA.map((passo, i) => {
      const luz = poeLuz(k, sala.telas[passo.parede]);
      const logo = poeLogo(sala, k, sala.telas[passo.parede], { parede: passo.parede, largura: passo.largura, acima: passo.acima, cor: 'preto' });
      if (i > 0) { luz.style.clipPath = passo.entra; logo.some(); }
      return { ...passo, luz, logo };
    });
    const pe = criaPe(k, c);
    palco.append(sala.cena, pe.raiz);
    const foco = focoPara(k, k.paisagem ? 0.92 : 0.72);
    Object.assign(sala.cam, VISTAS.fundo, { foco });

    const tl = k.tl();
    const marcos = [[0, 0]];
    let t = 0;
    paradas.forEach((atual, i) => {
      const seguinte = paradas[(i + 1) % paradas.length];
      atual.logo.idleAcento(tl, t + 0.7);
      t += PARADA;
      marcos.push([t, 1], [t + 1.75, 2], [t + 3.0, 0]);
      atual.logo.sai(tl, t);
      tl.fromTo(atual.luz, { clipPath: RECORTE.inteira }, { clipPath: atual.sai, duration: 0.7, ease: 'power3.in', immediateRender: false }, t + 0.55);
      tl.fromTo(seguinte.luz, { clipPath: seguinte.entra }, { clipPath: RECORTE.inteira, duration: 0.8, ease: 'power3.out', immediateRender: false }, t + 1.15);
      tl.to(sala.cam, { ...VISTAS[seguinte.parede], duration: 1.7, ease: 'power3.inOut' }, t + 0.35);
      seguinte.logo.entra(tl, t + 1.75);
      t += 3.0;
    });
    tl.to({}, { duration: 0 }, t);

    const escreve = () => { sala.aplica(); pe.mostra(tl, marcos); };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
