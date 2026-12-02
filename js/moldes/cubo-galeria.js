// Cubo · Galeria: a sala escura com três imagens pintadas nela, uma no fundo, uma dobrando a quina direita e uma
// entre a lateral esquerda e o teto. Cada imagem só fica retangular e inteira vista do seu ponto: ali ela toma o
// quadro, como um post. Trocar de conteúdo é recuar até ver a sala inteira, com as três imagens esticadas pelas
// paredes, e entrar na seguinte. De frente, o post: título, texto de apoio e pé.
// Original TÉRA (sem vídeo de referência). Família "cubo", medidas exatas: js/cubo.js.

import { MARCA, POSTS } from '../conteudo.js';
import { CSS_DO_CUBO, CSS_DO_POST, LUGAR, criaCubo, criaPost, focoPara, projeta, trocaLinhas } from '../cubo.js';

const PARADA = 3.4;        // s de leitura com a imagem em quadro cheio
const RECUA = 1.7;         // s para recuar até a sala inteira (e para entrar)
const SALA = 0.9;          // s parado com a sala inteira

export default {
  id: 'cubo-galeria',
  nome: 'Galeria',
  origem: 'original',
  familia: 'cubo',
  leva: 2,
  usos: ['post', 'story', 'slideshow', 'midia-interna', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    // a ordem é a do passeio: fundo, quina direita, lateral esquerda com o teto
    fotos: ['materia__sala-rasgada-alta', 'materia-pb__escadas-rasgadas', 'materia__corredor-retrato'],
    posts: [POSTS[2], POSTS[6], POSTS[1]],
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
    perfil: MARCA.perfil,
  },
  css: `
    --luz: 0.86;
    ${CSS_DO_CUBO}
    ${CSS_DO_POST}
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const posts = [c.posts].flat();
    // em quadro largo a lente fecha: com a mesma abertura das outras, a imagem da lateral cobriria parte da do fundo
    const foco = focoPara(k, k.paisagem ? 1.4 : 0.8);
    // três pontos de vista com as manchas de imagem separadas na sala
    const vistas = [
      { x: -3.2, y: 4.3, z: -9.6, ax: -3.2, ay: 4.5, az: LUGAR.fundo, foco },
      { x: 3.4, y: 4.2, z: -8.2, ax: 7.9, ay: 4.9, az: -12.2, foco },
      { x: -2.4, y: 2.4, z: -6.4, ax: -7.6, ay: 8.6, az: -8.6, foco },
    ];
    // a sala inteira, vista de fora da boca
    const sala = { x: 0, y: 4.8, z: -3.2, ax: 0, ay: 5.2, az: LUGAR.fundo, foco: focoPara(k, k.paisagem ? 0.9 : 0.5) };
    const cubo = criaCubo(k);
    vistas.forEach((vista, i) => projeta(cubo, k, fotos[i % fotos.length], vista, { sobra: 1.03 }));

    const post = criaPost(k, vistas.map((_, i) => posts[i % posts.length]), c);
    palco.append(cubo.cena, post.cabeca, post.base);
    const linhas = post.parte();
    Object.assign(cubo.cam, vistas[0]);

    const tl = k.tl();
    let t = 0;
    vistas.forEach((_, i) => {
      const seguinte = (i + 1) % vistas.length;
      t += PARADA;
      tl.to(cubo.cam, { ...sala, duration: RECUA, ease: 'power3.inOut' }, t);
      trocaLinhas(tl, linhas[i], linhas[seguinte], t + 0.1, { espera: RECUA + SALA * 0.5 });
      t += RECUA + SALA;
      tl.to(cubo.cam, { ...vistas[seguinte], duration: RECUA, ease: 'power3.inOut' }, t);
      t += RECUA;
    });
    tl.to({}, { duration: 0 }, t);
    tl.eventCallback('onUpdate', cubo.aplica);
    cubo.aplica();
    return tl;
  },
};
