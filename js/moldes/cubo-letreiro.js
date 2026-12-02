// Cubo · Letreiro: a tipografia anda pela sala. Uma frase em corpo gigante corre pelas três paredes por cima da
// imagem: entra pela lateral direita, dobra as duas quinas e sai pela esquerda. Não há fio nenhum desenhando a sala;
// quem mostra a quina é a própria letra quando dobra. A câmera vai devagar de uma quina à outra e volta. De frente,
// o texto de apoio troca a cada frase. Original TÉRA (sem vídeo de referência). Família "cubo": js/cubo.js.

import { MARCA, POSTS } from '../conteudo.js';
import { CSS_DO_CUBO, CSS_DO_POST, EMENDA_NA_QUINA, LUGAR, MEDIDAS, TIRA, criaCamadas, criaCubo, criaFita, focoPara, linhasDe, trocaLinhas } from '../cubo.js';

const VELOCIDADE = 4.4;    // metros de parede por segundo
const CORPO = 1.9;         // m: altura do corpo da frase
const ENTRE = 0.9;         // espaço entre uma frase e outra, em corpos
const MEIO = 5.7;          // m acima do piso: a linha onde a frase corre
const RECUO = 5.0;         // m do olho até a quina, na diagonal

export default {
  id: 'cubo-letreiro',
  nome: 'Letreiro',
  origem: 'original',
  familia: 'cubo',
  leva: 2,
  usos: ['post', 'story', 'midia-interna', 'ooh', 'sinalizacao'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    fotos: ['splat__riscos-r', 'materia__nuvem-marrom', 'splat__fuga', 'materia__fatias'],
    teto: 'splat__riscos',
    posts: [POSTS[7], POSTS[0], POSTS[1]],      // o título de cada um é a frase que corre
    lugar: `${MARCA.lugar} · ${MARCA.endereco}`,
    perfil: MARCA.perfil,
  },
  css: `
    --luz: 0.62;
    ${CSS_DO_CUBO}
    ${CSS_DO_POST}
    .letreiro { position: absolute; left: 0; margin: 0; white-space: nowrap; line-height: 1; will-change: transform; color: #fff;
      font-family: var(--m-titulo); font-weight: 500; letter-spacing: -0.04em; }
    .letreiro span { display: inline-block; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const posts = [c.posts].flat();
    const cubo = criaCubo(k);
    const { metro } = cubo;
    criaFita(cubo, k, fotos, { passo: k.paisagem ? 15.36 : 7.68 }).poe(EMENDA_NA_QUINA);
    cubo.telas.teto.append(k.foto(c.teto));

    const camadas = criaCamadas(cubo, k);
    const letreiros = Object.entries(camadas).map(([parede, camada]) => {
      // duas voltas da sequência de frases, para a emenda nunca aparecer
      const letreiro = k.el('p.letreiro', { style: { fontSize: `${CORPO * metro}px`, top: `${(MEDIDAS[parede][1] - MEIO) * metro}px` } },
        [0, 1].flatMap(() => posts.map((p) => k.el('span', { texto: p.titulo, style: { marginRight: `${ENTRE}em` } }))));
      camada.append(letreiro);
      return { parede, letreiro };
    });

    const textos = posts.map((p) => k.el('p.post-texto', { texto: p.texto }));
    palco.append(
      cubo.cena,
      k.el('div.post-logo', {}, k.logo('linha', 'branco')),
      k.el('div.post-base', {},
        k.el('div.post-pilha', {}, textos),
        k.el('div.post-pe', {}, k.el('p.post-miudo', { texto: c.lugar }), k.el('p.post-miudo', { texto: c.perfil }))));
    const linhas = textos.map((texto, i) => linhasDe(k, texto, { escondido: i > 0 }));

    const recuo = (RECUO * (k.paisagem ? 1.3 : 1)) / Math.SQRT2;
    const vista = (lado) => ({ x: lado * (LUGAR.quinaDireita - recuo), z: LUGAR.fundo + recuo, ax: lado * (LUGAR.quinaDireita - 0.5), az: LUGAR.fundo });
    Object.assign(cubo.cam, { y: 4.4, ay: 4.9, foco: focoPara(k, k.paisagem ? 0.8 : 0.58) }, vista(1));

    const spans = [...letreiros[0].letreiro.children];
    const periodo = letreiros[0].letreiro.scrollWidth / 2;              // px de uma volta da sequência
    // com frases curtas, duas voltas não cobrem a tira: completa até cobrir
    const voltas = Math.ceil((TIRA.comprimento * metro) / periodo);
    for (const { letreiro } of letreiros) {
      for (let v = 1; v < voltas; v += 1) letreiro.append(...spans.slice(0, posts.length).map((span) => span.cloneNode(true)));
    }
    const duracao = periodo / metro / VELOCIDADE;
    const corre = { x: 0 };
    const tl = k.tl();
    tl.to(corre, { x: periodo, duration: duracao, ease: 'none' }, 0);
    // a câmera acompanha: vai até a quina esquerda na primeira metade e volta na segunda
    tl.to(cubo.cam, { ...vista(-1), duration: duracao / 2, ease: 'sine.inOut' }, 0);
    tl.to(cubo.cam, { ...vista(1), duration: duracao / 2, ease: 'sine.inOut' }, duracao / 2);
    // o texto de apoio troca quando a frase dele entra pela boca da lateral direita (uns 3 s antes de chegar à quina)
    posts.forEach((_, i) => {
      if (i === 0) return;
      const chegada = (spans[i].offsetLeft / periodo) * duracao;
      trocaLinhas(tl, linhas[i - 1], linhas[i], chegada - 0.5);
    });
    // a última troca tem de acabar antes de o laço virar: cada linha a mais do primeiro texto pede 0,06 s
    trocaLinhas(tl, linhas[posts.length - 1], linhas[0], duracao - 1.5 - 0.06 * Math.max(0, linhas[0].length - 1), { espera: 0.5 });

    const escreve = () => {
      for (const { parede, letreiro } of letreiros) {
        letreiro.style.transform = `translate3d(${(TIRA.comprimento - TIRA[parede]) * metro - (corre.x % periodo) - voltas * periodo}px, -50%, 0)`;
      }
      cubo.aplica();
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
