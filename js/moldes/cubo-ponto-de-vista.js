// Cubo · Ponto de vista: cada imagem é projetada na sala a partir de um ponto de vista. Parada nesse ponto, a câmera
// vê a imagem inteira, chapada no quadro, como um post; ela só flutua um pouco, o bastante para a imagem quebrar nas
// quinas e mostrar que está pintada no fundo, na lateral e no teto. Trocar de conteúdo é a câmera andar até o ponto
// de vista seguinte: no caminho as duas imagens aparecem esticadas pelas paredes. Por cima, de frente, o post.
// Original TÉRA (sem vídeo de referência). Família "cubo", medidas exatas: js/cubo.js.

import { MARCA, POSTS } from '../conteudo.js';
import { CSS_DO_CUBO, CSS_DO_POST, LUGAR, criaCubo, criaPost, projeta, trocaLinhas } from '../cubo.js';

const PARADA = 3.8;        // s de leitura em cada ponto de vista
const CAMINHO = 2.4;       // s da câmera de um ponto ao outro
const FLUTUA = 0.45;       // m que o olho anda de lado durante a parada

// os três pontos de vista: quina direita, fundo com o teto, quina esquerda
const pontos = (k) => {
  const foco = k.paisagem ? 0.46 : k.quadrado ? 0.62 : 0.78;
  return [
    { x: 2.2, y: 3.6, z: -8.4, ax: 6.4, ay: 5.2, az: LUGAR.fundo, foco },
    { x: 0, y: 2.6, z: -7.2, ax: 0, ay: 7.4, az: LUGAR.fundo, foco },
    { x: -2.2, y: 3.6, z: -8.4, ax: -6.4, ay: 5.2, az: LUGAR.fundo, foco },
  ];
};

export default {
  id: 'cubo-ponto-de-vista',
  nome: 'Ponto de vista',
  origem: 'original',
  familia: 'cubo',
  leva: 2,
  usos: ['post', 'story', 'slideshow', 'midia-interna', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    fotos: ['materia__corredor-retrato', 'splat__riscos-r', 'materia-pb__escadas-rasgadas'],
    posts: [POSTS[7], POSTS[1], POSTS[0]],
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
    const vistas = pontos(k);
    const cubo = criaCubo(k);
    const imagens = vistas.map((vista, i) => projeta(cubo, k, fotos[i % fotos.length], vista));

    const post = criaPost(k, vistas.map((_, i) => posts[i % posts.length]), c);
    palco.append(cubo.cena, post.cabeca, post.base);
    const linhas = post.parte();
    const de = (vista) => ({ ...vista, x: vista.x - FLUTUA / 2 });
    const ate = (vista) => ({ ...vista, x: vista.x + FLUTUA / 2 });
    Object.assign(cubo.cam, de(vistas[0]));

    const tl = k.tl();
    const trocas = [];   // { de, ate, sai, entra }: a imagem que entra é descoberta por cima da que está
    const suave = k.gsap.parseEase('power2.inOut');
    let t = 0;
    vistas.forEach((vista, i) => {
      const seguinte = (i + 1) % vistas.length;
      tl.fromTo(cubo.cam, de(vista), { ...ate(vista), duration: PARADA, ease: 'sine.inOut', immediateRender: false }, t);
      t += PARADA;
      tl.to(cubo.cam, { ...de(vistas[seguinte]), duration: CAMINHO, ease: 'power3.inOut' }, t);
      // a varredura da imagem que entra ocupa os 80% do meio do caminho; quem a calcula é o escreve(), pelo relógio
      trocaLinhas(tl, linhas[i], linhas[seguinte], t + 0.1, { espera: CAMINHO * 0.55 });
      trocas.push({ de: t, ate: t + CAMINHO, sai: i, entra: seguinte, lado: vistas[seguinte].x >= vista.x ? 'esquerda' : 'direita' });
      t += CAMINHO;
    });
    tl.to({}, { duration: 0 }, t);
    const total = t;

    const escreve = () => {
      const agora = tl.time() % total;
      const troca = trocas.find((x) => agora >= x.de && agora < x.ate);
      const parada = troca ? -1 : (trocas.findLast((x) => agora >= x.ate)?.entra ?? 0);
      const varrido = troca ? suave(Math.max(0, Math.min(1, (agora - troca.de - CAMINHO * 0.1) / (CAMINHO * 0.8)))) : 1;
      imagens.forEach((imagem, i) => {
        const entrando = troca?.entra === i;
        imagem.mostra(i === parada || troca?.sai === i || entrando);
        imagem.frente(entrando ? 2 : 1);
        imagem.varre(entrando ? varrido : 1, troca?.lado);
      });
      cubo.aplica();
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
