// Placas: a câmera desliza em diagonal sobre um mural escuro de cartões de sinalização da casa (destino e
// seta, marca, fotos), parando centrada num cartão de cada vez: cada viagem começa devagar, corre e assenta
// num freio longo. Alguns cartões têm vida própria: a marca se fatia, as palavras do quadro de destinos
// trocam de lugar, a seta gigante vira.
// Referência: savee-tile-frames-3 (9,96 s; viagens em 0,33 / 2,83 / 5,42 / 7,67; laço fechado no cartão inicial).

import { SINAIS } from '../conteudo.js';

const DURACAO_DO_LACO = 9.96;
// arranque curto, corrida rápida (metade do caminho em ~13 % do tempo) e um freio longo, medido no vídeo
const CURVA_DA_VIAGEM = 'M0,0 C0.04,0 0.07,0.12 0.1,0.3 C0.14,0.54 0.2,1 1,1';
// viagens: [início, duração, parada]; paradas em cartões do mural (coluna, linha). Como no vídeo: sobe na
// diagonal para a esquerda, desce na diagonal para a esquerda, sobe uma linha e volta ao cartão inicial
const VIAGENS = [[0.5, 1.83, [-1, -1]], [2.95, 1.6, [-2, 0]], [5.45, 1.4, [-2, -1]], [7.75, 2.2, [0, 0]]];
const PROPORCAO = 1.6;
const LARGURA = 0.65; // largura do cartão em fração da base (a largura do palco em pé, 0,8 da altura deitado)
const VAO = 0.06;
const FOLGA_DA_LINHA = 0.94; // destino + seta ocupam no máximo isto da largura útil da placa

// mural: [coluna, linha, tipo, valor]. tipos: placa (índice em SINAIS, clara ou escura), foto, marca, quadro, seta
// paradas: (0, 0) placa inicial · (-1, -1) a marca · (-2, 0) o quadro de destinos · (-2, -1) a foto grande,
// com a seta gigante à esquerda (como o cartão da letra no vídeo)
const MURAL = [
  [-4, -3, 'foto', 9], [-3, -3, 'placa', [3, 'clara']], [-2, -3, 'foto', 7], [-1, -3, 'placa', [5, 'escura']], [0, -3, 'foto', 1], [1, -3, 'placa', [1, 'clara']], [2, -3, 'foto', 6],
  [-4, -2, 'placa', [4, 'escura']], [-3, -2, 'foto', 8], [-2, -2, 'foto', 11], [-1, -2, 'foto', 2], [0, -2, 'placa', [3, 'escura']], [1, -2, 'foto', 10], [2, -2, 'placa', [5, 'clara']],
  [-4, -1, 'placa', [0, 'clara']], [-3, -1, 'seta'], [-2, -1, 'foto', 1], [-1, -1, 'marca'], [0, -1, 'foto', 3], [1, -1, 'placa', [2, 'clara']], [2, -1, 'foto', 9],
  [-4, 0, 'foto', 10], [-3, 0, 'placa', [4, 'clara']], [-2, 0, 'quadro'], [-1, 0, 'foto', 5], [0, 0, 'placa', [0, 'escura']], [1, 0, 'foto', 6], [2, 0, 'placa', [1, 'escura']],
  [-4, 1, 'placa', [3, 'clara']], [-3, 1, 'foto', 7], [-2, 1, 'foto', 4], [-1, 1, 'foto', 8], [0, 1, 'placa', [2, 'clara']], [1, 1, 'placa', [3, 'escura']], [2, 1, 'foto', 2],
  [-4, 2, 'foto', 6], [-3, 2, 'placa', [1, 'escura']], [-2, 2, 'placa', [5, 'escura']], [-1, 2, 'foto', 0], [0, 2, 'foto', 11], [1, 2, 'placa', [0, 'clara']], [2, 2, 'foto', 4],
];

// vida própria dos cartões, nos instantes do vídeo
const FATIAS = 4;
const ARRANJOS_DO_QUADRO = [[5.0, 1], [5.33, 2], [5.58, 3], [5.92, 1], [6.25, 2], [6.67, 3], [7.08, 1], [7.5, 0]];
const VIRADA_DA_SETA = [[6.3, 1], [9.4, 0]];

export default {
  id: 'frames-3',
  nome: 'Placas',
  origem: 'savee-tile-frames-3',
  familia: 'zoom e câmera',
  usos: ['sinalizacao', 'midia-interna'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    sinais: SINAIS,
    setas: ['↑', '←'],
    fotos: [
      'sacralidade-banco-1', 'ineditismo-banco-1', 'mata__botanica-iridescente', 'sacralidade-4', 'materia-luz__limiar-de-luz',
      'silhuetas__silhuetas-contraluz', 'plasma__plasma-rocha-macro', 'arquitetura__casarao-ambar', 'granular__subsolo-vagalumes',
      'materia-luz__vigas-contra-rocha', 'plasma__materia-plasma-hero', 'sacralidade-3',
    ],
  },
  css: `
    background: #000;
    .mural { position: absolute; left: 0; top: 0; will-change: transform; }
    .cartao { position: absolute; overflow: hidden; border-radius: 1.6cqmin; }
    .placa { display: flex; flex-direction: column; justify-content: space-between; padding: 2.4cqmin 2.8cqmin; }
    .placa.escura { background: #111; color: #fff; }
    .placa.clara { background: #fff; color: #000; }
    .placa .m-logo { display: block; width: auto; height: 0.2em; align-self: flex-start; }
    .placa .linha { display: flex; gap: 0.3em; align-items: baseline; justify-content: space-between; font-family: var(--m-titulo); font-weight: 500;
      line-height: 0.9; letter-spacing: -0.03em; }
    .marca { background: #fff; }
    .marca .fatia { position: absolute; inset: 0; display: grid; place-items: center; }
    .marca .m-logo { width: 34%; }
    .quadro { background: #fff; color: #000; font-family: var(--m-titulo); font-weight: 500; line-height: 1; letter-spacing: -0.01em; }
    .quadro span { position: absolute; white-space: nowrap; }
    .seta { background: #fff; color: #000; display: grid; place-items: center end; padding-right: 3cqmin; font-family: var(--m-titulo); font-weight: 500; line-height: 0.8; }
    .seta span { grid-area: 1 / 1; }
  `,
  monta(palco, c, k) {
    const base = Math.min(k.L, 0.8 * k.A);
    const w = LARGURA * base;
    const h = w / PROPORCAO;
    const passoX = w + VAO * base;
    const passoY = h + VAO * base;
    const corpo = h * 0.36; // corpo do destino na placa, legível de longe

    const vivos = { fatias: [], quadro: [], setas: [] };
    const cartao = ([coluna, linha, tipo, valor]) => {
      const estilo = { left: `${k.L / 2 - w / 2 + coluna * passoX}px`, top: `${k.A / 2 - h / 2 + linha * passoY}px`, width: `${w}px`, height: `${h}px`, fontSize: `${corpo}px` };
      if (tipo === 'foto') return k.el('div.cartao', { style: estilo }, k.foto(c.fotos[valor % c.fotos.length]));
      if (tipo === 'placa') {
        const [indice, tom] = valor;
        const sinal = c.sinais[indice % c.sinais.length];
        return k.el(`div.cartao.placa.${tom}`, { style: estilo }, k.logo('marca', tom === 'clara' ? 'preto' : 'branco'),
          k.el('div.linha', {}, k.el('span', { texto: sinal.destino }), k.el('span', { texto: sinal.seta })));
      }
      if (tipo === 'marca') {
        // a marca em fatias horizontais sobrepostas: cada fatia mostra uma faixa e pode correr de lado
        const fatias = Array.from({ length: FATIAS }, (_, i) => k.el('div.fatia', {
          style: { clipPath: `inset(${(i * 100) / FATIAS}% 0 ${100 - ((i + 1) * 100) / FATIAS}% 0)` },
        }, k.logo('marca', 'preto')));
        vivos.fatias.push(...fatias);
        return k.el('div.cartao.marca', { style: estilo }, fatias);
      }
      if (tipo === 'quadro') {
        const nos = c.sinais.slice(0, 4).map((s) => k.el('span', { texto: `${s.destino} ${s.seta}` }));
        vivos.quadro.push(...nos);
        return k.el('div.cartao.quadro', { style: { ...estilo, fontSize: `${h * 0.12}px` } }, nos);
      }
      const setas = c.setas.map((s) => k.el('span', { texto: s }));
      vivos.setas.push(...setas);
      return k.el('div.cartao.seta', { style: { ...estilo, fontSize: `${h * 0.95}px` } }, setas);
    };
    const mural = k.el('div.mural', {}, MURAL.map(cartao));
    palco.append(mural);
    // destino comprido (Chapelaria, Sanitários) encolhe até caber na placa, sem cortar a palavra
    mural.querySelectorAll('.placa .linha').forEach((linha) => {
      const sobra = linha.clientWidth / (linha.scrollWidth || 1);
      if (sobra < 1) linha.style.fontSize = `${corpo * sobra * FOLGA_DA_LINHA}px`;
    });

    const tl = k.tl();
    const parada = ([coluna, linha]) => ({ x: -coluna * passoX, y: -linha * passoY });
    const ease = k.CustomEase.create('freio-placas', CURVA_DA_VIAGEM);
    k.gsap.set(mural, parada([0, 0]));
    VIAGENS.forEach(([inicio, duracao, destino]) => tl.to(mural, { ...parada(destino), duration: duracao, ease }, inicio));

    // (a marca não se fatia mais: o logo oficial fica sempre inteiro; as faixas ficam alinhadas e paradas)

    // o quadro de destinos rearranja as palavras em corte seco (posições em % do cartão)
    const POSICOES = [
      [[6, 8], [6, 22], [6, 62], [6, 78]],
      [[6, 8], [52, 8], [30, 50], [6, 78]],
      [[44, 22], [6, 8], [6, 50], [38, 78]],
      [[6, 36], [6, 8], [56, 50], [6, 78]],
    ];
    const arruma = (n) => ({ left: (i) => `${POSICOES[n][i][0]}%`, top: (i) => `${POSICOES[n][i][1]}%` });
    k.gsap.set(vivos.quadro, arruma(0));
    ARRANJOS_DO_QUADRO.forEach(([t, n]) => tl.set(vivos.quadro, arruma(n), t));

    // a seta gigante vira (como a letra que troca no vídeo) e só desvira fora de quadro
    k.gsap.set(vivos.setas, { autoAlpha: (i) => (i === 0 ? 1 : 0) });
    VIRADA_DA_SETA.forEach(([t, n]) => tl.set(vivos.setas, { autoAlpha: (i) => (i === n ? 1 : 0) }, t));

    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
