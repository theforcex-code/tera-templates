// A sala da TÉRA como cubo, em CSS 3D: as telas de LED (esquerda, fundo, direita, teto) e o chão, nas proporções
// do cubo de verdade (tera-conteudo/sala/superficies.js: fundo de 15,36 × 8,64 m, laterais de 14,72 m de fundura),
// simplificado para uma caixa reta. É o motor das transições "no cubo": o conteúdo mora nas paredes e quem muda de
// conteúdo é a câmera (vira, recua, entra) ou a própria caixa (gira, desdobra em planta).
//
// Uso num molde:
//   import { CSS_DA_SALA, criaSala } from '../sala3d.js';
//   const sala = criaSala(k, { metro });            // metro: px por metro (padrão: o fundo com a largura do palco)
//   sala.faces.fundo.append(k.foto('…'));           // cada face é uma <div> comum, vista de pé por quem está dentro
//   palco.append(sala.cena);
//   tl.to(sala.cam, { yaw: 90, duration: 1.6 });    // anima-se o objeto; quem desenha é sala.aplica()
//   tl.eventCallback('onUpdate', sala.aplica); sala.aplica();
//
// Câmera (sala.cam): x, y, z em metros a partir do centro da sala (x para a direita de quem assiste, y para cima,
// z para a plateia); yaw em graus (positivo vira para a direita), pitch (positivo olha para cima), foco = distância
// focal em larguras de palco (1 ≈ lente normal; maior = tele, mais chapado).
// Caixa: sala.giro gira a sala em torno do próprio eixo vertical; sala.dobra.{esquerda,direita,teto,chao} vai de
// 1 (parede em pé) a 0 (parede deitada no plano do fundo: a planta do cubo, a tira esquerda | fundo | direita).
// Regra da casa: o logo nunca vai numa face (plano em perspectiva). Ele assina de frente, fora da sala.

export const SALA = Object.freeze({ largura: 15.36, altura: 8.64, fundura: 14.72 });

export const CSS_DA_SALA = `
  .sala-cena { position: absolute; inset: 0; overflow: hidden; }
  .sala-mundo { position: absolute; left: 50%; top: 50%; width: 0; height: 0; transform-style: preserve-3d; }
  .sala-face { position: absolute; overflow: hidden; backface-visibility: hidden; }
  .sala-face > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
`;

const FACES = ['fundo', 'esquerda', 'direita', 'teto', 'chao'];

/**
 * @param {object} k kit do molde
 * @param {{ metro?: number, faces?: string[], doisLados?: boolean }} [opcoes]
 */
export function criaSala(k, { metro = k.L / SALA.largura, faces: quais = FACES, doisLados = false } = {}) {
  const L = SALA.largura * metro;
  const A = SALA.altura * metro;
  const F = SALA.fundura * metro;
  // caixa de cada face deitada no plano do fundo, com a dobradiça na aresta que encosta no fundo
  const MOLDE = {
    fundo: { left: -L / 2, top: -A / 2, width: L, height: A, origem: '50% 50%' },
    esquerda: { left: -L / 2 - F, top: -A / 2, width: F, height: A, origem: '100% 50%' },
    direita: { left: L / 2, top: -A / 2, width: F, height: A, origem: '0% 50%' },
    teto: { left: -L / 2, top: -A / 2 - F, width: L, height: F, origem: '50% 100%' },
    chao: { left: -L / 2, top: A / 2, width: L, height: F, origem: '50% 0%' },
  };
  const faces = Object.fromEntries(quais.map((nome) => {
    const { origem, ...caixa } = MOLDE[nome];
    const face = k.el(`div.sala-face.sala-${nome}`);
    Object.assign(face.style, Object.fromEntries(Object.entries(caixa).map(([p, v]) => [p, `${v}px`])), { transformOrigin: origem });
    if (doisLados) face.style.backfaceVisibility = 'visible';
    return [nome, face];
  }));
  const mundo = k.el('div.sala-mundo', {}, Object.values(faces));
  const cena = k.el('div.sala-cena', {}, mundo);

  const cam = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, foco: 1 };
  const dobra = { esquerda: 1, direita: 1, teto: 1, chao: 1 };
  const sala = { cena, mundo, faces, cam, dobra, giro: 0, metro, largura: L, altura: A, fundura: F };

  const DOBRADICA = {
    fundo: () => '',
    esquerda: () => `rotateY(${90 * dobra.esquerda}deg)`,
    direita: () => `rotateY(${-90 * dobra.direita}deg)`,
    teto: () => `rotateX(${-90 * dobra.teto}deg)`,
    chao: () => `rotateX(${90 * dobra.chao}deg)`,
  };
  /** Distância (em metros) a que uma parede de `largura` metros, vista de frente, ocupa `fracao` da largura do palco. */
  sala.distancia = (largura = SALA.largura, fracao = 1, foco = cam.foco) => (largura * foco) / fracao;
  sala.aplica = () => {
    const P = k.L * cam.foco;
    cena.style.perspective = `${P}px`;
    mundo.style.transform = `translateZ(${P}px) rotateX(${cam.pitch}deg) rotateY(${cam.yaw}deg) translate3d(${-cam.x * metro}px, ${cam.y * metro}px, ${-cam.z * metro}px) rotateY(${sala.giro}deg)`;
    for (const [nome, face] of Object.entries(faces)) face.style.transform = `translate3d(0, 0, ${-F / 2}px) ${DOBRADICA[nome]()}`;
  };
  sala.aplica();
  return sala;
}
