// Cubo, movimento simples: a imagem toma a sala inteira e troca andando num sentido só, para a esquerda, para a
// direita, para cima ou para baixo; o texto do post entra e sai no mesmo sentido. Sem efeito: só o empurrão, com a
// curva calma de js/simples.js. Pedido da direção em 22/11/2026 (mais opções em 3D, e mais simples).
//   - cuboPassa: a fita de imagens anda uma imagem pela tira esquerda | fundo | direita e dobra as duas quinas;
//   - cuboSobe: cada trecho de parede troca de imagem na vertical, todos juntos, e o teto segue (do fundo para a boca).
// Família "cubo", medidas exatas: js/cubo.js.

import { MARCA, POSTS } from './conteudo.js';
import { CSS_DO_CUBO, CSS_DO_POST, EMENDA_NA_QUINA, LUGAR, MEDIDAS, TIRA, criaCubo, criaFita, criaPost, focoPara } from './cubo.js';
import { EMPURRA, criaCurvas, linhasDoPost, trocaPara } from './simples.js';

const PARADA = 3.2;        // s de leitura
const PASSA = 1.7;         // s do empurrão
const RECUO = 6.2;         // m do olho até a quina, na diagonal

const comum = Object.freeze({
  origem: 'original',
  familia: 'cubo',
  leva: 3,
  usos: ['post', 'story', 'slideshow', 'midia-interna', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
});

/** O olho na diagonal de uma quina do fundo, com a quina em quadro. */
function naQuina(k, lado) {
  const sinal = lado === 'direita' ? 1 : -1;
  const x = lado === 'direita' ? LUGAR.quinaDireita : LUGAR.quinaEsquerda;
  const recuo = (RECUO * (k.paisagem ? 1.3 : 1)) / Math.SQRT2;
  return { x: x - sinal * recuo, y: 4.6, z: LUGAR.fundo + recuo, ax: x - sinal * 1.1, ay: 5.1, az: LUGAR.fundo, foco: focoPara(k, k.paisagem ? 0.9 : 0.74) };
}

/** As trocas em sequência: `passo.p` anima de 0 a n. Devolve o total do laço. */
function trocas(tl, linhas, passo, vem) {
  const n = linhas.length;
  let t = 0;
  for (let i = 0; i < n; i += 1) {
    t += PARADA;
    tl.to(passo, { p: i + 1, duration: PASSA, ease: EMPURRA }, t);
    t = Math.max(t + PASSA, trocaPara(tl, linhas[i], linhas[(i + 1) % n], t + 0.05, vem));
  }
  tl.to({}, { duration: 0 }, t);
  return t;
}

/** @param {{ id: string, nome: string, vem: 'direita'|'esquerda', fotos: string[], posts?: object[] }} def */
export function cuboPassa({ id, nome, vem, fotos, posts = POSTS.slice(0, 3) }) {
  return {
    ...comum,
    id,
    nome,
    conteudo: { fotos, teto: 'splat__riscos', posts, lugar: `${MARCA.lugar} · ${MARCA.endereco}`, perfil: MARCA.perfil },
    css: `
      --luz: 0.82;
      ${CSS_DO_CUBO}
      ${CSS_DO_POST}
    `,
    monta(palco, c, k) {
      criaCurvas(k);
      const lista = [c.fotos].flat();
      const textos = [c.posts].flat();
      const cubo = criaCubo(k);
      const passo = k.paisagem ? 15.36 : 7.68;
      const fita = criaFita(cubo, k, lista, { passo, corre: true });
      cubo.telas.teto.append(k.foto(c.teto));
      const post = criaPost(k, lista.map((_, i) => textos[i % textos.length]), c);
      palco.append(cubo.cena, post.cabeca, post.base);
      const linhas = linhasDoPost(k, post, vem);

      const sinal = vem === 'direita' ? 1 : -1;      // o que vem da direita anda para a esquerda
      const pose = naQuina(k, vem);
      const anda = { p: 0 };
      const tl = k.tl();
      const total = trocas(tl, linhas, anda, vem);
      const escreve = () => {
        fita.poe(EMENDA_NA_QUINA + sinal * anda.p * passo);
        const volta = (tl.time() / total) * Math.PI * 2;   // a câmera respira e termina onde começou
        Object.assign(cubo.cam, pose, { x: pose.x + 0.3 * Math.sin(volta), ax: pose.ax - 0.5 * Math.sin(volta) });
        cubo.aplica();
      };
      tl.eventCallback('onUpdate', escreve);
      escreve();
      return tl;
    },
  };
}

/** @param {{ id: string, nome: string, vem: 'baixo'|'cima', conjuntos: string[][], tetos: string[], posts?: object[] }} def */
export function cuboSobe({ id, nome, vem, conjuntos, tetos, posts = POSTS.slice(0, 3) }) {
  return {
    ...comum,
    id,
    nome,
    conteudo: { conjuntos, tetos, posts, lugar: `${MARCA.lugar} · ${MARCA.endereco}`, perfil: MARCA.perfil },
    css: `
      --luz: 0.82;
      ${CSS_DO_CUBO}
      ${CSS_DO_POST}
      .coluna { position: absolute; top: 0; height: 100%; overflow: hidden; }
      .coluna > div { position: absolute; left: 0; top: 0; width: 100%; will-change: transform; }
      .coluna img { display: block; width: 100%; object-fit: cover; }
    `,
    monta(palco, c, k) {
      criaCurvas(k);
      const grupos = c.conjuntos.map((lista) => [lista].flat());
      const doTeto = [c.tetos].flat();
      const textos = [c.posts].flat();
      const n = grupos.length;
      const cubo = criaCubo(k);
      const { metro } = cubo;
      const passo = k.paisagem ? 15.36 : 7.68;
      const sobe = vem === 'baixo';
      // cada pilha tem as n imagens e mais a primeira de novo; quem desce empilha ao contrário
      const pilhas = [];
      const empilha = (ids, altura) => {
        const pilha = k.el('div', {}, (sobe ? ids : [...ids].reverse()).map((foto) => k.foto(foto, { style: { height: `${altura}px` } })));
        pilhas.push({ pilha, altura });
        return pilha;
      };
      for (let i = 0; (i * passo - EMENDA_NA_QUINA) < TIRA.comprimento; i += 1) {
        const inicio = i * passo - EMENDA_NA_QUINA;
        const parede = inicio + passo / 2 < TIRA.fundo ? 'esquerda' : inicio + passo / 2 < TIRA.direita ? 'fundo' : 'direita';
        const ids = Array.from({ length: n + 1 }, (_, j) => grupos[j % n][i % grupos[j % n].length]);
        cubo.telas[parede].append(k.el('div.coluna', { style: { left: `${(inicio - TIRA[parede]) * metro}px`, width: `${passo * metro + 1}px` } },
          empilha(ids, MEDIDAS[parede][1] * metro)));
      }
      cubo.telas.teto.append(k.el('div.coluna', { style: { left: '0', width: '100%' } },
        empilha(Array.from({ length: n + 1 }, (_, j) => doTeto[(j % n) % doTeto.length]), MEDIDAS.teto[1] * metro)));

      const post = criaPost(k, grupos.map((_, i) => textos[i % textos.length]), c);
      palco.append(cubo.cena, post.cabeca, post.base);
      const linhas = linhasDoPost(k, post, vem);

      // a quina direita do fundo, com o teto no alto do quadro
      const pose = { x: 0.4, y: 2.6, z: -6.4, ax: 3.6, ay: 5.7, az: LUGAR.fundo, foco: focoPara(k, k.paisagem ? 0.86 : 0.7) };
      const anda = { p: 0 };
      const tl = k.tl();
      const total = trocas(tl, linhas, anda, vem);
      const escreve = () => {
        for (const { pilha, altura } of pilhas) pilha.style.transform = `translate3d(0, ${(sobe ? -anda.p : anda.p - n) * altura}px, 0)`;
        const volta = (tl.time() / total) * Math.PI * 2;
        Object.assign(cubo.cam, pose, { ay: pose.ay + 0.35 * Math.sin(volta) });
        cubo.aplica();
      };
      tl.eventCallback('onUpdate', escreve);
      escreve();
      return tl;
    },
  };
}
