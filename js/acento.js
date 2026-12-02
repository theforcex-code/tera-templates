// Família "acento": a transição é o próprio acento do TÉRA. O acento do logo que está na página é a semente da
// página seguinte: ele cresce, sempre com a mesma forma (só escala e posição, nunca deformado), até cobrir o quadro,
// e o que estava dentro dele vira a página. Depois um acento novo sai do É e espera a vez. Pedido da direção em
// 22/11/2026. Dois preenchimentos: 'pb' (páginas preta e branca alternadas; logo e texto invertem sozinhos) e
// 'imagem' (o acento abre em branco e traz a imagem atrás dele). Quatro caminhos: 'abre' (cresce no lugar),
// 'solta' (vai ao meio do quadro e abre), 'desce' (cai até a base e abre), 'lado' (corre para a direita e abre).
// Um molde é um arquivo de poucas linhas: export default moldeAcento({ id, nome, caminho, fundo, … }).

import { MARCA, POSTS } from './conteudo.js';
import { CSS_DO_POST, criaPost } from './cubo.js';
import { CSS_DA_ASSINATURA, criaAssinatura } from './logo-movimento.js';
import { CHEGA, EMPURRA, criaCurvas, linhasDoPost, trocaPara } from './simples.js';

// o acento na caixa do logo em linha (947,82 × 190,55, logo final de 24/11/2026; o topo da caixa é o topo do acento)
const CAIXA = 947.816;
const ACENTO = Object.freeze([[180.13, 2.503], [165.047, 30.034], [175.056, 35.179], [210.159, 25.098], [210.159, 0]]);
const BASE_DO_ACENTO = 35.179;                               // de onde ele nasce: o alto do É
// o maior retângulo em pé que cabe dentro do acento: é ele que tem de cobrir o quadro no fim
const MIOLO = Object.freeze({ cx: 195.723, cy: 13.9, largura: 28.87, altura: 21.46 });
const SOBRA = 1.05;

const PARADA = 3.0;        // s de leitura
const NASCE = 0.5;         // s do acento novo saindo do É
const ATRASO_DA_IMAGEM = 0.14;   // fração da abertura em que só o branco anda, antes da imagem

/** Os passos de cada caminho: [duração em s, fração da escala (0 = acento, 1 = quadro), meio do acento (em quadros), curva]. */
const CAMINHOS = {
  abre: () => [[1.6, 1, null, EMPURRA]],
  solta: () => [[0.75, 0.2, [0.5, 0.42], CHEGA], [1.15, 1, [0.5, 0.5], EMPURRA, 0.2]],
  desce: (c0) => [[0.7, 0.16, [c0[0], 0.78], 'power3.in'], [1.15, 1, [0.5, 0.5], EMPURRA, 0.12]],
  lado: (c0) => [[0.75, 0.16, [0.8, c0[1] + 0.03], CHEGA], [1.15, 1, [0.5, 0.5], EMPURRA, 0.15]],
};

const CSS_DO_ACENTO = `
  ${CSS_DO_POST}
  ${CSS_DA_ASSINATURA}
  .ac-folha { position: absolute; inset: 0; will-change: clip-path; }
  .ac-folha > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: brightness(0.62); will-change: clip-path; }
  .ac-logo { position: absolute; }
`;

/**
 * @param {{ id: string, nome: string, caminho: 'abre'|'solta'|'desce'|'lado', fundo?: 'pb'|'imagem', posts?: object[],
 *   fotos?: string[], usos?: string[] }} def
 */
export function moldeAcento({ id, nome, caminho, fundo = 'pb', posts = [POSTS[7], POSTS[0], POSTS[1], POSTS[2]], fotos = [], usos = ['post', 'story', 'slideshow', 'midia-interna'] }) {
  return {
    id,
    nome,
    origem: 'original',
    familia: 'acento',
    usos,
    formatos: ['4:5', '9:16', '1:1', '16:9'],
    conteudo: { posts, fotos, lugar: `${MARCA.lugar} · ${MARCA.endereco}`, perfil: MARCA.perfil },
    css: CSS_DO_ACENTO,
    monta(palco, c, k) {
      criaCurvas(k);
      const { L, A } = k;
      const comImagem = fundo === 'imagem';
      const imagens = [c.fotos].flat().filter(Boolean);
      const lista = [c.posts].flat();
      // em preto e branco o laço só fecha com número par de páginas
      const n = comImagem ? Math.max(2, imagens.length) : lista.length - (lista.length % 2);
      const paginas = Array.from({ length: n }, (_, i) => lista[i % lista.length]);

      // o logo: largura e lugar em px, para o acento da semente cair exatamente em cima do É
      const alto = A / L > 1.6;
      const largura = L * (k.paisagem ? 0.3 : 0.52);
      const x0 = L * (k.paisagem ? 0.03 : 0.05);
      const y0 = L * (k.paisagem ? 0.03 : alto ? 0.09 : 0.055);
      const s0 = largura / CAIXA;                                     // px por unidade do logo
      const S = Math.max(L / MIOLO.largura, A / MIOLO.altura) * SOBRA; // escala em que o miolo do acento cobre o quadro
      const c0 = [x0 + MIOLO.cx * s0, y0 + MIOLO.cy * s0];            // o meio do miolo, com o acento no lugar

      // a folha i é a página i + 1; a última é só a semente que fecha o laço
      const fundoDa = (i) => (comImagem ? '#fff' : (i + 1) % 2 ? '#fff' : '#000');
      const folhas = Array.from({ length: n + 1 }, (_, i) => {
        const img = comImagem && i < n ? k.foto(imagens[(i + 1) % imagens.length]) : null;
        const folha = k.el('div.ac-folha', { style: { background: fundoDa(i) } });
        return { folha, img, est: { k: 0, cx: c0[0], cy: c0[1], nasce: i === 0 ? 1 : 0 } };
      });
      const base = comImagem ? k.foto(imagens[0], { style: { position: 'absolute', inset: '0', width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.62)' } }) : null;

      const assina = criaAssinatura(k, { cor: 'branco' });
      assina.acento.style.display = 'none';     // o acento é a semente
      const logo = k.el('div.ac-logo', { style: { left: `${x0}px`, top: `${y0}px`, width: `${largura}px` } }, assina.raiz);
      const post = criaPost(k, paginas, c);
      // em preto e branco, logo e texto invertem sozinhos conforme a página passa por baixo
      if (!comImagem) for (const el of [logo, post.base]) el.style.mixBlendMode = 'difference';
      // a imagem de cada folha vai por cima do branco dela, com o seu próprio recorte
      palco.append(...[base].filter(Boolean), ...folhas.flatMap(({ folha, img }) => [folha, img].filter(Boolean)), logo, post.base);
      for (const { img } of folhas) if (img) Object.assign(img.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.62)' });
      const linhas = linhasDoPost(k, post, 'baixo');

      const passos = CAMINHOS[caminho](c0.map((v, i) => v / (i ? A : L)));
      const tl = k.tl();
      let t = 0;
      for (let i = 0; i < n; i += 1) {
        t += PARADA;
        const { est } = folhas[i];
        let quando = t;
        for (const [dura, fracao, meio, curva, espera = 0] of passos) {
          quando += espera;
          const alvo = meio ? { k: fracao, cx: meio[0] * L, cy: meio[1] * A } : { k: fracao };
          tl.to(est, { ...alvo, duration: dura, ease: curva }, quando);
          quando += dura;
        }
        trocaPara(tl, linhas[i], linhas[(i + 1) % n], quando - 1.15, 'baixo');
        tl.fromTo(folhas[i + 1].est, { nasce: 0 }, { nasce: 1, duration: NASCE, ease: 'power3.out', immediateRender: false }, quando + 0.2);
        t = quando + 0.2 + NASCE;
      }
      tl.to({}, { duration: 0 }, t);

      const semCaminho = caminho === 'abre';
      const recorte = (est, kk) => {
        const s = s0 * (S / s0) ** kk;
        // crescendo no lugar, o meio anda junto com a escala (um zoom com ponto fixo); nos outros, vem do caminho
        const q = (s - s0) / (S - s0);
        const cx = semCaminho ? c0[0] + (L / 2 - c0[0]) * q : est.cx;
        const cy = semCaminho ? c0[1] + (A / 2 - c0[1]) * q : est.cy;
        return `polygon(${ACENTO.map(([x, y]) => {
          const yy = BASE_DO_ACENTO - (BASE_DO_ACENTO - y) * est.nasce;
          return `${(cx + (x - MIOLO.cx) * s).toFixed(2)}px ${(cy + (yy - MIOLO.cy) * s).toFixed(2)}px`;
        }).join(',')})`;
      };
      const escreve = () => {
        for (const { folha, img, est } of folhas) {
          const some = est.nasce <= 0 && est.k <= 0;
          folha.style.visibility = some ? 'hidden' : 'visible';
          if (!some) folha.style.clipPath = est.k >= 1 ? 'none' : recorte(est, est.k);
          if (img) {
            const kk = Math.max(0, (est.k - ATRASO_DA_IMAGEM) / (1 - ATRASO_DA_IMAGEM));
            img.style.visibility = est.k <= ATRASO_DA_IMAGEM ? 'hidden' : 'visible';
            img.style.clipPath = est.k >= 1 ? 'none' : recorte(est, kk);
          }
        }
      };
      tl.eventCallback('onUpdate', escreve);
      escreve();
      return tl;
    },
  };
}
