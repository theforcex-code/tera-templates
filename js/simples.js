// Moldes simples: só texto de post que entra e sai, para a esquerda, para a direita, para cima ou para baixo, com
// uma curva de movimento calma (chega devagar, não quica). Pedido da direção em 22/11/2026: peças mais simples, sem
// efeito. Três jeitos, todos pela mesma fábrica:
//   - texto: o fundo fica (preto ou branco) e só as linhas trocam, cada uma na sua máscara;
//   - imagem: a foto toma o quadro inteiro e é empurrada pela seguinte, no mesmo sentido do texto;
//   - páginas: preto e branco alternados; a página inteira (logo, título, texto e pé) empurra a anterior.
// Um molde é um arquivo de poucas linhas: export default moldeSimples({ id, nome, vem, fundo, … }).

import { MARCA, POSTS, PROGRAMA } from './conteudo.js';
import { CSS_DO_POST, criaPost, linhasDe } from './cubo.js';

export const CHEGA = 'chega';          // entrada: arranca e pousa devagar
export const EMPURRA = 'empurra';      // troca de página ou de imagem: sai do lugar com peso e freia longo
const CURVAS = { [CHEGA]: '0.16,1,0.3,1', [EMPURRA]: '0.76,0,0.18,1' };

const PARADA = 3.0;        // s de leitura
const SAI = 0.55;          // s da saída das linhas
const ENTRA = 1.1;         // s da entrada das linhas
const PASSA = 1.3;         // s de uma página (ou imagem) empurrando a outra
// de onde o conteúdo vem → para onde ele anda no quadro (x, y); o que sai segue no mesmo sentido
const SENTIDO = { baixo: [0, -1], cima: [0, 1], direita: [-1, 0], esquerda: [1, 0] };
const FORA = 130;          // % da linha para sumir na máscara, na vertical
const DE_LADO = 104;       // % da linha para sumir na máscara, na horizontal

/** Posts de programação de exemplo: o formato no título, o dia e a hora no apoio. */
export const POSTS_DA_PROGRAMACAO = Object.freeze(PROGRAMA.map((p) => Object.freeze({
  titulo: p.o_que,
  texto: `${p.quando}, na ${p.onde}. Exemplo de grade: a agenda da sala sai em ${MARCA.perfil}.`,
})));

const CSS_DO_SIMPLES = `
  ${CSS_DO_POST}
  .s-trilho { position: absolute; left: 0; top: 0; width: 100%; height: 100%; will-change: transform; }
  .s-trilho > * { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
  .s-trilho > img { object-fit: cover; filter: brightness(0.6); }
  .s-pagina { background: #000; color: #fff; overflow: hidden; }
  .s-pagina.clara { background: #fff; color: #000; }
`;

// quanto = -1: fora da máscara do lado de onde o texto vem; +1: fora do lado para onde ele vai
const desloca = ([x, y], quanto) => (x ? { xPercent: x * DE_LADO * quanto } : { yPercent: y * FORA * quanto });
const PARADO = Object.freeze({ xPercent: 0, yPercent: 0 });

/** Registra as duas curvas da casa (CHEGA e EMPURRA) no GSAP do molde. */
export function criaCurvas(k) {
  for (const [nomeDaCurva, pontos] of Object.entries(CURVAS)) k.CustomEase.create(nomeDaCurva, pontos);
}

/** As linhas de cada conteúdo de um post (criaPost): as do primeiro à vista, as outras fora da máscara, do lado de onde vêm. */
export function linhasDoPost(k, post, vem) {
  const linhas = post.titulos.map((_, i) => [...linhasDe(k, post.titulos[i]), ...linhasDe(k, post.textos[i])]);
  linhas.slice(1).forEach((grupo) => k.gsap.set(grupo, desloca(SENTIDO[vem], -1)));
  return linhas;
}

/** Sai um texto e entra o seguinte, no mesmo sentido. Devolve o instante em que o seguinte acabou de entrar. */
export function trocaPara(tl, saem, entram, t, vem, { espera = 0.45 } = {}) {
  const sentido = SENTIDO[vem];
  tl.fromTo(saem, PARADO, { ...desloca(sentido, 1), duration: SAI, ease: 'power3.in', stagger: 0.04, immediateRender: false }, t);
  tl.fromTo(entram, desloca(sentido, -1), { ...PARADO, duration: ENTRA, ease: CHEGA, stagger: 0.07, immediateRender: false }, t + espera);
  return t + espera + ENTRA + 0.07 * Math.max(0, entram.length - 1);
}

/**
 * @param {{ id: string, nome: string, vem: 'baixo'|'cima'|'direita'|'esquerda', fundo?: 'preto'|'branco'|'imagem',
 *   paginas?: boolean, posts?: object[], fotos?: string[], usos?: string[] }} def
 */
export function moldeSimples({ id, nome, vem, fundo = 'preto', paginas = false, posts = POSTS.slice(0, 3), fotos = [], usos = ['post', 'story', 'midia-interna'] }) {
  const sentido = SENTIDO[vem];
  const claro = fundo === 'branco';
  return {
    id,
    nome,
    origem: 'original',
    familia: 'simples',
    usos,
    formatos: ['4:5', '9:16', '1:1', '16:9'],
    conteudo: { posts, fotos, lugar: `${MARCA.lugar} · ${MARCA.endereco}`, perfil: MARCA.perfil },
    css: `${CSS_DO_SIMPLES}${claro && !paginas ? '\n  color: #000; background: #fff;' : ''}`,
    monta(palco, c, k) {
      criaCurvas(k);
      const lista = [c.posts].flat();
      const n = lista.length;
      const tl = k.tl();
      const anda = { p: 0 };
      // o trilho leva as páginas ou as imagens, uma depois da outra no sentido do movimento, com a primeira repetida no fim
      const noTrilho = (filhos) => {
        filhos.forEach((filho, i) => { filho.style.transform = `translate(${-sentido[0] * i * 100}%, ${-sentido[1] * i * 100}%)`; });
        return k.el('div.s-trilho', {}, filhos);
      };
      let trilho = null;
      let t = 0;

      if (paginas) {
        trilho = noTrilho(Array.from({ length: n + 1 }, (_, i) => {
          const branca = ((i % n) % 2 === 1) !== claro;
          const post = criaPost(k, [lista[i % n]], { ...c, logo: branca ? 'preto' : 'branco' });
          return k.el(`section.s-pagina${branca ? '.clara' : ''}`, {}, post.cabeca, post.base);
        }));
        palco.append(trilho);
        for (let i = 0; i < n; i += 1) {
          t += PARADA;
          tl.to(anda, { p: i + 1, duration: PASSA, ease: EMPURRA }, t);
          t += PASSA;
        }
      } else {
        const imagens = [c.fotos].flat().filter(Boolean);
        if (fundo === 'imagem' && imagens.length) {
          trilho = noTrilho(Array.from({ length: n + 1 }, (_, i) => k.foto(imagens[(i % n) % imagens.length])));
          palco.append(trilho);
        }
        const post = criaPost(k, lista, { ...c, logo: claro ? 'preto' : 'branco' });
        palco.append(post.cabeca, post.base);
        const linhas = linhasDoPost(k, post, vem);
        for (let i = 0; i < n; i += 1) {
          t += PARADA;
          if (trilho) tl.to(anda, { p: i + 1, duration: PASSA, ease: EMPURRA }, t + 0.05);
          t = trocaPara(tl, linhas[i], linhas[(i + 1) % n], t, vem);
        }
      }
      tl.to({}, { duration: 0 }, t);

      if (trilho) {
        const escreve = () => { trilho.style.transform = `translate3d(${sentido[0] * anda.p * k.L}px, ${sentido[1] * anda.p * k.A}px, 0)`; };
        tl.eventCallback('onUpdate', escreve);
        escreve();
      }
      return tl;
    },
  };
}
