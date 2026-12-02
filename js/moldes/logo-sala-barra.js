// Logo na sala · Barra de luz: a sala escura, o logo branco no fundo e uma barra de luz que dá a volta pela tira
// esquerda | fundo | direita, dobrando as duas quinas. Na espera a barra passa por cima do logo (dentro dela o logo
// fica preto). Na saída ela passa de novo e leva o logo; na entrada passa outra vez e o deixa escrito. O logo nunca
// se mexe: quem entra e sai é a luz. O laço começa com o logo inteiro.
// Original TÉRA (sem vídeo de referência). Na sala: js/logo-na-sala.js.

import { MARCA } from '../conteudo.js';
import { LUGAR, MEDIDAS, TIRA, criaCamadas, focoPara } from '../cubo.js';
import { ALTURA_DO_LOGO, CSS_DO_LOGO_NA_SALA, criaPe, criaSala } from '../logo-na-sala.js';

const LARGURA = 12;                    // m do logo
const BARRA = 1.92;                    // m: três gabinetes
const VOLTA = 3.2;                     // s de uma volta da barra pela tira
const INTERVALO = 0.9;                 // s entre uma volta e a seguinte
const PROPORCAO = 190.551 / 947.816;     // altura / largura do logo em linha
const MEIO_DAS_LETRAS = 0.628;         // fração da altura da caixa onde fica o meio das letras
const PAREDES = ['esquerda', 'fundo', 'direita'];
const MODOS = ['espera', 'saida', 'entrada'];

export default {
  id: 'logo-sala-barra',
  nome: 'Logo na sala · Barra de luz',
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
  css: `
    ${CSS_DO_LOGO_NA_SALA}
    .barra-logo { position: absolute; height: auto; max-width: none; }
    .barra-luz { position: absolute; left: 0; top: 0; bottom: 0; background: #fff; overflow: hidden; will-change: transform; }
  `,
  monta(palco, c, k) {
    const sala = criaSala(k, c);
    const { metro } = sala;
    const camadas = criaCamadas(sala, k, PAREDES);
    // o logo mora no fundo: branco na parede e, igual e no mesmo lugar, preto dentro da barra
    const esquerdaDoLogo = (MEDIDAS.fundo[0] - LARGURA) / 2;
    const alto = (MEDIDAS.fundo[1] - ALTURA_DO_LOGO) - LARGURA * PROPORCAO * MEIO_DAS_LETRAS;
    const noLugar = (cor) => k.logo('linha', cor, { class: 'm-logo barra-logo', style: { width: `${LARGURA * metro}px`, top: `${alto * metro}px`, left: `${esquerdaDoLogo * metro}px` } });
    const branco = noLugar('branco');
    const preto = noLugar('preto');
    camadas.fundo.append(branco);
    const barras = PAREDES.map((parede) => {
      const barra = k.el('div.barra-luz', { style: { width: `${BARRA * metro}px` } }, parede === 'fundo' ? preto : null);
      camadas[parede].append(barra);
      return { parede, barra };
    });
    const pe = criaPe(k, c);
    palco.append(sala.cena, pe.raiz);

    // três voltas da barra: espera, saída, entrada
    const voltas = MODOS.map((modo, i) => ({ modo, de: 0.8 + i * (VOLTA + INTERVALO) }));
    const total = voltas.at(-1).de + VOLTA + 1.5;
    const tl = k.tl();
    tl.to({}, { duration: total }, 0);

    const marcos = [[0, 0], [voltas[1].de, 1], [voltas[2].de, 2], [voltas[2].de + VOLTA, 0]];
    const foco = focoPara(k, k.paisagem ? 0.8 : 0.5);
    const escreve = () => {
      const agora = tl.time();
      const volta = voltas.find((v) => agora >= v.de && agora <= v.de + VOLTA);
      // a borda esquerda da barra, em metros de tira; fora de volta, ela espera antes da boca esquerda
      const s = volta ? -BARRA + ((agora - volta.de) / VOLTA) * (TIRA.comprimento + BARRA) : -2 * BARRA;
      for (const { parede, barra } of barras) barra.style.transform = `translate3d(${(s - TIRA[parede]) * metro}px, 0, 0)`;
      const noFundo = s - TIRA.fundo;                                  // a barra, em metros do fundo
      preto.style.left = `${(esquerdaDoLogo - noFundo) * metro}px`;    // dentro da barra, o logo fica no mesmo lugar da parede
      // quanto do logo branco está escrito: o corte é o meio da barra
      const corte = Math.max(0, Math.min(100, ((noFundo + BARRA / 2 - esquerdaDoLogo) / LARGURA) * 100));
      const ultima = voltas.findLast((v) => agora >= v.de)?.modo ?? 'espera';
      const emCurso = volta?.modo;
      branco.style.clipPath = emCurso === 'saida' ? `inset(0% 0% 0% ${corte}%)`
        : emCurso === 'entrada' ? `inset(0% ${100 - corte}% 0% 0%)`
          : ultima === 'saida' ? 'inset(0% 0% 0% 100%)' : 'none';
      const volteio = (agora / total) * Math.PI * 2;
      Object.assign(sala.cam, { x: 0.9 * Math.sin(volteio), y: 3.9, z: -0.8, ax: 0, ay: 4.6, az: LUGAR.fundo, foco });
      sala.aplica();
      pe.mostra(tl, marcos);
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
