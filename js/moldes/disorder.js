// Desordem: sete fotos numa grade suíça, uma grande e seis pequenas, todas retas. De tempos em tempos a grade
// se rearranja: cada foto desliza para outra casa, primeiro na horizontal e depois na vertical, uma atrás da
// outra. Nada gira, nada desfoca, nada fica transparente: a desordem é só a troca de lugar, e ela sempre
// termina em ordem. A frase da marca fica parada embaixo, fora do caminho das fotos.
// Referência: savee-tile-disorder (15 s de fotos que se embaralham). Refeito em 22/11/2026: a versão com fotos
// inclinadas, desfoque e fios ("parece que foi mal feito", direção) deu lugar a esta, de grade.

import { MARCA, FRASES, PALAVRAS } from '../conteudo.js';

const ARRANJOS = 6;          // quantas arrumações a grade tem antes de voltar à primeira
const PAUSA = 1.5;           // tempo parado em cada arrumação
const PASSO = 0.8;           // duração de cada deslize (um eixo)
const ESPERA_DO_EIXO = 0.45; // a vertical começa quando a horizontal já passou deste tanto do passo
const DEFASAGEM = 0.05;      // atraso entre uma foto e a seguinte
const MARGEM = 3.4;          // em cqmin, a mesma dos rótulos de canto
const VAO = 1.2;             // em cqmin, entre as casas
const TOPO_DA_GRADE = 0.11;  // fração da altura onde a grade começa
const GRANDE = 2;            // a foto grande ocupa 2 x 2 casas

/** Colunas, linhas e pé da grade conforme a proporção do quadro (sempre 12 casas). */
function gradeDe(razao) {
  if (razao > 1.3) return { colunas: 6, linhas: 2, pe: 0.6 };
  if (razao < 0.7) return { colunas: 3, linhas: 4, pe: 0.72 };
  return { colunas: 4, linhas: 3, pe: 0.66 };
}

export default {
  id: 'disorder',
  nome: 'Desordem',
  origem: 'savee-tile-disorder',
  familia: 'grade de imagens',
  usos: ['post', 'story'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: {
    linhas: [FRASES[0].split(' ').slice(0, 2).join(' '), FRASES[0].split(' ').slice(2).join(' ')],
    fotos: ['materia-luz__limiar-de-luz', 'plasma__macro-fluido-perlaceo', 'arquitetura__casarao-ambar', 'sacralidade-4',
      'sacralidade-1', 'sacralidade-5', 'materia-luz__vigas-contra-rocha'],
    cantos: [MARCA.nome, PALAVRAS[4], MARCA.lugar, MARCA.perfil],
  },
  css: `
    background: #fff;
    .m-canto { color: #000; mix-blend-mode: normal; }   /* fundo branco: rótulos e logo do canto em preto */
    .foto { position: absolute; left: 0; top: 0; z-index: 2; overflow: hidden; background: #111; will-change: transform; }
    .foto.grande { z-index: 1; }
    .frase { position: absolute; left: 3.4cqmin; right: 3.4cqmin; bottom: 9cqh; z-index: 3; color: #000;
      font-family: var(--m-titulo); font-weight: 500; font-size: min(11cqw, 8.5cqh); line-height: 0.98; letter-spacing: -0.03em; }
    .frase span { display: block; white-space: nowrap; }
  `,
  monta(palco, c, k) {
    const u = Math.min(k.L, k.A) / 100;
    const { colunas, linhas, pe } = gradeDe(k.L / k.A);
    const margem = MARGEM * u;
    const vao = VAO * u;
    const topo = TOPO_DA_GRADE * k.A;
    const casaL = (k.L - 2 * margem - (colunas - 1) * vao) / colunas;
    const casaA = (pe * k.A - topo - (linhas - 1) * vao) / linhas;
    const lugar = ([coluna, linha]) => ({ x: margem + coluna * (casaL + vao), y: topo + linha * (casaA + vao) });

    const nomes = [c.fotos].flat().slice(0, colunas * linhas - GRANDE * GRANDE + 1);
    const fotos = nomes.map((foto, i) => {
      const casas = i === 0 ? GRANDE : 1;
      return k.el(`figure.foto${i === 0 ? '.grande' : ''}`, { style: { width: `${casas * casaL + (casas - 1) * vao}px`, height: `${casas * casaA + (casas - 1) * vao}px` } }, k.foto(foto));
    });
    const frase = k.el('h2.frase', {}, [c.linhas].flat().map((linha) => k.el('span', { texto: linha })));
    palco.append(...fotos, frase, k.cantos(c.cantos));

    // cada arrumação: a casa da foto grande (canto de cima, à esquerda) e, embaralhadas, as casas das pequenas
    const sorteio = k.sorte(15);
    const arruma = (anterior) => {
      let grande = anterior?.[0];
      while (!grande || (anterior && grande[0] === anterior[0][0] && grande[1] === anterior[0][1])) {
        grande = [Math.floor(sorteio() * (colunas - GRANDE + 1)), Math.floor(sorteio() * (linhas - GRANDE + 1))];
      }
      const livres = [];
      for (let linha = 0; linha < linhas; linha += 1) {
        for (let coluna = 0; coluna < colunas; coluna += 1) {
          const naGrande = coluna >= grande[0] && coluna < grande[0] + GRANDE && linha >= grande[1] && linha < grande[1] + GRANDE;
          if (!naGrande) livres.push([coluna, linha]);
        }
      }
      const embaralhadas = livres.map((casa) => [sorteio(), casa]).sort((a, b) => a[0] - b[0]).map(([, casa]) => casa);
      return [grande, ...embaralhadas.slice(0, fotos.length - 1)];
    };
    const arranjos = [];
    for (let n = 0; n < ARRANJOS; n += 1) arranjos.push(arruma(arranjos[n - 1]));

    fotos.forEach((foto, i) => k.gsap.set(foto, lugar(arranjos[0][i])));

    const tl = k.tl();
    let t = PAUSA;
    arranjos.forEach((de, n) => {
      const para = arranjos[(n + 1) % ARRANJOS];
      fotos.forEach((foto, i) => {
        const a = lugar(de[i]);
        const b = lugar(para[i]);
        const quando = t + i * DEFASAGEM;
        // fromTo explícito: a linha do tempo pode ir e voltar sem perder a posição
        tl.fromTo(foto, { x: a.x }, { x: b.x, duration: PASSO, ease: 'expo.inOut', immediateRender: false }, quando);
        tl.fromTo(foto, { y: a.y }, { y: b.y, duration: PASSO, ease: 'expo.inOut', immediateRender: false }, quando + PASSO * ESPERA_DO_EIXO);
      });
      t += PASSO * (1 + ESPERA_DO_EIXO) + fotos.length * DEFASAGEM + PAUSA;
    });
    tl.to({}, { duration: 0 }, t);
    return tl;
  },
};
