// Cubo · Lâminas: a sala inteira é uma persiana. Cada parede é dividida em lâminas de 1,92 m (três gabinetes); trocar
// de conteúdo é cada lâmina abrir a imagem nova da esquerda para a direita, em onda a partir da quina que está em
// quadro. As lâminas caem exatamente nas duas quinas. Imagem no quadro inteiro; de frente, o post.
// Original TÉRA (sem vídeo de referência). Família "cubo", medidas exatas: js/cubo.js.

import { MARCA, POSTS } from '../conteudo.js';
import { CSS_DO_CUBO, CSS_DO_POST, EMENDA_NA_QUINA, LUGAR, MEDIDAS, TIRA, criaCubo, criaPost, focoPara } from '../cubo.js';
import { criaCurvas, linhasDoPost, trocaPara } from '../simples.js';

const PARADA = 3.2;        // s de leitura
const LAMINA = 1.92;       // m: três gabinetes
const ABRE = 0.95;         // s de uma lâmina abrindo
const ONDA = 0.07;         // s de atraso de uma lâmina para a vizinha
const RECUO = 6.2;         // m do olho até a quina, na diagonal
const FECHADA = 'inset(0% 100% 0% 0%)';
const ABERTA = 'inset(0% 0% 0% 0%)';

export default {
  id: 'cubo-laminas',
  nome: 'Lâminas',
  origem: 'original',
  familia: 'cubo',
  leva: 3,
  usos: ['post', 'story', 'slideshow', 'midia-interna', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    conjuntos: [
      ['materia__sala-rasgada-alta', 'splat__riscos-r'],
      ['materia-pb__escadas-rasgadas', 'splat-pb__riscos-r'],
      ['materia__corredor-retrato', 'splat__fuga'],
    ],
    teto: 'splat__riscos',
    posts: [POSTS[1], POSTS[2], POSTS[6]],
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
    perfil: MARCA.perfil,
  },
  css: `
    --luz: 0.82;
    ${CSS_DO_CUBO}
    ${CSS_DO_POST}
    .lamina { position: absolute; bottom: 0; overflow: hidden; }
    .lamina img { position: absolute; top: 0; height: 100%; object-fit: cover; max-width: none; }
  `,
  monta(palco, c, k) {
    criaCurvas(k);
    const conjuntos = c.conjuntos.map((lista) => [lista].flat());
    const posts = [c.posts].flat();
    const n = conjuntos.length;
    const cubo = criaCubo(k);
    const { metro } = cubo;
    const passo = k.paisagem ? 15.36 : 7.68;
    const porImagem = Math.round(passo / LAMINA);

    // as lâminas ao longo da tira; cada uma guarda os n conteúdos e mais o primeiro de novo, um por cima do outro
    const laminas = [];
    for (let j = 0; (j * LAMINA - EMENDA_NA_QUINA) < TIRA.comprimento; j += 1) {
      const inicio = j * LAMINA - EMENDA_NA_QUINA;
      const parede = inicio + LAMINA / 2 < TIRA.fundo ? 'esquerda' : inicio + LAMINA / 2 < TIRA.direita ? 'fundo' : 'direita';
      const imagens = Array.from({ length: n + 1 }, (_, m) => {
        const lista = conjuntos[m % n];
        const img = k.foto(lista[Math.floor(j / porImagem) % lista.length]);
        Object.assign(img.style, { left: `${-(j % porImagem) * LAMINA * metro}px`, width: `${passo * metro + 1}px` });
        if (m > 0) img.style.clipPath = FECHADA;
        return img;
      });
      cubo.telas[parede].append(k.el('div.lamina', {
        style: { left: `${(inicio - TIRA[parede]) * metro}px`, width: `${LAMINA * metro + 1}px`, height: `${MEDIDAS.esquerda[1] * metro}px` },
      }, imagens));
      laminas.push(imagens);
    }
    cubo.telas.teto.append(k.foto(c.teto));

    const post = criaPost(k, conjuntos.map((_, i) => posts[i % posts.length]), c);
    palco.append(cubo.cena, post.cabeca, post.base);
    const linhas = linhasDoPost(k, post, 'esquerda');

    const recuo = (RECUO * (k.paisagem ? 1.3 : 1)) / Math.SQRT2;
    const pose = {
      x: LUGAR.quinaDireita - recuo, y: 4.6, z: LUGAR.fundo + recuo,
      ax: LUGAR.quinaDireita - 1.1, ay: 5.1, az: LUGAR.fundo, foco: focoPara(k, k.paisagem ? 0.9 : 0.74),
    };
    const quina = Math.round((TIRA.direita + EMENDA_NA_QUINA) / LAMINA);   // a lâmina que começa na quina direita
    const maisLonge = Math.max(...laminas.map((_, j) => Math.abs(j - quina)));
    const tl = k.tl();
    let t = 0;
    for (let i = 0; i < n; i += 1) {
      t += PARADA;
      laminas.forEach((imagens, j) => {
        tl.fromTo(imagens[i + 1], { clipPath: FECHADA }, { clipPath: ABERTA, duration: ABRE, ease: 'power3.inOut', immediateRender: false }, t + Math.abs(j - quina) * ONDA);
      });
      trocaPara(tl, linhas[i], linhas[(i + 1) % n], t + 0.05, 'esquerda');
      t += ABRE + maisLonge * ONDA;
    }
    tl.to({}, { duration: 0 }, t);
    const total = t;

    const escreve = () => {
      const volta = (tl.time() / total) * Math.PI * 2;
      Object.assign(cubo.cam, pose, { x: pose.x + 0.3 * Math.sin(volta), ax: pose.ax - 0.5 * Math.sin(volta) });
      cubo.aplica();
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
