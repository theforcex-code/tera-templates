// Onda: uma grade de miniaturas da mesma foto ocupa o quadro; no meio, um cartão preto com o título do quadro,
// o rótulo e o logo. A cada ≈3,1 s uma onda diagonal (do canto de cima à esquerda ao de baixo à direita) encolhe
// cada ladrilho até sumir e faz nascer no lugar a miniatura da foto seguinte; o cartão do meio troca de título na
// mesma onda. É um slideshow: um quadro por ideia (título + foto + rótulo), voltando ao primeiro.
// Referência: savee-tile-wave (16 s, cinco imagens, ondas em 0,66 / 3,75 / 6,75 / 9,92 / 13,00).

import { FRASES, PALAVRAS } from '../conteudo.js';

const INICIOS_DO_VIDEO = [0.66, 3.75, 6.75, 9.92, 13.0];
const DURACAO_DO_VIDEO = 16.0;
const PERIODO = 3.2; // batida quando o número de quadros não é o do vídeo
const LADRILHOS_NO_LADO_MENOR = 7;
// todos começam a encolher juntos; o do canto de cima some em ≈0,56 s, o do canto oposto em ≈1,31 s
// (medido no centro do ladrilho: os cantos da grade ficam um pouco antes e depois disso)
const SAIDA_MINIMA = 0.5;
const SAIDA_ESPALHADA = 0.8;
const VAO_ANTES_DE_NASCER = 0.03;
const ENTRADA = 0.7; // o primeiro cresce em 0,7 s; o último, bem mais curto, em 0,3 s
const ENTRADA_ENCURTA = 0.4;

const numero = (i) => String(i).padStart(2, '0');

export default {
  id: 'wave',
  nome: 'Onda',
  origem: 'savee-tile-wave',
  familia: 'grade de imagens',
  usos: ['slideshow', 'post', 'midia-interna'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    // um quadro por ideia: título curto, rótulo de uma palavra e a foto que vira padrão na grade
    quadros: [
      { titulo: FRASES[0], rotulo: PALAVRAS[0], foto: 'materia-luz__limiar-de-luz' },
      { titulo: FRASES[2], rotulo: PALAVRAS[10], foto: 'sacralidade-1' },
      { titulo: FRASES[3], rotulo: PALAVRAS[1], foto: 'plasma__macro-fluido-perlaceo' },
      { titulo: FRASES[7], rotulo: PALAVRAS[3], foto: 'silhuetas__silhuetas-contraluz' },
      { titulo: FRASES[6], rotulo: PALAVRAS[8], foto: 'granular__subsolo-vagalumes' },
    ],
  },
  css: `
    background: #fff;
    .reserva { display: none; }
    .celula { position: absolute; }
    .camada { position: absolute; inset: 0.3cqmin; overflow: hidden; border-radius: 0.9cqmin; transform-origin: 50% 50%; }
    .bloco .camada { background: #000; color: #fff; container-type: size; border-radius: 1.6cqmin; }
    .rotulo { position: absolute; left: 8cqh; top: 8cqh; font-size: 7cqh; white-space: nowrap; }
    .titulo { position: absolute; left: 8cqh; right: 8cqh; bottom: 7cqh; font-size: min(24cqh, 9cqw); line-height: 1.02; }
    .bloco .m-logo { position: absolute; right: 8cqh; top: 8cqh; height: 8cqh; }
  `,
  monta(palco, c, k) {
    const { gsap } = k;
    const quadros = [c.quadros].flat().filter(Boolean);
    const n = Math.max(1, quadros.length);
    const doVideo = n === INICIOS_DO_VIDEO.length;
    const inicios = doVideo ? INICIOS_DO_VIDEO : quadros.map((_, i) => INICIOS_DO_VIDEO[0] + i * PERIODO);
    const duracao = doVideo ? DURACAO_DO_VIDEO : n * PERIODO;
    const rotas = quadros.map((q) => k.foto(q.foto).getAttribute('src'));

    // ---- grade de ladrilhos quase quadrados; o cartão de texto ocupa duas linhas no meio ----
    const lado = Math.min(k.L, k.A) / LADRILHOS_NO_LADO_MENOR;
    const colunas = Math.max(3, Math.round(k.L / lado));
    const linhas = Math.max(3, Math.round(k.A / lado));
    const bloco = { largura: Math.min(colunas - 2, 7), altura: 2 };
    bloco.col = Math.floor((colunas - bloco.largura) / 2);
    bloco.lin = Math.floor((linhas - bloco.altura) / 2);
    const lugar = (col, lin, largura, altura) => ({
      left: `${(col / colunas) * 100}%`, top: `${(lin / linhas) * 100}%`,
      width: `${(largura / colunas) * 100}%`, height: `${(altura / linhas) * 100}%`,
    });
    // atraso da onda: 0 no canto de cima à esquerda, 1 no canto oposto
    const atraso = (col, lin) => (col + lin) / Math.max(1, colunas + linhas - 2);

    const celulas = [];
    for (let lin = 0; lin < linhas; lin += 1) {
      for (let col = 0; col < colunas; col += 1) {
        const dentro = col >= bloco.col && col < bloco.col + bloco.largura && lin >= bloco.lin && lin < bloco.lin + bloco.altura;
        if (dentro) continue;
        const camadas = [0, 1].map((i) => k.el('div.camada', {}, k.foto(quadros[i % n].foto)));
        celulas.push({ no: k.el('div.celula', { style: lugar(col, lin, 1, 1) }, camadas), camadas, atraso: atraso(col + 0.5, lin + 0.5) });
      }
    }
    const textos = [0, 1].map(() => ({ rotulo: k.el('span.m-mono.rotulo'), titulo: k.el('span.m-fino.titulo') }));
    const camadasDoBloco = textos.map((t) => k.el('div.camada', {}, t.rotulo, t.titulo, k.logo('marca', 'branco')));
    const cartao = {
      no: k.el('div.celula.bloco', { style: lugar(bloco.col, bloco.lin, bloco.largura, bloco.altura) }, camadasDoBloco),
      camadas: camadasDoBloco,
      atraso: atraso(bloco.col + bloco.largura / 2, bloco.lin + bloco.altura / 2),
    };
    // as fotos de todos os quadros já carregadas desde o início (a troca de imagem fica instantânea)
    const reserva = k.el('div.reserva', {}, quadros.map((q) => k.foto(q.foto)));
    palco.append(reserva, ...celulas.map((cel) => cel.no), cartao.no);
    const todas = [...celulas, cartao];

    // ---- conteúdo de cada camada em cada instante: na onda w, a camada w%2 sai com o quadro w e a outra entra
    // com o quadro w+1 (a que entra está encolhida a zero quando troca de conteúdo) ----
    let ondaAtual = null;
    const poeQuadro = (camada, indice, texto) => {
      if (texto) {
        const q = quadros[indice] ?? {};
        texto.rotulo.textContent = `${numero(indice + 1)} / ${numero(n)} · ${q.rotulo ?? ''}`;
        texto.titulo.textContent = q.titulo ?? '';
        return;
      }
      const img = camada.firstElementChild;
      if (img.getAttribute('src') !== rotas[indice]) img.setAttribute('src', rotas[indice]);
    };
    const desenha = (t) => {
      const onda = Math.max(0, inicios.filter((inicio) => inicio <= t + 1e-6).length - 1);
      if (onda === ondaAtual) return;
      ondaAtual = onda;
      const sai = onda % 2;
      todas.forEach((celula) => {
        const deTexto = celula === cartao;
        poeQuadro(celula.camadas[sai], onda % n, deTexto ? textos[sai] : null);
        poeQuadro(celula.camadas[1 - sai], (onda + 1) % n, deTexto ? textos[1 - sai] : null);
      });
    };
    gsap.set(todas.map((celula) => celula.camadas[0]), { scale: 1 });
    gsap.set(todas.map((celula) => celula.camadas[1]), { scale: 0 });
    desenha(0);

    const tl = k.tl();
    tl.eventCallback('onUpdate', () => desenha(tl.time()));
    inicios.forEach((inicio, onda) => {
      const sai = onda % 2;
      todas.forEach(({ camadas, atraso: d }) => {
        const saida = SAIDA_MINIMA + d * SAIDA_ESPALHADA;
        tl.fromTo(camadas[sai], { scale: 1 }, { scale: 0, duration: saida, ease: 'power1.in', immediateRender: false }, inicio);
        tl.fromTo(camadas[1 - sai], { scale: 0 }, { scale: 1, duration: ENTRADA - d * ENTRADA_ENCURTA, ease: 'power2.out', immediateRender: false },
          inicio + saida + VAO_ANTES_DE_NASCER);
      });
    });
    tl.to({}, { duration: 0 }, duracao);
    return tl;
  },
};
