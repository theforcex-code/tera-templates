// Cubo · Parede: o texto mora na sala. A lateral esquerda fica preta e recebe o post como texto de parede de museu:
// título e texto de apoio compostos na própria tela, em perspectiva, fugindo para a quina; o fundo e a outra lateral
// seguem com a imagem. Trocar de conteúdo é o texto trocar linha a linha na parede enquanto a imagem do fundo é
// varrida a partir da quina. A câmera só desliza devagar ao longo da parede. De frente ficam só o logo e o pé.
// Original TÉRA (sem vídeo de referência). Família "cubo", medidas exatas: js/cubo.js.

import { MARCA, POSTS } from '../conteudo.js';
import { CSS_DO_CUBO, CSS_DO_POST, EMENDA_NA_QUINA, criaCamadas, criaCubo, criaFita, focoPara, linhasDe, trocaLinhas } from '../cubo.js';

const PARADA = 4.2;        // s de leitura
const TROCA = 1.8;         // s da varredura da imagem
const MURAL = { de: 8.6, largura: 5.6, topo: 1.7 };   // m na lateral esquerda: onde o texto fica (a quina está em 14,72)
const TITULO = 0.84;       // m: corpo do título na parede
const TEXTO = 0.36;        // m: corpo do texto de apoio

export default {
  id: 'cubo-parede',
  nome: 'Parede',
  origem: 'original',
  familia: 'cubo',
  leva: 2,
  usos: ['post', 'story', 'slideshow', 'midia-interna', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    conjuntos: [['materia__sala-rasgada-alta', 'splat__fuga'], ['materia-pb__escadas-rasgadas', 'splat-pb__riscos-r']],
    teto: 'splat__riscos',
    posts: [POSTS[2], POSTS[3], POSTS[0], POSTS[6]],
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
    perfil: MARCA.perfil,
  },
  css: `
    ${CSS_DO_CUBO}
    ${CSS_DO_POST}
    .mural { position: absolute; display: grid; align-content: start; color: #fff; font-family: var(--m-titulo); font-weight: 500; }
    .mural > div { display: grid; }
    .mural > div > * { grid-area: 1 / 1; align-self: start; margin: 0; }
    .mural h2 { line-height: 1; letter-spacing: -0.04em; font-weight: 500; }
    .mural p { line-height: 1.24; }
    .pe-solto { position: absolute; left: 5cqw; right: 5cqw; bottom: 5cqw; }
    @container (aspect-ratio < 0.65) { .pe-solto { bottom: 12cqw; } }
    @container (aspect-ratio > 1.2) { .pe-solto { left: 3cqw; right: 3cqw; bottom: 3cqw; } }
  `,
  monta(palco, c, k) {
    const conjuntos = c.conjuntos.map((lista) => [lista].flat());
    const posts = [0, 1, 2, 3].map((i) => [c.posts].flat()[i % [c.posts].flat().length]);
    const cubo = criaCubo(k);
    const { metro } = cubo;
    const passo = k.paisagem ? 15.36 : 7.68;
    // a imagem só no fundo e na lateral direita: a esquerda é a parede do texto
    const comImagem = { ...cubo, telas: { fundo: cubo.telas.fundo, direita: cubo.telas.direita } };
    criaFita(comImagem, k, conjuntos[0], { passo }).poe(EMENDA_NA_QUINA);
    const camadas = criaCamadas(comImagem, k);
    criaFita(comImagem, k, conjuntos[1 % conjuntos.length], { passo, alvo: (parede) => camadas[parede] }).poe(EMENDA_NA_QUINA);
    cubo.telas.teto.append(k.foto(c.teto));

    const titulos = posts.map((p) => k.el('h2', { texto: p.titulo, style: { fontSize: `${TITULO * metro}px` } }));
    const textos = posts.map((p) => k.el('p', { texto: p.texto, style: { fontSize: `${TEXTO * metro}px` } }));
    const mural = k.el('div.mural', { style: { left: `${MURAL.de * metro}px`, top: `${MURAL.topo * metro}px`, width: `${MURAL.largura * metro}px`, gap: `${0.5 * metro}px` } },
      k.el('div', {}, titulos), k.el('div', {}, textos));
    cubo.telas.esquerda.append(mural);

    palco.append(
      cubo.cena,
      k.el('div.post-logo', {}, k.logo('linha', 'branco')),
      k.el('div.post-pe.pe-solto', {}, k.el('p.post-miudo', { texto: c.lugar }), k.el('p.post-miudo', { texto: c.perfil })));
    const linhas = posts.map((_, i) => [...linhasDe(k, titulos[i], { escondido: i > 0 }), ...linhasDe(k, textos[i], { escondido: i > 0 })]);

    // o olho perto da lateral esquerda, olhando a quina de viés: o texto foge para a direita e o fundo fecha o quadro
    const perto = { x: 0.9, y: 4.6, z: -7.6 };
    const longe = { x: 1.3, y: 4.6, z: -8.6 };
    // em quadro estreito a lente abre e a mira vai um pouco para a esquerda, para o texto caber inteiro
    const estreito = k.razao < 0.65;
    Object.assign(cubo.cam, perto, { ax: -7.8, ay: 5.0, az: estreito ? -11.9 : -12.6, foco: focoPara(k, k.paisagem ? 0.94 : estreito ? 0.5 : 0.7) });

    const varre = { f: 0 };
    const tl = k.tl();
    let t = 0;
    posts.forEach((_, i) => {
      const seguinte = (i + 1) % posts.length;
      tl.fromTo(cubo.cam, i % 2 ? longe : perto, { ...(i % 2 ? perto : longe), duration: PARADA + TROCA, ease: 'sine.inOut', immediateRender: false }, t);
      t += PARADA;
      tl.to(varre, { f: seguinte % 2, duration: TROCA, ease: 'power2.inOut' }, t);
      trocaLinhas(tl, linhas[i], linhas[seguinte], t, { espera: 0.45 });
      t += TROCA;
    });
    tl.to({}, { duration: 0 }, t);

    const escreve = () => {
      // a imagem nova abre a partir da quina esquerda do fundo e segue pela lateral direita; na volta, fecha pelo caminho inverso
      camadas.fundo.style.clipPath = `inset(0 ${(1 - Math.min(1, varre.f * 2)) * 100}% 0 0)`;
      camadas.direita.style.clipPath = `inset(0 ${(1 - Math.max(0, varre.f * 2 - 1)) * 100}% 0 0)`;
      cubo.aplica();
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
