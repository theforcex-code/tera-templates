// Pilha: versão clara (branco puro do começo ao fim). Abre com o logo e o menu de ligações da casa surgindo um
// item a cada 4 quadros; corta para uma foto e, num metrônomo de 8 quadros, cada foto nova cai por cima num
// retângulo um pouco diferente, até as bordas das de baixo virarem uma moldura listrada. No fim a pilha é desfeita
// de trás para frente, acelerando até uma foto por quadro, e volta ao branco.
// Referência: savee-tile-overlap (14,29 s com 30 fotos; aqui 16 fotos do banco, 8,9 s).

import { LIGACOES, CANTOS } from '../conteudo.js';

const QUADRO = 1 / 24;
const INICIO_DO_MENU = 0.29;
const PASSO_DO_MENU = 4 * QUADRO;
const CORTE_PARA_FOTOS = 2.25;
const PASSO_DA_PILHA = 8 * QUADRO;
const ESPERA_NO_TOPO = 0.58; // a pilha cheia fica parada antes de desfazer
const DESMONTE_LENTO = [0.25, 0.16, 0.09]; // primeiros intervalos do desmonte; depois, uma foto por quadro
const PAUSA_A_CADA = 6; // no desmonte rápido, 1 quadro parado a cada 6 fotos
// retângulos da pilha, em % da caixa 4:5: a primeira é a maior; as outras variam pouco em volta do centro
const PRIMEIRA = { x: 14, y: 6, l: 72, a: 87 };
const LARGURA = [56, 70];
const ALTURA = [52, 74];
const DESVIO = { x: 4, y: 6 };
const LIMITES = { x: [15, 86], y: [10, 90] };

export default {
  id: 'overlap',
  nome: 'Rebobina',
  origem: 'savee-tile-overlap',
  familia: 'pilha de cartões',
  usos: ['interface', 'story'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    ligacoes: LIGACOES,
    cantos: CANTOS,
    fotos: ['materia-luz__limiar-de-luz', 'sacralidade-1', 'plasma__ooh-plasma-borda', 'sacralidade-4', 'arquitetura__fita-digital-escadaria',
      'comunhao-banco-2', 'mata__botanica-iridescente', 'sacralidade-5', 'silhuetas__silhuetas-contraluz', 'ineditismo-banco-1',
      'plasma__macro-fluido-perlaceo', 'sacralidade-banco-1', 'materia-luz__vao-das-portas', 'sacralidade-3', 'plasma__tubos-organicos-mata',
      'ineditismo-banco-2'],
  },
  css: `
    background: #fff;
    --corpo: min(6.6cqh, 8.25cqw);
    /* versão clara: os rótulos de canto (e o logo do canto) ficam pretos, sem difference sobre o branco */
    .m-canto { color: #000; mix-blend-mode: normal; }
    .menu { position: absolute; left: 50%; top: 50%; width: min(78cqw, 98cqh); translate: -50% -50%; display: flex; flex-direction: column;
      align-items: center; color: #000; }
    .cabeca { margin-bottom: calc(var(--corpo) * 0.8); }
    .cabeca img { display: block; width: auto; height: calc(var(--corpo) * 1.05); }
    /* as ligações correm como uma frase: cada uma nasce no lugar que ocupa na lista inteira */
    .ligacoes { display: flex; flex-wrap: wrap; justify-content: center; column-gap: 0.42em; font-family: var(--m-titulo); font-weight: 300;
      font-size: var(--corpo); line-height: 1.02; letter-spacing: -0.015em; }
    .item { display: inline-flex; align-items: center; gap: 0.12em; white-space: nowrap; }
    .item svg { width: 0.42em; height: 0.42em; flex: none; translate: 0 -0.12em; }
    .item path { fill: none; stroke: currentColor; stroke-width: 1.3; }
    .pilha { position: absolute; left: 50%; top: 50%; width: min(100cqw, 80cqh); height: min(125cqw, 100cqh); translate: -50% -50%; }
    .cartao { position: absolute; border-radius: 1.4cqmin; overflow: hidden; background: #000; }
  `,
  monta(palco, c, k) {
    const g = k.gsap;
    const sorte = k.sorte(23);
    const entre = ([a, b]) => a + sorte() * (b - a);
    const seta = () => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 16 16');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M3 13 L13 3 M5 3 H13 V11');
      svg.append(path);
      return svg;
    };
    // a pilha: a 1ª foto grande, as outras em retângulos quase iguais, presos dentro dos limites
    const retangulo = (i) => {
      if (i === 0) return PRIMEIRA;
      const l = entre(LARGURA);
      const a = entre(ALTURA);
      const x = Math.min(LIMITES.x[1] - l, Math.max(LIMITES.x[0], 50 - l / 2 + (sorte() - 0.5) * 2 * DESVIO.x));
      const y = Math.min(LIMITES.y[1] - a, Math.max(LIMITES.y[0], 50 - a / 2 + (sorte() - 0.5) * 2 * DESVIO.y));
      return { x, y, l, a };
    };
    const cartoes = [c.fotos].flat().map((foto, i) => {
      const r = retangulo(i);
      return k.el('div.cartao', { style: { left: `${r.x}%`, top: `${r.y}%`, width: `${r.l}%`, height: `${r.a}%` } }, k.foto(foto));
    });
    const cabeca = k.el('div.cabeca', {}, k.logo('marca', 'preto'));
    const itens = [c.ligacoes].flat().map((t) => k.el('span.item', {}, k.el('span', { texto: t }), seta()));
    const menu = k.el('div.menu', {}, cabeca, k.el('p.ligacoes', {}, itens));
    const passosDoMenu = [cabeca, ...itens];
    palco.append(menu, k.el('div.pilha', {}, cartoes), k.cantos([c.cantos].flat()));

    // instante zero: branco vazio
    g.set(passosDoMenu, { autoAlpha: 0 });
    g.set(cartoes, { autoAlpha: 0 });

    const tl = k.tl();
    // o menu surge um passo a cada 4 quadros e some no corte para as fotos
    passosDoMenu.forEach((p, i) => tl.set(p, { autoAlpha: 1 }, INICIO_DO_MENU + i * PASSO_DO_MENU));
    tl.set(passosDoMenu, { autoAlpha: 0 }, CORTE_PARA_FOTOS);
    // a pilha sobe no metrônomo
    cartoes.forEach((cartao, i) => tl.set(cartao, { autoAlpha: 1 }, CORTE_PARA_FOTOS + i * PASSO_DA_PILHA));
    // e desce de trás para frente, acelerando
    let t = CORTE_PARA_FOTOS + (cartoes.length - 1) * PASSO_DA_PILHA + ESPERA_NO_TOPO;
    let rapidas = 0;
    for (let i = cartoes.length - 1; i >= 1; i -= 1) {
      tl.set(cartoes[i], { autoAlpha: 0 }, t);
      const passo = cartoes.length - 1 - i;
      if (passo < DESMONTE_LENTO.length) {
        t += DESMONTE_LENTO[passo];
      } else {
        rapidas += 1;
        t += rapidas % PAUSA_A_CADA === 0 ? 2 * QUADRO : QUADRO;
      }
    }
    // sobra só a 1ª foto por um quadro; corte para o branco
    tl.set(cartoes[0], { autoAlpha: 0 }, t);
    tl.to({}, { duration: 0 }, t + QUADRO);
    return tl;
  },
};
