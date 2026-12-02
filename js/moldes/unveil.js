// Acervo: um muro de fotos inclinado, no escuro, como a tela de um site da TÉRA. Um facho de luz oval entra pela
// esquerda e revela o muro; a página "rola" em três viagens longas (acelera até borrar e freia devagar), a segunda
// deita o muro como um piso visto de raspão e a terceira o levanta de volta; no fim a luz se apaga da esquerda
// para a direita. A navegação (logo, menu, botão) fica fixa por cima, visível até no escuro.
// Referência: savee-tile-unveil (15,5 s, laço perfeito).

import { LIGACOES } from '../conteudo.js';

const DURACAO_DO_LACO = 15.5;
const LINHAS = 8; // o muro repete a cada 8 fileiras; as três viagens somam 16 fileiras e o laço emenda
const GIRO_DO_MURO = 0; // graus: a grade fica reta (ajuste de 22/11/2026)
const DEITADO = 66;
const PERTO = 1.45;
// escurecimento (preto por cima): as fotos da marca já são escuras, então a luz cai menos que no vídeo
const LUZ_GERAL = 0.12;
const LUZ_DO_PISO = 0.15;
const EM_PE = 10;
const LARGURA_DO_CARTAO = 0.3; // fração do lado menor do palco
const VAO = 0.02;

/**
 * Viagem em duas metades com a velocidade contínua na emenda: a primeira acelera, a segunda freia.
 * @returns {Array<[number, number, number, string]>} [inicio, duracao, fileiras, curva]
 */
function viagem(inicio, pico, fim, fileiras, curvaDeIda, forcaDeIda, curvaDeVolta, forcaDeVolta) {
  const t1 = pico - inicio;
  const t2 = fim - pico;
  // velocidade no fim da ida (forca × d1 / t1) igual à do começo da volta (forca × d2 / t2)
  const d1 = (fileiras * forcaDeVolta * t1) / (forcaDeIda * t2 + forcaDeVolta * t1);
  return [[inicio, t1, d1, curvaDeIda], [pico, t2, fileiras - d1, curvaDeVolta]];
}

const EXPO = 10 * Math.LN2; // derivada de expo.in no fim (e de expo.out no começo)
const POWER3 = 3;

// rolagem em fileiras: deriva lenta nas pausas, três viagens; o total dá exatamente 2 × LINHAS
const ROLAGEM = [
  [0.25, 1.75, 0.08, 'none'],
  ...viagem(2.04, 2.92, 4.44, 6.0, 'expo.in', EXPO, 'expo.out', EXPO),
  [4.5, 1.5, 0.05, 'none'],
  ...viagem(6.08, 7.79, 8.63, 5.0, 'power3.in', POWER3, 'power3.out', POWER3),
  [9.0, 2.0, 0.02, 'none'],
  ...viagem(11.08, 12.96, 13.79, 2 * LINHAS - 6.0 - 5.0 - 0.15, 'power3.in', POWER3, 'power3.out', POWER3),
];

export default {
  id: 'unveil',
  nome: 'Acervo',
  origem: 'savee-tile-unveil',
  familia: 'grade de imagens',
  usos: ['interface', 'slideshow'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    // navegação do site: logo no alto, botão à direita, três ligações embaixo
    botao: LIGACOES[1],
    menu: [LIGACOES[0], LIGACOES[2], LIGACOES[3]],
    fotos: [
      'sacralidade-1', 'plasma__macro-fluido-perlaceo', 'materia-luz__vao-das-portas', 'silhuetas__silhuetas-contraluz',
      'sacralidade-2', 'mata__botanica-iridescente', 'materia-luz__patrimonio-cru', 'plasma__plasma-rocha-macro',
      'sacralidade-banco-1', 'granular__subsolo-vagalumes', 'arquitetura__casarao-ambar', 'plasma__ooh-plasma-borda',
      'sacralidade-5', 'arquitetura__fita-digital-escadaria', 'materia-luz__vigas-contra-rocha', 'plasma__tubos-organicos-mata',
    ],
  },
  css: `
    background: #000;
    .janela { position: absolute; inset: 0; overflow: hidden; }
    .muro { position: absolute; left: 50%; top: 50%; width: 0; height: 0; }
    .cartao { position: absolute; left: 0; top: 0; overflow: hidden; border-radius: 1.6cqmin; background: #111; will-change: transform; }
    .escuro { position: absolute; inset: 0; background: #000; pointer-events: none; }
    .vinheta { position: absolute; inset: 0; pointer-events: none;
      background: linear-gradient(to right, rgba(0,0,0,0.6), transparent 26%, transparent 74%, rgba(0,0,0,0.6)); }
    .sombra { position: absolute; inset: 0; pointer-events: none;
      background: linear-gradient(to bottom, #000 0%, #000 12%, rgba(0, 0, 0, 0.55) 28%, transparent 46%); }
    .apagao { position: absolute; top: 0; left: 0; width: 150%; height: 100%; pointer-events: none;
      background: linear-gradient(90deg, #000 0%, #000 70%, transparent 100%); }
    .nav { position: absolute; inset: 0; z-index: 10; pointer-events: none; color: #fff; }
    .nav .m-mono { position: absolute; font-size: 1.9cqmin; line-height: 1; white-space: nowrap; }
    .nav .logo { position: absolute; top: 2.6cqmin; left: 50%; width: 9cqmin; transform: translateX(-50%); }
    .nav .botao { top: 2.2cqmin; right: 3cqmin; padding: 0.9cqmin 1.8cqmin; border: 0.25cqmin solid #fff; border-radius: 99cqmin !important; }
    .nav .item-0 { bottom: 3cqmin; left: 3cqmin; }
    .nav .item-1 { bottom: 3cqmin; left: 50%; transform: translateX(-50%); }
    .nav .item-2 { bottom: 3cqmin; right: 3cqmin; }
  `,
  monta(palco, c, k) {
    const { gsap } = k;
    const fotos = [c.fotos].flat();
    const menu = [c.menu].flat().slice(0, 3);

    // ---- medidas do muro (no plano do próprio muro) ----
    const u = Math.min(k.L, k.A);
    const larguraDoCartao = LARGURA_DO_CARTAO * u;
    const alturaDoCartao = larguraDoCartao * 1.25;
    const passoX = larguraDoCartao + VAO * u;
    const passoY = alturaDoCartao + VAO * u;
    const giro = (GIRO_DO_MURO * Math.PI) / 180;
    const meiaLargura = (k.L / 2) * Math.cos(giro) + (k.A / 2) * Math.sin(giro);
    const lado = Math.ceil((meiaLargura - larguraDoCartao / 2) / passoX);
    const colunas = 2 * lado + 1;

    // ---- elementos ----
    const muro = k.el('div.muro');
    const cartoes = [];
    for (let linha = 0; linha < LINHAS; linha += 1) {
      for (let coluna = 0; coluna < colunas; coluna += 1) {
        const foto = fotos[(3 * linha + 5 * coluna) % fotos.length];
        const cartao = k.el('div.cartao', { style: { width: `${(larguraDoCartao / k.L) * 100}cqw`, height: `${(alturaDoCartao / k.L) * 100}cqw` } }, k.foto(foto));
        cartoes.push({ cartao, x: (coluna - lado) * passoX - larguraDoCartao / 2, linha });
        muro.append(cartao);
      }
    }
    const janela = k.el('div.janela', { style: { perspective: `${2.2 * u}px` } }, muro);
    const escuro = k.el('div.escuro');
    const vinheta = k.el('div.vinheta');
    const sombra = k.el('div.sombra');
    const apagao = k.el('div.apagao');
    const nav = k.el('nav.nav', {},
      k.logo('marca', 'branco', { class: 'm-logo logo' }),
      k.el('span.m-mono.botao', { texto: c.botao }),
      menu.map((item, i) => k.el(`span.m-mono.item-${i}`, { texto: item })));
    palco.append(janela, escuro, vinheta, sombra, apagao, nav);

    // ---- estado do instante zero: tudo preto, só a navegação ----
    const luz = { facho: -50, aberta: 0, brilho: 1, borrao: 0, rolagem: 0 };
    gsap.set(muro, { rotation: GIRO_DO_MURO, rotationX: EM_PE, transformOrigin: '0px 0px' });
    gsap.set(escuro, { opacity: 0 });
    gsap.set([vinheta, sombra], { opacity: 0 });
    gsap.set(apagao, { xPercent: -100 });

    // posição de cada cartão a partir da rolagem (em fileiras), com volta a cada LINHAS fileiras
    const dobra = gsap.utils.wrap(-4.5 * passoY, (LINHAS - 4.5) * passoY);
    const desenha = () => {
      for (const { cartao, x, linha } of cartoes) {
        const y = dobra((linha - 4) * passoY - luz.rolagem * passoY) - alturaDoCartao / 2;
        cartao.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
      }
      janela.style.clipPath = luz.aberta ? 'none' : `inset(0% ${Math.max(0, 52 - luz.facho).toFixed(2)}% 0% ${Math.max(0, luz.facho - 48).toFixed(2)}%)`;   // o facho é uma faixa reta, sem oval
      const filtros = [];
      if (Math.abs(luz.brilho - 1) > 0.005) filtros.push(`brightness(${luz.brilho.toFixed(3)})`);
      if (luz.borrao > 0.01) filtros.push(`blur(${(luz.borrao * 0.6).toFixed(3)}cqmin)`);
      janela.style.filter = filtros.length ? filtros.join(' ') : 'none';
    };
    desenha();

    const tl = k.tl();
    tl.eventCallback('onUpdate', desenha);

    // abertura: o facho oval entra pela esquerda (borda direita de 0 % a ≈95 %) e, em 1,08, vira luz geral com vinheta
    tl.to(luz, { facho: 47, duration: 0.7, ease: 'power1.out' }, 0.21);
    tl.set(luz, { aberta: 1 }, 1.08);
    tl.set(escuro, { opacity: LUZ_GERAL }, 1.08);
    tl.set(vinheta, { opacity: 1 }, 1.08);

    // rolagem: deriva e viagens
    let total = 0;
    ROLAGEM.forEach(([inicio, duracao, fileiras, ease]) => {
      total += fileiras;
      tl.to(luz, { rolagem: total, duration: duracao, ease }, inicio);
    });

    // 1ª viagem: estouro de brilho e borrão no auge da velocidade
    tl.to(luz, { brilho: 1.4, duration: 0.2, ease: 'power2.in' }, 2.7);
    tl.to(luz, { brilho: 1, duration: 0.25, ease: 'power2.out' }, 2.9);
    tl.to(luz, { borrao: 1, duration: 0.3, ease: 'power2.in' }, 2.62);
    tl.to(luz, { borrao: 0, duration: 0.35, ease: 'power2.out' }, 2.95);

    // 2ª viagem: o muro deita como piso e a luz cai (o terço de cima quase preto)
    // deitado, o piso fica mais perto da câmera: os cartões alargam (≈1,5×) e achatam
    tl.to(muro, { rotationX: DEITADO, scale: PERTO, duration: 1.1, ease: 'power2.inOut' }, 7.5);
    tl.to(luz, { borrao: 0.7, duration: 0.3, ease: 'power2.in' }, 7.5);
    tl.to(luz, { borrao: 0, duration: 0.4, ease: 'power2.out' }, 7.8);
    tl.to(escuro, { opacity: LUZ_DO_PISO, duration: 1.0, ease: 'power1.out' }, 8.0);
    tl.to(sombra, { opacity: 1, duration: 1.0, ease: 'power1.out' }, 8.0);

    // 3ª viagem: o piso levanta, a luz volta e o muro para na mesma região da abertura
    tl.to(muro, { rotationX: EM_PE, scale: 1, duration: 0.85, ease: 'power2.inOut' }, 11.9);
    tl.to(escuro, { opacity: LUZ_GERAL, duration: 0.8, ease: 'power1.inOut' }, 11.9);
    tl.to(sombra, { opacity: 0, duration: 0.8, ease: 'power1.inOut' }, 11.9);
    tl.to(luz, { borrao: 0.6, duration: 0.3, ease: 'power2.in' }, 12.7);
    tl.to(luz, { borrao: 0, duration: 0.4, ease: 'power2.out' }, 13.0);

    // apagão: a sombra entra pela esquerda e cobre tudo; o laço recomeça no preto
    tl.to(apagao, { xPercent: 0, duration: 0.31, ease: 'power1.out' }, 14.98);
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
