// Cubo · Elevador: as paredes são colunas de imagem que sobem e descem. Cada meia parede é uma coluna; trocar de
// conteúdo é cada coluna correr na vertical, uma para cima e a vizinha para baixo, em onda pela tira esquerda |
// fundo | direita. Na quina, uma coluna sobe encostada na outra que desce. Imagem no quadro inteiro; de frente, o post.
// Original TÉRA (sem vídeo de referência). Família "cubo", medidas exatas: js/cubo.js.

import { MARCA, POSTS } from '../conteudo.js';
import { CSS_DO_CUBO, CSS_DO_POST, EMENDA_NA_QUINA, LUGAR, MEDIDAS, TIRA, criaCubo, criaPost, focoPara, trocaLinhas } from '../cubo.js';

const PARADA = 3.4;        // s de leitura
const CORRE = 1.5;         // s de uma coluna trocando de imagem
const ONDA = 0.14;         // s de atraso de uma coluna para a vizinha
const RECUO = 6.2;         // m do olho até a quina, na diagonal

export default {
  id: 'cubo-elevador',
  nome: 'Elevador',
  origem: 'original',
  familia: 'cubo',
  leva: 2,
  usos: ['post', 'story', 'slideshow', 'midia-interna', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    // cada conteúdo é uma sequência de imagens distribuída pelas colunas
    conjuntos: [
      ['materia__sala-rasgada-alta', 'splat__riscos-r'],
      ['materia-pb__escadas-rasgadas', 'splat-pb__riscos-r'],
      ['materia__corredor-retrato', 'splat__fuga'],
    ],
    teto: 'splat__riscos',
    posts: [POSTS[0], POSTS[3], POSTS[6]],
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
    perfil: MARCA.perfil,
  },
  css: `
    --luz: 0.82;
    ${CSS_DO_CUBO}
    ${CSS_DO_POST}
    .coluna { position: absolute; top: 0; height: 100%; overflow: hidden; }
    .coluna > div { position: absolute; left: 0; top: 0; width: 100%; will-change: transform; }
    .coluna img { display: block; width: 100%; object-fit: cover; }
  `,
  monta(palco, c, k) {
    const conjuntos = c.conjuntos.map((lista) => [lista].flat());
    const posts = [c.posts].flat();
    const n = conjuntos.length;
    const cubo = criaCubo(k);
    const { metro } = cubo;
    const passo = k.paisagem ? 15.36 : 7.68;

    // as colunas ao longo da tira, com as emendas nas quinas; cada uma empilha os n conteúdos e mais o primeiro de novo
    const colunas = [];
    for (let i = 0; (i * passo - EMENDA_NA_QUINA) < TIRA.comprimento; i += 1) {
      const inicio = i * passo - EMENDA_NA_QUINA;                       // m na tira
      const parede = inicio + passo / 2 < TIRA.fundo ? 'esquerda' : inicio + passo / 2 < TIRA.direita ? 'fundo' : 'direita';
      const altura = MEDIDAS[parede][1] * metro;
      const sobe = i % 2 === 0;
      const ordem = Array.from({ length: n + 1 }, (_, j) => conjuntos[j % n][i % conjuntos[j % n].length]);
      const pilha = k.el('div', {}, (sobe ? ordem : [...ordem].reverse()).map((id) => k.foto(id, { style: { height: `${altura}px` } })));
      const coluna = k.el('div.coluna', { style: { left: `${(inicio - TIRA[parede]) * metro}px`, width: `${passo * metro + 1}px` } }, pilha);
      cubo.telas[parede].append(coluna);
      colunas.push({ pilha, altura, sobe, passo: { j: 0 } });
    }
    cubo.telas.teto.append(k.foto(c.teto));

    const post = criaPost(k, conjuntos.map((_, i) => posts[i % posts.length]), c);
    palco.append(cubo.cena, post.cabeca, post.base);
    const linhas = post.parte();

    const recuo = (RECUO * (k.paisagem ? 1.3 : 1)) / Math.SQRT2;
    Object.assign(cubo.cam, {
      x: LUGAR.quinaDireita - recuo, y: 4.6, z: LUGAR.fundo + recuo,
      ax: LUGAR.quinaDireita - 1.1, ay: 5.1, az: LUGAR.fundo, foco: focoPara(k, k.paisagem ? 0.9 : 0.74),
    });

    // a onda parte da coluna que começa na quina direita e chega por último à coluna mais longe dela
    const quina = Math.round((TIRA.direita + EMENDA_NA_QUINA) / passo);
    const maisLonge = Math.max(...colunas.map((_, q) => Math.abs(q - quina)));
    const tl = k.tl();
    let t = 0;
    for (let i = 0; i < n; i += 1) {
      t += PARADA;
      // a onda começa na coluna da quina que está em quadro e se espalha para os dois lados
      colunas.forEach((coluna, q) => {
        tl.to(coluna.passo, { j: i + 1, duration: CORRE, ease: 'power3.inOut' }, t + Math.abs(q - quina) * ONDA);
      });
      trocaLinhas(tl, linhas[i], linhas[(i + 1) % n], t + 0.1, { espera: CORRE * 0.55 });
      t += CORRE + maisLonge * ONDA;
    }
    tl.to({}, { duration: 0 }, t);

    const escreve = () => {
      for (const { pilha, altura, sobe, passo: p } of colunas) {
        pilha.style.transform = `translate3d(0, ${(sobe ? -p.j : p.j - n) * altura}px, 0)`;
      }
      cubo.aplica();
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
