// Escada da programação: cinco fotos empilhadas na borda esquerda, uma por atração, ocupando a altura toda.
// A cada batida (0,58 s) outra vira a ativa e cresce enquanto as outras encolhem, como uma sanfona: a soma das
// alturas não muda, então a pilha inteira se reacomoda. À direita, o que, quando e onde da atração ativa; ao
// fundo, a própria foto ativa escurecida e desfocada, trocada no meio de cada batida.
// Referência: savee-tile-stairs (15 trocas × 0,583 s = 8,75 s; ordem da ativa 3, 2, 1, 4, 5 de cima para baixo).

import { LIGACOES, MARCA, PROGRAMA } from '../conteudo.js';

const BATIDA = 14 / 24;                              // 0,583 s: uma troca a cada 14 quadros
const TROCAS = 15;                                   // três voltas de cinco
const TROCA = { atraso: 0.1, duracao: 0.35, ease: 'power2.inOut' };
const FUNDO = { atraso: 0.21, duracao: 0.1, ease: 'power1.out' };   // a troca do fundo cai no meio do movimento
const TEXTO = 0.26;                                  // o texto troca seco, no meio da troca do fundo
const ORDEM = [2, 1, 0, 3, 4];                       // linha (de cima para baixo) de cada atração, na ordem em que fica ativa
const PESOS = [33, 22, 15, 12, 10];                  // altura de cada linha pela distância até a ativa
const PROPORCAO = { alvo: 0.5, minima: 0.8, maxima: 2.4 };  // a ativa ocupa até metade da largura (sobra coluna para ler)

export default {
  id: 'stairs',
  nome: 'Escada da programação',
  origem: 'savee-tile-stairs',
  familia: 'grade de imagens',
  usos: ['midia-interna', 'slideshow'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: {
    titulo: LIGACOES[0],
    // na ordem em que ficam ativas; a última fecha com o endereço
    atracoes: [
      { foto: 'silhuetas__silhuetas-contraluz', ...PROGRAMA[0] },
      { foto: 'plasma__materia-plasma-hero', ...PROGRAMA[1] },
      { foto: 'materia-luz__vigas-contra-rocha', ...PROGRAMA[2] },
      { foto: 'granular__subsolo-vagalumes', ...PROGRAMA[3] },
      { foto: 'arquitetura__casarao-ambar', quando: MARCA.lugar, o_que: MARCA.endereco, onde: MARCA.cidade },
    ],
  },
  css: `
    background: #000;
    .fundo { position: absolute; inset: -6%; width: 112%; height: 112%; filter: blur(5cqmin) brightness(0.38) saturate(1.1); opacity: 0; }
    .foto { position: absolute; overflow: hidden; border-radius: 1.6cqmin; background: #1a1a1a; }
    .foto img { position: absolute; inset: 0; }
    .coluna { position: absolute; top: 0; bottom: 0; color: #fff; }
    .titulo { position: absolute; top: 3cqmin; left: 0; font-family: var(--m-mono); font-size: var(--miudo); letter-spacing: 0.08em; text-transform: uppercase; }
    .atracao { position: absolute; left: 0; right: 0; top: 47%; translate: 0 -50%; opacity: 0; }
    .atracao .quando, .atracao .onde { font-family: var(--m-mono); font-size: var(--miudo); letter-spacing: 0.06em; text-transform: uppercase; }
    .atracao .o-que { margin: 0.45em 0 0.6em; font-family: var(--m-titulo); font-weight: 300; font-size: var(--grande); letter-spacing: -0.02em; line-height: 1; text-wrap: balance; }
    .coluna .m-logo { position: absolute; left: 0; bottom: 3cqmin; width: 62%; max-width: 30cqmin; }
  `,
  monta(palco, c, k) {
    const atracoes = c.atracoes.slice(0, ORDEM.length);
    const total = atracoes.length;
    const margem = 0.012 * Math.min(k.L, k.A);
    const disponivel = k.A - 2 * margem - (total - 1) * margem;
    // alturas da pilha com a linha "ativa" crescida; a soma é sempre a mesma
    const alturas = (ativa) => {
      const pesos = ORDEM.map((_, linha) => PESOS[Math.abs(linha - ativa)]);
      const soma = pesos.reduce((a, b) => a + b, 0);
      return pesos.map((p) => (p / soma) * disponivel);
    };
    const maiorAltura = Math.max(...ORDEM.map((linha) => alturas(linha)[linha]));
    const proporcao = Math.min(PROPORCAO.maxima, Math.max(PROPORCAO.minima, (PROPORCAO.alvo * k.L) / maiorAltura));
    const pilha = (ativa) => {
      const h = alturas(ativa);
      let topo = margem;
      return h.map((altura) => {
        const lugar = { top: topo, height: altura, width: altura * proporcao };
        topo += altura + margem;
        return lugar;
      });
    };

    // linha de cada atração e atração de cada linha
    const linhaDe = atracoes.map((_, i) => ORDEM[i]);
    const fundos = atracoes.map((a) => k.foto(a.foto, { class: 'fundo' }));
    const fotos = atracoes.map((a) => k.el('div.foto', { style: { left: `${margem}px` } }, k.foto(a.foto)));
    const blocos = atracoes.map((a) => k.el('div.atracao', {},
      k.el('p.quando', { texto: a.quando }), k.el('p.o-que', { texto: a.o_que }), k.el('p.onde', { texto: a.onde })));
    const esquerda = margem + maiorAltura * proporcao + 0.06 * Math.min(k.L, k.A);
    const largura = k.L - esquerda - 0.05 * Math.min(k.L, k.A);
    const coluna = k.el('div.coluna', {
      style: { left: `${esquerda}px`, width: `${largura}px` },
      vars: { grande: `${Math.min(largura / 6.6, 0.075 * k.A)}px`, miudo: `${Math.min(Math.max(largura / 11, 0.018 * k.L), 0.032 * k.A)}px` },
    }, k.el('p.titulo', { texto: c.titulo }), blocos, k.logo('marca', 'branco'));
    palco.append(...fundos, ...fotos, coluna);

    const estado = (passo) => pilha(linhaDe[passo % total]);
    const porLinha = (lugares) => linhaDe.map((linha) => lugares[linha]);   // lugar de cada atração (foto)
    // instante zero: a primeira atração ativa, com o seu fundo e o seu texto
    porLinha(estado(0)).forEach((lugar, i) => k.gsap.set(fotos[i], lugar));
    k.gsap.set([...fundos, ...blocos], { opacity: (i) => (i % total === 0 ? 1 : 0) });

    const tl = k.tl();
    for (let n = 0; n < TROCAS; n += 1) {
      const inicio = n * BATIDA;
      const de = porLinha(estado(n));
      const para = porLinha(estado(n + 1));
      fotos.forEach((foto, i) => {
        tl.fromTo(foto, de[i], { ...para[i], duration: TROCA.duracao, ease: TROCA.ease, immediateRender: false }, inicio + TROCA.atraso);
      });
      const sai = n % total;
      const entra = (n + 1) % total;
      tl.fromTo(fundos[sai], { opacity: 1 }, { opacity: 0, duration: FUNDO.duracao, ease: FUNDO.ease, immediateRender: false }, inicio + FUNDO.atraso);
      tl.fromTo(fundos[entra], { opacity: 0 }, { opacity: 1, duration: FUNDO.duracao, ease: FUNDO.ease, immediateRender: false }, inicio + FUNDO.atraso);
      tl.set(blocos[sai], { opacity: 0 }, inicio + TEXTO);
      tl.set(blocos[entra], { opacity: 1 }, inicio + TEXTO);
    }
    tl.to({}, { duration: 0 }, TROCAS * BATIDA);
    return tl;
  },
};
