// Painel: um painel branco em pé dentro de uma sala escura de alvenaria; dentro dele, quatro páginas de
// fotos com a sua frase se sucedem alternando rolagem para cima e empurrão para a esquerda, enquanto o
// painel cresce devagar, sem parar. O logo assina embaixo, no chão da sala.
// Referência: savee-tile-presentation (ciclo de 10 s com 4 trocas; o painel cresce 1 → 1,5 em 30 s,
// aqui no mesmo ritmo até ~1,14 em cada ciclo de 10 s, e volta durante o último empurrão de página).

import { FRASES, PALAVRAS } from '../conteudo.js';

const DURACAO_DO_LACO = 10;
const CRESCIMENTO = 1 + 0.5 / 3;   // a mesma velocidade de aproximação do vídeo (0,5 em 30 s)
const FORA = 102;                  // onde a página que ainda vai entrar espera (em % da janela)
// as quatro trocas: instante, eixo e curva (lidas quadro a quadro no vídeo)
const TROCAS = [
  { inicio: 1.3, eixo: 'y', duracao: 0.9, ease: 'power4.inOut' },
  { inicio: 3.79, eixo: 'x', duracao: 0.85, ease: 'power3.inOut' },
  { inicio: 6.05, eixo: 'y', duracao: 0.9, ease: 'power4.inOut' },
  { inicio: 8.45, eixo: 'x', duracao: 0.85, ease: 'power3.inOut' },
];
// diagramação de cada página (áreas de grade CSS): f1, f2, f3 = fotos; t = faixa de texto
const PAGINAS = [
  { areas: '"f1 f1" 36fr "f2 f3" 40fr "t t" 20fr', fotos: 3 },
  { areas: '"f1" 38fr "f2" 38fr "t" 20fr', fotos: 2 },
  { areas: '"f1 f1" 52fr "f2 f3" 24fr "t t" 20fr', fotos: 3 },
  { areas: '"f1 f2" 26fr "f3 f3" 50fr "t t" 20fr', fotos: 3 },
];

export default {
  id: 'presentation',
  nome: 'Painel',
  origem: 'savee-tile-presentation',
  familia: 'interface',
  usos: ['slideshow', 'interface'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    fundo: 'ineditismo-banco-2',
    frases: [FRASES[0], FRASES[5], FRASES[3], FRASES[1]],
    rotulos: PALAVRAS.slice(0, 4),
    fotos: [
      'sacralidade-2', 'plasma__macro-fluido-perlaceo', 'sacralidade-4',
      'materia-luz__limiar-de-luz', 'sacralidade-banco-1',
      'materia-luz__vigas-contra-rocha', 'comunhao-banco-2', 'mata__botanica-iridescente',
      'sacralidade-5', 'plasma__plasma-rocha-macro', 'silhuetas__silhuetas-contraluz',
    ],
  },
  css: `
    background: #000;
    .sala { position: absolute; inset: 0; }
    .sala img { filter: brightness(0.62); }
    .m-logo.assina { position: absolute; left: 50%; bottom: 4cqh; translate: -50% 0; height: 2.4cqmin; width: auto; }
    .painel { position: absolute; left: 50%; top: 50%; height: min(64cqw, 57cqh); aspect-ratio: 0.71; translate: -50% -50%;
      background: #fff; border-radius: 1.4cqmin; padding: 1.1cqmin; will-change: transform; }
    .janela { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: 0.8cqmin; }
    .pagina { position: absolute; inset: 0; display: grid; gap: 1.1cqmin; grid-template-columns: 1fr 1fr; background: #fff; }
    .pagina figure { position: relative; overflow: hidden; border-radius: 0.9cqmin; background: #111; }
    .pagina img { position: absolute; inset: 0; }
    .texto { grid-area: t; display: flex; flex-direction: column; justify-content: space-between; padding: 0.6cqmin 0.4cqmin 0.2cqmin; color: #000; }
    .texto b { font-family: var(--m-mono); font-weight: 400; font-size: 1.55cqmin; letter-spacing: 0.06em; text-transform: uppercase; }
    .texto p { font-family: var(--m-titulo); font-weight: 300; font-size: 3.5cqmin; letter-spacing: -0.02em; line-height: 1.02; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    let usadas = 0;
    const paginas = PAGINAS.map((pagina, i) => {
      const figuras = Array.from({ length: pagina.fotos }, (_, j) => {
        const foto = fotos[usadas % fotos.length];
        usadas += 1;
        return k.el('figure', { style: { gridArea: `f${j + 1}` } }, k.foto(foto));
      });
      const numero = String(i + 1).padStart(2, '0');
      const texto = k.el('div.texto', {}, k.el('b', { texto: `${numero} — ${c.rotulos[i % c.rotulos.length]}` }), k.el('p', { texto: c.frases[i % c.frases.length] }));
      const colunas = pagina.areas.includes('f2 f3') || pagina.areas.includes('f1 f2') ? '1fr 1fr' : '1fr';
      return k.el('div.pagina', { style: { gridTemplate: `${pagina.areas} / ${colunas}` } }, figuras, texto);
    });
    const janela = k.el('div.janela', {}, paginas);
    const painel = k.el('div.painel', {}, janela);
    palco.append(k.el('div.sala', {}, k.foto(c.fundo)), painel, k.logo('linha', 'branco', { class: 'm-logo assina' }));

    // instante zero: página 1 no lugar, as outras fora da janela; painel no tamanho inicial
    // as que esperam ficam 2 % além da borda: coladas nela (100 %), a beirada escura da foto de cima
    // vazava pelo recorte da janela como um fio sob o texto, e o fio aparecia e sumia na emenda do laço
    k.gsap.set(paginas, { xPercent: 0, yPercent: (i) => (i === 0 ? 0 : FORA) });
    k.gsap.set(painel, { scale: 1, transformOrigin: '50% 50%' });

    const tl = k.tl();
    const ini = { immediateRender: false };
    // o painel cresce no ritmo do vídeo; o que ele cresceu volta durante o último empurrão de página,
    // e não num pulo seco na emenda do laço (lá, parado, o encolhimento de 14 % saltava aos olhos)
    const porSegundo = (CRESCIMENTO - 1) / DURACAO_DO_LACO;
    const ultima = TROCAS[TROCAS.length - 1];
    const fimDaUltima = ultima.inicio + ultima.duracao;
    const maior = 1 + porSegundo * ultima.inicio;
    const naEmenda = 1 - porSegundo * (DURACAO_DO_LACO - fimDaUltima);
    tl.fromTo(painel, { scale: 1 }, { scale: maior, duration: ultima.inicio, ease: 'none', ...ini }, 0);
    tl.fromTo(painel, { scale: maior }, { scale: naEmenda, duration: ultima.duracao, ease: ultima.ease, ...ini }, ultima.inicio);
    tl.fromTo(painel, { scale: naEmenda }, { scale: 1, duration: DURACAO_DO_LACO - fimDaUltima, ease: 'none', ...ini }, fimDaUltima);
    TROCAS.forEach(({ inicio, eixo, duracao, ease }, i) => {
      const sai = paginas[i];
      const entra = paginas[(i + 1) % paginas.length];
      const prop = eixo === 'y' ? 'yPercent' : 'xPercent';
      const outra = eixo === 'y' ? 'xPercent' : 'yPercent';
      // a página que sai vai para cima (ou para a esquerda) e a seguinte entra colada por baixo (ou pela direita)
      // o outro eixo vai também no destino: só no ponto de partida, o GSAP o desfaz ao voltar ao início do laço
      // e não o reaplica, e da segunda volta em diante a página 3 (3,8–6 s) e a 1 (8,5–10 s) não apareciam
      tl.fromTo(sai, { [prop]: 0, [outra]: 0 }, { [prop]: -100, [outra]: 0, duration: duracao, ease, ...ini }, inicio);
      tl.fromTo(entra, { [prop]: FORA, [outra]: 0 }, { [prop]: 0, [outra]: 0, duration: duracao, ease, ...ini }, inicio);
    });
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
