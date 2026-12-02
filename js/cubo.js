// O cubo de LED da TÉRA nas medidas exatas, em CSS 3D. As quatro telas saem de tera-conteudo/sala/superficies.js,
// medidas na face de dentro das malhas de LED do DWG (MTZ-3D_TECH-R00): as laterais têm 10,08 m de altura e abrem
// ~3° para a plateia, o fundo tem 15,36 × 8,64 m e o teto sobe ~10° do fundo para a boca. Entre as telas sobra
// preto, como na sala: é a quina que se vê quando a imagem toma o quadro inteiro.
// (js/sala3d.js é a caixa reta simplificada dos primeiros moldes; os novos usam este arquivo.)
//
// Eixos, em metros: x para a direita de quem assiste, y para cima, z para a plateia. Origem no piso do palco, no
// centro da boca do cubo: o fundo fica em z = -14,744 e o meio da altura do fundo em y = 4,432.
//
// Uso num molde:
//   import { CSS_DO_CUBO, criaCubo, criaFita } from '../cubo.js';
//   const cubo = criaCubo(k);
//   cubo.telas.fundo.append(k.foto('…'));                 // cada tela é uma <div>, vista de pé por quem está dentro
//   Object.assign(cubo.cam, { x: 2, y: 4.4, z: -6, ax: 7.7, ay: 4.4, az: -14.7, foco: 1 });
//   tl.to(cubo.cam, { ax: -7.7, duration: 2 });           // anima-se o objeto; quem desenha é cubo.aplica()
//   tl.eventCallback('onUpdate', cubo.aplica); cubo.aplica();
//
// Câmera (cubo.cam): x, y, z = onde está o olho; ax, ay, az = o ponto para onde ele olha; foco = distância focal em
// larguras de palco (1 ≈ lente normal; menor = grande-angular, maior = tele, mais chapado).
// Regra da casa: nos moldes de conteúdo o logo assina de frente, fora do cubo. A exceção é a família "logo na sala"
// (js/logo-na-sala.js), pedida pela direção em 22/11/2026: ali o logo é o conteúdo da tela, inteiro e sem deformar
// dentro dela; quem o vê em perspectiva é a câmera, como na sala de verdade.

export const TELAS = Object.freeze({
  esquerda: Object.freeze({ o: [-8.491, 0.112, -0.048], u: [0.829, 0, -14.696], v: [0, 10.08, 0] }),
  fundo: Object.freeze({ o: [-7.662, 0.112, -14.744], u: [15.36, 0, 0], v: [0, 8.64, 0] }),
  direita: Object.freeze({ o: [7.698, 0.112, -14.744], u: [0.83, 0, 14.696], v: [0, 10.08, 0] }),
  teto: Object.freeze({ o: [-7.342, 8.439, -13.844], u: [14.72, 0, 0], v: [0, 1.417, 8.036] }),
});

/** Largura e altura de cada tela, em metros (múltiplos exatos do gabinete de 0,64 × 0,48 m). */
export const MEDIDAS = Object.freeze({
  esquerda: Object.freeze([14.72, 10.08]),
  fundo: Object.freeze([15.36, 8.64]),
  direita: Object.freeze([14.72, 10.08]),
  teto: Object.freeze([14.72, 8.16]),
});

/** Pontos úteis para a câmera, em metros. */
export const LUGAR = Object.freeze({
  piso: 0.112,
  meio: 4.432,                // meio da altura do fundo
  fundo: -14.744,             // z da parede do fundo
  quinaDireita: 7.698,        // x da quina fundo | direita
  quinaEsquerda: -7.662,      // x da quina esquerda | fundo
  topoDoFundo: 8.752,
  topoDasLaterais: 10.192,
});

/** A tira contínua esquerda | fundo | direita: onde cada parede começa, em metros a partir da boca esquerda. */
export const TIRA = Object.freeze({ esquerda: 0, fundo: 14.72, direita: 30.08, comprimento: 44.8 });

/** Com fita.poe(EMENDA_NA_QUINA) e passo de 7,68 ou 15,36 m, as emendas entre imagens caem exatamente nas duas quinas. */
export const EMENDA_NA_QUINA = 0.64;

/** Ponto das paredes a `s` metros da boca esquerda, ao longo da tira esquerda | fundo | direita: { ax, ay, az } para a mira. */
export function naTira(s, y = LUGAR.meio) {
  const [parede, inicio] = s < TIRA.fundo ? ['esquerda', TIRA.esquerda] : s < TIRA.direita ? ['fundo', TIRA.fundo] : ['direita', TIRA.direita];
  const { o, u } = TELAS[parede];
  const f = (s - inicio) / MEDIDAS[parede][0];
  return { ax: o[0] + u[0] * f, ay: y, az: o[2] + u[2] * f };
}

/** Lente que mantém o mesmo campo vertical em qualquer formato: `base` é o foco num quadro quadrado. */
export const focoPara = (k, base = 0.76) => (base * k.A) / k.L;

export const CSS_DO_CUBO = `
  .cubo-cena { position: absolute; inset: 0; overflow: hidden; background: #000; }
  .cubo-mundo { position: absolute; left: 50%; top: 50%; width: 0; height: 0; transform-style: preserve-3d; }
  .cubo-plano { position: absolute; }
  .cubo-planta { background: #161616; }
  .cubo-tela { position: absolute; left: 0; top: 0; overflow: hidden; background: #000; transform-origin: 0 0; backface-visibility: hidden; }
  .cubo-tela > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .cubo-tela img:not(.m-logo) { filter: brightness(var(--luz, 1)); }
  .cubo-camada { position: absolute; inset: 0; overflow: hidden; }
  .cubo-projecao { position: absolute; left: 0; top: 0; overflow: hidden; transform-origin: 0 0; }
  .cubo-projecao > * { position: absolute; max-width: none; }
  .cubo-projecao > img { object-fit: cover; }
  .cubo-fita { position: absolute; left: 0; bottom: 0; }
  .cubo-fita > img { position: absolute; top: 0; height: 100%; object-fit: cover; max-width: none; }
`;

const tamanho = ([x, y, z]) => Math.hypot(x, y, z);
const vetorial = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const GRAUS = 180 / Math.PI;

/** Base da tela em coordenadas CSS (y para baixo), em px: os dois eixos da <div> e o canto de cima à esquerda. */
function baseDaTela({ o, u, v }, metro) {
  const lu = tamanho(u);
  const lv = tamanho(v);
  const c1 = [u[0] / lu, -u[1] / lu, u[2] / lu];
  const c2 = [-v[0] / lv, v[1] / lv, -v[2] / lv];
  const canto = [(o[0] + v[0]) * metro, -(o[1] + v[1]) * metro, (o[2] + v[2]) * metro];
  return { c1, c2, c3: vetorial(c1, c2), canto };
}

/** Matriz CSS que leva a <div> da tela (x para a direita, y para baixo, em px) ao lugar dela no cubo. */
function matrizDaTela(tela, metro) {
  const { c1, c2, c3, canto } = baseDaTela(tela, metro);
  return `matrix3d(${[...c1, 0, ...c2, 0, ...c3, 0, ...canto, 1].map((n) => n.toFixed(5)).join(',')})`;
}

/** Ângulos da câmera (graus) a partir do olho e da mira. */
function angulos(cam) {
  const dx = cam.ax - cam.x;
  const dy = cam.ay - cam.y;
  const dz = cam.az - cam.z;
  return { yaw: Math.atan2(dx, -dz) * GRAUS, pitch: Math.atan2(dy, Math.hypot(dx, dz)) * GRAUS };
}

/** Leva um ponto do mundo (CSS, px) ao espaço da câmera: x para a direita, y para baixo, z negativo à frente. */
function paraACamera(ponto, cam, metro) {
  const { yaw, pitch } = angulos(cam);
  const [cy, sy, cp, sp] = [Math.cos(yaw / GRAUS), Math.sin(yaw / GRAUS), Math.cos(pitch / GRAUS), Math.sin(pitch / GRAUS)];
  const gira = ([x, y, z]) => {
    const [x1, z1] = [x * cy + z * sy, -x * sy + z * cy];
    return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
  };
  return { gira, ponto: gira([ponto[0] - cam.x * metro, ponto[1] + cam.y * metro, ponto[2] - cam.z * metro]) };
}

const inversa3 = (m) => {
  const [a, b, c, d, e, f, g, h, i] = m;
  const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  return [e * i - f * h, c * h - b * i, b * f - c * e, f * g - d * i, a * i - c * g, c * d - a * f, d * h - e * g, b * g - a * h, a * e - b * d].map((n) => n / det);
};

/**
 * @param {object} k kit do molde
 * @param {{ metro?: number, telas?: string[] }} [opcoes] metro = px por metro de tela (resolução do que vai nela)
 */
export function criaCubo(k, { metro = k.L / 9, telas: quais = Object.keys(TELAS) } = {}) {
  const telas = Object.fromEntries(quais.map((nome) => {
    const [largura, altura] = MEDIDAS[nome];
    const tela = k.el(`div.cubo-tela.cubo-${nome}`);
    Object.assign(tela.style, { width: `${largura * metro}px`, height: `${altura * metro}px`, transform: matrizDaTela(TELAS[nome], metro) });
    return [nome, tela];
  }));
  const mundo = k.el('div.cubo-mundo', {}, Object.values(telas));
  const cena = k.el('div.cubo-cena', {}, mundo);
  const cam = { x: 0, y: LUGAR.meio, z: -2, ax: 0, ay: LUGAR.meio, az: LUGAR.fundo, foco: 1 };
  const cubo = { cena, mundo, telas, cam, metro };
  cubo.aplica = () => {
    const { yaw, pitch } = angulos(cam);
    const P = k.L * cam.foco;
    cena.style.perspective = `${P}px`;
    mundo.style.transform = `translateZ(${P}px) rotateX(${pitch}deg) rotateY(${yaw}deg) translate3d(${-cam.x * metro}px, ${cam.y * metro}px, ${-cam.z * metro}px)`;
  };
  cubo.aplica();
  return cubo;
}

/**
 * Uma fita de imagens correndo pela tira esquerda | fundo | direita: a mesma faixa passa pelas três paredes e dobra
 * as duas quinas. Cada imagem ocupa `passo` metros de parede e a altura das laterais (o fundo mostra a parte de baixo).
 * fita.poe(d): d = metros de fita já passados; a imagem i começa em i × passo. `espelha` vira as imagens ímpares,
 * para a emenda entre duas imagens ser um espelho em vez de um corte.
 * `alvo(parede)` troca o elemento que recebe a fita (uma camada por cima da tela, por exemplo). `corre: true` avisa
 * o navegador de que a fita vai andar (só para quem chama poe() a cada quadro).
 * @returns {{ poe: (d: number) => void, passo: number, periodo: number }}
 */
export function criaFita(cubo, k, fotos, { passo = MEDIDAS.fundo[0], espelha = false, corre = false, atributos = {}, alvo = (parede) => cubo.telas[parede] } = {}) {
  const { metro } = cubo;
  const altura = MEDIDAS.esquerda[1];
  // espelhada, a faixa só se repete depois de um número par de imagens
  const periodo = fotos.length * passo * (espelha && fotos.length % 2 ? 2 : 1);
  const quantas = Math.round(periodo / passo) + Math.ceil(TIRA.comprimento / passo) + 1;
  const fitas = ['esquerda', 'fundo', 'direita'].filter((parede) => cubo.telas[parede]).map((parede) => {
    const imagens = Array.from({ length: quantas }, (_, i) => {
      const img = k.foto(fotos[i % fotos.length], atributos);
      Object.assign(img.style, { left: `${i * passo * metro}px`, width: `${passo * metro + 1}px` });
      if (espelha && i % 2) img.style.transform = 'scaleX(-1)';
      return img;
    });
    const fita = k.el('div.cubo-fita', { style: { width: `${quantas * passo * metro}px`, height: `${altura * metro}px` } }, imagens);
    if (corre) fita.style.willChange = 'transform';
    alvo(parede).append(fita);
    return { parede, fita };
  });
  const poe = (d = 0) => {
    const volta = ((d % periodo) + periodo) % periodo;
    for (const { parede, fita } of fitas) fita.style.transform = `translate3d(${-(TIRA[parede] + volta) * metro}px, 0, 0)`;
  };
  poe(0);
  return { poe, passo, periodo };
}

/** Preto entre as telas na planta, em metros (um gabinete): é a quina, aberta. */
const FOLGA_DA_PLANTA = 0.64;

/**
 * As mesmas quatro telas planificadas, no formato do arquivo que vai para o LED: esquerda | fundo | direita em linha,
 * com os pisos alinhados, e o teto em cima do fundo. Devolve o mesmo que criaCubo (cena, telas, cam, metro, aplica),
 * para o molde montar o conteúdo uma vez só e escolher a vista; aqui a câmera não faz nada.
 */
export function criaPlanta(k, { margem = 0.05 } = {}) {
  const largura = TIRA.comprimento + 2 * FOLGA_DA_PLANTA;
  const altura = MEDIDAS.fundo[1] + FOLGA_DA_PLANTA + MEDIDAS.teto[1];
  const metro = (k.L * (1 - 2 * margem)) / largura;
  const xDoFundo = MEDIDAS.esquerda[0] + FOLGA_DA_PLANTA;
  const cantos = {
    esquerda: [0, altura - MEDIDAS.esquerda[1]],
    fundo: [xDoFundo, altura - MEDIDAS.fundo[1]],
    direita: [xDoFundo + MEDIDAS.fundo[0] + FOLGA_DA_PLANTA, altura - MEDIDAS.direita[1]],
    teto: [xDoFundo + (MEDIDAS.fundo[0] - MEDIDAS.teto[0]) / 2, 0],
  };
  const telas = Object.fromEntries(Object.entries(cantos).map(([nome, [x, y]]) => {
    const tela = k.el(`div.cubo-tela.cubo-${nome}`);
    Object.assign(tela.style, {
      width: `${MEDIDAS[nome][0] * metro}px`, height: `${MEDIDAS[nome][1] * metro}px`, transform: `translate(${x * metro}px, ${y * metro}px)`,
    });
    return [nome, tela];
  }));
  const mundo = k.el('div.cubo-plano', { style: { left: `${k.L * margem}px`, top: `${(k.A - altura * metro) / 2}px`, width: `${largura * metro}px`, height: `${altura * metro}px` } }, Object.values(telas));
  const cena = k.el('div.cubo-cena.cubo-planta', {}, mundo);
  const cam = { x: 0, y: LUGAR.meio, z: -2, ax: 0, ay: LUGAR.meio, az: LUGAR.fundo, foco: 1 };
  return { cena, mundo, telas, cam, metro, plana: true, aplica: () => {} };
}

/** Recorta um polígono (lista de [x, y]) pelo retângulo 0..largura × 0..altura. */
function recortaNoQuadro(poligono, largura, altura) {
  const bordas = [[0, 1, 0], [0, -1, largura], [1, 1, 0], [1, -1, altura]];   // [eixo, sinal, limite]: sinal·p[eixo] ≥ sinal·limite
  return bordas.reduce((pontos, [eixo, sinal, limite]) => {
    const dentro = (p) => sinal * (p[eixo] - limite) >= 0;
    return pontos.flatMap((atual, i) => {
      const proximo = pontos[(i + 1) % pontos.length];
      const saida = dentro(atual) ? [atual] : [];
      if (dentro(atual) !== dentro(proximo)) {
        const f = (limite - atual[eixo]) / (proximo[eixo] - atual[eixo]);
        saida.push([atual[0] + (proximo[0] - atual[0]) * f, atual[1] + (proximo[1] - atual[1]) * f]);
      }
      return saida;
    });
  }, poligono);
}

/**
 * Projeta uma imagem nas telas a partir de um ponto de vista (anamorfose): vista de `pose`, a imagem aparece chapada
 * e inteira no quadro, como um post; basta a câmera sair do lugar para ela quebrar nas quinas e mostrar que está
 * pintada na sala. `sobra` > 1 faz a imagem passar da borda do quadro, para a câmera poder flutuar sem abrir preto.
 * Devolve { camadas, mostra(sim), varre(fracao, de), frente(z) }: `varre` descobre a imagem no próprio quadro dela
 * (0 = nada, 1 = inteira), a partir de 'esquerda' | 'direita' | 'cima' | 'baixo'; projetada, a borda da varredura
 * dobra nas quinas.
 * @param {{ x, y, z, ax, ay, az, foco }} pose
 */
export function projeta(cubo, k, foto, pose, { sobra = 1.12, telas: quais = Object.keys(cubo.telas), atributos = {}, cria = null } = {}) {
  const { metro } = cubo;
  const P = k.L * pose.foco;
  const [largura, altura] = [k.L * sobra, k.A * sobra];
  const PERTO = 0.3 * metro;
  const pecas = quais.filter((nome) => cubo.telas[nome]).map((nome) => {
    const { c1, c2, canto } = baseDaTela(TELAS[nome], metro);
    const { gira, ponto: origem } = paraACamera(canto, pose, metro);
    const [e1, e2] = [gira(c1), gira(c2)];
    // a parte da tela à frente do olho, vista do ponto de vista e recortada pelo quadro da imagem
    const [w, h] = [MEDIDAS[nome][0] * metro, MEDIDAS[nome][1] * metro];
    const cantos = [[0, 0], [w, 0], [w, h], [0, h]].map(([a, b]) => [origem[0] + a * e1[0] + b * e2[0], origem[1] + a * e1[1] + b * e2[1], origem[2] + a * e1[2] + b * e2[2]]);
    const frente = cantos.flatMap((atual, i) => {
      const proximo = cantos[(i + 1) % cantos.length];
      const [da, dp] = [-atual[2] - PERTO, -proximo[2] - PERTO];
      const saida = da >= 0 ? [atual] : [];
      if ((da >= 0) !== (dp >= 0)) { const f = da / (da - dp); saida.push(atual.map((n, j) => n + (proximo[j] - n) * f)); }
      return saida;
    });
    const visto = recortaNoQuadro(frente.map(([x, y, z]) => [(P * x) / -z + largura / 2, (P * y) / -z + altura / 2]), largura, altura);
    if (visto.length < 3) return null;
    // a camada é só a caixa do que se vê, para os cantos dela ficarem (quase sempre) do mesmo lado do plano da tela
    const [x0, y0] = [Math.min(...visto.map((p) => p[0])), Math.min(...visto.map((p) => p[1]))];
    const [x1, y1] = [Math.max(...visto.map((p) => p[0])), Math.max(...visto.map((p) => p[1]))];
    // da tela (a, b, 1) para o quadro da imagem (x·w, y·w, w); a inversa leva a caixa de volta para a tela
    const H = [
      P * e1[0] - (largura / 2) * e1[2], P * e2[0] - (largura / 2) * e2[2], P * origem[0] - (largura / 2) * origem[2],
      P * e1[1] - (altura / 2) * e1[2], P * e2[1] - (altura / 2) * e2[2], P * origem[1] - (altura / 2) * origem[2],
      -e1[2], -e2[2], -origem[2],
    ];
    const I = inversa3(H);
    // a matriz vale a menos de um fator: divide pelo w do meio do que se vê, que fica sempre do lado certo do plano
    const meio = [0, 1].map((j) => visto.reduce((soma, p) => soma + p[j], 0) / visto.length);
    const wDoMeio = I[6] * meio[0] + I[7] * meio[1] + I[8];
    const G = [I[0], I[1], I[0] * x0 + I[1] * y0 + I[2], I[3], I[4], I[3] * x0 + I[4] * y0 + I[5], I[6], I[7], I[6] * x0 + I[7] * y0 + I[8]];
    // `cria()` troca a foto por um elemento qualquer do tamanho do quadro (o logo, por exemplo)
    const img = cria ? cria() : k.foto(foto, atributos);
    Object.assign(img.style, { left: `${-x0}px`, top: `${-y0}px`, width: `${largura}px`, height: `${altura}px` });
    const camada = k.el('div.cubo-projecao', {}, img);
    Object.assign(camada.style, {
      width: `${x1 - x0}px`, height: `${y1 - y0}px`,
      clipPath: `polygon(${visto.map(([x, y]) => `${(x - x0).toFixed(1)}px ${(y - y0).toFixed(1)}px`).join(', ')})`,
      transform: `matrix3d(${[G[0], G[3], 0, G[6], G[1], G[4], 0, G[7], 0, 0, 1, 0, G[2], G[5], 0, G[8]].map((n) => (n / wDoMeio).toPrecision(10)).join(',')})`,
    });
    cubo.telas[nome].append(camada);
    return { camada, img };
  }).filter(Boolean);
  const RECORTES = {
    esquerda: (f) => `inset(0 ${(1 - f) * 100}% 0 0)`,
    direita: (f) => `inset(0 0 0 ${(1 - f) * 100}%)`,
    cima: (f) => `inset(0 0 ${(1 - f) * 100}% 0)`,
    baixo: (f) => `inset(${(1 - f) * 100}% 0 0 0)`,
  };
  return {
    camadas: pecas.map((p) => p.camada),
    mostra: (sim) => { for (const { camada } of pecas) camada.style.visibility = sim ? 'visible' : 'hidden'; },
    varre: (fracao, de = 'esquerda') => { for (const { img } of pecas) img.style.clipPath = fracao >= 1 ? 'none' : RECORTES[de](Math.max(0, fracao)); },
    frente: (z) => { for (const { camada } of pecas) camada.style.zIndex = String(z); },
  };
}

/** O texto de post que assina de frente, por cima do cubo: logo, título, texto de apoio e pé. Uma letra só, três tamanhos. */
export const CSS_DO_POST = `
  color: #fff; background: #000;
  .post-logo { position: absolute; left: 5cqw; top: 5cqw; }
  .post-logo .m-logo { width: 25cqw; }
  .post-canto { position: absolute; right: 5cqw; top: 5.4cqw; text-align: right; }
  .post-base { position: absolute; left: 5cqw; right: 5cqw; bottom: 5cqw; display: grid; gap: 3cqw; }
  .post-pilha { display: grid; }
  .post-pilha > * { grid-area: 1 / 1; align-self: end; }
  .post-titulo { margin: 0; max-width: 86cqw; text-wrap: balance; font-family: var(--m-titulo); font-weight: 500;
    font-size: 8.6cqw; line-height: 1.02; letter-spacing: -0.035em; }
  .post-texto { margin: 0; max-width: 66cqw; font-family: var(--m-titulo); font-weight: 500; font-size: 3.5cqw; line-height: 1.24; letter-spacing: -0.005em; }
  .post-miudo { margin: 0; font-family: var(--m-titulo); font-weight: 500; font-size: 2.5cqw; line-height: 1.24; font-variant-numeric: tabular-nums; }
  .post-pe { display: grid; grid-template-columns: 1fr auto; gap: 3cqw; align-items: end; }
  .post-pe > :last-child { text-align: right; }
  @container (aspect-ratio < 0.65) {
    .post-logo { top: 9cqw; } .post-canto { top: 9.4cqw; }
    .post-base { bottom: 12cqw; gap: 3.6cqw; }
    .post-titulo { font-size: 10.4cqw; max-width: 90cqw; }
    .post-texto { font-size: 4.2cqw; max-width: 78cqw; }
    .post-miudo { font-size: 3cqw; }
  }
  @container (aspect-ratio > 0.9) {
    .post-logo .m-logo { width: 21cqw; }
    .post-titulo { font-size: 7.2cqw; max-width: 78cqw; }
    .post-texto { font-size: 3cqw; max-width: 58cqw; }
    .post-miudo { font-size: 2.1cqw; }
    .post-base { gap: 2.4cqw; }
  }
  @container (aspect-ratio > 1.2) {
    .post-logo { left: 3cqw; top: 3cqw; } .post-logo .m-logo { width: 15cqw; }
    .post-canto { right: 3cqw; top: 3.2cqw; }
    .post-base { left: 3cqw; right: 3cqw; bottom: 3cqw; gap: 1.5cqw; }
    .post-titulo { font-size: 4.8cqw; max-width: 52cqw; }
    .post-texto { font-size: 1.75cqw; max-width: 36cqw; }
    .post-miudo { font-size: 1.3cqw; }
  }
`;

const SAIDA = 130;   // % da altura da linha que o texto anda para sumir da máscara

/**
 * Parte um bloco de texto em linhas com máscara (com folga para a perna do g e do p) e devolve as linhas.
 * `escondido` deixa o bloco já fora da máscara, pronto para entrar.
 */
export function linhasDe(k, alvo, { escondido = false } = {}) {
  const linhas = k.linhas(alvo);
  linhas.forEach((linha) => Object.assign(linha.parentElement.style, { paddingBottom: '0.18em', marginBottom: '-0.18em' }));
  if (escondido) k.gsap.set(linhas, { yPercent: SAIDA });
  return linhas;
}

/** O texto que está sobe e some; o seguinte sobe de baixo. Devolve o instante em que o seguinte acabou de entrar. */
export function trocaLinhas(tl, saem, entram, t, { espera = 0.35 } = {}) {
  tl.to(saem, { yPercent: -SAIDA, duration: 0.5, ease: 'power3.in', stagger: 0.04 }, t);
  tl.fromTo(entram, { yPercent: SAIDA }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, immediateRender: false }, t + espera);
  return t + espera + 0.9 + 0.06 * Math.max(0, entram.length - 1);
}

/**
 * Uma camada por cima de cada tela (esquerda, fundo, direita), para o conteúdo que entra por recorte.
 * @returns {Record<string, HTMLElement>}
 */
export function criaCamadas(cubo, k, paredes = ['esquerda', 'fundo', 'direita']) {
  return Object.fromEntries(paredes.filter((parede) => cubo.telas[parede]).map((parede) => {
    const camada = k.el('div.cubo-camada');
    cubo.telas[parede].append(camada);
    return [parede, camada];
  }));
}

/**
 * O post de frente: logo no alto, e embaixo uma pilha de títulos e outra de textos de apoio (um par por conteúdo),
 * mais o pé. Depois de pôr `cabeca` e `base` no palco, `parte()` devolve as linhas de cada conteúdo, prontas para
 * trocaLinhas (as do primeiro à vista, as outras escondidas).
 */
export function criaPost(k, posts, { lugar = '', perfil = '', logo = 'branco' } = {}) {
  const titulos = posts.map((p) => k.el('h2.post-titulo', { texto: p.titulo }));
  const textos = posts.map((p) => k.el('p.post-texto', { texto: p.texto }));
  const pe = k.el('div.post-pe', {}, k.el('p.post-miudo', { texto: lugar }), k.el('p.post-miudo', { texto: perfil }));
  const base = k.el('div.post-base', {}, k.el('div.post-pilha', {}, titulos), k.el('div.post-pilha', {}, textos), pe);
  const cabeca = k.el('div.post-logo', {}, k.logo('linha', logo));
  const parte = () => posts.map((_, i) => [...linhasDe(k, titulos[i], { escondido: i > 0 }), ...linhasDe(k, textos[i], { escondido: i > 0 })]);
  return { cabeca, base, pe, titulos, textos, parte };
}
