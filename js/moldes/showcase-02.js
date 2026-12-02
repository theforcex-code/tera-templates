// Programa em rajadas (antes "Carta"): a programação em letra grande corre para cima em rajadas; um cartão fixo no meio troca de
// foto a cada linha que passa (pisca na corrida e assenta quando a lista freia, como roleta parando).
// Referência: savee-tile-showcase-02 (8,46 s, quatro rajadas de 16, 6, 10 e 20 linhas, laço fechado).

import { GRADE, FOTOS, MARCA } from '../conteudo.js';

// passo entre linhas: 11 linhas no 4:5, como no vídeo (70 px de 750); a letra é 83 % do passo
const PASSO = { cqw: 11.69, cqh: 9.28 };
const DURACAO_DO_LACO = 8.46;
// rajadas do vídeo: partida, duração e quantas linhas andam (16 + 6 + 10 + 20 = 52 = duas voltas da lista)
const RAJADAS = [
  { inicio: 0.75, duracao: 1.95, linhas: 16 },
  { inicio: 3.0, duracao: 1.0, linhas: 6 },
  { inicio: 4.25, duracao: 1.95, linhas: 10 },
  { inicio: 6.5, duracao: 1.96, linhas: 20 },
];
// a foto troca quando a linha já andou 70 % do passo (última troca vem pouco antes da lista parar)
const LIMIAR_DA_TROCA = 0.7;
// tamanho do cartão por forma da foto, em cqmin (retrato 63 × 79, paisagem 77 × 65, quadrada 68 × 68)
const CARTAO = { r: [63, 79], p: [77, 65], q: [68, 68] };

// perfil de cada rajada, medido nas trocas de foto do vídeo: arranque lento, corrida curta, cauda longa
const PERFIL = [[0, 0], [0.169, 0.044], [0.236, 0.231], [0.297, 0.419], [0.385, 0.669], [0.472, 0.794],
  [0.554, 0.856], [0.662, 0.919], [0.877, 0.981], [1, 1]];

/** Curva monótona e suave que passa pelos pontos (Hermite com tangente média harmônica, parada nas pontas). */
function curvaPorPontos(pontos) {
  const xs = pontos.map((p) => p[0]);
  const ys = pontos.map((p) => p[1]);
  const inclinacao = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const tangente = xs.map((_, i) => {
    if (i === 0 || i === xs.length - 1) return 0;
    const a = inclinacao[i - 1];
    const b = inclinacao[i];
    return a * b > 0 ? (2 * a * b) / (a + b) : 0;
  });
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let i = 0;
    while (i < xs.length - 2 && x > xs[i + 1]) i += 1;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * tangente[i]
      + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * tangente[i + 1];
  };
}

/** A programação vira uma lista corrida: o nome do grupo numa linha miúda, depois os itens com o preço no alto. */
function linhasDoCardapio(cardapio) {
  return cardapio.flatMap((grupo) => [
    { tipo: 'grupo', texto: grupo.grupo },
    ...grupo.itens.map(([nome, , preco]) => ({ tipo: 'item', texto: nome, nota: preco })),
  ]);
}

/** Quantas linhas cada rajada anda, ajustado para o total ser múltiplo do tamanho da lista (o laço fecha). */
function linhasPorRajada(tamanho) {
  const base = RAJADAS.reduce((s, r) => s + r.linhas, 0);
  const total = Math.max(tamanho, Math.round(base / tamanho) * tamanho);
  const passos = RAJADAS.map((r) => Math.max(1, Math.round((r.linhas * total) / base)));
  const sobra = total - passos.reduce((s, n) => s + n, 0);
  return passos.map((n, i) => (i === passos.length - 1 ? n + sobra : n));
}

export default {
  id: 'showcase-02',
  nome: 'Programa em rajadas',
  origem: 'savee-tile-showcase-02',
  familia: 'lista e índice',
  usos: ['programacao', 'midia-interna'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: {
    grade: GRADE,
    // uma foto por linha da lista, na mesma ordem (grupo, itens, grupo, itens…)
    fotos: [
      'materia-luz__patrimonio-cru', 'granular__pointcloud-granular', 'plasma__plasma-rocha-macro', 'granular__subsolo-vagalumes',
      'sacralidade-4', 'materia-luz__vigas-contra-rocha', 'materia-luz__limiar-de-luz',
      'comunhao-banco-2', 'sacralidade-3', 'arquitetura__casarao-ambar',
    ],
    cantos: ['Programação', MARCA.nome, MARCA.conceito, MARCA.perfil],
    imagem: 'tras',   // 'tras' = a foto fica atrás da lista, escurecida; 'frente' = o cartão cobre a lista (como no vídeo)
  },
  css: `
    background: #000;
    /* a lista corre numa janela que apaga perto das faixas dos cantos: as linhas longas (Castanhas torradas²⁴)
       passavam por baixo do logo e dos rótulos, que ficavam ilegíveis (branco sobre branco) */
    .janela { position: absolute; inset: 0; --faixa: calc(3cqmin + max(3.3cqw, 2.6cqh));
      --mascara: linear-gradient(to bottom, transparent 0, transparent calc(var(--faixa) + 0.6cqh), #000 calc(var(--faixa) + 4.5cqh),
        #000 calc(100% - var(--faixa) - 4.5cqh), transparent calc(100% - var(--faixa) - 0.6cqh), transparent 100%);
      -webkit-mask-image: var(--mascara); mask-image: var(--mascara); }
    .lista { position: absolute; left: 0; right: 0; top: -1.2cqh; will-change: transform; }
    .linha { height: min(${PASSO.cqw}cqw, ${PASSO.cqh}cqh); display: flex; align-items: center; padding-left: 1.6cqw;
      white-space: nowrap; color: #fff; }
    .linha.item { font-family: var(--m-titulo); font-weight: 300; font-size: min(9.7cqw, 7.7cqh); letter-spacing: -0.035em; }
    .linha.item sup { font-size: 0.36em; letter-spacing: 0; margin-left: 0.18em; align-self: flex-start; margin-top: 0.55em; }
    .linha.grupo { font-family: var(--m-mono); font-size: min(2.5cqw, 2cqh); letter-spacing: 0.08em; text-transform: uppercase; padding-left: 2cqw; }
    .cartao { position: absolute; left: 50%; top: 50%; translate: -50% -50%; z-index: 2; overflow: hidden;
      border-radius: 2cqmin; background: #111; }
    .cartao img { position: absolute; inset: 0; visibility: hidden; }
    /* a imagem jogada para trás: a lista passa por cima dela, inteira e legível */
    .cartao.atras { z-index: 0; }
    .cartao.atras img { filter: brightness(0.5); }
    .janela.na-frente { z-index: 1; }
    .cartao img.vista { visibility: visible; }
    .m-canto-0 { left: 50%; right: auto; translate: -50% 0; }
    .m-canto-2 { left: 50%; right: auto; translate: -50% 0; }
  `,
  monta(palco, c, k) {
    const linhas = linhasDoCardapio(c.grade);
    const fotos = [c.fotos].flat();
    const passo = Math.min((PASSO.cqw / 100) * k.L, (PASSO.cqh / 100) * k.A);
    const visiveis = Math.ceil(k.A / passo) + 2;
    const copias = 2 + Math.ceil(visiveis / linhas.length);

    const lista = k.el('div.lista', {}, Array.from({ length: copias }, () => linhas.map((linha) => (linha.tipo === 'grupo'
      ? k.el('div.linha.grupo', { texto: linha.texto })
      : k.el('div.linha.item', {}, linha.texto, k.el('sup', { texto: linha.nota }))))).flat());
    const imagens = fotos.map((foto) => k.foto(foto));
    const cartao = k.el('figure.cartao', {}, imagens);
    const atras = c.imagem !== 'frente';
    if (atras) cartao.classList.add('atras');
    palco.append(k.el(`div.janela${atras ? '.na-frente' : ''}`, {}, lista), cartao, k.cantos(c.cantos));

    const formaDe = (i) => CARTAO[FOTOS[fotos[i]]?.forma] ?? CARTAO.r;
    const estado = { linhas: 0 };
    let fotoVista = -1;
    const atualiza = () => {
      const andou = estado.linhas;
      k.gsap.set(lista, { y: -(andou % linhas.length) * passo });
      const i = Math.floor(andou + (1 - LIMIAR_DA_TROCA)) % linhas.length % fotos.length;
      if (i === fotoVista) return;
      // troca seca: a foto e a proporção do cartão saltam juntas, sem animar o tamanho
      if (fotoVista >= 0) imagens[fotoVista].classList.remove('vista');
      imagens[i].classList.add('vista');
      const [largura, altura] = formaDe(i);
      cartao.style.width = `${largura}cqmin`;
      cartao.style.height = `${altura}cqmin`;
      fotoVista = i;
    };
    atualiza();

    const tl = k.tl();
    const perfil = curvaPorPontos(PERFIL);
    let soma = 0;
    linhasPorRajada(linhas.length).forEach((n, i) => {
      const { inicio, duracao } = RAJADAS[i];
      tl.fromTo(estado, { linhas: soma }, { linhas: soma + n, duration: duracao, ease: perfil, immediateRender: false }, inicio);
      soma += n;
    });
    tl.eventCallback('onUpdate', atualiza);
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
