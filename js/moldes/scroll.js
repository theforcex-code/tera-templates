// Mural da programação: colunas coladas rolando sem parar em sentidos alternados (desce, sobe, desce), com os
// sessões da programação em cartões brancos entre as fotos; a terceira coluna é um pouco mais lenta, então as
// emendas nunca se alinham. Cada cartão da programação leva o logo no pé, ao lado do preço.
// Referência: savee-tile-scroll (velocidades medidas: 10,5 %/s, -10,5 %/s e 9,3 %/s da altura, constantes).

import { GRADE } from '../conteudo.js';

const DURACAO_DO_LACO = 16;
// três tipos de coluna: v = velocidade em % da unidade por segundo (+ desce, - sobe); pecas = de cima
// para baixo, 'f' foto e 'i' item da programação, h em % da unidade. A soma das alturas é o que a coluna anda
// num laço (|v| × 16 s), então ela emenda em si mesma; e soma − maior peça ≥ 100 garante que nunca abre buraco.
const TIPOS = [
  { v: 10.5, pecas: [{ t: 'f', h: 56 }, { t: 'i', h: 30 }, { t: 'f', h: 52 }, { t: 'i', h: 30 }] },
  { v: -10.5, pecas: [{ t: 'i', h: 30 }, { t: 'f', h: 54 }, { t: 'i', h: 30 }, { t: 'f', h: 54 }] },
  { v: 9.3, pecas: [{ t: 'i', h: 30 }, { t: 'f', h: 46 }, { t: 'i', h: 28.8 }, { t: 'f', h: 44 }] },
];
// em pé e quadrado: três colunas e a unidade é a altura do palco. Deitado: cinco colunas (desce, sobe,
// desce, sobe, desce) e a unidade é 1,5 × a altura, para os cartões não ficarem achatados.
const ARRANJO = { retrato: { tipos: [0, 1, 2], unidade: 1 }, paisagem: { tipos: [0, 1, 2, 1, 0], unidade: 1.5 } };

/** A programação vira uma lista de itens com o nome do grupo em cada um. */
function itensDaCarta(cardapio) {
  return cardapio.flatMap((grupo) => grupo.itens.map(([nome, descricao, preco]) => ({ grupo: grupo.grupo, nome, descricao, preco })));
}

export default {
  id: 'scroll',
  nome: 'Mural da programação',
  origem: 'savee-tile-scroll',
  familia: 'grade de imagens',
  usos: ['programacao', 'midia-interna'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    grade: GRADE,
    fotos: [
      'materia-luz__patrimonio-cru', 'plasma__macro-fluido-perlaceo', 'sacralidade-4', 'granular__subsolo-vagalumes',
      'materia-luz__vigas-contra-rocha', 'sacralidade-2', 'arquitetura__casarao-ambar', 'plasma__ooh-plasma-borda',
    ],
  },
  css: `
    background: #000;
    .coluna { position: absolute; top: 0; bottom: 0; overflow: hidden; }
    .peca { position: absolute; left: 0; top: 0; width: 100%; padding: 0.45cqmin; will-change: transform; }
    .peca > * { position: relative; width: 100%; height: 100%; border-radius: 1.8cqmin; overflow: hidden; }
    .peca figure { background: #111; }
    .peca figure img { position: absolute; inset: 0; }
    .item { background: #fff; color: #000; padding: calc(var(--col) * 0.07); display: flex; flex-direction: column; justify-content: space-between; }
    .item .grupo { font-family: var(--m-mono); font-size: calc(var(--col) * 0.045); letter-spacing: 0.06em; text-transform: uppercase; }
    .item .nome { font-family: var(--m-titulo); font-weight: 500; font-size: calc(var(--col) * 0.155); letter-spacing: -0.03em; line-height: 0.95; }
    .item .desc { margin-top: calc(var(--col) * 0.03); font-family: var(--m-texto); font-size: calc(var(--col) * 0.066); line-height: 1.2; }
    .item .preco { font-family: var(--m-titulo); font-weight: 300; font-size: calc(var(--col) * 0.13); letter-spacing: -0.02em; }
    .item .rodape { display: flex; justify-content: space-between; align-items: center; }
    .item .m-logo.selo { height: calc(var(--col) * 0.05); width: auto; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const itens = itensDaCarta(c.grade);
    const arranjo = k.paisagem ? ARRANJO.paisagem : ARRANJO.retrato;
    const unidade = arranjo.unidade * k.A;
    const largura = 100 / arranjo.tipos.length;
    let f = 0;
    let n = 0;
    const pecas = [];
    const colunas = arranjo.tipos.map((tipo, coluna) => {
      const { v, pecas: desenho } = TIPOS[tipo];
      const periodo = (desenho.reduce((s, p) => s + p.h, 0) / 100) * unidade;
      let topo = 0;
      const nos = desenho.map((peca) => {
        let miolo;
        if (peca.t === 'f') {
          miolo = k.el('figure', {}, k.foto(fotos[f % fotos.length]));
          f += 1;
        } else {
          const item = itens[n % itens.length];
          n += 1;
          miolo = k.el('div.item', {},
            k.el('div', {}, k.el('span.grupo', { texto: item.grupo })),
            k.el('div', {}, k.el('p.nome', { texto: item.nome }), k.el('p.desc', { texto: item.descricao })),
            k.el('div.rodape', {}, k.el('span.preco', { texto: item.preco }), k.logo('marca', 'preto', { class: 'm-logo selo' })));
        }
        const alto = (peca.h / 100) * unidade;
        const no = k.el('div.peca', { style: { height: `${alto}px` } }, miolo);
        // cada peça dá a volta na própria coluna: entra por uma ponta quando sai pela outra
        pecas.push({ no, inicio: topo, velocidade: (v / 100) * unidade, volta: k.gsap.utils.wrap(-alto, -alto + periodo) });
        topo += alto;
        return no;
      });
      return k.el('div.coluna', { style: { left: `${coluna * largura}%`, width: `${largura}%` }, vars: { col: `${largura}cqw` } }, nos);
    });
    palco.append(...colunas);

    const relogio = { t: 0 };
    const layout = () => pecas.forEach(({ no, inicio, velocidade, volta }) => {
      k.gsap.set(no, { y: volta(inicio + velocidade * relogio.t) });
    });
    layout();

    const tl = k.tl();
    tl.fromTo(relogio, { t: 0 }, { t: DURACAO_DO_LACO, duration: DURACAO_DO_LACO, ease: 'none', immediateRender: false }, 0);
    tl.eventCallback('onUpdate', layout);
    return tl;
  },
};
