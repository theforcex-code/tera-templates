// Janela: layout editorial parado (parágrafo miúdo no alto à esquerda, o logo grande na base, com o respiro
// que o logo oficial pede) e uma janela quadrada no alto à direita cuja foto troca em corte seco a cada meio segundo.
// Referência: savee-tile-frame (1:1, 10 fotos × 0,5 s = 5 s). Aqui 12 fotos × 0,5 s = 6 s, para o laço
// ficar dentro do mínimo; o ritmo de metrônomo é o mesmo.

import { FRASES } from '../conteudo.js';

const TROCA = 0.5;
const PROPORCAO_DO_LOGO = 456.612 / 189.517; // caixa do logo 'marca' (largura / altura, com o acento)
const ALTURA_DO_T = 139.742 / 456.612; // altura do T em larguras do logo: o respiro mínimo em volta dele
const ALTURA_MAXIMA_DO_LOGO = 0.34; // altura máxima da caixa do logo, em fração da altura do palco
const PROPORCAO_ALTA = 1.4; // altura / largura a partir da qual a janela muda de lugar
const VAO_ALTO = 0.02;

export default {
  id: 'frame',
  nome: 'Janela',
  origem: 'savee-tile-frame',
  familia: 'carrossel',
  usos: ['ooh', 'midia-interna', 'post'],
  formatos: ['1:1', '4:5', '9:16', '16:9'],
  conteudo: {
    paragrafo: [FRASES[0], FRASES[2], FRASES[3], FRASES[6], FRASES[5], FRASES[7]].join('. ').concat('.'),
    fotos: [
      'plasma__macro-fluido-perlaceo', 'sacralidade-1', 'materia-luz__patrimonio-cru', 'ineditismo-banco-2',
      'materia-luz__limiar-de-luz', 'sacralidade-banco-1', 'plasma__ooh-plasma-borda', 'mata__botanica-iridescente',
      'arquitetura__casarao-ambar', 'comunhao-banco-2', 'granular__pointcloud-granular', 'silhuetas__silhuetas-contraluz',
    ],
  },
  css: `
    background: #0b0b0b;
    .paragrafo { position: absolute; left: 1.4cqw; top: 1.2cqh; width: 43cqw; font-family: var(--m-texto); font-size: max(2.5cqw, 1.8cqh);
      line-height: 1.2; letter-spacing: 0.005em; color: #fff; }
    .janela { position: absolute; right: 1.5cqw; top: 1.2cqh; width: min(52cqw, 51cqh); aspect-ratio: 1; overflow: hidden; border-radius: 1.6cqmin; background: #111; }
    .janela img { position: absolute; inset: 0; }
    .marca { position: absolute; }
    .marca .m-logo { display: block; width: 100%; height: 100%; }
  `,
  monta(palco, c, k) {
    const fotos = c.fotos.map((f) => k.foto(f));
    // o logo é o maior possível com a altura do T livre até as bordas (no vídeo a palavra sangrava a base)
    const largura = Math.min(k.L / (1 + 2 * ALTURA_DO_T), ALTURA_MAXIMA_DO_LOGO * k.A * PROPORCAO_DO_LOGO);
    const altura = largura / PROPORCAO_DO_LOGO;
    const respiro = ALTURA_DO_T * largura;
    const marca = k.el('div.marca', { style: { left: `${respiro}px`, top: `${k.A - respiro - altura}px`, width: `${largura}px`, height: `${altura}px` } },
      k.logo('marca', 'branco'));
    const paragrafo = k.el('p.paragrafo', { texto: c.paragrafo });
    const janela = k.el('figure.janela', {}, fotos);
    palco.append(paragrafo, janela, marca);
    // no palco alto a janela desce para baixo do parágrafo e ocupa a largura, para não sobrar um vão no meio
    if (k.A / k.L > PROPORCAO_ALTA) {
      const topo = paragrafo.offsetTop + paragrafo.offsetHeight + VAO_ALTO * k.A;
      const lado = Math.min(k.L * (1 - 2 * 0.015), k.A - 2 * respiro - altura - topo);
      Object.assign(janela.style, { top: `${topo}px`, width: `${lado}px` });
    }
    const tl = k.tl();
    k.gsap.set(fotos, { autoAlpha: (i) => (i === 0 ? 1 : 0) });
    // corte seco a cada meio segundo, sem quadro intermediário
    fotos.forEach((foto, i) => {
      if (i === 0) return;
      tl.set(fotos[i - 1], { autoAlpha: 0 }, i * TROCA);
      tl.set(foto, { autoAlpha: 1 }, i * TROCA);
    });
    tl.to({}, { duration: 0 }, fotos.length * TROCA);
    return tl;
  },
};
