// Carrossel Manifesto: uma frase por lâmina e, por cima de todas, o conceito escrito em letras gigantes que
// atravessam as emendas: cada lâmina mostra só um pedaço da palavra, e é isso que puxa o dedo para a próxima.
// As letras são janelas para uma foto de luz do banco. A última lâmina vira para o branco e assina.
// Original TÉRA (sem vídeo de referência).

import { MARCA, arquivoDaFoto } from '../conteudo.js';

const MARGEM = 7;            // cqw: respiro lateral de cada lâmina
const BASE_DA_FAIXA = 38;    // cqh: a faixa fica presa por baixo, logo acima do fio
// a luz por baixo da foto: onde a foto é escura a letra ainda se lê (a foto entra somada, em "screen")
const LUZ = 'linear-gradient(90deg, #2f6bff, #7b45ff 22%, #e2468f 46%, #ff8a4a 62%, #b04dff 80%, #2f9bff)';
const TAMANHO_DE_MEDIDA = 200; // px: tamanho em que a faixa é medida antes de ser esticada à largura do trilho

export default {
  id: 'carrossel-manifesto',
  tipo: 'carrossel',
  nome: 'Manifesto',
  origem: 'original',
  familia: 'carrossel de frase',
  usos: ['carrossel'],
  formatos: ['4:5', '1:1'],
  conteudo: {
    sobre: 'Manifesto',
    faixa: MARCA.conceito,
    foto: 'plasma__materia-plasma-hero',
    frases: [
      'Espetáculo vem de uma palavra antiga: olhar.',
      'Para nós, olhar é pouco.',
      'Acreditamos em obras vivas.',
      'O público não assiste: participa.',
      'Algumas obras não existem para serem vistas.',
      'Existem para expandir a maneira como percebemos e habitamos o mundo.',
    ],
    assinatura: 'Espetáculos multidimensionais',
    perfil: MARCA.perfil,
    arraste: 'Arraste',
  },
  css: `
    background: #000;
    .c-lamina { background: #000; color: #fff; }
    .c-lamina.clara { background: #fff; color: #000; }
    .faixa { position: absolute; bottom: ${BASE_DA_FAIXA}cqh; z-index: 2; margin: 0; white-space: nowrap; line-height: 0.86;
      font-family: var(--m-titulo); font-weight: 500; letter-spacing: -0.035em;
      color: transparent; background-size: cover; background-position: 50% 46%; background-blend-mode: screen; -webkit-background-clip: text; background-clip: text; }
    .fio { position: absolute; z-index: 2; top: 66cqh; height: max(0.16cqw, 1px); background: #fff; }
    .frase { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; top: 69cqh; margin: 0;
      font-family: var(--m-titulo); font-weight: 500; font-size: 8.6cqw; line-height: 1.04; letter-spacing: -0.03em; text-wrap: balance; }
    /* ajuste de 22/11/2026: saem a palavra gigante em degradê e o fio; a frase do manifesto é o título da lâmina */
    .faixa, .fio { display: none; }
    .frase { top: auto; bottom: 13cqh; }
    .rodape { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; bottom: 4.6cqh; display: flex; justify-content: space-between; align-items: baseline;
      font-family: var(--m-mono); font-size: 2.5cqw; letter-spacing: 0.08em; text-transform: uppercase; }
    .cabeca { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; top: 5cqh; display: flex; justify-content: space-between; align-items: center;
      font-family: var(--m-mono); font-size: 2.5cqw; letter-spacing: 0.08em; text-transform: uppercase; }
    .cabeca .m-logo { width: 27cqw; }
    .fecho { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 5cqh; }
    .fecho .m-logo { width: 54cqw; }
    .fecho span { font-family: var(--m-mono); font-size: 2.7cqw; letter-spacing: 0.1em; text-transform: uppercase; }
    @container (aspect-ratio > 0.9) {
      .frase { font-size: 7.2cqw; }
      .fecho .m-logo { width: 46cqw; }
    }
  `,
  monta(palco, c, k) {
    const frases = [c.frases].flat();
    const n = frases.length + 1;
    const { trilho, laminas, tl } = k.carrossel(n);

    frases.forEach((frase, i) => {
      // no alto de toda lâmina: o logo na capa, o conceito nas outras, e o nome da série
      laminas[i].append(k.el('div.cabeca', {}, i === 0 ? k.logo('linha', 'branco') : k.el('span', { texto: c.faixa }), k.el('span', { texto: c.sobre })));
      laminas[i].append(
        k.el('p.frase', { texto: frase }),
        k.el('div.rodape', {}, k.el('span', { texto: k.pagina(i, n) }), k.el('span', { texto: i === 0 ? `${c.arraste} →` : '→' })));
    });
    const ultima = laminas[n - 1];
    ultima.classList.add('clara');
    ultima.append(
      k.el('div.fecho', {}, k.logo('empilhada', 'preto'), k.el('span', { texto: c.assinatura })),
      k.el('div.rodape', {}, k.el('span', { texto: k.pagina(n - 1, n) }), k.el('span', { texto: c.perfil })));

    // a faixa gigante ocupa as lâminas de frase de ponta a ponta: mede-se a palavra e estica-se até caber
    const largura = (frases.length * 100 - 2 * MARGEM) * (k.L / 100);
    const faixa = k.el('h2.faixa', { texto: c.faixa, style: { left: `${MARGEM}cqw`, fontSize: `${TAMANHO_DE_MEDIDA}px`, backgroundImage: `url("midia/g/${arquivoDaFoto(c.foto)}.webp"), ${LUZ}` } });
    const fio = k.el('div.fio', { style: { left: `${MARGEM}cqw`, width: `${frases.length * 100 - 2 * MARGEM}cqw` } });
    trilho.append(faixa, fio);
    const medida = faixa.getBoundingClientRect().width || 1;
    faixa.style.fontSize = `${(TAMANHO_DE_MEDIDA * largura) / medida}px`;
    faixa.style.width = `${largura}px`;
    return tl;
  },
};
