// Índice: a programação como slideshow. Título fino no alto, com a metade de baixo das letras sobre a foto;
// foto grande numa janela de cantos arredondados e uma régua fixa de 9 miniaturas atravessando o meio.
// A cada 2,5 s a foto seguinte entra empurrando da direita por cima da atual (a antiga recua 8 %, mais devagar)
// e a legenda do rodapé troca o dia e o que acontece.
// Referência: savee-tile-index (8 fotos × 2,5 s = 20 s; aqui uma foto por item da programação, 4 × 2,5 s = 10 s).

import { PROGRAMA, MARCA } from '../conteudo.js';

const BATIDA = 2.5;
const INICIO_DA_TROCA = 0.75;
const DURACAO_DA_TROCA = 0.79;
const TROCA_DA_LEGENDA = 0.38; // depois do início da troca
const RECUO_DA_ANTIGA = -8; // xPercent
const MIN_QUADROS = 3; // 3 × 2,5 s = 7,5 s
const MAX_QUADROS = 6; // 6 × 2,5 s = 15 s
// frente da foto nova lida no vídeo: quase reta até 1/3, um salto no meio e uma cauda longa de freada
const CURVA_DO_EMPURRAO = 'M0,0 C0.2,0.18 0.3,0.28 0.37,0.33 C0.42,0.38 0.44,0.66 0.53,0.75 C0.63,0.88 0.76,0.98 1,1';

export default {
  id: 'index',
  nome: 'Sumário',
  origem: 'savee-tile-index',
  familia: 'lista e índice',
  usos: ['slideshow', 'midia-interna'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    titulo: 'Programação',
    programa: PROGRAMA,
    rodape: MARCA.endereco,
    fotos: ['materia-luz__limiar-de-luz', 'plasma__tubos-organicos-mata', 'sacralidade-5', 'ineditismo-banco-1'],
    miniaturas: ['sacralidade-1', 'arquitetura__fita-digital-escadaria', 'sacralidade-2', 'materia-luz__vao-das-portas', 'comunhao-banco-2',
      'mata__botanica-iridescente', 'sacralidade-4', 'plasma__macro-fluido-perlaceo', 'ineditismo-banco-2'],
  },
  css: `
    background: #000;
    --corpo: min(10cqh, 8.4cqw);
    --faixa: 12cqmin;
    --q: min(9.8cqw, 13cqh);
    .janela { position: absolute; left: 1.6cqmin; right: 1.6cqmin; top: calc(var(--corpo) * 0.74); bottom: var(--faixa);
      border-radius: 2.4cqmin; overflow: hidden; background: #111; }
    .camada { position: absolute; inset: 0; overflow: hidden; }
    .titulo { position: absolute; left: 0; right: 0; top: calc(var(--corpo) * 0.32); z-index: 4; margin: 0; text-align: center;
      font-family: var(--m-titulo); font-weight: 300; font-size: var(--corpo); line-height: 1; letter-spacing: -0.02em;
 color: #fff; white-space: nowrap; }
    .regua { position: absolute; left: 50%; top: 52.5%; z-index: 3; display: flex; gap: calc(var(--q) * 0.1); translate: -50% -50%; }
    .miniatura { position: relative; flex: none; width: var(--q); height: var(--q); border-radius: 1.2cqmin; overflow: hidden; background: #111; }
    .legendas { position: absolute; left: 0; right: 0; bottom: 0; height: var(--faixa); z-index: 4; }
    .legenda { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 0.9cqmin; color: #fff; text-align: center; }
    .legenda .linha { margin: 0; font-family: var(--m-texto); font-size: 3.4cqmin; line-height: 1; white-space: nowrap; }
    .legenda b { font-family: var(--m-titulo); font-weight: 500; letter-spacing: 0.01em; margin-right: 0.6em; }
    .assinatura { position: absolute; left: 3cqmin; bottom: calc(var(--faixa) / 2); z-index: 4; translate: 0 50%; }
    .assinatura img { display: block; width: auto; height: 2.3cqmin; }
    .legenda .onde { margin: 0; font-family: var(--m-mono); font-size: 1.75cqmin; letter-spacing: 0.08em; text-transform: uppercase; }
  `,
  monta(palco, c, k) {
    const g = k.gsap;
    const programa = [c.programa].flat();
    const fotos = [c.fotos].flat();
    const quadros = Math.min(MAX_QUADROS, Math.max(MIN_QUADROS, programa.length));
    const item = (i) => programa[i % programa.length];

    const camadas = Array.from({ length: quadros }, (_, i) => k.el('div.camada', {}, k.foto(fotos[i % fotos.length])));
    const janela = k.el('div.janela', {}, camadas);
    const titulo = k.el('h2.titulo', { texto: c.titulo });
    const regua = k.el('div.regua', {}, [c.miniaturas].flat().map((f) => k.el('div.miniatura', {}, k.foto(f))));
    const legendas = Array.from({ length: quadros }, (_, i) => k.el('div.legenda', {},
      k.el('p.linha', {}, k.el('b', { texto: item(i).quando }), k.el('span', { texto: item(i).o_que })),
      k.el('p.onde', { texto: [item(i).onde, c.rodape].filter(Boolean).join(' · ') })));
    palco.append(janela, regua, titulo, k.el('div.legendas', {}, legendas), k.el('div.assinatura', {}, k.logo('marca', 'branco')));

    const empurrao = k.CustomEase.create('tera-indice-empurrao', CURVA_DO_EMPURRAO);
    // instante zero: a primeira foto na frente, as outras esperando fora, à direita
    g.set(camadas, { xPercent: 100, zIndex: 0 });
    g.set(camadas[0], { xPercent: 0, zIndex: 2 });
    g.set(legendas, { autoAlpha: 0 });
    g.set(legendas[0], { autoAlpha: 1 });

    const tl = k.tl();
    for (let i = 0; i < quadros; i += 1) {
      const t = INICIO_DA_TROCA + i * BATIDA;
      const antiga = camadas[i];
      const nova = camadas[(i + 1) % quadros];
      const anterior = camadas[(i - 1 + quadros) % quadros];
      // a nova entra por cima; a de antes da antiga desce para o fundo
      tl.set(anterior, { zIndex: 0 }, t);
      tl.set(antiga, { zIndex: 1 }, t);
      tl.set(nova, { zIndex: 2 }, t);
      tl.fromTo(nova, { xPercent: 100 }, { xPercent: 0, duration: DURACAO_DA_TROCA, ease: empurrao, immediateRender: false }, t);
      tl.fromTo(antiga, { xPercent: 0 }, { xPercent: RECUO_DA_ANTIGA, duration: DURACAO_DA_TROCA, ease: 'power3.inOut', immediateRender: false }, t);
      tl.set(legendas[i], { autoAlpha: 0 }, t + TROCA_DA_LEGENDA);
      tl.set(legendas[(i + 1) % quadros], { autoAlpha: 1 }, t + TROCA_DA_LEGENDA);
    }
    tl.to({}, { duration: 0 }, quadros * BATIDA);
    return tl;
  },
};
