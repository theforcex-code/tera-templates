// Esteira: fotos de tamanhos e alturas diferentes deslizam sem parar da direita para a esquerda, cada uma com
// o seu rótulo (aqui, a programação: nome, preço e o que leva), atrás de uma palavra fixa em modo diferença.
// As fotos novas nascem crescendo de um canto ou entram pela borda; de vez em quando uma muda de altura para
// abrir lugar à próxima (no fim, uma sobe enquanto a outra desce, cruzando). O logo fica no canto.
// Referência: savee-tile-19-horizontal-carousel (24,13 s com oito fotos; aqui 16 s com seis, na mesma velocidade).

import { CANTOS, GRADE, LIGACOES } from '../conteudo.js';

const DURACAO_DO_LACO = 16;
const VELOCIDADE = 0.175;                       // larguras de quadro 4:5 por segundo, como no vídeo
const VOLTA = VELOCIDADE * DURACAO_DO_LACO;     // comprimento da esteira: em 16 s cada foto volta ao lugar
const FOLGA = 0.01;
// fotos na esteira, na ordem em que passam: x do canto esquerdo no instante zero e largura (em larguras de
// quadro 4:5), altura/largura, topo (fração da altura) ao nascer ou entrar, como nasce e as mudanças de altura
const FOTOS_NA_ESTEIRA = [
  { x: 0.02, w: 0.26, razao: 1.25, topo: 0.10, nasce: { t: 12.0, dur: 0.5, origem: '100% 0%' }, rotulo: 'abaixo' },
  { x: 0.43, w: 0.52, razao: 0.95, topo: 0.13, muda: [{ t: 12.95, topo: 0.40, dur: 1.1, ease: 'power2.inOut' }], rotulo: 'acima' },
  { x: 0.86, w: 0.34, razao: 0.5, topo: 0.10, nasce: { t: 1.45, dur: 0.6, origem: '100% 0%' }, rotulo: 'abaixo' },
  { x: 1.28, w: 0.34, razao: 1.05, topo: 0.60, nasce: { t: 3.60, dur: 0.4, origem: '100% 100%' },
    muda: [{ t: 4.45, topo: 0.34, dur: 0.6, ease: 'power3.inOut' }], rotulo: 'acima' },
  { x: 1.70, w: 0.46, razao: 1.25, topo: 0.28, nasce: { t: 6.30, dur: 0.9, origem: '0% 0%' },
    muda: [{ t: 8.25, topo: 0.10, dur: 0.7, ease: 'power3.inOut' }], rotulo: 'abaixo' },
  { x: 2.22, w: 0.44, razao: 0.8, topo: 0.56, nasce: { t: 10.0, dur: 0.4, origem: '100% 100%' },
    muda: [{ t: 12.80, topo: 0.10, dur: 1.2, ease: 'power2.inOut' }], rotulo: 'abaixo' },
];
const LARGURA_DA_PALAVRA = 0.62;                // no máximo, em fração da largura do quadro
// nenhuma foto sobe acima do logo do canto mais o respiro (a altura do T): em tela larga o canto cresce com a largura
const ALTURA_DO_CANTO = (L, A) => Math.max(0.033 * L, 0.026 * A);
const PISO_DO_TOPO = (L, A) => 0.03 * Math.min(L, A) + 1.7 * ALTURA_DO_CANTO(L, A);
const CORPO_MAXIMO = 0.19;                      // em fração da altura

/** Põe x no intervalo [limite, limite + VOLTA): a foto que sai pela esquerda volta escondida pela direita. */
const naVolta = (x, limite) => limite + ((((x - limite) % VOLTA) + VOLTA) % VOLTA);

/** Estado da foto no instante zero: o mesmo do fim do laço, depois de tudo o que acontece com ela. */
function estadoDoFim(f, antes, saida) {
  const eventos = [
    { t: saida, muda: () => antes },
    ...(f.nasce ? [{ t: f.nasce.t, muda: (e) => ({ ...e, s: 1 }) }] : []),
    ...(f.muda ?? []).map((m) => ({ t: m.t, muda: (e) => ({ ...e, topo: m.topo }) })),
  ].sort((a, b) => a.t - b.t);
  return eventos.reduce((estado, evento) => evento.muda(estado), antes);
}

export default {
  id: '19-horizontal-carousel',
  nome: 'Esteira',
  origem: 'savee-tile-19-horizontal-carousel',
  familia: 'carrossel',
  usos: ['programacao', 'midia-interna'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    palavra: LIGACOES[0],
    // [nome, o que leva, preço], na ordem das fotos da esteira
    itens: [GRADE[1].itens[1], GRADE[0].itens[0], GRADE[0].itens[1], GRADE[1].itens[0], GRADE[0].itens[2], GRADE[2].itens[0]],
    fotos: ['materia-luz__limiar-de-luz', 'materia-luz__vigas-contra-rocha', 'plasma__plasma-rocha-macro',
      'materia-luz__vao-das-portas', 'sacralidade-5', 'materia-luz__patrimonio-cru'],
    cantos: [CANTOS[0], 'Programação', CANTOS[2], CANTOS[3]],
  },
  css: `
    background: #fff;
    .item { position: absolute; left: 0; top: 0; }
    .item .foto { width: 100%; height: 100%; overflow: hidden; border-radius: 1.2cqmin; background: #e6e6e6; }
    .rotulo { position: absolute; left: 0; right: 0; display: flex; flex-direction: column; gap: 0.4em; color: #000;
      font-family: var(--m-mono); font-size: var(--rotulo); letter-spacing: 0.05em; line-height: 1.25; }
    .rotulo .leva { white-space: normal; }   /* o rótulo nunca passa da largura da foto: some junto com ela */
    .rotulo.abaixo { top: 100%; padding-top: 0.8em; }
    .rotulo.acima { bottom: 100%; padding-bottom: 0.8em; }
    .rotulo .nome { display: flex; justify-content: space-between; gap: 1.5em; text-transform: uppercase; white-space: nowrap; }
    .palavra { position: absolute; left: 0; right: 0; top: 57%; translate: 0 -50%; z-index: 10; text-align: center; color: #fff;
      mix-blend-mode: difference; pointer-events: none; font-family: var(--m-titulo); font-weight: 400;
      font-size: 100px; line-height: 0.8; letter-spacing: -0.03em; white-space: nowrap; }
    .m-cantos .m-canto { mix-blend-mode: normal; color: #000; }   /* no branco os rótulos e o logo do canto vão em preto */
  `,
  monta(palco, c, k) {
    const { gsap } = k;
    const fotos = [c.fotos].flat();
    const itens = [c.itens].flat().filter(Array.isArray);
    // a esteira é desenhada numa janela 4:5 de largura "lado", centrada; em tela larga aparece mais dela dos dois lados
    const lado = Math.min(k.L, k.A * 0.8);
    const margem = (k.L - lado) / 2 / lado;
    const deslocamento = (k.L - lado) / 2;

    const pecas = FOTOS_NA_ESTEIRA.map((f, i) => {
      const [nome = '', leva = '', preco = ''] = itens.length ? itens[i % itens.length] : [];
      const rotulo = k.el(`div.rotulo.${f.rotulo}`, {},
        k.el('span.nome', {}, k.el('span', { texto: nome }), k.el('span', { texto: preco })), k.el('span.leva', { texto: leva }));
      const no = k.el('div.item', {
        style: { width: `${f.w * lado}px`, height: `${f.w * f.razao * lado}px`, transformOrigin: f.nasce?.origem ?? '0% 0%', zIndex: String(i + 1) },
        vars: { rotulo: `${(0.019 * lado).toFixed(2)}px` },
      }, k.el('div.foto', {}, k.foto(fotos[i % fotos.length])), rotulo);
      // a foto some (volta ao estado de antes de nascer ou de entrar) logo depois de sair pela esquerda
      const limite = -margem - f.w - FOLGA;
      const saida = Math.min(DURACAO_DO_LACO - FOLGA, Math.max(FOLGA, (naVolta(f.x, limite) + f.w + margem) / VELOCIDADE + 0.02));
      const antes = { s: f.nasce ? 0 : 1, topo: f.topo };
      return { f, no, limite, saida, antes, estado: { ...estadoDoFim(f, antes, saida) } };
    });

    const texto = k.el('span', { texto: c.palavra });
    const palavra = k.el('div.palavra', {}, texto);
    palco.append(...pecas.map((p) => p.no), palavra, k.cantos(c.cantos));
    const corpo = Math.min((100 * LARGURA_DA_PALAVRA * k.L) / (texto.offsetWidth || k.L), CORPO_MAXIMO * k.A);
    gsap.set(palavra, { fontSize: corpo });

    const esteira = { t: 0 };
    const piso = PISO_DO_TOPO(k.L, k.A);
    const aplica = () => {
      pecas.forEach(({ f, no, limite, estado }) => {
        const x = deslocamento + naVolta(f.x - VELOCIDADE * esteira.t, limite) * lado;
        const y = Math.max(estado.topo * k.A, piso);
        no.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${estado.s})`;
        no.style.visibility = estado.s > 0 ? 'visible' : 'hidden';
      });
    };
    aplica();

    const tl = k.tl();
    tl.to(esteira, { t: DURACAO_DO_LACO, duration: DURACAO_DO_LACO, ease: 'none' }, 0);
    pecas.forEach(({ f, saida, antes, estado }) => {
      tl.set(estado, { ...antes }, saida);
      if (f.nasce) tl.fromTo(estado, { s: 0.02 }, { s: 1, duration: f.nasce.dur, ease: 'expo.inOut', immediateRender: false }, f.nasce.t);
      (f.muda ?? []).reduce((de, m) => {
        tl.fromTo(estado, { topo: de }, { topo: m.topo, duration: m.dur, ease: m.ease, immediateRender: false }, m.t);
        return m.topo;
      }, f.topo);
    });
    tl.eventCallback('onUpdate', aplica);
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
