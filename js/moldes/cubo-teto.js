// Cubo · Teto: o teto é a quarta tela. A câmera olha a quina do fundo, sobe o olhar até o teto tomar o quadro e
// desce de novo; cada subida e cada descida traz um conteúdo, que entra por uma varredura reta na tela que está
// chegando (no teto, do fundo para a boca; nas paredes, de cima para baixo). Quatro posts em sequência.
// Original TÉRA (sem vídeo de referência). Família "cubo", medidas exatas: js/cubo.js.

import { MARCA, POSTS } from '../conteudo.js';
import { CSS_DO_CUBO, CSS_DO_POST, EMENDA_NA_QUINA, LUGAR, criaCamadas, criaCubo, criaFita, criaPost, focoPara, trocaLinhas } from '../cubo.js';

const PARADA = 3.4;        // s de leitura em cada vista
const SOBE = 2.0;          // s do olhar subindo (e descendo)

export default {
  id: 'cubo-teto',
  nome: 'Teto',
  origem: 'original',
  familia: 'cubo',
  leva: 2,
  usos: ['post', 'story', 'slideshow', 'midia-interna', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    // paredes A, teto A, paredes B, teto B
    paredes: [['materia__fatias', 'materia__nuvem-marrom'], ['materia-pb__ondas', 'splat-pb__fuga']],
    tetos: ['splat__riscos', 'splat__corredor-teto'],
    posts: [POSTS[2], POSTS[1], POSTS[4], POSTS[7]],
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
    perfil: MARCA.perfil,
  },
  css: `
    --luz: 0.82;
    ${CSS_DO_CUBO}
    ${CSS_DO_POST}
  `,
  monta(palco, c, k) {
    const paredes = c.paredes.map((lista) => [lista].flat());
    const tetos = [c.tetos].flat();
    const posts = [c.posts].flat();
    const cubo = criaCubo(k);
    const passo = k.paisagem ? 15.36 : 7.68;
    criaFita(cubo, k, paredes[0], { passo }).poe(EMENDA_NA_QUINA);
    const camadas = criaCamadas(cubo, k);
    criaFita(cubo, k, paredes[1 % paredes.length], { passo, alvo: (parede) => camadas[parede] }).poe(EMENDA_NA_QUINA);
    const tetoB = k.foto(tetos[1 % tetos.length]);
    cubo.telas.teto.append(k.foto(tetos[0]), tetoB);

    const post = criaPost(k, [0, 1, 2, 3].map((i) => posts[i % posts.length]), c);
    palco.append(cubo.cena, post.cabeca, post.base);
    const linhas = post.parte();

    // embaixo: a quina direita do fundo, com a borda do teto no alto do quadro; em cima: o teto, com o alto do fundo embaixo
    const baixo = { ax: 3.6, ay: 5.0, az: LUGAR.fundo };
    const alto = { ax: 1.2, ay: 9.3, az: -10.6 };
    Object.assign(cubo.cam, { x: 0.4, y: 2.6, z: -6.4, foco: focoPara(k, k.paisagem ? 0.86 : 0.7) }, baixo);

    const varre = { paredes: 0, teto: 1 };   // quanto do conteúdo B está à vista em cada tela (0 a 1)
    const tl = k.tl();
    let t = 0;
    // [para onde o olhar vai, o que a varredura muda no caminho, post que sai, post que entra]
    [[alto, { teto: 0 }, 0, 1], [baixo, { paredes: 1 }, 1, 2], [alto, { teto: 1 }, 2, 3], [baixo, { paredes: 0 }, 3, 0]].forEach(([mira, muda, sai, entra]) => {
      t += PARADA;
      tl.to(cubo.cam, { ...mira, duration: SOBE, ease: 'power3.inOut' }, t);
      tl.to(varre, { ...muda, duration: SOBE * 0.8, ease: 'power2.inOut' }, t + SOBE * 0.1);
      trocaLinhas(tl, linhas[sai], linhas[entra], t + 0.1, { espera: SOBE * 0.55 });
      t += SOBE;
    });
    tl.to({}, { duration: 0 }, t);

    const escreve = () => {
      // nas paredes o B desce do alto; no teto ele avança do fundo (a base da imagem) para a boca; na volta ao A, o mesmo caminho ao contrário
      for (const camada of Object.values(camadas)) camada.style.clipPath = `inset(0 0 ${(1 - varre.paredes) * 100}% 0)`;
      tetoB.style.clipPath = `inset(${(1 - varre.teto) * 100}% 0 0 0)`;
      cubo.aplica();
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
