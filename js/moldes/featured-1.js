// Destaque: capa fixa (título em quatro linhas e uma lista dupla no meio) sobre fotos de tela cheia que
// trocam a cada ~2 s. A foto nova sobe de baixo cobrindo a anterior, o item da lista correspondente acende
// e as linhas do título dão uma rolagem rápida dentro da máscara.
// Referência: savee-tile-featured-1 (1:1, 19,38 s, 10 fotos). Aqui 8 fotos em 15,5 s, com as trocas nos
// mesmos instantes do vídeo (1,1 / 3,1 / 5,1 / 7,0 / 9,0 / 10,6 / 12,9 / 14,7; a seguinte cai em 16,6, como lá).

import { MARCA } from '../conteudo.js';

const DURACAO_DO_LACO = 15.5;
const TROCAS = [1.1, 3.1, 5.1, 7.0, 9.0, 10.6, 12.9, 14.7];
const SUBIDA = 0.5; // a foto sobe em power2.inOut, centrada no instante da troca
const ROLAGEM = 0.25; // cada linha do título rola em power2.inOut
const ANTECIPACAO_DO_TITULO = 0.23; // o título começa a rolar antes de a foto chegar ao meio
const ORDEM_DAS_LINHAS = [2, 3, 0, 1]; // primeiro o bloco de baixo, depois o de cima
const DEFASAGEM_DAS_LINHAS = 0.1;
const RESPIRO = 1.06; // escala com que cada foto chega; ela se aproxima até 1 antes da troca seguinte

export default {
  id: 'featured-1',
  nome: 'Destaque',
  origem: 'savee-tile-featured-1',
  familia: 'tipografia',
  usos: ['slideshow', 'midia-interna'],
  formatos: ['1:1', '4:5', '9:16', '16:9'],
  conteudo: {
    titulo: ['Da', 'matéria', 'à', 'luz'],
    centro: 'Em destaque',
    rotulos: [MARCA.lugar, MARCA.perfil], // no alto, depois do logo
    base: [MARCA.endereco, MARCA.cidade, MARCA.perfil],
    // uma entrada por foto: [foto, item da lista da esquerda, item da lista da direita]
    itens: [
      ['materia-luz__vao-das-portas', 'Origem', 'Terra'],
      ['silhuetas__silhuetas-contraluz', 'Presença', 'Névoa'],
      ['sacralidade-2', 'Mistério', 'Concreto'],
      ['plasma__plasma-rocha-macro', 'Escavação', 'Luz'],
      ['sacralidade-4', 'Matéria', 'Tijolo'],
      ['materia-luz__limiar-de-luz', 'Ritual', 'Limiar'],
      ['plasma__materia-plasma-hero', 'Criação', 'Plasma'],
      ['sacralidade-5', 'Subsolo', 'Pedra'],
    ],
  },
  css: `
    background: #000;
    .foto { position: absolute; inset: 0; overflow: hidden; will-change: transform; }
    .titulo { position: absolute; left: 0; right: 0; z-index: 5; display: flex; flex-direction: column; align-items: center;
      mix-blend-mode: difference; pointer-events: none; }
    .titulo.alto { top: 11cqh; }
    .titulo.baixo { bottom: 12cqh; }
    .linha { overflow: hidden; height: 0.92em; font-family: var(--m-titulo); font-weight: 500; font-size: min(13cqw, 10.5cqh);
      line-height: 0.92; letter-spacing: -0.035em; color: #fff; }
    .rolo { display: flex; flex-direction: column; align-items: center; will-change: transform; }
    /* cada cópia ocupa 1,02em (a linha de 0,92em fica no alto): a folga de 0,1em embaixo afasta o acento da cópia
       de baixo (É, À), que antes vazava como um tracinho sob a palavra visível */
    .rolo span { display: block; height: 1.02em; white-space: nowrap; }
    .lista { position: absolute; top: 50%; translate: 0 -50%; z-index: 6; display: flex; flex-direction: column; gap: 0.25em;
      font-family: var(--m-titulo); font-weight: 500; font-size: min(2.9cqw, 2.5cqh); line-height: 1.05; letter-spacing: 0;
 color: #fff; white-space: nowrap; }
    .lista.esq { left: 2.6cqw; text-align: left; }
    .lista.dir { right: 2.6cqw; text-align: right; }
    .centro { position: absolute; left: 50%; top: 53%; translate: -50% -50%; z-index: 6; font-family: var(--m-mono);
      font-size: max(1.4cqw, 1.1cqh); letter-spacing: 0.08em; text-transform: uppercase; color: #fff; white-space: nowrap; }
    .rotulos { position: absolute; left: 2.6cqw; right: 2.6cqw; z-index: 6; display: flex; justify-content: space-between;
      font-family: var(--m-mono); font-size: max(1.4cqw, 1.1cqh); letter-spacing: 0.08em; text-transform: uppercase;
      color: #fff; white-space: nowrap; mix-blend-mode: difference; }
    .rotulos.alto { top: 3.4cqmin; }
    .rotulos .vaga { width: 8.2cqmin; }
    .assinatura { position: absolute; left: 2.6cqw; top: 3cqmin; z-index: 6; height: 3.4cqmin; }
    .assinatura .m-logo { display: block; width: auto; height: 100%; }
    .rotulos.base { bottom: 1.8cqh; }
  `,
  monta(palco, c, k) {
    const total = c.itens.length;
    // a primeira foto se repete no fim: ela sobe por cima da última e o laço emenda sem salto
    const fotos = [...c.itens, c.itens[0]].map(([foto]) => k.el('figure.foto', {}, k.foto(foto)));
    const rolos = c.titulo.map((palavra) => k.el('div.rolo', {}, k.el('span', { texto: palavra }), k.el('span', { texto: palavra })));
    const linhas = rolos.map((rolo) => k.el('div.linha', {}, rolo));
    const lista = (lado, coluna) => {
      const itens = c.itens.map((item) => k.el('span', { texto: item[coluna] }));
      return { no: k.el(`div.lista.${lado}`, {}, itens), itens };
    };
    const esquerda = lista('esq', 1);
    const direita = lista('dir', 2);
    // no alto o logo oficial ocupa o lugar do primeiro rótulo (fora da mistura, para não mudar de cor)
    const rotulos = (classe, textos, vaga) => k.el(`div.rotulos.${classe}`, {}, [...(vaga ? [k.el('span.vaga')] : []), ...textos.map((t) => k.el('span', { texto: t }))]);
    palco.append(
      ...fotos,
      k.el('div.titulo.alto', {}, linhas.slice(0, 2)), k.el('div.titulo.baixo', {}, linhas.slice(2)),
      esquerda.no, direita.no, k.el('div.centro', { texto: c.centro }), rotulos('alto', c.rotulos, true), rotulos('base', c.base),
      k.el('div.assinatura', {}, k.logo('marca', 'branco')),
    );

    const tl = k.tl();
    const pares = c.itens.map((_, i) => [esquerda.itens[i], direita.itens[i]]);
    // cada foto respira (aproxima-se devagar) da subida até a subida seguinte; a última atravessa a volta do
    // laço e a primeira continua de onde ela parou, para emendar sem salto
    const partidas = TROCAS.map((troca) => troca - SUBIDA / 2);
    const proxima = (i) => (i + 1 < partidas.length ? partidas[i + 1] : partidas[0] + DURACAO_DO_LACO);
    const ultima = partidas.length - 1;
    const escalaNaVolta = RESPIRO - (RESPIRO - 1) * ((DURACAO_DO_LACO - partidas[ultima]) / (proxima(ultima) - partidas[ultima]));

    k.gsap.set(fotos.slice(1), { yPercent: 100 });
    k.gsap.set(fotos[0].firstChild, { scale: escalaNaVolta });
    k.gsap.set(rolos, { yPercent: 0 });
    k.gsap.set([...esquerda.itens, ...direita.itens], { fontWeight: 300 });
    k.gsap.set(pares[0], { fontWeight: 500 });
    tl.to(fotos[0].firstChild, { scale: 1, duration: partidas[0], ease: 'none' }, 0);

    TROCAS.forEach((troca, i) => {
      const partida = partidas[i];
      // a foto seguinte sobe de baixo por cima da atual, que fica parada
      tl.fromTo(fotos[i + 1], { yPercent: 100 }, { yPercent: 0, duration: SUBIDA, ease: 'power2.inOut', immediateRender: false }, partida);
      const fim = Math.min(proxima(i), DURACAO_DO_LACO);
      const escalaFinal = i === ultima ? escalaNaVolta : 1;
      tl.fromTo(fotos[i + 1].firstChild, { scale: RESPIRO }, { scale: escalaFinal, duration: fim - partida, ease: 'none', immediateRender: false }, partida);
      // o destaque da lista passa ao item seguinte em corte seco
      tl.set(pares[i], { fontWeight: 300 }, troca);
      tl.set(pares[(i + 1) % total], { fontWeight: 500 }, troca);
      // as quatro linhas do título rolam uma a uma: a palavra sai por cima e a cópia entra por baixo
      ORDEM_DAS_LINHAS.forEach((linha, ordem) => {
        const inicio = troca - ANTECIPACAO_DO_TITULO + ordem * DEFASAGEM_DAS_LINHAS;
        tl.fromTo(rolos[linha], { yPercent: 0 }, { yPercent: -50, duration: ROLAGEM, ease: 'power2.inOut', immediateRender: false }, inicio);
        tl.set(rolos[linha], { yPercent: 0 }, inicio + ROLAGEM);
      });
    });
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
