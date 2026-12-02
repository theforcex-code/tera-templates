// Lista: a programação como lista-tabela (sessão | formato | hora) cobrindo a tela, com uma linha acesa
// (barra branca, letra preta) que desce uma linha por vez. A cada passo a foto da linha acesa aparece num painel
// atrás da lista, por corte seco, em ritmo irregular: pausas longas, uma rajada rápida no meio, pausa no fim.
// Referência: savee-tile-list (27 passos em 20,6 s sobre ~42 linhas; aqui 10 linhas, os 9 primeiros passos, 10 s).

import { GRADE } from '../conteudo.js';

// instantes dos passos no vídeo (s): pausas longas, um passo quase duplo, a rajada a partir de 8,38 e pausas de novo
const PASSOS_DO_VIDEO = [1.04, 1.5, 2.0, 3.0, 4.83, 4.92, 6.29, 8.38, 8.54, 8.71, 8.83, 9.0, 9.17, 9.29, 9.42, 9.63, 11.25, 12.0, 13.17, 14.42];
const ESPERA_NO_FIM = 1.46;
const LACO_MINIMO = 6;

/** Instantes de cada passo para `n` linhas (uma linha acesa por passo, até a lista acabar) e a duração do laço. */
function instantes(n) {
  const tempos = [0, ...PASSOS_DO_VIDEO.slice(0, Math.max(0, n - 1))];
  return { tempos, duracao: Math.max(LACO_MINIMO, tempos[tempos.length - 1] + ESPERA_NO_FIM) };
}

export default {
  id: 'list',
  nome: 'Lista',
  origem: 'savee-tile-list',
  familia: 'lista e índice',
  usos: ['programacao', 'interface'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    colunas: ['Sessão', 'Formato', 'Hora'],
    grade: GRADE,
    // uma foto por linha: o grupo e cada item, na ordem do programa
    fotos: ['plasma__macro-fluido-perlaceo', 'materia-luz__vigas-contra-rocha', 'sacralidade-1', 'granular__subsolo-vagalumes',
      'mata__botanica-iridescente', 'materia-luz__vao-das-portas', 'materia-luz__limiar-de-luz',
      'comunhao-banco-2', 'materia-luz__patrimonio-cru', 'ineditismo-banco-2'],
  },
  css: `
    background: #000;
    --passo: min(7.4cqh, 9.25cqw);
    .painel { position: absolute; left: 15%; right: 15%; top: 15%; bottom: 0; border-radius: 2.4cqmin 2.4cqmin 0 0; overflow: hidden; background: #111; }
    .painel .foto { position: absolute; inset: 0; }
    .painel::after { content: ''; position: absolute; inset: 0; background: #000; opacity: 0.38; }
    .lista { position: absolute; left: 3cqw; right: 3cqw; top: calc(50cqh - var(--passo) * 4.6); z-index: 2; }
    .cabecalho, .linha { display: grid; grid-template-columns: 36% 1fr 9%; align-items: center; column-gap: 2cqw; padding: 0 2.2cqw; }
    .cabecalho { position: absolute; left: 0; right: 0; bottom: calc(100% + var(--passo) * 0.25); font-family: var(--m-mono);
      font-size: calc(var(--passo) * 0.24); letter-spacing: 0.1em; text-transform: uppercase; color: #fff; }
    .linha { --ativa: 0; height: var(--passo); border-radius: 0.9cqmin; white-space: nowrap; overflow: hidden;
      background: rgb(255 255 255 / var(--ativa));
      color: rgb(calc(255 - 255 * var(--ativa)) calc(255 - 255 * var(--ativa)) calc(255 - 255 * var(--ativa))); }
    .nome { font-family: var(--m-titulo); font-weight: 500; font-size: calc(var(--passo) * 0.3); letter-spacing: -0.01em; }
    .composicao { font-family: var(--m-texto); font-size: calc(var(--passo) * 0.28); overflow: hidden; text-overflow: ellipsis; }
    .preco, .cabecalho span:last-child { text-align: right; }
    .preco { font-family: var(--m-mono); font-size: calc(var(--passo) * 0.28); }
    .assinatura { position: absolute; right: 3cqw; bottom: 3cqmin; z-index: 3; }
    .assinatura img { display: block; width: auto; height: 2.4cqmin; }
    .grupo .nome { font-family: var(--m-mono); font-weight: 400; font-size: calc(var(--passo) * 0.26); letter-spacing: 0.14em; }
  `,
  monta(palco, c, k) {
    const g = k.gsap;
    // linhas: cada grupo abre com o nome dele e segue com os itens
    const dados = [c.grade].flat().flatMap((grupo) => [
      { grupo: true, nome: grupo.grupo },
      ...[grupo.itens].flat().map(([nome, composicao, preco]) => ({ nome, composicao, preco })),
    ]);
    const fotos = [c.fotos].flat();
    const linhas = dados.map((d) => k.el(`div.linha${d.grupo ? '.grupo' : ''}`, {},
      k.el('span.nome', { texto: d.nome }),
      k.el('span.composicao', { texto: d.composicao ?? '' }),
      k.el('span.preco', { texto: d.preco ?? '' })));
    const camadas = dados.map((_, i) => k.el('div.foto', {}, k.foto(fotos[i % fotos.length])));
    const cabecalho = k.el('div.cabecalho', {}, [c.colunas].flat().slice(0, 3).map((t) => k.el('span', { texto: t })));
    palco.append(k.el('div.painel', {}, camadas), k.el('div.lista', {}, cabecalho, linhas), k.el('div.assinatura', {}, k.logo('marca', 'branco')));

    const { tempos, duracao } = instantes(linhas.length);
    // instante zero: a primeira linha acesa e a foto dela no painel
    g.set(linhas, { '--ativa': 0 });
    g.set(linhas[0], { '--ativa': 1 });
    g.set(camadas, { autoAlpha: 0 });
    g.set(camadas[0], { autoAlpha: 1 });

    const tl = k.tl();
    tempos.forEach((t, i) => {
      if (i === 0) return;
      // corte seco: a linha de cima apaga, a de baixo acende e a foto troca no mesmo quadro
      tl.set(linhas[i - 1], { '--ativa': 0 }, t);
      tl.set(linhas[i], { '--ativa': 1 }, t);
      tl.set(camadas[i - 1], { autoAlpha: 0 }, t);
      tl.set(camadas[i], { autoAlpha: 1 }, t);
    });
    tl.to({}, { duration: 0 }, duracao);
    return tl;
  },
};
