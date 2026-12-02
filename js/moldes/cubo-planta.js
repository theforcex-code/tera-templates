// Cubo · Planta: o cubo da sala aberto em planta, como o mapa de pixels: a tira esquerda | fundo | direita e o teto
// em cima, tudo deitado no papel. Uma imagem só atravessa as três paredes. A planta dobra e vira a sala (a tira
// abraça o espaço), desdobra, e a troca de conteúdo é uma varredura reta que cruza a tira inteira de uma ponta à
// outra antes de a sala dobrar de novo. Papel branco, um título; a sala vive numa janela e nunca passa por cima do texto.
// Original TÉRA (sem vídeo de referência). Família "cubo": js/sala3d.js.

import { FRASES, PALAVRAS } from '../conteudo.js';
import { CSS_DA_SALA, SALA, criaSala } from '../sala3d.js';

const PLANTA = 2.2;        // s com a planta aberta
const DOBRA = 1.9;         // s para dobrar (e para desdobrar)
const SALA_EM_PE = 2.4;    // s com a sala dobrada
const VARRE = 1.5;         // s da varredura que troca o conteúdo
const MARGEM = 5;          // cqw
const SAIDA = 130;         // % da altura da linha que o título anda para sumir da máscara
const TIRA = SALA.fundura * 2 + SALA.largura;   // m: esquerda + fundo + direita
// onde cada face começa e acaba na tira, em fração (o teto fica sobre o fundo)
const TRECHO = {
  esquerda: [0, SALA.fundura / TIRA],
  fundo: [SALA.fundura / TIRA, (SALA.fundura + SALA.largura) / TIRA],
  direita: [(SALA.fundura + SALA.largura) / TIRA, 1],
  teto: [SALA.fundura / TIRA, (SALA.fundura + SALA.largura) / TIRA],
};
const CAMERA = { aberta: 30, dobrada: 19 };   // m à frente do centro da sala

export default {
  id: 'cubo-planta',
  nome: 'Planta',
  origem: 'original',
  familia: 'cubo',
  usos: ['slideshow', 'midia-interna', 'post', 'ooh', 'story'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    tiras: ['splat__corredor-largo', 'materia__borrao-rasante'],     // a imagem que atravessa as três paredes
    tetos: ['splat__diagonais', 'materia__surfels-nuvem'],
    titulos: [FRASES[5], FRASES[0]],
    nomes: [PALAVRAS[0], PALAVRAS[1]],
    faces: 'Esquerda, fundo, direita e teto',
  },
  css: `
    background: #fff; color: #000;
    ${CSS_DA_SALA}
    .sala-cena { inset: auto; left: 0; right: 0; top: 13cqh; height: 54cqh; }
    .sala-face { background: #000; }
    .sala-face > img { inset: auto; top: 0; height: 100%; max-width: none; }
    .cabeca { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; top: ${MARGEM}cqw; display: grid; grid-template-columns: 1fr 1fr; align-items: start; }
    .cabeca .m-logo { width: 25cqw; }
    .miudo { margin: 0; font-family: var(--m-titulo); font-weight: 500; font-size: 2.5cqw; line-height: 1.22; font-variant-numeric: tabular-nums; }
    .titulos { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; bottom: ${MARGEM}cqw; display: grid; }
    .titulo { grid-area: 1 / 1; align-self: end; margin: 0; max-width: 84cqw; text-wrap: balance;
      font-family: var(--m-titulo); font-weight: 500; font-size: 10.6cqw; line-height: 1; letter-spacing: -0.04em; }
    @container (aspect-ratio < 0.65) { .titulo { font-size: 12.4cqw; max-width: 90cqw; } .sala-cena { top: 11cqh; height: 52cqh; } }
    @container (aspect-ratio > 0.9) {
      .sala-cena { top: 14cqh; height: 56cqh; }
      .titulo { font-size: 7.6cqw; max-width: 70cqw; }
      .cabeca .m-logo { width: 21cqw; }
      .miudo { font-size: 2.1cqw; }
    }
    @container (aspect-ratio > 1.2) {
      .sala-cena { top: 15cqh; height: 58cqh; }
      .cabeca { left: 3cqw; right: 3cqw; top: 3cqw; }
      .cabeca .m-logo { width: 15cqw; }
      .miudo { font-size: 1.3cqw; }
      .titulos { left: 3cqw; right: 3cqw; bottom: 3cqw; }
      .titulo { font-size: 4.6cqw; max-width: 60cqw; }
    }
  `,
  monta(palco, c, k) {
    const { gsap } = k;
    const tiras = [c.tiras].flat();
    const tetos = [c.tetos].flat();
    const frases = [c.titulos].flat();
    const nomes = [c.nomes].flat();
    const n = Math.max(2, Math.min(tiras.length, frases.length));

    const sala = criaSala(k, { metro: k.L / 46, faces: ['fundo', 'esquerda', 'direita', 'teto'], doisLados: true });
    const larguraDaTira = TIRA * sala.metro;
    // cada parede é uma janela para a mesma imagem comprida; o teto tem a sua. Duas camadas por face: a de baixo
    // é o conteúdo que está, a de cima o que entra pela varredura.
    const camadas = { deBaixo: {}, deCima: {} };
    for (const [parede, [inicio]] of Object.entries(TRECHO)) {
      for (const camada of ['deBaixo', 'deCima']) {
        const img = parede === 'teto'
          ? k.foto(tetos[0], { style: { left: '0', width: '100%', objectFit: 'cover' } })
          : k.foto(tiras[0], { style: { left: `${-inicio * larguraDaTira}px`, width: `${larguraDaTira}px`, objectFit: 'cover' } });
        camadas[camada][parede] = img;
        sala.faces[parede].append(img);
      }
    }
    const poe = (camada, qual) => {
      for (const [parede, img] of Object.entries(camadas[camada])) {
        const fonte = k.foto(parede === 'teto' ? tetos[qual % tetos.length] : tiras[qual % tiras.length]).src;
        if (img.src !== fonte) img.src = fonte;
      }
    };

    const conta = k.el('span');
    const nome = k.el('span');
    const titulos = Array.from({ length: n }, (_, i) => k.el('h2.titulo', { texto: frases[i % frases.length] }));
    palco.append(
      sala.cena,
      k.el('div.cabeca', {}, k.logo('linha', 'preto'), k.el('p.miudo', {}, conta, k.el('br'), nome, k.el('br'), k.el('span', { texto: c.faces }))),
      k.el('div.titulos', {}, titulos));

    // a lente: a planta aberta ocupa a largura do palco menos as margens
    sala.cam.z = CAMERA.aberta;
    sala.cam.foco = ((1 - (2 * MARGEM) / 100) * (CAMERA.aberta + SALA.fundura / 2)) / TIRA;
    Object.assign(sala.dobra, { esquerda: 0, direita: 0, teto: 0 });
    // o teto deitado fica acima do fundo: a câmera sobe meio teto para a planta inteira ficar centrada na cena
    const sobe = SALA.fundura / 2;
    sala.cam.y = sobe;

    const linhas = titulos.map((titulo) => k.linhas(titulo));
    linhas.flat().forEach((linha) => Object.assign(linha.parentElement.style, { paddingBottom: '0.18em', marginBottom: '-0.18em' }));
    linhas.slice(1).forEach((grupo) => gsap.set(grupo, { yPercent: SAIDA }));

    const varre = { ate: 0 };   // 0..1 ao longo da tira: até onde a camada de cima já entrou
    const tl = k.tl();
    const marcos = [];
    const CICLO = PLANTA + DOBRA + SALA_EM_PE + DOBRA + VARRE;
    for (let i = 0; i < n; i += 1) {
      const t = i * CICLO;
      const seguinte = (i + 1) % n;
      const dobra = t + PLANTA;
      const desdobra = dobra + DOBRA + SALA_EM_PE;
      const troca = desdobra + DOBRA;
      tl.to(sala.dobra, { esquerda: 1, direita: 1, teto: 1, duration: DOBRA, ease: 'power3.inOut' }, dobra);
      tl.to(sala.cam, { z: CAMERA.dobrada, y: 0, duration: DOBRA, ease: 'power3.inOut' }, dobra);
      tl.to(sala.dobra, { esquerda: 0, direita: 0, teto: 0, duration: DOBRA, ease: 'power3.inOut' }, desdobra);
      tl.to(sala.cam, { z: CAMERA.aberta, y: sobe, duration: DOBRA, ease: 'power3.inOut' }, desdobra);
      tl.fromTo(varre, { ate: 0 }, { ate: 1, duration: VARRE, ease: 'power2.inOut', immediateRender: false }, troca);
      tl.to(linhas[i], { yPercent: -SAIDA, duration: 0.5, ease: 'power3.in', stagger: 0.05 }, troca);
      tl.fromTo(linhas[seguinte], { yPercent: SAIDA }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, immediateRender: false }, troca + VARRE * 0.5);
      marcos.push({ de: t, troca, qual: i, seguinte });
    }
    tl.to({}, { duration: 0 }, n * CICLO);

    const escreve = () => {
      const agora = tl.time() % (n * CICLO);
      const marco = marcos.findLast((m) => agora >= m.de) ?? marcos[0];
      const virou = agora >= marco.troca + VARRE * 0.5;
      const qual = virou ? marco.seguinte : marco.qual;
      conta.textContent = `${qual + 1}/${n}`;
      nome.textContent = nomes[qual % nomes.length] ?? '';
      poe('deBaixo', marco.qual);
      poe('deCima', marco.seguinte);
      const ate = agora >= marco.troca ? varre.ate : 0;
      for (const [parede, [inicio, fim]] of Object.entries(TRECHO)) {
        const local = Math.max(0, Math.min(1, (ate - inicio) / (fim - inicio)));
        camadas.deCima[parede].style.clipPath = `inset(0 ${(1 - local) * 100}% 0 0)`;
      }
      sala.aplica();
    };
    tl.eventCallback('onUpdate', escreve);
    escreve();
    return tl;
  },
};
