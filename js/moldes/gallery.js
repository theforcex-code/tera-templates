// AJUSTE DE 22/11/2026: cartaz reto e sem reflexo; palavra inteira no lugar da letra solta e da pilha repetida.
// Galeria: a câmera passeia devagar por uma sala escura de piso espelhado, de cartaz em cartaz; chega perto de
// um, desvia e passa por ele enquanto o seguinte acende ao fundo do outro lado. Cada cartaz roda a sua própria
// animação: a letra gigante com fotos que pulam de lugar, a palavra que desliza e se abre em mosaico sobre uma
// foto, e o porta-retratos que troca de foto em corte.
// Referência: savee-tile-gallery (29,96 s, cinco cartazes, câmera contínua em ziguezague, não fecha). Aqui três
// cartazes, 5 s cada, num percurso que se repete: o laço de 15 s fecha.

import { FRASES, MARCA } from '../conteudo.js';

const POR_CARTAZ = 5; // segundos de câmera por cartaz
const RESPIRO = 0.6; // quanto a câmera desacelera diante de cada cartaz (0 = velocidade constante)
const LADOS = [0, 1, -1]; // posição lateral de cada cartaz na sala, em larguras de desvio
const DESVIO = 1.5; // larguras de cartaz entre um cartaz e o seguinte, na lateral
const FOCO = 2; // distância de foco, em alturas de cartaz (o cartaz em foco aparece no tamanho natural)
const PROFUNDIDADE = 1.8; // distância entre cartazes, em distâncias de foco
const GIRO = 0.4; // quanto a câmera vira para o lado para onde vai
const ALTURA_DO_OLHO = 0.2; // o centro do cartaz fica esta fração da altura acima da linha do horizonte
const HORIZONTE = 55; // % da altura do palco
const LUZ = { ate: 3.6, faixa: 2.2 }; // o cartaz apaga com a distância (em distâncias de foco)
const QUADRO = 1 / 12; // a letra troca de arranjo a cada dois quadros, como no vídeo
const TROCA_DE_FOTO = 0.33;
const JANELAS = { letra: [-4, 2], desliza: [-3.2, -0.8], mosaico: [-0.8, 1.0], moldura: [-1.6, 2.4] };
const MOSAICO = { colunas: 6, linhas: 8 };

export default {
  id: 'gallery',
  nome: 'Galeria',
  origem: 'savee-tile-gallery',
  familia: '3D',
  usos: ['slideshow', 'midia-interna', 'post'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    cartazes: [
      {
        tipo: 'letra', letra: 'Luz', texto: FRASES[0],
        fotos: ['plasma__macro-fluido-perlaceo', 'sacralidade-1', 'mata__botanica-iridescente', 'silhuetas__silhuetas-contraluz', 'arquitetura__casarao-ambar', 'materia-luz__limiar-de-luz'],
      },
      { tipo: 'desliza', palavra: 'Subsolo', rotulo: MARCA.lugar, texto: FRASES[6], foto: 'sacralidade-banco-1' },
      {
        tipo: 'moldura', palavra: 'Comunhão', texto: FRASES[7],
        fotos: ['comunhao-banco-2', 'plasma__plasma-rocha-macro', 'sacralidade-4', 'granular__subsolo-vagalumes', 'materia-luz__vao-das-portas', 'plasma__materia-plasma-hero', 'sacralidade-5', 'ineditismo-banco-2'],
      },
    ],
  },
  css: `
    background: #000;
    .cena { position: absolute; inset: 0; perspective-origin: 50% ${HORIZONTE}%; }
    .chao { position: absolute; left: 0; right: 0; top: ${HORIZONTE}%; bottom: 0; background: linear-gradient(#000, #0d0d0d); }
    .sala { position: absolute; left: 50%; top: ${HORIZONTE}%; width: 0; height: 0; transform-style: preserve-3d; }
    .cartaz { position: absolute; left: 0; top: 0; overflow: hidden; border-radius: 0.6em; will-change: transform, filter;
      -webkit-box-reflect: below 0.4em linear-gradient(rgba(0,0,0,0.28), transparent 45%); }
    .cartaz.claro { background: #fff; color: #000; }
    .cartaz.escuro { background: #0b0b0b; color: #fff; }
    .cartaz .miudo { position: absolute; font-family: var(--m-titulo); font-weight: 500; font-size: 3.6em; line-height: 0.95;
      letter-spacing: -0.01em; }
    .letra { position: absolute; inset: 0; display: grid; place-items: center; font-family: var(--m-titulo); font-weight: 500;
      font-size: 96em; line-height: 0.8; }
    .letra.fatia { clip-path: inset(0 41% 0 41%); }
    .letra span { padding-top: 0.06em; }
    .letra.fatia span { background: linear-gradient(#000, #333); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .foto-pequena { position: absolute; width: 17em; height: 13em; overflow: hidden; border-radius: 0.5em; }
    .desliza { position: absolute; left: 6%; top: 10%; font-family: var(--m-titulo); font-weight: 500; font-size: 58em; line-height: 0.82;
      letter-spacing: -0.03em; white-space: nowrap; color: #fff; mix-blend-mode: difference; z-index: 3; }
    .mosaico { position: absolute; inset: 22em 6em 14em; overflow: hidden; border-radius: 0.5em; }
    .mosaico .celula { position: absolute; background: #0b0b0b; }
    .repetido { position: absolute; inset: 4% 6% 15%; display: flex; flex-direction: column; font-family: var(--m-titulo); font-weight: 500;
      font-size: 8.6em; line-height: 0.86; letter-spacing: -0.02em; overflow: hidden; }
    .moldura { position: absolute; inset: 9em 8em 16em; overflow: hidden; border-radius: 0.5em; }
    .assina { position: absolute; right: 6%; bottom: 5%; height: 4.5em; z-index: 4; }
    .assina .m-logo { display: block; width: auto; height: 100%; }
    .foto-pequena img, .mosaico img, .moldura img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .vinheta { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(to right, rgba(0,0,0,0.6), transparent 26%, transparent 74%, rgba(0,0,0,0.6)); }
    /* ajuste de 22/11/2026 */
    .cartaz { border-radius: 0; -webkit-box-reflect: unset; }
    .foto-pequena, .mosaico, .moldura { border-radius: 0; }
    .vinheta, .letra.fatia { display: none; }
    .letra { font-size: 40em; letter-spacing: -0.04em; }
    .desliza { top: 9.5%; font-size: 15em; }
    .repetido { font-size: 12.4em; }
  `,
  monta(palco, c, k) {
    const hP = Math.min(0.6 * k.A, 0.86 * k.L);
    const wP = 0.72 * hP;
    const F = FOCO * hP;
    const D = PROFUNDIDADE * F;
    const desvio = DESVIO * wP;
    const total = c.cartazes.length;
    const duracao = total * POR_CARTAZ;

    const cartazes = c.cartazes.map((dados) => fazCartaz(dados, k));
    cartazes.forEach(({ no }) => Object.assign(no.style, { width: `${wP}px`, height: `${hP}px`, fontSize: `${hP / 100}px` }));
    const sala = k.el('div.sala', {}, cartazes.map((x) => x.no));
    const cena = k.el('div.cena', { style: { perspective: `${F}px` } }, sala);
    palco.append(k.el('div.chao'), cena, k.el('div.vinheta'));
    cartazes.forEach((cartaz) => cartaz.prepara?.());

    // câmera: anda um cartaz a cada POR_CARTAZ segundos, mais devagar diante de cada um, e desvia na lateral
    // em curva suave (sem quina) entre um e outro, virando um pouco para o lado para onde vai
    const lado = (j) => LADOS[((j % total) + total) % total] * desvio;
    const camera = (t) => {
      const p = t / POR_CARTAZ - (RESPIRO * Math.sin((2 * Math.PI * t) / POR_CARTAZ)) / (2 * Math.PI);
      const j = Math.floor(p);
      const u = p - j;
      const dif = lado(j + 1) - lado(j);
      return { p, x: lado(j) + dif * u * u * (3 - 2 * u), psi: Math.atan2(dif * 6 * u * (1 - u), D) * GIRO };
    };
    const dobraDoCartaz = k.gsap.utils.wrap(-1, total - 1);
    const dobraDoTempo = k.gsap.utils.wrap(-duracao / 2, duracao / 2);

    const atualiza = (t) => {
      const cam = camera(t);
      const cos = Math.cos(cam.psi);
      const sin = Math.sin(cam.psi);
      cartazes.forEach((cartaz, n) => {
        const s = dobraDoCartaz(n - cam.p); // quantos cartazes à frente da câmera
        const dx = LADOS[n] * desvio - cam.x;
        const dz = -(F + s * D);
        const d = dx * sin - dz * cos;
        const luz = k.gsap.utils.clamp(0, 1, (LUZ.ate * F - d) / (LUZ.faixa * F));
        const visivel = d > 0.12 * F && luz > 0;
        k.gsap.set(cartaz.no, {
          autoAlpha: visivel ? 1 : 0, xPercent: -50, yPercent: -50,
          x: dx * cos + dz * sin, y: -ALTURA_DO_OLHO * hP, z: F - d, rotationY: (cam.psi * 180) / Math.PI,
          filter: luz < 1 ? `brightness(${luz.toFixed(3)})` : 'none',
        });
        cartaz.anima(dobraDoTempo(t - n * POR_CARTAZ));
      });
    };
    atualiza(0);

    const tl = k.tl();
    tl.eventCallback('onUpdate', () => atualiza(tl.time()));
    tl.to({}, { duration: 0 }, duracao);
    return tl;
  },
};

// ---- cartazes: cada um devolve o nó e uma função do tempo local (0 = cartaz em foco) ----

function fazCartaz(dados, k) {
  if (dados.tipo === 'letra') return cartazLetra(dados, k);
  if (dados.tipo === 'desliza') return cartazDesliza(dados, k);
  return cartazMoldura(dados, k);
}

const dentro = ([de, ate], t) => t >= de && t < ate;

function cartazLetra(dados, k) {
  const fotos = dados.fotos.map((f) => k.el('div.foto-pequena', {}, k.foto(f)));
  const fatia = k.el('div.letra.fatia', {}, k.el('span', { texto: dados.letra }));
  const no = k.el('div.cartaz.claro', {},
    k.el('div.letra', {}, k.el('span', { texto: dados.letra })), fatia, ...fotos,
    k.el('div.miudo', { texto: dados.texto, style: { right: '6%', top: '46%', width: '36%', textAlign: 'right' } }));
  // quatro arranjos das fotos (posições em % do cartaz) e um deslocamento da fatia da letra em cada um
  const arranjos = Array.from({ length: 4 }, (_, a) => {
    const r = k.sorte(31 + a * 13);
    return fotos.map(() => [4 + r() * 74, 4 + r() * 80]);
  });
  const fatias = [0, 9, 0, -7];
  let atual = -1;
  const anima = (t) => {
    const estado = dentro(JANELAS.letra, t) ? Math.floor((t - JANELAS.letra[0]) / QUADRO) % arranjos.length : 0;
    if (estado === atual) return;
    atual = estado;
    fotos.forEach((foto, i) => Object.assign(foto.style, { left: `${arranjos[estado][i][0]}%`, top: `${arranjos[estado][i][1]}%` }));
    k.gsap.set(fatia, { yPercent: fatias[estado] });
  };
  return { no, anima };
}

function cartazDesliza(dados, k) {
  const palavra = k.el('div.desliza', { texto: dados.palavra });
  const r = k.sorte(57);
  const celulas = [];
  for (let l = 0; l < MOSAICO.linhas; l += 1) {
    for (let col = 0; col < MOSAICO.colunas; col += 1) {
      const [de, ate] = JANELAS.mosaico;
      const revela = de + Math.floor((r() * (ate - de)) / QUADRO) * QUADRO; // em degraus de quadro
      celulas.push({ revela, no: k.el('div.celula', { style: {
        left: `${(col * 100) / MOSAICO.colunas}%`, top: `${(l * 100) / MOSAICO.linhas}%`,
        width: `${100 / MOSAICO.colunas + 0.5}%`, height: `${100 / MOSAICO.linhas + 0.5}%`,
      } }) });
    }
  }
  const no = k.el('div.cartaz.escuro', {},
    k.el('div.mosaico', {}, k.foto(dados.foto), ...celulas.map((x) => x.no)), palavra,
    k.el('div.miudo', { texto: dados.rotulo, style: { left: '6%', top: '4%' } }),
    k.el('div.miudo', { texto: dados.texto, style: { left: '6%', bottom: '4%', width: '60%' } }),
    k.el('div.assina', {}, k.logo('marca', 'branco')));
  let curso = 0;
  const prepara = () => { curso = Math.max(0, palavra.offsetWidth - (no.offsetWidth * 0.86)); };
  const anima = (t) => {
    const [de, ate] = JANELAS.desliza;
    const q = k.gsap.utils.clamp(0, 1, (t - de) / (ate - de));
    k.gsap.set(palavra, { x: -q * curso });
    celulas.forEach((celula) => { celula.no.style.visibility = t >= celula.revela ? 'hidden' : 'visible'; });
  };
  return { no, anima, prepara };
}

function cartazMoldura(dados, k) {
  const fotos = dados.fotos.map((f) => k.foto(f));
  const moldura = k.el('div.moldura', {}, fotos);
  const repetido = k.el('div.repetido', {}, [k.el('span', { texto: dados.palavra })]);
  const no = k.el('div.cartaz.claro', {}, repetido, moldura,
    k.el('div.miudo', { texto: dados.texto, style: { left: '6%', bottom: '4%', width: '62%' } }),
    k.el('div.assina', {}, k.logo('marca', 'preto')));
  let atual = -2;
  const anima = (t) => {
    const ligada = dentro(JANELAS.moldura, t);
    const foto = ligada ? Math.floor((t - JANELAS.moldura[0]) / TROCA_DE_FOTO) % fotos.length : -1;
    if (foto === atual) return;
    atual = foto;
    moldura.style.visibility = ligada ? 'visible' : 'hidden';
    repetido.style.visibility = ligada ? 'hidden' : 'visible';
    fotos.forEach((f, i) => { f.style.visibility = i === foto ? 'visible' : 'hidden'; });
  };
  return { no, anima };
}
