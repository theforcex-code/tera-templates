// Placa: um destino da casa em letra gigante e fina, com a seta logo abaixo fazendo as vezes do travessão
// do cartaz; fotos coladas por cima e por baixo das letras, um vidro fosco sobre uma delas e rótulos miúdos
// em cima e embaixo. O único movimento é o quadrado de luz atrás das primeiras letras, que respira devagar
// entre duas fotos desfocadas (do rosa ao vermelho e de volta).
// Referência: savee-tile-7-big-type (4,96 s: rosa → vermelho em 0–0,9, segura até 2,2, volta a rosado
// em 2,9, oscila até 3,9 e fecha rosa em 4,4). Aqui o respiro toca duas vezes para fechar o laço em 9,92 s.

import { MARCA, SINAIS } from '../conteudo.js';

const RESPIRO = 4.96;
const RESPIROS = 2;
const DURACAO = RESPIRO * RESPIROS;
const ALTURA_DA_MAIUSCULA = 0.16; // em fração da altura do cartaz 4:5
const LINHA_DE_BASE = [0.41, 0.64]; // linhas de base das duas linhas, em fração da altura do cartaz
const GIRO_DA_SETA = { '→': 0, '←': 180, '↑': -90, '↓': 90 };

// posições do vídeo, em fração do cartaz 4:5 (x0, x1, y0, y1)
const LUGARES = {
  luz: [0.06, 0.44, 0.05, 0.35],
  azul: [0.17, 0.37, 0.38, 0.59],
  retrato: [0.61, 0.98, 0.29, 0.67],
  casa: [0.01, 0.27, 0.67, 0.93],
  cadeira: [0.61, 0.82, 0.78, 0.96],
};

// a cor do quadrado: quanto da foto vermelha aparece sobre a rosa, ao longo de um respiro
const CURVA_DA_LUZ = [
  [0, 0.9, 1], // rosa → vermelho
  [2.2, 0.7, 0.45], // volta a rosado
  [2.9, 0.5, 0.7], // oscila
  [3.4, 0.5, 0.4],
  [3.9, 0.5, 0], // fecha rosa e segura
];

export default {
  id: '7-big-type',
  nome: 'Saída',
  origem: 'savee-tile-7-big-type',
  familia: 'tipografia',
  usos: ['sinalizacao', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    destino: SINAIS[5].destino,
    seta: SINAIS[5].seta,
    // o logo vai no canto de cima à direita: à esquerda ele encostava (4:5) ou pousava (16:9) no quadrado de luz
    topo: ['Subsolo', MARCA.conceito, MARCA.nome],
    base: [MARCA.lugar, MARCA.endereco, MARCA.perfil],
    fotosDaLuz: ['plasma__macro-fluido-perlaceo', 'arquitetura__fita-digital-escadaria'],
    fotos: ['arquitetura__rio-digital-arquitetura', 'materia-luz__limiar-de-luz', 'arquitetura__casarao-ambar', 'mata__botanica-iridescente'],
  },
  css: `
    background: #000;
    .peca { position: absolute; overflow: hidden; border-radius: 1.4cqmin; }
    .luz { z-index: 1; }
    .luz img { position: absolute; inset: 0; filter: blur(3cqmin) saturate(1.5) brightness(1.3); }
    .luz .rosa { transform-origin: 12% 45%; scale: 2.6; }
    .luz .vermelha { transform-origin: 14% 68%; scale: 3; }
    .linha { position: absolute; z-index: 4; white-space: nowrap; color: #fff; font-family: var(--m-titulo); font-weight: 500;
      line-height: 1; letter-spacing: -0.035em; }
    .seta { position: absolute; z-index: 4; overflow: visible; }
    .por-cima { z-index: 3; }
    .por-baixo { z-index: 1; }
    .vidro { position: absolute; left: 0; right: 0; bottom: 0; height: 50%; background: rgba(255, 255, 255, 0.12);
      backdrop-filter: blur(2cqmin); }
    .rotulos { position: absolute; left: 0; right: 0; z-index: 5; font-family: var(--m-mono); font-size: max(1.6cqw, 1.2cqh);
      letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; color: #fff; }
    .rotulos span { position: absolute; top: 0; }
    .rotulos.topo { top: 2.4cqh; }
    .rotulos.base { bottom: 2.4cqh; height: 1em; }
    .rotulos .rotulo-logo { position: absolute; top: 0; height: max(2.6cqh, 2cqw); }
    .rotulos.base .rotulo-logo { top: auto; bottom: 0; }
  `,
  monta(palco, c, k) {
    // o cartaz 4:5 cabe no quadro; no deitado ele encosta à esquerda e a seta corre até a borda direita
    const largura = Math.min(k.L, 0.8 * k.A);
    const altura = 1.25 * largura;
    const x0 = k.paisagem ? 0 : (k.L - largura) / 2;
    const y0 = (k.A - altura) / 2;
    const px = (f) => x0 + f * largura;
    const py = (f) => y0 + f * altura;

    // medidas da letra: altura da maiúscula, linha de base e haste, para a seta ter o mesmo traço
    const familia = getComputedStyle(palco).getPropertyValue('--m-titulo').trim() || 'sans-serif';
    const regua = document.createElement('canvas').getContext('2d');
    regua.font = `500 100px ${familia}`;
    const destino = String(c.destino); // caixa de frase: a voz da marca (ajuste de 22/11/2026)
    const h = regua.measureText('H');
    const i = regua.measureText('I');
    const maiuscula = h.actualBoundingBoxAscent / 100;
    const base = (1 - (h.fontBoundingBoxAscent + h.fontBoundingBoxDescent) / 100) / 2 + h.fontBoundingBoxAscent / 100;
    const haste = (i.actualBoundingBoxRight + i.actualBoundingBoxLeft) / 100;
    const larguraDaPalavra = regua.measureText(destino).width / 100 - 0.04 * destino.length;
    const corpo = Math.min((0.7 * ALTURA_DA_MAIUSCULA * altura) / maiuscula, (0.62 * largura) / larguraDaPalavra);
    const alturaDaMaiuscula = maiuscula * corpo;

    const peca = (lugar, classe, ...filhos) => {
      const [a, b, c0, c1] = LUGARES[lugar];
      return k.el(`div.peca.${classe}`, { style: { left: `${px(a)}px`, top: `${py(c0)}px`, width: `${px(b) - px(a)}px`, height: `${py(c1) - py(c0)}px` } }, ...filhos);
    };

    // 1 · o quadrado de luz: duas fotos desfocadas, a de cima entra e sai
    const [rosa, vermelha] = [c.fotosDaLuz].flat();
    const fotoVermelha = k.foto(vermelha ?? rosa, { class: 'vermelha' });
    const luz = peca('luz', 'luz', k.foto(rosa, { class: 'rosa' }), fotoVermelha);

    // 2 · o destino e a seta
    const linha = k.el('div.linha', { texto: destino, style: { fontSize: `${corpo}px`, left: `${x0 - 0.01 * corpo}px`, top: `${py(LINHA_DE_BASE[0]) - base * corpo}px` } });
    const giro = GIRO_DA_SETA[c.seta] ?? 0;
    const deitada = giro === 0 || giro === 180;
    const inicio = x0 + 0.01 * largura;
    const fim = k.paisagem ? k.L - 0.04 * k.L : px(0.57);
    const comprimento = deitada ? fim - inicio : alturaDaMaiuscula;
    const seta = desenhaSeta(comprimento, alturaDaMaiuscula, haste * corpo);
    Object.assign(seta.style, {
      left: `${inicio}px`, top: `${py(LINHA_DE_BASE[1]) - alturaDaMaiuscula}px`, width: `${comprimento}px`, height: `${alturaDaMaiuscula}px`,
      transform: `rotate(${giro}deg)`,
    });

    // 3 · fotos por cima e por baixo, vidro fosco na metade de baixo da azul. O retrato, que no vídeo cobre a
    // última letra, aqui fica por baixo: numa placa o destino tem de ser lido inteiro.
    const [azul, retrato, casa, cadeira] = [c.fotos].flat();
    const pecas = [
      peca('azul', 'por-cima', k.foto(azul), k.el('div.vidro')),
      peca('retrato', 'por-baixo', k.foto(retrato ?? azul)),
      peca('casa', 'por-baixo', k.foto(casa ?? azul)),
      peca('cadeira', 'por-baixo', k.foto(cadeira ?? azul)),
    ];

    // 4 · rótulos miúdos: três em cima, três embaixo
    const rotulos = (classe, textos, xs) => k.el(`div.rotulos.${classe}`, {}, [textos].flat().slice(0, 3).map((t, n) => {
      const ancora = n === 2 ? { right: `${0.03 * k.L}px` } : { left: `${xs[n] * k.L}px` };
      const style = { ...ancora, translate: n === 1 ? '-50% 0' : '0 0' };
      // o nome da casa nunca vai digitado: no lugar dele entra o logo em linha
      return /^t[ée]ra( bradesco)?$/i.test(String(t).trim())
        ? k.logo('linha', 'branco', { class: 'm-logo rotulo-logo', style }) : k.el('span', { texto: t, style });
    }));
    palco.append(luz, linha, seta, ...pecas, rotulos('topo', c.topo, [0.03, 0.55]), rotulos('base', c.base, [0.03, 0.45]));

    const tl = k.tl();
    k.gsap.set(fotoVermelha, { opacity: 0 });
    for (let r = 0; r < RESPIROS; r += 1) {
      CURVA_DA_LUZ.forEach(([quando, duracao, valor]) => {
        tl.to(fotoVermelha, { opacity: valor, duration: duracao, ease: 'sine.inOut' }, r * RESPIRO + quando);
      });
    }
    tl.to({}, { duration: 0 }, DURACAO);
    return tl;
  },
};

// seta apontando para a direita, do tamanho dado, com o traço da letra
function desenhaSeta(comprimento, altura, traco) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'seta');
  svg.setAttribute('viewBox', `0 0 ${comprimento.toFixed(1)} ${altura.toFixed(1)}`);
  const ponta = comprimento - traco * 0.75;
  const aba = Math.min(0.5 * altura, 0.5 * comprimento);
  const caminho = document.createElementNS(NS, 'path');
  caminho.setAttribute('d', `M0 ${altura / 2} H${ponta} M${ponta - aba} ${traco / 2 + 0.04 * altura} L${ponta} ${altura / 2} L${ponta - aba} ${altura - traco / 2 - 0.04 * altura}`);
  caminho.setAttribute('fill', 'none');
  caminho.setAttribute('stroke', '#fff');
  caminho.setAttribute('stroke-width', traco.toFixed(2));
  caminho.setAttribute('stroke-linejoin', 'miter');
  svg.append(caminho);
  return svg;
}
