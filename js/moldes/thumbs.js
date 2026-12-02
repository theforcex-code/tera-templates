// Catálogo em batida: um A gigante (a última letra do logo) entra borrado pela esquerda e deixa um rastro de
// fatias; outro A cruza vindo da direita e, ao sair, descobre uma grade 3×3 de miniaturas que nascem de
// pontinhos. A grade embaralha por corte seco no ritmo de uma bateria (batida a cada 8 quadros e rufada de 4
// trocas a cada 50 quadros), vira uma foto grande central com a frase em letra gigante em cima e embaixo, que
// troca cada vez mais devagar, e fecha no logo.
// Referência: savee-tile-thumbs (18,83 s); aqui com duas rufadas a menos e o laço em 15 s.

import { FRASES, MARCA } from '../conteudo.js';

const QUADRO = 1 / 24;
const DURACAO_DO_LACO = 15;
// letras gigantes: o A do logo recortado pela caixa da própria letra (sem deformar)
const CAIXA_DO_A = { x: 356.448, y: 0, largura: 100.164, altura: 139.742 };
const HASTE = 25.58 / 100.164;                       // a perna esquerda do A, em larguras da letra
const LETRA = { altura: 1.2, pouso: 0.36, borrao: 0.05 };  // altura em alturas do palco; pouso da borda esquerda em larguras
const FATIAS = [{ largura: 0.3, aparece: 0.29 }, { largura: 0.2, aparece: 0.37 }, { largura: 0.12, aparece: 0.45 }];
const VAO_DAS_FATIAS = 0.18;                         // em hastes
const ENTRADA = { inicio: 0.12, duracao: 0.35, ease: 'expo.out', nitida: 0.17 };
const TRAVESSIA = { inicio: 0.5, ida: 0.25, volta: 0.16, cobre: 0.62 };
// grade: centros em frações do palco; miniaturas em retrato
const GRADE = { x: [0.14, 0.5, 0.86], y: [0.21, 0.5, 0.78], largura: 0.13, proporcao: 1.15 };
const NASCE = { inicio: 0.62, duracao: 0.3, defasagem: 0.1 };
const RODAPE = 0.83;
// trocas em quadros (24 por segundo), como no vídeo: duas batidas soltas, depois rufada + cinco batidas a cada 50 quadros
const RUFADAS = [44, 94, 144, 194];
const DENTRO_DA_RUFADA = [0, 2, 4, 6, 14, 22, 30, 38, 46];
const FOTO_GRANDE = 213;
const TROCAS_DA_GRADE = [32, 40, ...RUFADAS.flatMap((r) => DENTRO_DA_RUFADA.map((d) => r + d))].filter((q) => q < FOTO_GRANDE);
const TROCAS_DA_FOTO = [0, 1, 2, 3, 4, 19, 43, 69, 94, 101, 104, 113].map((d) => FOTO_GRANDE + d);
const LOGO = FOTO_GRANDE + 125;
const SEGUNDA_LINHA = FOTO_GRANDE + 19;              // a segunda metade da frase entra com a primeira troca lenta
const FOTO = { altura: 0.53, proporcao: 0.8, largura: 0.62, centro: 0.475 };
const FRASE = { ensaio: 100, largura: 0.9, alto: 0.04, baixo: 0.09, vao: 0.025, caixa: 0.95 };

/** Divide a frase em duas linhas de tamanho parecido (quebra na palavra). */
function emDuas(frase) {
  const palavras = String(frase).split(' ');
  let melhor = [String(frase), ''];
  let diferenca = Infinity;
  for (let i = 1; i < palavras.length; i += 1) {
    const linhas = [palavras.slice(0, i).join(' '), palavras.slice(i).join(' ')];
    const d = Math.abs(linhas[0].length - linhas[1].length);
    if (d < diferenca) { diferenca = d; melhor = linhas; }
  }
  return melhor;
}

/** Arranjos da grade: uma permutação nova a cada troca, às vezes com uma ou duas casas vazias (-1). */
function arranjos(total, quantos, sorte) {
  return Array.from({ length: quantos }, (_, n) => {
    const ordem = Array.from({ length: total }, (_, i) => i);
    for (let i = total - 1; i > 0; i -= 1) {
      const j = Math.floor(sorte() * (i + 1));
      [ordem[i], ordem[j]] = [ordem[j], ordem[i]];
    }
    const casas = ordem.slice(0, 9);
    const sorteio = sorte();
    const vazias = n === 0 ? 0 : sorteio < 0.55 ? 0 : sorteio < 0.85 ? 1 : 2;
    for (let v = 0; v < vazias; v += 1) casas[Math.floor(sorte() * 9)] = -1;
    return casas;
  });
}

export default {
  id: 'thumbs',
  nome: 'Catálogo em batida',
  origem: 'savee-tile-thumbs',
  familia: 'grade de imagens',
  usos: ['ooh', 'midia-interna', 'post'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    frase: FRASES[0],
    // a ordem é a da foto grande no fim; a grade embaralha todas
    fotos: [
      'plasma__macro-fluido-perlaceo', 'sacralidade-4', 'arquitetura__casarao-ambar', 'mata__botanica-iridescente',
      'sacralidade-banco-1', 'silhuetas__silhuetas-contraluz', 'comunhao-banco-2', 'plasma__tubos-organicos-mata',
      'sacralidade-5', 'arquitetura__fita-digital-escadaria', 'granular__subsolo-vagalumes', 'materia-luz__limiar-de-luz',
    ],
    rodape: [[MARCA.lugar, MARCA.endereco], [MARCA.cidade, MARCA.perfil]],
  },
  css: `
    background: #fff;
    color: #000;
    .celula, .grande { position: absolute; overflow: hidden; }
    .celula { border-radius: 1.1cqmin; }
    .grande { border-radius: 2cqmin; opacity: 0; }   /* opacidade, não visibilidade: a foto acesa dentro não pode vazar */
    .celula img, .grande img { position: absolute; inset: 0; visibility: hidden; }
    .linha { position: absolute; left: 50%; translate: -50% 0; font-family: var(--m-titulo); font-weight: 500; font-size: var(--corpo);
      letter-spacing: -0.045em; line-height: 0.8; white-space: nowrap; visibility: hidden; }
    .letra { position: absolute; left: 0; will-change: transform, filter; }
    .letra svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .fatia { position: absolute; top: 0; bottom: 0; background: currentColor; visibility: hidden; }
    .rodape { position: absolute; left: 0; right: 0; bottom: 3cqmin; height: max(3.6cqw, 2.8cqh); visibility: hidden; z-index: 4; }
    .rodape .m-logo { position: absolute; left: 3.4cqmin; bottom: 0; height: max(2.4cqw, 1.9cqh); }
    .bloco { position: absolute; bottom: 0; font-family: var(--m-mono); font-size: max(1.5cqw, 1.2cqh); line-height: 1.3;
      letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; }
    .bloco span { display: block; }
    .bloco-0 { left: 22%; }
    .bloco-1 { left: 64%; }
    .fecho { position: absolute; inset: 0; display: grid; place-items: center; visibility: hidden; z-index: 3; }
    .fecho .m-logo { width: var(--largura); }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat().slice(0, 12);
    const menor = Math.min(k.L, k.A);

    // a grade: cada casa tem todas as fotos empilhadas; a troca só acende uma (corte seco, sem esperar imagem)
    const miniatura = GRADE.largura * menor;
    const celulas = GRADE.y.flatMap((cy) => GRADE.x.map((cx) => k.el('div.celula', {
      style: { left: `${cx * k.L - miniatura / 2}px`, top: `${cy * k.A - (miniatura * GRADE.proporcao) / 2}px`, width: `${miniatura}px`, height: `${miniatura * GRADE.proporcao}px` },
    }, fotos.map((id) => k.foto(id)))));

    // a foto grande, no centro um pouco acima do meio (o rodapé fica embaixo)
    const largura = Math.min(FOTO.largura * k.L, FOTO.altura * k.A * FOTO.proporcao);
    const altura = largura / FOTO.proporcao;
    const topo = FOTO.centro * k.A - altura / 2;
    const grande = k.el('div.grande', { style: { left: `${(k.L - largura) / 2}px`, top: `${topo}px`, width: `${largura}px`, height: `${altura}px` } },
      fotos.map((id) => k.foto(id)));

    // a frase gigante, metade em cima e metade embaixo da foto
    const vao = FRASE.vao * Math.min(k.L, k.A);
    const linhas = emDuas(c.frase).map((texto, i) => k.el(`div.linha.linha-${i}`, { texto, vars: { corpo: `${FRASE.ensaio}px` } }));
    linhas[0].style.bottom = `${k.A - topo + vao}px`;
    linhas[1].style.top = `${topo + altura + vao}px`;

    // as letras gigantes: o A do logo, com fatias de rastro à esquerda da primeira
    const alturaDaLetra = LETRA.altura * k.A;
    const larguraDaLetra = alturaDaLetra * (CAIXA_DO_A.largura / CAIXA_DO_A.altura);
    const haste = HASTE * larguraDaLetra;
    const letraA = () => {
      const { svg, pecas } = k.logoVivo({ preserveAspectRatio: 'xMidYMid meet' });
      pecas.filter((p) => !p.classList.contains('m-logo-a')).forEach((p) => p.remove());
      svg.setAttribute('viewBox', `${CAIXA_DO_A.x} ${CAIXA_DO_A.y} ${CAIXA_DO_A.largura} ${CAIXA_DO_A.altura}`);
      return svg;
    };
    let esquerda = 0;
    const fatias = FATIAS.map(({ largura: l }) => {
      esquerda -= (VAO_DAS_FATIAS + l) * haste;
      return k.el('div.fatia', { style: { left: `${esquerda}px`, width: `${l * haste}px` } });
    });
    const estiloDaLetra = { top: `${(k.A - alturaDaLetra) / 2}px`, width: `${larguraDaLetra}px`, height: `${alturaDaLetra}px` };
    const primeira = k.el('div.letra', { style: estiloDaLetra }, fatias, letraA());
    const segunda = k.el('div.letra', { style: estiloDaLetra }, letraA());

    const rodape = k.el('div.rodape', {}, k.logo('linha', 'preto'),
      c.rodape.slice(0, 2).map((bloco, i) => k.el(`div.bloco.bloco-${i}`, {}, bloco.map((l) => k.el('span', { texto: l })))));
    const fecho = k.el('div.fecho', { vars: { largura: `${0.55 * menor}px` } }, k.logo('marca', 'preto'));
    palco.append(...celulas, grande, ...linhas, fecho, primeira, segunda, rodape);

    // mede a frase no corpo de ensaio e acha o maior corpo que cabe na largura e nas faixas acima e abaixo da foto
    const maisLarga = Math.max(...linhas.map((l) => l.offsetWidth)) / FRASE.ensaio;
    const acima = topo - vao - FRASE.alto * k.A;
    const abaixo = k.A - (topo + altura) - vao - FRASE.baixo * k.A;
    const corpo = Math.min((FRASE.largura * k.L) / maisLarga, Math.min(acima, abaixo) / FRASE.caixa);
    linhas.forEach((l) => l.style.setProperty('--corpo', `${corpo}px`));

    // o relógio acende a foto certa de cada casa e da foto grande; tudo periódico e pronto para ir a qualquer instante
    const quantos = TROCAS_DA_GRADE.length + 1;
    const arranjo = arranjos(fotos.length, quantos, k.sorte(11));
    const acesa = new Map();
    const acende = (caixa, indice) => {
      const antes = acesa.get(caixa) ?? -1;
      if (antes === indice) return;
      if (antes >= 0) caixa.children[antes].style.visibility = 'hidden';
      if (indice >= 0 && caixa.children[indice]) caixa.children[indice].style.visibility = 'visible';
      acesa.set(caixa, indice);
    };
    const relogio = { t: 0 };
    const atualiza = () => {
      const q = relogio.t / QUADRO + 1e-3;          // folga contra o arredondamento do tempo do GSAP
      const n = TROCAS_DA_GRADE.filter((x) => x <= q).length;
      celulas.forEach((celula, i) => acende(celula, arranjo[n][i]));
      const m = TROCAS_DA_FOTO.filter((x) => x <= q).length;
      acende(grande, Math.max(0, m - 1) % fotos.length);
    };

    // instante zero: branco; letras fora do quadro, grade em pontinhos
    const foraEsquerda = -(larguraDaLetra - esquerda + 0.05 * k.L);
    const pouso = LETRA.pouso * k.L;
    const maisEsquerda = 0.5 * k.L - 0.7 * larguraDaLetra;
    const borrao = (b) => `blur(${(b * Math.min(k.L, k.A)).toFixed(2)}px)`;
    k.gsap.set(primeira, { x: foraEsquerda, filter: borrao(LETRA.borrao) });
    // escondido fora da travessia: o borrão dele vazava uma faixa cinza na borda direita da grade
    k.gsap.set(segunda, { x: 1.02 * k.L, filter: borrao(LETRA.borrao), visibility: 'hidden' });
    k.gsap.set(celulas, { scale: 0 });
    atualiza();

    const tl = k.tl();
    tl.fromTo(relogio, { t: 0 }, { t: DURACAO_DO_LACO, duration: DURACAO_DO_LACO, ease: 'none', immediateRender: false }, 0);
    // o primeiro A entra freando e fica nítido; as fatias do rastro acendem uma por quadro e meio
    tl.fromTo(primeira, { x: foraEsquerda }, { x: pouso, duration: ENTRADA.duracao, ease: ENTRADA.ease, immediateRender: false }, ENTRADA.inicio);
    tl.fromTo(primeira, { filter: borrao(LETRA.borrao) }, { filter: borrao(0), duration: ENTRADA.nitida, ease: 'sine.inOut', immediateRender: false }, ENTRADA.inicio);
    FATIAS.forEach(({ aparece }, i) => tl.set(fatias[i], { visibility: 'visible' }, aparece));
    // o segundo A vem da direita, passa da esquerda, volta e sai pela direita descobrindo a grade
    tl.fromTo(segunda, { x: 1.02 * k.L }, { x: maisEsquerda, duration: TRAVESSIA.ida, ease: 'power2.out', immediateRender: false }, TRAVESSIA.inicio);
    tl.fromTo(segunda, { filter: borrao(LETRA.borrao) }, { filter: borrao(0), duration: 0.14, ease: 'power1.out', immediateRender: false }, TRAVESSIA.inicio);
    tl.set(primeira, { opacity: 0 }, TRAVESSIA.cobre);   // opacidade: as fatias acesas dentro somem junto
    tl.fromTo(segunda, { x: maisEsquerda }, { x: 1.05 * k.L, duration: TRAVESSIA.volta, ease: 'power2.in', immediateRender: false }, TRAVESSIA.inicio + TRAVESSIA.ida);
    tl.fromTo(segunda, { filter: borrao(0) }, { filter: borrao(LETRA.borrao), duration: 0.12, ease: 'power2.in', immediateRender: false }, TRAVESSIA.inicio + TRAVESSIA.ida + 0.04);
    tl.set(segunda, { visibility: 'visible' }, TRAVESSIA.inicio);
    tl.set(segunda, { visibility: 'hidden' }, TRAVESSIA.inicio + TRAVESSIA.ida + TRAVESSIA.volta);
    // a grade nasce de pontinhos, das bordas para o meio
    tl.fromTo(celulas, { scale: 0 }, {
      scale: 1, duration: NASCE.duracao, ease: 'power2.out', stagger: { grid: [3, 3], from: 'edges', amount: NASCE.defasagem }, immediateRender: false,
    }, NASCE.inicio);
    tl.set(rodape, { visibility: 'visible' }, RODAPE);
    // a foto grande toma o lugar da grade, com a frase; no fim, o logo
    tl.set(celulas, { opacity: 0 }, FOTO_GRANDE * QUADRO);
    tl.set(grande, { opacity: 1 }, FOTO_GRANDE * QUADRO);
    tl.set(linhas[0], { visibility: 'visible' }, FOTO_GRANDE * QUADRO);
    tl.set(linhas[1], { visibility: 'visible' }, SEGUNDA_LINHA * QUADRO);
    tl.set(grande, { opacity: 0 }, LOGO * QUADRO);
    tl.set(linhas, { visibility: 'hidden' }, LOGO * QUADRO);
    tl.set(fecho, { visibility: 'visible' }, LOGO * QUADRO);
    tl.eventCallback('onUpdate', atualiza);
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
