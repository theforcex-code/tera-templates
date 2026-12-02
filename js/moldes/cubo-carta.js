// Cubo · Carta: a imagem intacta no quadro inteiro e, colada no canto, uma etiqueta branca chapada com o post
// completo (logo, título, texto de apoio, pé), como a ficha de uma obra. A imagem abraça a quina direita; trocar de
// conteúdo é a fita de imagens andar pelas paredes, dobrando a quina, até a seguinte parar no lugar. Na etiqueta o
// texto troca linha a linha. Original TÉRA (sem vídeo de referência). Família "cubo", medidas exatas: js/cubo.js.

import { MARCA, POSTS } from '../conteudo.js';
import { CSS_DO_CUBO, CSS_DO_POST, LUGAR, TIRA, criaCubo, criaFita, focoPara, linhasDe, trocaLinhas } from '../cubo.js';

const PARADA = 4.0;        // s de leitura
const ANDA = 2.0;          // s da fita de uma imagem à seguinte
const RECUO = 6.0;         // m do olho até a quina, na diagonal

export default {
  id: 'cubo-carta',
  nome: 'Carta',
  origem: 'original',
  familia: 'cubo',
  leva: 2,
  usos: ['post', 'story', 'slideshow', 'midia-interna', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    fotos: ['splat__sala-r', 'splat__relva-r', 'materia__corredor-retrato'],
    teto: 'splat__riscos',
    posts: [POSTS[1], POSTS[4], POSTS[0]],
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
    perfil: MARCA.perfil,
  },
  css: `
    ${CSS_DO_CUBO}
    ${CSS_DO_POST}
    .carta { position: absolute; left: 0; bottom: 0; width: 76cqw; background: #fff; color: #000; padding: 4.4cqw 5cqw 5cqw; display: grid; gap: 3cqw; }
    .carta-cabeca { display: grid; grid-template-columns: 1fr auto; align-items: start; margin-bottom: 4cqw; }
    .carta-cabeca .m-logo { width: 25cqw; }
    .carta .post-titulo { font-size: 7.4cqw; max-width: none; }
    .carta .post-texto { max-width: none; }
    @container (aspect-ratio < 0.65) {
      .carta { width: 88cqw; bottom: 12cqw; padding: 5cqw 5cqw 6cqw; }
      .carta .post-titulo { font-size: 9cqw; }
    }
    @container (aspect-ratio > 0.9) { .carta { width: 66cqw; } .carta .post-titulo { font-size: 6.2cqw; } .carta-cabeca .m-logo { width: 21cqw; } }
    @container (aspect-ratio > 1.2) {
      .carta { width: 40cqw; padding: 2.4cqw 3cqw 3cqw; gap: 1.5cqw; }
      .carta-cabeca { margin-bottom: 2.4cqw; } .carta-cabeca .m-logo { width: 15cqw; }
      .carta .post-titulo { font-size: 3.9cqw; }
    }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const posts = fotos.map((_, i) => [c.posts].flat()[i % [c.posts].flat().length]);
    const n = fotos.length;
    const cubo = criaCubo(k);
    const passo = k.paisagem ? 15.36 : 7.68;
    const fita = criaFita(cubo, k, fotos, { passo, corre: true });
    // com d = centro(i), a imagem i fica centrada na quina direita
    const centro = (i) => i * passo + passo / 2 - TIRA.direita;
    cubo.telas.teto.append(k.foto(c.teto));

    const conta = k.el('p.post-miudo');
    const titulos = posts.map((p) => k.el('h2.post-titulo', { texto: p.titulo }));
    const textos = posts.map((p) => k.el('p.post-texto', { texto: p.texto }));
    palco.append(
      cubo.cena,
      k.el('div.carta', {},
        k.el('div.carta-cabeca', {}, k.logo('linha', 'preto'), conta),
        k.el('div.post-pilha', {}, titulos),
        k.el('div.post-pilha', {}, textos),
        k.el('div.post-pe', {}, k.el('p.post-miudo', { texto: c.lugar }), k.el('p.post-miudo', { texto: c.perfil }))));
    const linhas = posts.map((_, i) => [...linhasDe(k, titulos[i], { escondido: i > 0 }), ...linhasDe(k, textos[i], { escondido: i > 0 })]);

    // c.imagem: 'perto' (padrão) = a quina enche o quadro; 'longe' = a câmera recua e a imagem vai para trás
    const recuo = (RECUO * (c.imagem === 'longe' ? 1.8 : 1) * (k.paisagem ? 1.3 : 1)) / Math.SQRT2;
    Object.assign(cubo.cam, {
      x: LUGAR.quinaDireita - recuo, y: 4.7, z: LUGAR.fundo + recuo,
      ax: LUGAR.quinaDireita - 0.2, ay: 5.6, az: LUGAR.fundo, foco: focoPara(k, k.paisagem ? 0.9 : 0.76),
    });

    const anda = { d: centro(0) };
    const tl = k.tl();
    const trocas = [];
    let t = 0;
    for (let i = 0; i < n; i += 1) {
      t += PARADA;
      tl.to(anda, { d: centro(i + 1), duration: ANDA, ease: 'power3.inOut' }, t);
      trocaLinhas(tl, linhas[i], linhas[(i + 1) % n], t + 0.1, { espera: ANDA * 0.5 });
      trocas.push(t + ANDA * 0.5);
      t += ANDA;
    }
    tl.to({}, { duration: 0 }, t);
    const total = t;

    const escreve = () => {
      const agora = tl.time() % total;
      const qual = trocas.filter((quando) => agora >= quando).length % n;
      conta.textContent = `${qual + 1}/${n}`;
      fita.poe(anda.d);
      cubo.aplica();
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
