// Vitrine: a foto de fundo troca por corte seco a cada segundo exato; por cima, uma esteira de miniaturas
// das mesmas fotos, cada uma com o seu rótulo, atravessa a tela da direita para a esquerda sem parar.
// Referência: savee-tile-display (cortes em cada segundo inteiro, ciclo de 7 fotos; miniaturas lineares a
// ~13 % da largura por segundo, andando em dois tempos, 12 quadros por segundo).

import { MARCA, PALAVRAS } from '../conteudo.js';

const SEGUNDOS_POR_FOTO = 1;
const DURACAO_DO_LACO = 14; // duas voltas das 7 fotos
// a esteira: cada miniatura percorre 182 % da largura em 14 s (13 % por segundo) e volta ao mesmo ponto
const PERCURSO = 182;
const ENTRADA = 104; // borda esquerda da miniatura ao entrar, em % da largura
const QUADROS_DA_ESTEIRA = 12;
// alturas das faixas (topo da miniatura, em % da altura), alternadas como no vídeo
const FAIXAS = [8, 47, 26, 66];

export default {
  id: 'display',
  nome: 'Mostruário',
  origem: 'savee-tile-display',
  familia: 'carrossel',
  usos: ['slideshow', 'interface'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: {
    fotos: ['plasma__materia-plasma-hero', 'materia-luz__patrimonio-cru', 'sacralidade-2', 'silhuetas__silhuetas-contraluz',
      'mata__botanica-iridescente', 'materia-luz__vao-das-portas', 'sacralidade-4'],
    miniaturas: ['materia-luz__vao-das-portas', 'silhuetas__silhuetas-contraluz', 'sacralidade-2', 'plasma__materia-plasma-hero',
      'materia-luz__patrimonio-cru', 'sacralidade-4', 'mata__botanica-iridescente', 'plasma__plasma-rocha-macro'],
    rotulos: [PALAVRAS[0], PALAVRAS[2], PALAVRAS[4], PALAVRAS[1], PALAVRAS[8], PALAVRAS[9], PALAVRAS[7], PALAVRAS[10]],
    assinatura: MARCA.nome,
    cantos: [MARCA.nome, MARCA.conceito, MARCA.lugar, MARCA.perfil],
  },
  css: `
    background: #000;
    .fundo { position: absolute; inset: 0; }
    .fundo img { position: absolute; inset: 0; filter: brightness(0.86); }
    /* sombra parada nas faixas dos cantos: sobre as fotos claras o logo e os rótulos brancos sumiam */
    .fundo::after { content: ''; position: absolute; inset: 0; pointer-events: none;
      background: linear-gradient(to bottom, rgb(0 0 0 / 0.55), rgb(0 0 0 / 0) 16%, rgb(0 0 0 / 0) 84%, rgb(0 0 0 / 0.55)); }
    .mini { position: absolute; left: 0; top: 0; width: min(18cqw, 22cqh); will-change: transform; }
    .mini .janela { aspect-ratio: 1; overflow: hidden; border-radius: 1.6cqmin; background: #111; }
    .mini figcaption { position: absolute; left: calc(100% + 1.2cqmin); bottom: 0; white-space: nowrap;
      font-family: var(--m-mono); font-size: max(1.5cqw, 1.2cqh); letter-spacing: 0.05em; text-transform: uppercase; line-height: 1.45; color: #fff; }
    .mini figcaption b { display: block; font-weight: 400; }
    .mini figcaption i { display: block; font-style: normal; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const nomes = [c.miniaturas].flat();
    const rotulos = [c.rotulos].flat();
    const fundos = fotos.map((foto) => k.foto(foto));
    const minis = nomes.map((foto, i) => k.el('figure.mini', { style: { top: `${FAIXAS[i % FAIXAS.length]}%` } },
      k.el('div.janela', {}, k.foto(foto)),
      k.el('figcaption', {}, k.el('b', { texto: rotulos[i % rotulos.length] }), k.el('i', { texto: c.assinatura }))));
    palco.append(k.el('div.fundo', {}, fundos), ...minis, k.cantos(c.cantos));

    // posição de cada miniatura num instante: anda em degraus de 1/12 s, como no vídeo
    const espaco = PERCURSO / minis.length;
    const posiciona = (t) => {
      const passo = Math.floor(t * QUADROS_DA_ESTEIRA + 1e-6) / QUADROS_DA_ESTEIRA;
      const andou = (passo / DURACAO_DO_LACO) * PERCURSO;
      minis.forEach((mini, i) => {
        const x = ENTRADA - ((andou + i * espaco) % PERCURSO);
        mini.style.transform = `translateX(${(x / 100) * k.L}px)`;
      });
    };
    const relogio = { t: 0 };
    k.gsap.set(fundos, { autoAlpha: (i) => (i === 0 ? 1 : 0) });
    posiciona(0);

    const tl = k.tl();
    tl.fromTo(relogio, { t: 0 }, { t: DURACAO_DO_LACO, duration: DURACAO_DO_LACO, ease: 'none', onUpdate: () => posiciona(relogio.t) }, 0);
    for (let s = 1; s * SEGUNDOS_POR_FOTO < DURACAO_DO_LACO; s += 1) {
      const atual = s % fundos.length;
      tl.set(fundos[(atual - 1 + fundos.length) % fundos.length], { autoAlpha: 0 }, s * SEGUNDOS_POR_FOTO);
      tl.set(fundos[atual], { autoAlpha: 1 }, s * SEGUNDOS_POR_FOTO);
    }
    // a última foto sai no fecho do laço: o instante zero volta à primeira
    tl.set(fundos[(DURACAO_DO_LACO - 1) % fundos.length], { autoAlpha: 0 }, DURACAO_DO_LACO);
    tl.set(fundos[0], { autoAlpha: 1 }, DURACAO_DO_LACO);
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
