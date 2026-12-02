// Protetor de tela: três fotos derivam em linha reta a velocidade constante e quicam nas bordas como o
// logo do DVD; a cada batida numa borda o fundo troca em corte seco (preto, branco ou uma foto do banco
// em tela cheia). O logo fica parado no meio, branco ou preto conforme o fundo (no vídeo a palavra invertia
// as cores do que passava por baixo; o logo oficial não se pinta, então troca de tom a cada fundo).
// Referência: savee-tile-dvd-screen-saver (7,83 s; trocas em 1,58 / 2,13 / 2,54 / 3,96 / 4,25 / 5,08 / 5,92 / 6,38).

const DURACAO_DO_LACO = 7.83;

// cada cartão: largura em fração do lado menor do palco e proporção (largura / altura)
const CARTOES = [
  { chave: 'paisagem', largura: 0.52, proporcao: 1.07 },
  { chave: 'retrato', largura: 0.62, proporcao: 0.8 },
  { chave: 'abstrato', largura: 0.68, proporcao: 1.8 },
];

// batidas de cada eixo: [instante, parede] com parede 0 = esquerda/topo e 1 = direita/base.
// As paredes alternam e o número de batidas é par: o laço fecha com o cartão no mesmo lugar.
const BATIDAS = {
  abstrato: { x: [[2.54, 1], [6.38, 0]], y: [[1.58, 1], [5.08, 0]] },
  retrato: { x: [[2.13, 1], [5.92, 0]], y: [[0, 1], [3.96, 0]] },
  paisagem: { x: [[0, 0], [4.25, 1]], y: [[2.54, 1], [6.38, 0]] },
};

// o fundo do instante zero e as trocas, na ordem do vídeo (amarelo, cinza-escuro, branco, preto, bordô,
// cinza, bege, magenta, azul-marinho) traduzidas para preto, branco e fotos do banco em tela cheia
const TROCAS = [1.58, 2.13, 2.54, 3.96, 4.25, 5.08, 5.92, 6.38];

/** Pontos [instante, fração do percurso] de um eixo ao longo do laço, emendando o fim no começo. */
function percurso(batidas) {
  const [primeiro] = batidas;
  const ultimo = batidas[batidas.length - 1];
  if (primeiro[0] === 0) return [...batidas, [DURACAO_DO_LACO, primeiro[1]]];
  // o trecho que atravessa a volta do laço vai da última parede até a primeira parede do laço seguinte
  const trecho = DURACAO_DO_LACO - ultimo[0] + primeiro[0];
  const inicio = ultimo[1] + (primeiro[1] - ultimo[1]) * ((DURACAO_DO_LACO - ultimo[0]) / trecho);
  return [[0, inicio], ...batidas, [DURACAO_DO_LACO, inicio]];
}

export default {
  id: 'dvd-screen-saver',
  nome: 'Protetor de tela',
  origem: 'savee-tile-dvd-screen-saver',
  familia: 'outro',
  usos: ['midia-interna', 'story'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    rotulos: ['Da matéria à luz', 'Subsolo', 'Mata São Paulo', '@terasaopaulo'],
    cartoes: { paisagem: 'ineditismo-banco-2', retrato: 'materia-luz__limiar-de-luz', abstrato: 'plasma__macro-fluido-perlaceo' },
    fundos: [
      { foto: 'materia-luz__vigas-contra-rocha' },
      { cor: '#111' },
      { cor: '#fff' },
      { cor: '#000' },
      { foto: 'plasma__tubos-organicos-mata' },
      { foto: 'sacralidade-5' },
      { cor: '#fff' },
      { foto: 'silhuetas__silhuetas-contraluz' },
      { cor: '#0b0b0b' },
    ],
  },
  css: `
    background: #000;
    .fundo { position: absolute; inset: 0; }
    .fundo img { filter: brightness(0.8); }
    .cartao { position: absolute; left: 0; top: 0; overflow: hidden; border-radius: 1.6cqmin; will-change: transform; }
    .marca { position: absolute; inset: 0; z-index: 10; display: grid; place-items: center; pointer-events: none; }
    .marca .m-logo { grid-area: 1 / 1; width: 36cqmin; height: auto; }
    /* no fundo branco o logo preto ganha uma placa branca: os cartões escuros passam por trás e ele continua legível, com respiro */
    .marca .placa { grid-area: 1 / 1; width: 47cqmin; height: 26cqmin; border-radius: 1.6cqmin; background: #fff; }
    .rotulos { position: absolute; left: 2.4cqw; right: 2.4cqw; z-index: 11; display: flex; justify-content: space-between;
      font-family: var(--m-mono); font-size: max(1.35cqw, 1.05cqh); letter-spacing: 0.05em; text-transform: uppercase;
      white-space: nowrap; color: #fff; mix-blend-mode: difference; }
    .rotulos.alto { top: 1.8cqh; }
    .rotulos.base { bottom: 1.8cqh; }
  `,
  monta(palco, c, k) {
    const menor = Math.min(k.L, k.A);
    const fundos = c.fundos.map((f) => (f.foto
      ? k.el('div.fundo', {}, k.foto(f.foto))
      : k.el('div.fundo', { style: { background: f.cor } })));
    const cartoes = CARTOES.map((def) => {
      const largura = def.largura * menor;
      const altura = largura / def.proporcao;
      const no = k.el('div.cartao', { style: { width: `${largura}px`, height: `${altura}px` } }, k.foto(c.cartoes[def.chave]));
      return { ...def, no, folgaX: k.L - largura, folgaY: k.A - altura };
    });
    const rotulos = (classe) => k.el(`div.rotulos.${classe}`, {}, c.rotulos.map((r) => k.el('span', { texto: r })));
    const logos = { branco: k.logo('marca', 'branco'), preto: k.logo('marca', 'preto') };
    const placa = k.el('div.placa');
    palco.append(...fundos, ...cartoes.map((x) => x.no), k.el('div.marca', {}, placa, logos.branco, logos.preto), rotulos('alto'), rotulos('base'));
    // o logo é preto sobre o fundo branco e branco sobre o resto
    const claro = (n) => c.fundos[n % c.fundos.length].cor === '#fff';
    const pintaLogo = (n) => [[logos.preto, { autoAlpha: claro(n) ? 1 : 0 }], [placa, { autoAlpha: claro(n) ? 1 : 0 }], [logos.branco, { autoAlpha: claro(n) ? 0 : 1 }]];

    const tl = k.tl();
    k.gsap.set(fundos, { autoAlpha: (i) => (i === 0 ? 1 : 0) });
    pintaLogo(0).forEach(([logo, estado]) => k.gsap.set(logo, estado));
    cartoes.forEach((cartao) => {
      const eixos = { x: percurso(BATIDAS[cartao.chave].x), y: percurso(BATIDAS[cartao.chave].y) };
      const folga = { x: cartao.folgaX, y: cartao.folgaY };
      k.gsap.set(cartao.no, { x: eixos.x[0][1] * folga.x, y: eixos.y[0][1] * folga.y });
      // velocidade constante entre paredes: cada trecho é linear, sem freada
      Object.entries(eixos).forEach(([eixo, pontos]) => {
        pontos.slice(1).forEach(([instante, fracao], i) => {
          const [antes, fracaoAntes] = pontos[i];
          tl.fromTo(cartao.no, { [eixo]: fracaoAntes * folga[eixo] },
            { [eixo]: fracao * folga[eixo], duration: instante - antes, ease: 'none', immediateRender: false }, antes);
        });
      });
    });
    // cada batida troca o fundo em corte seco
    TROCAS.forEach((instante, i) => {
      tl.set(fundos[i % fundos.length], { autoAlpha: 0 }, instante);
      tl.set(fundos[(i + 1) % fundos.length], { autoAlpha: 1 }, instante);
      pintaLogo(i + 1).forEach(([logo, estado]) => tl.set(logo, estado, instante));
    });
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
