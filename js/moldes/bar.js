// Índice: fotos de tela cheia trocando a cada 3 s num corte seco "empurrado" (a que sai acelera um zoom curto
// subindo, a que entra chega um pouco ampliada e assenta), com uma barra estreita no centro que guarda as
// miniaturas e marca a atual, subindo uma casa a cada troca. Cada foto traz a sua frase e o seu rótulo.
// Referência: savee-tile-bar (cortes em x,25 a cada 3,00 s; saída 0,6 s power2.in até ≈ 1,05 e y −6 %;
// entrada 1,05 → 1 em 0,45 s power3.out). O vídeo tem 10 fotos (30 s); aqui são 5, para o laço ficar em 15 s.

import { FRASES, MARCA } from '../conteudo.js';

const PASSO = 3;
const PRIMEIRO_CORTE = 1.25;
const SAIDA = 0.6; // pré-movimento antes do corte
const ENTRADA = 0.45; // assentamento depois do corte
const ZOOM_DE_SAIDA = 0.07; // ancorado embaixo: a foto cresce e sobe ≈ 6 % no rosto
const ZOOM_DE_ENTRADA = 0.05;

export default {
  id: 'bar',
  nome: 'Índice',
  origem: 'savee-tile-bar',
  familia: 'interface',
  usos: ['slideshow', 'interface'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    titulos: [FRASES[0], FRASES[1], FRASES[2], FRASES[3], FRASES[7]],
    rotulos: ['Matéria', 'Endereço', 'Origem', 'Luz', 'Comunhão'],
    cantos: [MARCA.nome, MARCA.lugar],
    fotos: ['materia-luz__limiar-de-luz', 'arquitetura__casarao-ambar', 'sacralidade-5', 'plasma__ooh-plasma-borda',
      'silhuetas__silhuetas-contraluz'],
  },
  css: `
    background: #000;
    .tela { position: absolute; inset: 0; overflow: hidden; visibility: hidden; }
    .saida, .entrada { position: absolute; inset: 0; will-change: transform; }
    .saida { transform-origin: 50% 100%; }
    .sombra { position: absolute; left: 0; right: 0; bottom: 0; height: 45%; z-index: 2; pointer-events: none;
      background: linear-gradient(to top, rgba(0, 0, 0, 0.62), transparent); }
    .texto { position: absolute; left: 6cqw; bottom: 8cqh; width: 72cqw; z-index: 3; color: #fff; }
    .texto .rotulo { font-family: var(--m-mono); font-size: max(1.9cqw, 1.5cqh); letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 2.2cqh; }
    .texto .titulo { font-family: var(--m-titulo); font-weight: 300; font-size: min(6.6cqw, 5.2cqh); line-height: 1.02; letter-spacing: -0.02em; }
    .barra { position: absolute; z-index: 4; background: rgba(0, 0, 0, 0.5); border-radius: 1.2cqmin; }
    .mini { position: absolute; overflow: hidden; border-radius: 0.7cqmin; }
    .mini.atual { box-shadow: 0 0 0 0.35cqmin #fff; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const titulos = [c.titulos].flat();
    const rotulos = [c.rotulos].flat();
    const total = fotos.length;
    const duracao = PASSO * total;
    const dois = (n) => String(n).padStart(2, '0');

    // as telas: cada foto numa moldura de saída (ancorada embaixo) e outra de entrada (no centro)
    const telas = fotos.map((foto, i) => {
      const entrada = k.el('div.entrada', {}, k.foto(foto));
      const saida = k.el('div.saida', {}, entrada);
      const texto = k.el('div.texto', {}, k.el('div.rotulo', { texto: `${dois(i + 1)} · ${rotulos[i % rotulos.length] ?? ''}` }),
        k.el('div.titulo', { texto: titulos[i % titulos.length] ?? '' }));
      return { no: k.el('div.tela', {}, saida, k.el('div.sombra'), texto), saida, entrada };
    });

    // a barra: no centro, com as miniaturas em ordem inversa (a atual sobe uma casa a cada troca)
    const u = Math.min(k.L, 0.8 * k.A);
    const lado = 0.06 * u;
    const passo = 0.084 * u;
    const margem = (0.085 * u - lado) / 2;
    const larguraDaBarra = 0.085 * u;
    const alturaDaBarra = total * passo - (passo - lado) + 2 * margem;
    const minis = fotos.map((foto, i) => k.el('div.mini', {
      style: { left: `${margem}px`, top: `${margem + (total - 1 - i) * passo}px`, width: `${lado}px`, height: `${lado}px` },
    }, k.foto(foto)));
    const barra = k.el('div.barra', {
      style: { left: `${(k.L - larguraDaBarra) / 2}px`, top: `${0.505 * k.A - alturaDaBarra / 2}px`, width: `${larguraDaBarra}px`, height: `${alturaDaBarra}px` },
    }, minis);

    const cantos = k.cantos([...[c.cantos].flat().slice(0, 2), '', `01 / ${dois(total)}`]);
    const contador = cantos.children[3];
    palco.append(...telas.map((t) => t.no), barra, cantos);

    // o relógio decide a foto da vez e quanto dela já saiu ou entrou
    const sai = k.gsap.parseEase('power2.in');
    const entra = k.gsap.parseEase('power3.out');
    let atual = -1;
    const desenha = (t) => {
      const cortes = t < PRIMEIRO_CORTE - 1e-3 ? 0 : Math.floor((t - PRIMEIRO_CORTE) / PASSO + 1e-3) + 1;
      const i = cortes % total;
      const ultimoCorte = cortes === 0 ? PRIMEIRO_CORTE - PASSO : PRIMEIRO_CORTE + (cortes - 1) * PASSO;
      const desdeOCorte = t - ultimoCorte;
      const ateOCorte = ultimoCorte + PASSO - t;
      if (i !== atual) {
        atual = i;
        telas.forEach((tela, j) => { tela.no.style.visibility = j === i ? 'visible' : 'hidden'; });
        minis.forEach((m, j) => m.classList.toggle('atual', j === i));
        contador.textContent = `${dois(i + 1)} / ${dois(total)}`;
      }
      const escalaDeEntrada = desdeOCorte < ENTRADA ? 1 + ZOOM_DE_ENTRADA * (1 - entra(desdeOCorte / ENTRADA)) : 1;
      const escalaDeSaida = ateOCorte < SAIDA ? 1 + ZOOM_DE_SAIDA * sai(1 - ateOCorte / SAIDA) : 1;
      telas[i].entrada.style.transform = `scale(${escalaDeEntrada.toFixed(4)})`;
      telas[i].saida.style.transform = `scale(${escalaDeSaida.toFixed(4)})`;
    };

    const tl = k.tl();
    const relogio = { t: 0 };
    tl.to(relogio, { t: duracao, duration: duracao, ease: 'none' }, 0);
    desenha(0);
    tl.eventCallback('onUpdate', () => desenha(relogio.t));
    tl.to({}, { duration: 0 }, duracao);
    return tl;
  },
};
