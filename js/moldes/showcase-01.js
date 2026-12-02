// Ícone: uma janela quadrada de cantos grandes, como ícone de aplicativo, no meio da tela preta; a foto
// troca a cada batida (0,375 s) num dissolve de dois quadros, com a ficha técnica miúda em volta.
// Referência: savee-tile-showcase-01 (6 fotos em 2,21 s; aqui 16 fotos para o laço durar 6 s).

import { LIGACOES, MARCA } from '../conteudo.js';

const BATIDA = 0.375;          // 9 quadros a 24 q/s
const PRIMEIRA_TROCA = 0.06;   // a primeira troca do vídeo vem no 2º quadro (0,083 s)
const DISSOLVE = 0.045;        // um quadro e pouco: o corte quase seco do vídeo

export default {
  id: 'showcase-01',
  nome: 'Ícone',
  origem: 'savee-tile-showcase-01',
  familia: 'interface',
  usos: ['interface', 'slideshow'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    // ficha técnica miúda: alto (três itens), lado esquerdo (três linhas), lado direito, pé (esquerda e direita)
    alto: [MARCA.nome, MARCA.conceito],
    esquerda: LIGACOES.slice(0, 3),
    direita: LIGACOES[3],
    pe: [MARCA.lugar, MARCA.perfil],
    fotos: [
      'sacralidade-1', 'plasma__macro-fluido-perlaceo', 'sacralidade-4', 'materia-luz__limiar-de-luz',
      'sacralidade-banco-1', 'mata__botanica-iridescente', 'ineditismo-banco-2', 'plasma__plasma-rocha-macro',
      'sacralidade-5', 'arquitetura__fita-digital-escadaria', 'comunhao-banco-2', 'granular__subsolo-vagalumes',
      'sacralidade-3', 'plasma__tubos-organicos-mata', 'ineditismo-banco-1', 'silhuetas__silhuetas-contraluz',
    ],
  },
  css: `
    background: #000;
    .icone { position: absolute; left: 50%; top: 50%; translate: -50% -50%; width: min(57cqw, 46cqh); aspect-ratio: 1;
      border-radius: 20%; overflow: hidden; background: #0b0b0b; }
    .icone img { position: absolute; inset: 0; }
    .rotulo { position: absolute; font-family: var(--m-mono); font-size: max(1.6cqw, 1.25cqh); letter-spacing: 0.05em;
      text-transform: uppercase; line-height: 1.45; color: #fff; white-space: nowrap; }
    .alto { top: 3.4cqmin; left: 0; right: 0; display: flex; justify-content: space-between; padding: 0 3.4cqmin; }
    .alto span:nth-child(2) { position: absolute; left: 50%; translate: -50% 0; }
    .esquerda { left: 3.4cqmin; top: 50%; translate: 0 -50%; display: grid; }
    .direita { right: 3.4cqmin; top: 50%; translate: 0 -50%; }
    .pe { bottom: 3.4cqmin; left: 0; right: 0; display: flex; justify-content: space-between; padding: 0 3.4cqmin; }
    .marca { position: absolute; left: 50%; bottom: 3cqmin; translate: -50% 0; width: max(5cqw, 4cqh); }
    @container (aspect-ratio > 1.2) { .esquerda { left: 4cqw; } .direita { right: 4cqw; } }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const imagens = fotos.map((foto) => k.foto(foto));
    const icone = k.el('figure.icone', {}, imagens);
    const contador = k.el('span');
    const alto = k.el('div.rotulo.alto', {}, k.el('span', { texto: c.alto[0] }), contador, k.el('span', { texto: c.alto[1] }));
    const esquerda = k.el('div.rotulo.esquerda', {}, [c.esquerda].flat().map((t) => k.el('span', { texto: t })));
    const direita = k.el('div.rotulo.direita', { texto: c.direita });
    const pe = k.el('div.rotulo.pe', {}, k.el('span', { texto: c.pe[0] }), k.el('span', { texto: c.pe[1] }));
    const marca = k.logo('marca', 'branco', { class: 'm-logo marca' });
    palco.append(icone, alto, esquerda, direita, pe, marca);

    const total = imagens.length;
    const duracao = total * BATIDA;
    // instante zero: a última foto ainda na janela (o vídeo troca no 2º quadro), as outras escondidas
    k.gsap.set(imagens, { autoAlpha: (i) => (i === total - 1 ? 1 : 0), zIndex: 0 });

    const tl = k.tl();
    imagens.forEach((img, i) => {
      const anterior = imagens[(i - 1 + total) % total];
      const instante = PRIMEIRA_TROCA + i * BATIDA;
      // a nova foto sobe por cima em dois quadros; a de baixo some logo depois, já coberta
      tl.set(img, { zIndex: 2 }, instante);
      tl.set(anterior, { zIndex: 1 }, instante);
      tl.fromTo(img, { autoAlpha: 0 }, { autoAlpha: 1, duration: DISSOLVE, ease: 'none', immediateRender: false }, instante);
      tl.set(anterior, { autoAlpha: 0 }, instante + DISSOLVE);
    });
    // contador da foto na janela, como numeração de ficha técnica
    const numero = (i) => String(i + 1).padStart(2, '0');
    contador.textContent = numero(total - 1);
    tl.eventCallback('onUpdate', () => {
      const i = Math.floor((tl.time() - PRIMEIRA_TROCA) / BATIDA + total) % total;
      contador.textContent = numero(i);
    });
    tl.to({}, { duration: 0 }, duracao);
    return tl;
  },
};
