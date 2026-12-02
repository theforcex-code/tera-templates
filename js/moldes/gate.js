// Portão: um papel de parede de duas palavras repetidas (Matéria / Luz) se abre como um portão a partir de uma
// vão entre o par do meio; o vão engrossa devagar e explode, revelando fotos em tela cheia que trocam por
// corte seco a cada meio segundo. No fim os cortes aceleram com quadros de mistura, o portão bate de volta e as
// linhas escorregam de lado antes de assentar.
// Referência: savee-tile-gate (36 s: abertura 0,5–3,66 em expo.in, 27 s de cortes a 0,5 s, aceleração, fecho
// expo.out de 0,46 s, glitch horizontal). Aqui a mesma abertura e o mesmo fecho, com 6,5 s de cortes: 15,5 s.

import { PALAVRAS } from '../conteudo.js';

const DURACAO = 15.5;
const ABERTURA = { inicio: 0.5, duracao: 3.0 };
const TREMOR_NO_VAO = { de: 2.2, ate: 3.5 }; // fotos piscando dentro do vão, 1 a 3 quadros cada
const CORTES = { primeiro: 4.29, ultimo: 10.29, passo: 0.5 };
const ACELERA = 10.79;
const CORTES_ACELERADOS = [0.13, 0.34, 0.63, 0.96, 1.21, 1.46, 1.67, 1.92, 2.13, 2.29, 2.46]; // depois de ACELERA
const FECHO = { inicio: 13.79, duracao: 0.46 };
const ESCORREGA = []; // o escorregão de lado no fecho saiu no ajuste de 22/11/2026
const QUADRO = 1 / 24;
const CENTRO = 0.5; // altura do vão, em fração do palco
const DESTINO = { cima: 0.1, baixo: 0.88 }; // onde as palavras do par do meio param com o portão aberto

export default {
  id: 'gate',
  nome: 'Portão',
  origem: 'savee-tile-gate',
  familia: 'máscara e revelação',
  usos: ['midia-interna', 'ooh'],
  formatos: ['1:1', '4:5', '9:16', '16:9'],
  conteudo: {
    palavras: [PALAVRAS[0], PALAVRAS[1]],
    fotos: [
      'plasma__macro-fluido-perlaceo', 'sacralidade-2', 'arquitetura__casarao-ambar', 'materia-luz__limiar-de-luz',
      'sacralidade-banco-1', 'mata__botanica-iridescente', 'plasma__ooh-plasma-borda',
    ],
  },
  css: `
    /* ajuste de 22/11/2026: um par de palavras só, menor, sem estouro de cor; a letra invertida fica */
    background: #fff;
    .janela { position: absolute; inset: 0; background: #000; }
    .janela img:not(.m-logo) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .janela .m-logo { position: absolute; left: 50%; top: 50%; width: 9cqmin; height: auto; translate: -50% -50%; z-index: 2; }
    .padrao { position: absolute; inset: 0; z-index: 3; mix-blend-mode: difference; color: #fff; pointer-events: none; }
    .metade { position: absolute; inset: 0; will-change: transform; }
    .linha { position: absolute; left: 0; right: 0; text-align: center; translate: 0 -50%; font-family: var(--m-titulo); font-weight: 500;
      font-size: min(13cqw, 10.5cqh); line-height: 1; letter-spacing: -0.035em; white-space: nowrap; }
  `,
  monta(palco, c, k) {
    const fotos = c.fotos.map((f) => k.foto(f));
    const janela = k.el('div.janela', {}, ...fotos, k.logo('marca', 'branco'));
    const cima = k.el('div.metade');
    const baixo = k.el('div.metade');
    palco.append(janela, k.el('div.padrao', {}, cima, baixo));

    // o padrão: pares (palavra de cima, palavra de baixo) repetidos na vertical; o vão nasce entre o par do meio
    const sonda = k.el('div.linha', { texto: c.palavras[0] });
    cima.append(sonda);
    const corpo = sonda.offsetHeight || k.A * 0.11;
    sonda.remove();
    const vao = corpo * 1.36; // de centro a centro dentro do par
    const passo = corpo * 3; // de par a par: um papel de parede, sempre com mais de um par à vista
    const y0 = CENTRO * k.A;
    const pares = Math.ceil(k.A / passo) + 1;
    const linhas = [];
    for (let p = 0; p <= 0; p += 1) { // só o par do meio: a palavra não se repete
      [[c.palavras[0], -vao / 2], [c.palavras[1], vao / 2]].forEach(([palavra, desvio]) => {
        const y = y0 + p * passo + desvio;
        if (y < -corpo || y > k.A + corpo) return;
        const no = k.el('div.linha', { texto: palavra, style: { top: `${y}px` } });
        (y < y0 ? cima : baixo).append(no);
        linhas.push(no);
      });
    }
    const linhasPares = linhas.filter((_, i) => i % 2 === 0);
    const impares = linhas.filter((_, i) => i % 2 === 1);
    const curso = { cima: DESTINO.cima * k.A - (y0 - vao / 2), baixo: DESTINO.baixo * k.A - (y0 + vao / 2) };

    // o vão é uma janela recortada de cima e de baixo; as duas metades do padrão andam presas a ela
    const recorte = { f: 0 };
    const abre = () => {
      const f = recorte.f;
      janela.style.clipPath = `inset(${(CENTRO * (1 - f) * 100).toFixed(3)}% 0 ${((1 - CENTRO) * (1 - f) * 100).toFixed(3)}% 0)`;
      k.gsap.set(cima, { y: curso.cima * f });
      k.gsap.set(baixo, { y: curso.baixo * f });
    };
    const mostra = (n, meia = -1) => ({ autoAlpha: (i) => (i === n ? 1 : i === meia ? 0.5 : 0) });
    const ultima = fotos.length - 1;
    k.gsap.set(fotos, mostra(ultima));
    k.gsap.set(janela, { filter: 'none' });
    k.gsap.set(linhas, { xPercent: 0 });
    abre();

    const tl = k.tl();
    tl.fromTo(recorte, { f: 0 }, { f: 1, duration: ABERTURA.duracao, ease: 'expo.in', immediateRender: false }, ABERTURA.inicio);
    tl.fromTo(recorte, { f: 1 }, { f: 0, duration: FECHO.duracao, ease: 'expo.out', immediateRender: false }, FECHO.inicio);
    tl.eventCallback('onUpdate', abre);

    // dentro do vão as fotos piscam de 1 a 3 quadros, com dois quadros de cor estourada
    const r = k.sorte(23);
    let atual = ultima;
    for (let t = TREMOR_NO_VAO.de; t < TREMOR_NO_VAO.ate - QUADRO;) {
      const proxima = (atual + 1 + Math.floor(r() * (fotos.length - 1))) % fotos.length;
      tl.set(fotos, mostra(proxima), t);
      atual = proxima;
      t += (1 + Math.floor(r() * 3)) * QUADRO;
    }
    [3.08, 3.42].forEach((t) => {
      tl.set(janela, { filter: 'none' }, t);
      tl.set(janela, { filter: 'none' }, t + 2 * QUADRO);
    });

    // portão aberto: corte seco cravado a cada meio segundo, na ordem
    tl.set(fotos, mostra(0), TREMOR_NO_VAO.ate);
    let n = 0;
    for (let t = CORTES.primeiro; t <= CORTES.ultimo + 0.001; t += CORTES.passo) {
      n += 1;
      tl.set(fotos, mostra(n % fotos.length), t);
    }
    // aceleração: cortes cada vez mais curtos e, no fim, quadros de mistura (dupla exposição, cinza, contraste)
    CORTES_ACELERADOS.forEach((dt) => {
      n += 1;
      tl.set(fotos, mostra(n % fotos.length), ACELERA + dt);
    });
    const fim = ACELERA + CORTES_ACELERADOS[CORTES_ACELERADOS.length - 1];
    tl.set(fotos, mostra((n + 1) % fotos.length, n % fotos.length), fim + 0.14);
    tl.set(janela, { filter: 'none' }, fim + 0.14);
    tl.set(fotos, mostra((n + 2) % fotos.length, (n + 1) % fotos.length), fim + 0.25);
    tl.set(janela, { filter: 'none' }, fim + 0.25);
    tl.set(fotos, mostra((n + 2) % fotos.length), fim + 0.33);
    tl.set(janela, { filter: 'none' }, FECHO.inicio + FECHO.duracao);
    tl.set(fotos, mostra(ultima), FECHO.inicio + FECHO.duracao);

    // as linhas escorregam de lado em degraus (pares para um lado, ímpares para o outro) e se realinham
    ESCORREGA.forEach(([t, par, impar]) => {
      tl.set(linhasPares, { xPercent: par }, t);
      tl.set(impares, { xPercent: impar }, t);
    });
    tl.to({}, { duration: 0 }, DURACAO);
    return tl;
  },
};
