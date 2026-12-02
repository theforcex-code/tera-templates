// Programação em perspectiva: a semana da casa em lista (dias com a hora miúda, e o lugar na última linha)
// entra em perspectiva com a câmera orbitando; a cada corte seco um cartão-foto girado em Y acende um dia,
// com o que acontece em legenda, enquanto a lista fica apagada ao fundo. Depois de oito cartões a lista
// volta a ficar plana e acende linha a linha. Onde o lugar é o nome da casa, entra o logo oficial (some com os cartões).
// Referência: savee-tile-14-perspective-movement (ciclo de 4,07 s, duas vezes).

import { CANTOS, MARCA, PROGRAMA } from '../conteudo.js';

const CICLO = 4.07;
const CICLOS = 2;
const DURACAO_DO_LACO = CICLO * CICLOS;
const ENTRADA = { inicio: 0.45, duracao: 0.21, giro: -10, ease: 'power2.in' };
// órbita da lista entre os cortes: [instante, giro em Y], linear de um ponto ao outro
const ORBITA = [[0.66, -10], [1.54, -20], [2.58, 30], [3.57, 38]];
const VOLTA = { inicio: 3.57, giro: 15, duracao: 0.45, ease: 'power2.out' };
const ACENDE = { inicio: 3.60, duracao: 0.30, cada: 0.04, ease: 'power1.inOut' };
const APAGADA = 1;                    // ajuste de 22/11/2026: nenhuma linha fica translúcida; todas em branco pleno
const FIM_DOS_CARTOES = 3.57;
// cartões, nos tempos do vídeo: item da lista, foto, caixa [esq, topo, larg, alt] e rótulo [esq, topo] em % do palco,
// giro em Y no começo e no fim do cartão (a câmera nunca para)
const CARTOES = [
  { t: 0.66, item: 0, foto: 0, caixa: [42, 9, 40, 62], rotulo: [8, 16], giro: [24, 30] },
  { t: 0.91, item: 1, foto: 1, caixa: [16, 12, 42, 76], rotulo: [10, 40], giro: [-44, -38] },
  { t: 1.20, item: 2, foto: 2, caixa: [6, -4, 84, 108], rotulo: [40, 58], giro: [-18, -12] },
  { t: 1.54, item: 3, foto: 3, caixa: [14, 30, 62, 38], rotulo: [3, 58], giro: [-30, 30] },
  { t: 2.58, item: 'sala', foto: 4, caixa: [44, 6, 34, 96], rotulo: [48, 46], giro: [-46, -40] },
  { t: 2.99, item: 'casa', foto: 5, caixa: [48, 18, 30, 66], rotulo: [58, 70], giro: [-40, -36] },
  { t: 3.19, item: 1, foto: 1, caixa: [24, 14, 34, 72], rotulo: [18, 40], giro: [-26, -22] },
  { t: 3.32, item: 0, foto: 0, caixa: [42, 14, 36, 66], rotulo: [14, 12], giro: [8, 14], cresce: 1.3 },
];
const ALINHAMENTOS = ['esq', 'esq', 'dir', 'dir'];
const ENTRELINHA = 0.125;             // em fração da altura
const RESPIRO_DO_LOGO = 0.3;          // a linha do logo desce um pouco para o acento não encostar na linha de cima (em corpos)

/** O nome da casa nunca vai digitado como protagonista: vira o logo oficial. */
const ehNomeDaCasa = (texto) => /^t[ée]ra( bradesco)?$/i.test(String(texto).trim());

export default {
  id: '14-perspective-movement',
  nome: 'Programação em perspectiva',
  origem: 'savee-tile-14-perspective-movement',
  familia: 'lista e índice',
  usos: ['midia-interna', 'interface'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    programa: PROGRAMA,
    onde: PROGRAMA[0].onde,
    endereco: MARCA.endereco,
    cidade: MARCA.cidade,
    fotos: ['plasma__macro-fluido-perlaceo', 'arquitetura__casarao-ambar', 'plasma__tubos-organicos-mata',
      'materia-luz__vigas-contra-rocha', 'arquitetura__fita-digital-escadaria', 'sacralidade-2'],
    cantos: CANTOS,
  },
  css: `
    background: #000;
    .cena { position: absolute; inset: 0; overflow: hidden; }
    .pivo, .orbita, .lista, .plano { position: absolute; inset: 0; transform-style: preserve-3d; }
    .linha { position: absolute; left: var(--margem); right: var(--margem); display: flex; align-items: flex-start; gap: 1.2cqmin; color: #fff; }
    .linha.dir { justify-content: flex-end; }
    .linha.partida { justify-content: space-between; }
    .dia, .rotulo .palavra { font-family: var(--m-titulo); font-weight: 500; font-size: var(--corpo);
      line-height: 0.8; letter-spacing: -0.02em; white-space: nowrap; }
    .hora, .legenda { font-family: var(--m-mono); font-size: max(1.6cqw, 1.25cqh); letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; }
    .hora { padding-top: 0.2cqh; }
    .foto { position: absolute; overflow: hidden; border-radius: 1.6cqmin; background: #0b0b0b; }
    .rotulo { position: absolute; display: flex; flex-direction: column; gap: 1.4cqmin; color: #fff; transform-origin: 0 0; }
    .logo-dia { display: block; line-height: 0; }
    .logo-dia .m-logo { display: block; height: calc(var(--corpo) * 0.92); width: auto; margin-top: calc(var(--corpo) * -0.24); }
    .rotulo .logo-dia { margin-bottom: calc(var(--corpo) * 0.55); }
  `,
  monta(palco, c, k) {
    const { gsap } = k;
    const programa = [c.programa].flat().filter(Boolean);
    const fotos = [c.fotos].flat();
    const partesDoLugar = String(c.onde || '').split(' ');
    const lugar = [partesDoLugar[0] || '', partesDoLugar.slice(1).join(' ')];
    const grande = (classe, texto) => (ehNomeDaCasa(texto)
      ? k.el(`span.${classe}.logo-dia`, {}, k.logo('marca', 'branco'))
      : k.el(`span.${classe}`, { texto }));
    const item = (i) => {
      const p = programa[i % programa.length] || { quando: '', o_que: '' };
      const [dia, hora = ''] = String(p.quando).split('·').map((s) => s.trim());
      return { dia, hora, legenda: [hora, p.o_que].filter(Boolean).join(' · ') };
    };
    const conteudoDoCartao = (id) => {
      if (id === 'sala') return { palavra: lugar[0], legenda: c.endereco };
      if (id === 'casa') {
        // os cartões giram em perspectiva e o logo oficial não pode aparecer inclinado: no cartão entra a cidade
        const nome = lugar[1] || lugar[0];
        return ehNomeDaCasa(nome) ? { palavra: c.cidade, legenda: MARCA.lugar } : { palavra: nome, legenda: c.cidade };
      }
      const { dia, legenda } = item(id);
      return { palavra: dia, legenda };
    };

    // lista: quatro dias com a hora miúda (a hora fica do lado de dentro) e o lugar partido na última linha
    const linhas = ALINHAMENTOS.map((lado, i) => {
      const { dia, hora } = item(i);
      const partes = [k.el('span.dia', { texto: dia }), k.el('span.hora', { texto: hora })];
      return k.el(`div.linha.${lado}`, {}, lado === 'dir' ? partes.reverse() : partes);
    });
    linhas.push(k.el('div.linha.partida', {}, lugar.map((t) => grande('dia', t))));
    const temLogo = lugar.some(ehNomeDaCasa);
    // o que apaga e acende, linha a linha: o texto fica translúcido; o logo não fica cinza, some e volta inteiro
    const pecas = linhas.flatMap((linha, i) => [...linha.children].map((e) => ({ e, i })));
    const alvosDoAcende = pecas.map(({ e }) => e);
    const linhaDoTexto = new Map(pecas.map(({ e, i }) => [e, i]));
    const apagado = (_, alvo) => (alvo.classList.contains('logo-dia') ? 0 : APAGADA);
    const lista = k.el('div.lista', {}, linhas);
    const orbita = k.el('div.orbita', {}, lista);
    const pivo = k.el('div.pivo', {}, orbita);

    // em tela larga os cartões se juntam ao centro (o giro em Y amplia o que fica longe do eixo)
    const aperto = Math.min(1, (1.25 * k.A) / k.L);
    const junta = (x) => 50 + (x - 50) * aperto;
    const cartoes = CARTOES.map((original) => {
      const [l0, t, w0, h] = original.caixa;
      const cartao = { ...original, caixa: [junta(l0), t, w0 * aperto, h], rotulo: [junta(original.rotulo[0]), original.rotulo[1]] };
      const [l, , w] = cartao.caixa;
      const { palavra, legenda } = conteudoDoCartao(cartao.item);
      const rotulo = k.el('div.rotulo', { style: { left: `${cartao.rotulo[0]}%`, top: `${cartao.rotulo[1]}%` } },
        grande('palavra', palavra), k.el('span.legenda', { texto: legenda }));
      const foto = k.el('div.foto', { style: { left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%` } },
        k.foto(fotos[cartao.foto % fotos.length]));
      const plano = k.el('div.plano', {}, foto, rotulo);
      return { ...cartao, plano, rotulo };
    });

    const perspectiva = 0.9 * Math.sqrt(k.L * k.A);
    const cena = k.el('div.cena', { style: { perspective: `${perspectiva}px` } }, pivo, ...cartoes.map((p) => p.plano));
    palco.append(cena, k.cantos(c.cantos));

    // corpo: dia mais largo com a hora cabendo em 62 % da largura útil; entrelinha como no vídeo
    const margem = k.L * 0.04;
    const util = k.L - 2 * margem;
    const corpoDoVideo = k.A * 0.10;
    gsap.set(cena, { '--corpo': `${corpoDoVideo}px`, '--margem': `${margem}px` });
    const maisLarga = Math.max(...linhas.slice(0, 4).map((linha) => [...linha.children].reduce((s, e) => s + e.offsetWidth, 0)), 1);
    const corpo = corpoDoVideo * Math.min(1, (0.62 * util) / maisLarga);
    const passo = Math.min(k.A * ENTRELINHA, corpo * 1.45);
    gsap.set(cena, { '--corpo': `${corpo}px` });
    const descida = (i) => (i === 4 && temLogo ? RESPIRO_DO_LOGO * corpo : 0);
    linhas.forEach((linha, i) => gsap.set(linha, { top: k.A * 0.5 + (i - 2.5) * passo + (passo - corpo * 0.8) / 2 + descida(i) }));

    // órbita: a lista gira em torno de um ponto à frente dela, então desliza de lado enquanto vira
    const raio = 0.4 * k.L;
    gsap.set(pivo, { z: raio });
    gsap.set(lista, { z: -raio });
    gsap.set(orbita, { rotationY: 0 });
    gsap.set(linhas, { autoAlpha: 1 });
    gsap.set(alvosDoAcende, { autoAlpha: 1 });
    cartoes.forEach((p) => {
      const [l, t, w, h] = p.caixa;
      gsap.set(p.plano, { autoAlpha: 0, rotationY: p.giro[0], transformOrigin: `${l + w / 2}% ${t + h / 2}%` });
      gsap.set(p.rotulo, { scale: 1 });
    });

    const tl = k.tl();
    for (let n = 0; n < CICLOS; n += 1) {
      const t0 = n * CICLO;
      tl.to(orbita, { rotationY: ENTRADA.giro, duration: ENTRADA.duracao, ease: ENTRADA.ease }, t0 + ENTRADA.inicio);
      ORBITA.slice(1).forEach(([t, giro], i) => {
        const [antes] = ORBITA[i];
        tl.to(orbita, { rotationY: giro, duration: t - antes, ease: 'none' }, t0 + antes);
      });
      tl.set(alvosDoAcende, { autoAlpha: apagado }, t0 + CARTOES[0].t);

      // cartões em corte seco: cada um gira um pouco enquanto está na tela
      cartoes.forEach((p, i) => {
        const fim = i + 1 < cartoes.length ? cartoes[i + 1].t : FIM_DOS_CARTOES;
        tl.set(p.plano, { autoAlpha: 1, rotationY: p.giro[0] }, t0 + p.t);
        tl.to(p.plano, { rotationY: p.giro[1], duration: fim - p.t, ease: 'none' }, t0 + p.t);
        if (p.cresce) {
          tl.set(p.rotulo, { scale: 1 }, t0 + p.t);
          tl.to(p.rotulo, { scale: p.cresce, duration: fim - p.t, ease: 'power1.out' }, t0 + p.t);
        }
        tl.set(p.plano, { autoAlpha: 0 }, t0 + fim);
      });

      // volta: a lista corta de volta ainda girada, fica plana e acende linha a linha
      tl.set(orbita, { rotationY: VOLTA.giro }, t0 + VOLTA.inicio);
      tl.to(orbita, { rotationY: 0, duration: VOLTA.duracao, ease: VOLTA.ease }, t0 + VOLTA.inicio);
      tl.to(alvosDoAcende, { autoAlpha: 1, duration: ACENDE.duracao, ease: ACENDE.ease,
        stagger: (_, alvo) => (linhaDoTexto.get(alvo) ?? 0) * ACENDE.cada }, t0 + ACENDE.inicio);
    }
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
