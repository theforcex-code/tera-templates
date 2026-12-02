// Cubo · Cortina: o conteúdo novo entra por uma varredura que corre pela tira esquerda | fundo | direita e dobra
// as duas quinas, e a câmera corre junto com a borda da varredura. Durante a leitura a câmera volta devagar pela
// sala, mostrando o conteúdo que acabou de entrar. Imagem no quadro inteiro; de frente, o post.
// Original TÉRA (sem vídeo de referência). Família "cubo", medidas exatas: js/cubo.js.

import { MARCA, POSTS } from '../conteudo.js';
import { CSS_DO_CUBO, CSS_DO_POST, EMENDA_NA_QUINA, MEDIDAS, TIRA, criaCamadas, criaCubo, criaFita, criaPost, focoPara, naTira, trocaLinhas } from '../cubo.js';

const LEITURA = 4.6;       // s da volta lenta da câmera, lendo
const VARRE = 2.4;         // s da varredura (e da câmera correndo com ela)
const DE = 9.5;            // m na tira: onde a câmera começa a varredura (meio da lateral esquerda)
const ATE = 35.3;          // m na tira: onde ela termina (meio da lateral direita)

export default {
  id: 'cubo-cortina',
  nome: 'Cortina',
  origem: 'original',
  familia: 'cubo',
  leva: 2,
  usos: ['post', 'story', 'slideshow', 'midia-interna', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    // cada conteúdo é uma sequência de imagens que se reveza pelas paredes
    conjuntos: [['materia__nuvem-marrom', 'materia__fatias'], ['splat-pb__fuga', 'materia-pb__ondas']],
    teto: 'splat__riscos',
    posts: [POSTS[4], POSTS[3]],
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
    perfil: MARCA.perfil,
  },
  css: `
    --luz: 0.84;
    ${CSS_DO_CUBO}
    ${CSS_DO_POST}
  `,
  monta(palco, c, k) {
    const conjuntos = c.conjuntos.map((lista) => [lista].flat());
    const posts = [c.posts].flat();
    const cubo = criaCubo(k);
    const passo = k.paisagem ? 15.36 : 7.68;
    // embaixo o conteúdo A inteiro; por cima, o B, que a varredura descobre e depois cobre de novo
    criaFita(cubo, k, conjuntos[0], { passo }).poe(EMENDA_NA_QUINA);
    const camadas = criaCamadas(cubo, k);
    criaFita(cubo, k, conjuntos[1 % conjuntos.length], { passo, alvo: (parede) => camadas[parede] }).poe(EMENDA_NA_QUINA);
    cubo.telas.teto.append(k.foto(c.teto));

    const post = criaPost(k, [posts[0], posts[1 % posts.length]], c);
    palco.append(cubo.cena, post.cabeca, post.base);
    const linhas = post.parte();

    const mira = { s: ATE };
    const varre = { entra: 0, sai: 0 };   // metros de tira já varridos: na ida o B entra, na volta seguinte ele sai
    Object.assign(cubo.cam, { x: 0, y: 4.4, z: -8.4, foco: focoPara(k, k.paisagem ? 0.9 : 0.74) });

    const tl = k.tl();
    let t = 0;
    [['entra', 0, 1], ['sai', 1, 0]].forEach(([qual, de, para]) => {
      // lê: a câmera volta devagar da direita para a esquerda
      tl.fromTo(mira, { s: ATE }, { s: DE, duration: LEITURA, ease: 'sine.inOut', immediateRender: false }, t);
      t += LEITURA;
      // varre: a borda corre da esquerda para a direita e a câmera vai com ela
      tl.fromTo(mira, { s: DE }, { s: ATE, duration: VARRE, ease: 'power2.inOut', immediateRender: false }, t);
      tl.fromTo(varre, { [qual]: 0 }, { [qual]: TIRA.comprimento, duration: VARRE * 1.05, ease: 'power2.inOut', immediateRender: false }, t - 0.1);
      trocaLinhas(tl, linhas[de], linhas[para], t + 0.2, { espera: VARRE * 0.5 });
      t += VARRE;
    });
    tl.to({}, { duration: 0 }, t);

    const escreve = () => {
      for (const [parede, camada] of Object.entries(camadas)) {
        const largura = MEDIDAS[parede][0];
        const dentro = (s) => Math.max(0, Math.min(1, (s - TIRA[parede]) / largura));
        // o B aparece entre a borda de saída e a borda de entrada
        camada.style.clipPath = `inset(0 ${(1 - dentro(varre.entra)) * 100}% 0 ${dentro(varre.sai) * 100}%)`;
      }
      Object.assign(cubo.cam, naTira(mira.s, 4.9));
      cubo.aplica();
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
