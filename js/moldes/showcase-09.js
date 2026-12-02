// Kit de tela: o painel de peças de interface da TÉRA (foto de abertura, logotipo, cartão de tipos, paleta,
// botão, menu) flutua no preto; uma câmera com profundidade de campo passeia: aproxima da foto, desce até o
// cartão de tipos (as letras rolam e trocam de fonte), corre até o botão e recua para o painel inteiro.
// Referência: savee-tile-showcase-09 (8,96 s, laço fechado).

import { FRASES, LIGACOES, MARCA } from '../conteudo.js';

const DURACAO_DO_LACO = 8.96;
// paradas da câmera: ponto do painel (u, v em fração) levado ao ponto do palco (x, y em fração), com escala s
const PARADAS = {
  geral: { s: 1 },
  foto: { u: 0.5, v: 0.5, x: 0.5, y: 0.45, s: 1.45 },
  tipos: { u: 0.16, v: 0.76, x: 0.485, y: 0.51, s: 2 },
  botao: { u: 0.79, v: 0.665, x: 0.68, y: 0.52, s: 2.3 },
};
const VIAGENS = [
  { para: 'foto', inicio: 0.67, duracao: 0.9, ease: 'power2.inOut' },
  { para: 'tipos', inicio: 2.71, duracao: 0.9, ease: 'power3.inOut' },
  { para: 'botao', inicio: 4.83, duracao: 0.85, ease: 'power3.inOut' },
  { para: 'geral', inicio: 7.25, duracao: 1.65, ease: 'expo.out' },
];
const BORRAO_MAXIMO = 0;           // em larguras do painel (vira ~4 % do quadro com a câmera perto)
const CONTADOR = { de: 20, ate: 95 };
const PASSO_DO_MENU = DURACAO_DO_LACO / 18;   // o item ativo do menu anda 18 vezes por laço (6 voltas de 3)

export default {
  id: 'showcase-09',
  nome: 'Kit de tela',
  origem: 'savee-tile-showcase-09',
  familia: 'zoom e câmera',
  usos: ['interface', 'post'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: {
    rotulo: `${MARCA.nome} · ${MARCA.lugar}`,
    foto: 'silhuetas__silhuetas-contraluz',
    fotoDaPaleta: 'plasma__macro-fluido-perlaceo',
    fontes: ['Mundial', 'IBM Plex Mono'],
    etiqueta: 'Tipos',
    texto: FRASES[1],
    botao: LIGACOES[1],
    menu: LIGACOES.slice(0, 3),
  },
  css: `
    background: #000;
    .painel { position: absolute; container-type: size; transform-origin: 0 0; }
    .painel > * { position: absolute; }
    .rotulo { left: 0; right: 0; top: 26.4%; text-align: center; font-family: var(--m-mono); font-size: 1.5cqw; letter-spacing: 0.08em; text-transform: uppercase; color: #fff; }
    .foto { left: 21%; top: 36%; width: 58%; height: 28%; overflow: hidden; border-radius: 1.4cqmin; }
    /* a 16 % o cartão do logo fica inteiro no quadro quando a câmera chega perto da foto (a 11 % o T saía pela esquerda) */
    .marca { left: 16%; top: 30%; width: 15%; height: 12%; background: #fff; border-radius: 1.4cqmin; display: grid; place-items: center; }
    .marca .m-logo { width: 72%; }
    .contador { left: 80.5%; top: 43.6%; font-family: var(--m-mono); font-size: 2.4cqw; color: #fff; }
    .paleta { left: 80.5%; top: 54.6%; display: flex; gap: 1.2cqw; }
    .paleta i { display: block; width: 3.4cqw; aspect-ratio: 1; border-radius: 50%; overflow: hidden; }
    .paleta i:nth-child(1) { background: #000; box-shadow: inset 0 0 0 0.25cqw #fff; }
    .paleta i:nth-child(2) { background: #fff; }
    /* ajuste de 22/11/2026: nenhum texto sobre fundo sólido. O cartão de tipos e o menu perdem a chapa; o de tipos desce para não cair sobre a foto */
    .tipos { left: 4%; top: 66%; width: 24%; height: 20%; background: none; color: #fff; padding: 2.2cqw; }
    .tipos .fontes { font-size: 1.5cqw; line-height: 1.35; }
    .tipos .fontes b { display: block; font-family: var(--m-titulo); font-weight: 500; }
    .tipos .fontes i { display: block; font-style: normal; font-family: var(--m-mono); }
    .tipos .etiqueta { position: absolute; right: 2cqw; top: 2cqw; font-family: var(--m-mono); font-size: 0.9cqw; padding: 0.3cqw 0.8cqw; border: 0.12cqw solid #fff; border-radius: 1cqw !important; background: none; color: #fff; text-transform: uppercase; }
    .tipos .amostra { margin-top: 1.2cqw; font-size: 0.95cqw; line-height: 1.3; max-width: 92%; }
    .tipos .aa { position: absolute; left: 2.2cqw; bottom: 1.4cqw; display: flex; font-size: 8.6cqw; line-height: 1; }
    .tipos .letra { display: inline-block; overflow: hidden; height: 1.05em; }
    .tipos .coluna { display: flex; flex-direction: column; }
    .tipos .coluna span { height: 1.05em; }
    .tipos .velha { font-family: var(--m-titulo); font-weight: 300; }
    .tipos .nova { font-family: var(--m-mono); font-weight: 400; }
    .botao { left: 66%; top: 64%; width: 26%; height: 5%; background: none; border: 0.2cqw solid #fff; border-radius: 3cqw !important; overflow: hidden; color: #fff; }
    .botao .coluna { display: flex; flex-direction: column; }
    .botao .coluna span { height: 5cqh; display: grid; place-items: center; font-family: var(--m-titulo); font-weight: 500; font-size: 2.2cqw; letter-spacing: 0.02em; }
    .menu { left: 36%; top: 69%; width: 20%; height: 13%; background: none; color: #fff; padding: 1.6cqw 1.8cqw;
      display: flex; flex-direction: column; justify-content: center; gap: 0.9cqw; font-family: var(--m-titulo); font-weight: 500; font-size: 1.7cqw; }
    .menu span { display: flex; justify-content: space-between; }
    .menu span::after { content: '→'; font-family: var(--m-mono); visibility: hidden; }
    .menu span.ativo::after { visibility: visible; }
  `,
  monta(palco, c, k) {
    // o painel guarda a proporção 4:5 do vídeo e cabe inteiro no palco, em qualquer formato
    const largura = Math.min(k.L, k.A * 0.8);
    const altura = largura * 1.25;
    const esquerda = (k.L - largura) / 2;
    const topo = (k.A - altura) / 2;

    const letra = (velha, nova) => k.el('span.letra', {}, k.el('span.coluna', {}, k.el('span.nova', { texto: nova }), k.el('span.velha', { texto: velha })));
    const letras = [letra('A', 'A'), letra('a', 'a')];
    const tipos = k.el('div.tipos', {},
      k.el('div.fontes', {}, k.el('b', { texto: c.fontes[0] }), k.el('i', { texto: c.fontes[1] })),
      k.el('span.etiqueta', { texto: c.etiqueta }),
      k.el('p.amostra', { texto: c.texto }),
      k.el('div.aa', {}, letras));
    const botaoColuna = k.el('span.coluna', {}, k.el('span', { texto: c.botao }), k.el('span', { texto: c.botao }));
    const botao = k.el('div.botao', {}, botaoColuna);
    const itensDoMenu = c.menu.map((t) => k.el('span', { texto: t }));
    const contador = k.el('div.contador', { texto: `${CONTADOR.de}%` });
    const outros = [
      k.el('div.rotulo', { texto: c.rotulo }),
      k.el('div.foto', {}, k.foto(c.foto)),
      k.el('div.marca', {}, k.logo('marca', 'preto')),
      contador,
      k.el('div.paleta', {}, k.el('i'), k.el('i'), k.el('i', {}, k.foto(c.fotoDaPaleta))),
      k.el('div.menu', {}, itensDoMenu),
    ];
    const painel = k.el('div.painel', { style: { left: `${esquerda}px`, top: `${topo}px`, width: `${largura}px`, height: `${altura}px` } },
      outros, tipos, botao);
    palco.append(painel);

    const camera = (nome) => {
      const p = PARADAS[nome];
      if (p.u == null) return { x: 0, y: 0, scale: 1 };
      return {
        x: p.x * k.L - esquerda - p.s * p.u * largura,
        y: p.y * k.A - topo - p.s * p.v * altura,
        scale: p.s,
      };
    };
    const foco = { outros: 0, tipos: 0, botao: 0, contagem: CONTADOR.de };
    const colunasDasLetras = letras.map((l) => l.firstChild);
    const atualiza = () => {
      const borrao = (b) => (b > 0.02 ? `blur(${(b * BORRAO_MAXIMO * largura).toFixed(2)}px)` : 'none');
      outros.forEach((no) => { no.style.filter = borrao(foco.outros); });
      tipos.style.filter = borrao(foco.tipos);
      botao.style.filter = borrao(foco.botao);
      contador.textContent = `${Math.round(foco.contagem)}%`;
      const ativo = Math.floor(tl.time() / PASSO_DO_MENU + 1e-6) % itensDoMenu.length;
      itensDoMenu.forEach((item, i) => item.classList.toggle('ativo', i === ativo));
    };

    // instante zero: painel inteiro, nada desfocado, letras na fonte de origem, contador em 20 %
    k.gsap.set(painel, { ...camera('geral') });
    k.gsap.set(colunasDasLetras, { yPercent: -50 });
    k.gsap.set(botaoColuna, { yPercent: 0 });
    const tl = k.tl();
    atualiza();

    let de = 'geral';
    VIAGENS.forEach(({ para, inicio, duracao, ease }) => {
      tl.fromTo(painel, { ...camera(de) }, { ...camera(para), duration: duracao, ease, immediateRender: false }, inicio);
      de = para;
    });
    // profundidade de campo: tudo menos o alvo desfoca; o alvo muda do cartão de tipos para o botão
    tl.fromTo(foco, { outros: 0, botao: 0 }, { outros: 1, botao: 1, duration: 0.4, ease: 'power2.out', immediateRender: false }, 2.92);
    tl.fromTo(foco, { tipos: 0 }, { tipos: 1, duration: 0.4, ease: 'power2.in', immediateRender: false }, 4.83);
    tl.fromTo(foco, { botao: 1 }, { botao: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, 5.2);
    tl.fromTo(foco, { outros: 1, tipos: 1 }, { outros: 0, tipos: 0, duration: 1, ease: 'power2.out', immediateRender: false }, 7.3);
    // contador sobe com freada; volta aos 20 % durante o recuo, para o laço fechar
    tl.fromTo(foco, { contagem: CONTADOR.de }, { contagem: CONTADOR.ate, duration: 1.7, ease: 'power2.out', immediateRender: false }, 0.3);
    tl.fromTo(foco, { contagem: CONTADOR.ate }, { contagem: CONTADOR.de, duration: 1.5, ease: 'power2.inOut', immediateRender: false }, 7.3);
    // as letras rolam para baixo dentro da máscara e trocam de fonte, uma depois da outra; voltam quando estão fora de foco
    tl.fromTo(colunasDasLetras, { yPercent: -50 }, { yPercent: 0, duration: 0.45, ease: 'power3.inOut', stagger: 0.12, immediateRender: false }, 3.79);
    tl.set(colunasDasLetras, { yPercent: -50 }, 6.2);
    // o texto do botão rola para cima e é trocado por ele mesmo
    tl.fromTo(botaoColuna, { yPercent: 0 }, { yPercent: -50, duration: 0.2, ease: 'power2.inOut', immediateRender: false }, 7.2);
    tl.eventCallback('onUpdate', atualiza);
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
