// Sanfona de placas: uma coluna de placas de sinalização (destino, janela com foto, seta) sobe uma linha por
// batida, num salto curtíssimo com borrão. As linhas alternam aberta e fechada: na aberta a janela da foto se
// alarga entre o destino e a seta, empurrando os dois para fora; na fechada a foto vira um filete.
// Referência: savee-tile-stretch (pares "S [foto] S" saltando a cada ~0,45 s, 9,96 s); aqui 24 saltos iguais
// no mesmo laço de 9,96 s, para as seis placas fecharem a volta.

import { MARCA, SINAIS } from '../conteudo.js';

const DURACAO_DO_LACO = 9.96;
const SALTOS = 24;                                   // múltiplo das seis placas: o laço fecha no mesmo arranjo
const BATIDA = DURACAO_DO_LACO / SALTOS;             // 0,415 s
const PRIMEIRO_SALTO = 0.16;
const SALTO = { duracao: 0.12, borrao: 0.012 };      // borrão máximo em alturas do palco
const ABRE = { atraso: 0.13, duracao: 0.25 };        // a janela muda de largura logo depois do salto (power3.out)
const LINHAS = 12;                                   // linhas no palco, recicladas (duas voltas das seis placas)
// medidas em corpos da letra (passo, janela, vão) ou em larguras do palco (filete, larga, útil, máximo)
const MEDIDA = { ensaio: 100, passo: 2.5, janela: 1.75, vao: 0.25, filete: 0.02, larga: [0.22, 0.62], util: 0.92, maximo: 0.12, linhas: 3.6, alongada: 3 };

export default {
  id: 'stretch',
  nome: 'Sanfona de placas',
  origem: 'savee-tile-stretch',
  familia: 'tipografia',
  usos: ['sinalizacao', 'midia-interna'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: {
    // uma foto por destino, na mesma ordem das placas
    placas: [
      { ...SINAIS[0], foto: 'comunhao-banco-2' },
      { ...SINAIS[1], foto: 'materia-luz__vao-das-portas' },
      { ...SINAIS[2], foto: 'arquitetura__casarao-ambar' },
      { ...SINAIS[3], foto: 'materia-luz__patrimonio-cru' },
      { ...SINAIS[4], foto: 'materia-luz__limiar-de-luz' },
      { ...SINAIS[5], foto: 'arquitetura__fita-digital-escadaria' },
    ],
    cantos: [MARCA.nome, MARCA.lugar],
  },
  css: `
    background: #fff;
    color: #000;
    .coluna { position: absolute; inset: 0; clip-path: inset(9cqmin 0 9cqmin 0); }   /* faixas livres para os cantos e o logo */
    .linha { position: absolute; left: 0; right: 0; display: flex; align-items: center; justify-content: center; gap: var(--vao);
      font-family: var(--m-titulo); font-weight: 500; font-size: var(--corpo); letter-spacing: -0.02em; line-height: 1; white-space: nowrap; }
    .janela { position: relative; flex: none; height: var(--janela); overflow: hidden; border-radius: 1.4cqmin; background: #1a1a1a; }
    .janela img { position: absolute; inset: 0; }
    .m-canto { color: #000; mix-blend-mode: normal; }   /* no branco o rótulo e o logo vão em preto */
  `,
  monta(palco, c, k) {
    const placas = c.placas;
    const total = placas.length;
    const linhas = Array.from({ length: LINHAS }, (_, j) => {
      const placa = placas[j % total];
      const destino = k.el('span.destino', { texto: placa.destino });
      const seta = k.el('span.seta', { texto: placa.seta });
      const janela = k.el('div.janela', {}, k.foto(placa.foto));
      return { no: k.el('div.linha', {}, destino, janela, seta), janela, destino, seta };
    });
    const coluna = k.el('div.coluna', { vars: { corpo: `${MEDIDA.ensaio}px` } }, linhas.map((l) => l.no));
    palco.append(coluna, k.cantos(c.cantos));

    // mede o texto de cada placa num corpo de ensaio (as fontes já chegaram) e acha o maior corpo que cabe:
    // destino + seta + janela aberta mínima na largura, e pelo menos 3,6 linhas na altura
    const textoDe = linhas.map((l) => (l.destino.offsetWidth + l.seta.offsetWidth) / MEDIDA.ensaio + 2 * MEDIDA.vao);
    const util = MEDIDA.util * k.L;
    const corpo = Math.min((util - MEDIDA.larga[0] * k.L) / Math.max(...textoDe), k.A / (MEDIDA.passo * MEDIDA.linhas), MEDIDA.maximo * k.L);
    const passo = MEDIDA.passo * corpo;
    const filete = MEDIDA.filete * k.L;
    // cada placa abre a janela até encher a largura útil (o destino e a seta vão para as bordas), sem passar de 3:1
    const tetoDaJanela = Math.min(MEDIDA.larga[1] * k.L, MEDIDA.alongada * MEDIDA.janela * corpo);
    const larga = textoDe.map((t) => Math.min(tetoDaJanela, Math.max(MEDIDA.larga[0] * k.L, util - t * corpo)));
    coluna.style.setProperty('--corpo', `${corpo}px`);
    coluna.style.setProperty('--janela', `${MEDIDA.janela * corpo}px`);
    coluna.style.setProperty('--vao', `${MEDIDA.vao * corpo}px`);
    linhas.forEach(({ no }) => { no.style.top = `${-passo / 2}px`; no.style.height = `${passo}px`; });

    const salto = k.gsap.parseEase('power4.inOut');
    const abre = k.gsap.parseEase('power3.out');
    const limita = (x) => Math.min(1, Math.max(0, x));
    // tudo sai do relógio: o salto k leva a linha k ao centro e a k+1 para o lugar dela; o laço é periódico
    const relogio = { t: 0 };
    const atualiza = () => {
      const n = Math.floor((relogio.t - PRIMEIRO_SALTO) / BATIDA);
      const desde = relogio.t - (PRIMEIRO_SALTO + n * BATIDA);
      const andou = limita(desde / SALTO.duracao);
      const rolou = n + salto(andou);                         // linhas que já passaram pelo centro
      const virou = abre(limita((desde - ABRE.atraso) / ABRE.duracao));
      coluna.style.filter = andou > 0 && andou < 1 ? `blur(${(Math.sin(Math.PI * andou) * SALTO.borrao * k.A).toFixed(2)}px)` : 'none';
      linhas.forEach(({ no, janela }, j) => {
        const aberta = larga[j];
        // linha virtual mais perto do centro para este elemento (as 12 se revezam)
        const v = j + LINHAS * Math.round((rolou - j) / LINHAS);
        no.style.transform = `translateY(${(k.A / 2 + (v - rolou) * passo).toFixed(2)}px)`;
        const antesAberta = (((v - n) % 2) + 2) % 2 === 0;    // aberta = distância par até a linha do centro
        const de = antesAberta ? aberta : filete;
        const para = antesAberta ? filete : aberta;
        janela.style.width = `${(de + (para - de) * virou).toFixed(2)}px`;
      });
    };
    atualiza();

    const tl = k.tl();
    tl.fromTo(relogio, { t: 0 }, { t: DURACAO_DO_LACO, duration: DURACAO_DO_LACO, ease: 'none', immediateRender: false }, 0);
    tl.eventCallback('onUpdate', atualiza);
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
