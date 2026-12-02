// Fita: a programação como carrossel. Uma fita de miniaturas atravessa o meio do quadro com a miniatura
// ativa maior (o "calombo"); a cada 2 s a fita anda uma casa, a nova ativa cresce e a mesma foto entra em
// tela cheia no fundo, deslizando da direita por cima da anterior, que escorrega mais devagar (paralaxe).
// Referência: savee-tile-bump (troca a cada 2,00 s: fundo power4.inOut 0,46 s, fita power3.inOut 0,6 s,
// crescimento power2.inOut 0,2 s; laço perfeito).

import { MARCA, PROGRAMA, FOTOS } from '../conteudo.js';

const PASSO = 2;            // segundos entre trocas
const PARTIDA = 0.58;       // a primeira troca começa aqui, como no vídeo
const COPIAS = 5;           // a fita se repete para nunca mostrar ponta, em qualquer formato
const ALTURA_PEQUENA = 18.5; // em cqmin
const ALTURA_GRANDE = 29;
const VAO = 1.2;            // vão entre miniaturas, em cqmin
const LARGURA_POR_FORMA = { r: 0.8, p: 1.5, q: 1 };

export default {
  id: 'bump',
  nome: 'Fita',
  origem: 'savee-tile-bump',
  familia: 'carrossel',
  usos: ['slideshow', 'midia-interna'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: {
    programa: PROGRAMA,
    fotos: ['materia-luz__limiar-de-luz', 'plasma__tubos-organicos-mata', 'sacralidade-2', 'silhuetas__silhuetas-contraluz'],
    cantos: [MARCA.nome, 'Programação', MARCA.lugar, MARCA.perfil],
  },
  css: `
    background: #0b0b0b;
    .fundo { position: absolute; inset: 0; overflow: hidden; }
    .fundo img { position: absolute; inset: 0; filter: brightness(0.78); will-change: transform; }
    .fita { position: absolute; left: 0; top: 50%; z-index: 3; }
    .fita figure { position: absolute; top: 0; overflow: hidden; border-radius: 1.6cqmin; background: #151515; }
    .texto { position: absolute; left: 4cqw; right: 4cqw; top: 69%; z-index: 4; }
    .item { position: absolute; left: 0; top: 0; }
    .item > span { display: block; overflow: hidden; }
    .item > span > span { display: block; }
    .quando { font-family: var(--m-mono); font-size: max(2.4cqw, 1.9cqh); letter-spacing: 0.06em; text-transform: uppercase; color: #fff; margin-bottom: 1.2cqh; }
    .oque { font-family: var(--m-titulo); font-weight: 500; font-size: min(11cqw, 8.5cqh); letter-spacing: -0.03em; line-height: 0.95; color: #fff; padding-bottom: 0.08em; }
  `,
  monta(palco, c, k) {
    const programa = [c.programa].flat();
    const fotos = [c.fotos].flat();
    const n = Math.min(programa.length, fotos.length);
    const unidade = Math.min(k.L, k.A) / 100;
    const larguras = fotos.slice(0, n).map((f) => LARGURA_POR_FORMA[FOTOS[f]?.forma] ?? 1);

    const fundos = fotos.slice(0, n).map((foto) => k.foto(foto));
    const miniaturas = Array.from({ length: n * COPIAS }, (_, i) => k.el('figure', {}, k.foto(fotos[i % n])));
    const itens = programa.slice(0, n).map((p) => k.el('div.item', {},
      k.el('span.quando', {}, k.el('span', { texto: p.quando })),
      k.el('span.oque', {}, k.el('span', { texto: p.o_que }))));
    palco.append(k.el('div.fundo', {}, fundos), k.el('div.fita', {}, miniaturas), k.el('div.texto', {}, itens), k.cantos(c.cantos));

    // a fita é desenhada a partir de dois números: onde ela está (pos) e qual miniatura está grande (g)
    const inicio = n * 2; // começa na terceira cópia: sobra fita dos dois lados
    const estado = { pos: inicio, g: inicio };
    const desenha = () => {
      const tamanhos = miniaturas.map((_, i) => {
        const grande = Math.max(0, 1 - Math.abs(i - estado.g));
        const altura = ALTURA_PEQUENA + (ALTURA_GRANDE - ALTURA_PEQUENA) * grande;
        return { altura, largura: altura * larguras[i % n] };
      });
      let x = 0;
      const centros = tamanhos.map((t) => { const centro = x + t.largura / 2; x += t.largura + VAO; return centro; });
      const base = Math.floor(estado.pos);
      const fracao = estado.pos - base;
      const foco = centros[base] + (centros[Math.min(base + 1, centros.length - 1)] - centros[base]) * fracao;
      const deslocamento = (k.L / 2) / unidade - foco;
      miniaturas.forEach((m, i) => {
        const t = tamanhos[i];
        m.style.width = `${t.largura * unidade}px`;
        m.style.height = `${t.altura * unidade}px`;
        m.style.transform = `translate(${(centros[i] - t.largura / 2 + deslocamento) * unidade}px, ${(-t.altura / 2) * unidade}px)`;
      });
    };

    // instante zero: primeira foto no fundo, primeira linha da programação à vista
    k.gsap.set(fundos, { zIndex: (i) => (i === 0 ? 2 : 0), xPercent: 0 });
    k.gsap.set(itens.flatMap((it) => [...it.querySelectorAll('span > span')]), { yPercent: 120 });
    k.gsap.set(itens[0].querySelectorAll('span > span'), { yPercent: 0 });
    desenha();

    const tl = k.tl();
    for (let i = 0; i < n; i += 1) {
      const t0 = PARTIDA + i * PASSO;
      const velho = fundos[i];
      const novo = fundos[(i + 1) % n];
      tl.set(fundos, { zIndex: (j) => (j === (i + 1) % n ? 2 : j === i ? 1 : 0) }, t0);
      tl.fromTo(novo, { xPercent: 100 }, { xPercent: 0, duration: 0.46, ease: 'power4.inOut', immediateRender: false }, t0);
      tl.fromTo(velho, { xPercent: 0 }, { xPercent: -40, duration: 0.46, ease: 'power4.inOut', immediateRender: false }, t0);
      tl.to(estado, { pos: inicio + i + 1, duration: 0.6, ease: 'power3.inOut' }, t0 + 0.08);
      tl.to(estado, { g: inicio + i + 1, duration: 0.2, ease: 'power2.inOut' }, t0 + 0.17);
      // o texto troca quando o fundo novo assenta
      // sobe até -150 %: com -110 % as hastes de baixo (ç, g, p) ficavam aparecendo acima do título seguinte
      tl.to(itens[i].querySelectorAll('span > span'), { yPercent: -150, duration: 0.3, ease: 'power3.in', stagger: 0.04 }, t0 + 0.12);
      tl.fromTo(itens[(i + 1) % n].querySelectorAll('span > span'), { yPercent: 120 }, { yPercent: 0, duration: 0.6, ease: 'expo.out', stagger: 0.05, immediateRender: false }, t0 + 0.38);
    }
    tl.eventCallback('onUpdate', desenha);
    tl.to({}, { duration: 0 }, n * PASSO);
    return tl;
  },
};
