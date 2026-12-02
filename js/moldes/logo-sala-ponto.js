// Logo na sala · Ponto de vista: o logo é pintado na quina, metade no fundo e metade na lateral, e só fica reto e
// inteiro visto de um ponto da sala (anamorfose). Na espera a câmera sai do ponto e volta: o logo quebra na dobra e
// se refaz. Na saída ele é varrido enquanto a câmera se afasta; na entrada é descoberto enquanto ela chega ao ponto.
// Planificado, mostra o desenho já esticado, como o arquivo vai para o LED. O laço começa com o logo inteiro.
// Original TÉRA (sem vídeo de referência). Na sala: js/logo-na-sala.js; a projeção: js/cubo.js.

import { MARCA } from '../conteudo.js';
import { EMENDA_NA_QUINA, criaFita, focoPara, projeta } from '../cubo.js';
import { CSS_DO_LOGO_NA_SALA, criaPe, criaSala } from '../logo-na-sala.js';

const VARRE = 1.0;         // s da varredura do logo

export default {
  id: 'logo-sala-ponto',
  nome: 'Logo na sala · Ponto de vista',
  origem: 'original',
  familia: 'logo',
  leva: 3,
  usos: ['midia-interna', 'post', 'story', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    vista: '3d',
    fotos: ['materia__sala-rasgada-alta', 'splat__riscos-r', 'materia__corredor-retrato', 'splat__fuga'],
    teto: 'splat__riscos',
    fases: ['Espera', 'Saída', 'Entrada'],
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
  },
  css: `
    --luz: 0.4;
    ${CSS_DO_LOGO_NA_SALA}
    .ponto-quadro { display: grid; place-items: center; }
    /* um nada para a esquerda: a quina (o meio do quadro) cai no vão entre TÉRA e bradesco, sem cortar letra */
    .ponto-quadro .m-logo { width: 76%; height: auto; transform: translateX(-1.1%); }
  `,
  monta(palco, c, k) {
    const sala = criaSala(k, c);
    criaFita(sala, k, [c.fotos].flat(), { passo: k.paisagem ? 15.36 : 7.68 }).poe(EMENDA_NA_QUINA);
    sala.telas.teto.append(k.foto(c.teto));
    const foco = focoPara(k, k.paisagem ? 0.95 : 0.76);
    // o ponto: de frente para a quina direita; os dois lados são de onde o logo aparece quebrado na dobra
    const ponto = { x: 1.4, y: 4.2, z: -4.8, ax: 7.1, ay: 4.7, az: -13.8, foco };
    const ladoA = { x: -5.6, y: 2.6, z: -9.6, ax: 6.6, ay: 5.0, az: -13.4, foco };
    const ladoB = { x: 5.2, y: 5.6, z: -2.6, ax: 5.6, ay: 4.4, az: -14.2, foco };
    const logo = projeta(sala, k, null, ponto, { sobra: 1, cria: () => k.el('div.ponto-quadro', {}, k.logo('linha', 'branco')) });
    const pe = criaPe(k, c);
    palco.append(sala.cena, pe.raiz);
    Object.assign(sala.cam, ponto);

    const tl = k.tl();
    // espera: sai do ponto, o logo quebra; volta, o logo se refaz
    tl.to(sala.cam, { ...ladoA, duration: 2.1, ease: 'power2.inOut' }, 1.5);
    tl.to(sala.cam, { ...ponto, duration: 2.1, ease: 'power2.inOut' }, 4.0);
    const saida = 7.2;
    tl.to(sala.cam, { ...ladoB, duration: 2.2, ease: 'power3.inOut' }, saida);
    const entrada = saida + 2.2 + 0.4;
    tl.to(sala.cam, { ...ponto, duration: 2.4, ease: 'power3.inOut' }, entrada);
    const fim = entrada + 2.4;
    const total = fim + 1.6;
    tl.to({}, { duration: 0 }, total);

    const marcos = [[0, 0], [saida, 1], [entrada, 2], [fim, 0]];
    const suave = k.gsap.parseEase('power2.inOut');
    const fracao = (de) => suave(Math.max(0, Math.min(1, (tl.time() - de) / VARRE)));
    const escreve = () => {
      const agora = tl.time();
      // a varredura sai do relógio: some da direita para a esquerda, volta da esquerda para a direita
      const visto = agora < saida + 0.5 ? 1 : agora < entrada + 0.9 ? 1 - fracao(saida + 0.5) : fracao(entrada + 0.9);
      logo.varre(visto, 'esquerda');
      sala.aplica();
      pe.mostra(tl, marcos);
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
