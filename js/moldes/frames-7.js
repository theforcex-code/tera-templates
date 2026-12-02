// Arrancada: três colunas de cartões pequenos e arredondados no preto (a programação: grupos, itens com
// preço, fotos e um espécime da letra da marca trocando de glifo) sobem juntas numa arrancada só: quase
// paradas, disparam em menos de um segundo e freiam num deslize longo até assentar.
// Referência: savee-tile-frames-7 (3,96 s, uma arrancada de um período inteiro, ≈200 % da altura). Aqui duas
// arrancadas iguais à do vídeo (7,92 s): a primeira para no primeiro dia, a segunda no resto.

import { GRADE } from '../conteudo.js';

const ARRANCADA = 3.96;
const ARRANCADAS = 2;
// medida no vídeo: 18 % do caminho em 25 % do tempo, 79 % em 42 %, 94 % em 63 %
const CURVA = 'M0,0 C0.18,0 0.26,0.2 0.3,0.4 C0.34,0.6 0.4,1 1,1';
const LINHAS_POR_ARRANCADA = 4; // cada arrancada sobe quatro linhas de cartões
const LINHAS_DE_PARADA = [0, 1]; // em cada parada ficam duas linhas centradas; as outras só passam
const LARGURA = 0.27; // largura do cartão, em fração da base (largura do palco em pé, 0,8 da altura deitado)
const PROPORCAO = 0.8; // largura / altura do cartão
const PASSO = 0.625; // passo vertical, em fração da base (≈ metade da altura do palco 4:5, como no vídeo)
const VAO_ENTRE_COLUNAS = 0.08;
const QUADROS_POR_SEGUNDO = 24;
const GLIFOS = [...'AÁÀÂÃBCÇDEÉÊFGHIÍJKLMNOÓÔÕPQRSTUÚVWXYZ'];

export default {
  id: 'frames-7',
  nome: 'Arrancada',
  origem: 'savee-tile-frames-7',
  familia: 'grade de imagens',
  usos: ['programacao', 'midia-interna'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    grade: GRADE,
    moeda: '',
    fotos: [
      'materia-luz__limiar-de-luz', 'plasma__macro-fluido-perlaceo', 'sacralidade-1', 'granular__subsolo-vagalumes',
      'mata__botanica-iridescente', 'arquitetura__casarao-ambar', 'plasma__plasma-rocha-macro', 'sacralidade-banco-1',
      'silhuetas__silhuetas-contraluz', 'materia-luz__vao-das-portas', 'plasma__tubos-organicos-mata', 'comunhao-banco-2',
      'materia-luz__vigas-contra-rocha', 'sacralidade-5',
    ],
  },
  css: `
    background: #000;
    .cartao { position: absolute; left: 0; top: 0; overflow: hidden; border-radius: 2.6cqmin; will-change: transform; }
    .item, .grupo { display: flex; flex-direction: column; justify-content: space-between; padding: 0.9em 0.85em; }
    .item { background: #fff; color: #000; }
    .grupo { background: #111; color: #fff; }
    .item b, .grupo b { font-family: var(--m-titulo); font-weight: 500; font-size: 1.45em; line-height: 0.95; letter-spacing: -0.02em; }
    .item p { margin: 0.5em 0 0; font-family: var(--m-texto); font-size: 0.78em; line-height: 1.2; }
    .item span, .grupo span { font-family: var(--m-mono); font-size: 0.82em; letter-spacing: 0.06em; text-transform: uppercase; }
    .item span { align-self: flex-end; }
    .especime { background: #fff; color: #000; display: grid; place-items: center; font-family: var(--m-titulo); font-weight: 500; line-height: 1; }
    .grupo .m-logo { display: block; width: auto; height: 0.95em; align-self: flex-start; }
    .marca { background: #111; display: grid; place-items: center; }
    .marca .m-logo { width: 64%; }
  `,
  monta(palco, c, k) {
    const base = Math.min(k.L, 0.8 * k.A);
    const w = LARGURA * base;
    const h = w / PROPORCAO;
    const passo = PASSO * base;
    const linhas = LINHAS_POR_ARRANCADA * ARRANCADAS;
    const periodo = linhas * passo;
    const duracao = ARRANCADA * ARRANCADAS;
    const nColunas = k.paisagem ? 5 : 3;
    const passoX = w + VAO_ENTRE_COLUNAS * base;
    const colunasDoCardapio = k.paisagem ? [1, 2, 3] : [0, 1, 2];

    // o programa ocupa as linhas de parada, grupo por grupo, sem partir um grupo entre duas paradas; o espécime
    // entra logo depois do primeiro grupo e o que sobra vira foto
    const vagasPorParada = LINHAS_DE_PARADA.length * colunasDoCardapio.length;
    const paradas = Array.from({ length: ARRANCADAS }, () => []);
    let atual = 0;
    c.grade.forEach((g, n) => {
      const bloco = [['grupo', g.grupo], ...g.itens.map((item) => ['item', item]), ...(n === 0 ? [['especime']] : [])];
      if (paradas[atual].length + bloco.length > vagasPorParada) atual += 1;
      if (atual < ARRANCADAS) paradas[atual].push(...bloco.slice(0, vagasPorParada));
    });
    paradas[ARRANCADAS - 1].push(['marca']);

    let foto = 0;
    const qual = (linha, coluna) => {
      const n = colunasDoCardapio.indexOf(coluna);
      const parada = Math.floor(linha / LINHAS_POR_ARRANCADA);
      const dentro = LINHAS_DE_PARADA.indexOf(linha % LINHAS_POR_ARRANCADA);
      const vaga = n >= 0 && dentro >= 0 ? paradas[parada][dentro * colunasDoCardapio.length + n] : null;
      if (vaga) return vaga;
      foto += 1;
      return ['foto', c.fotos[(foto - 1) % c.fotos.length]];
    };
    let especime = null;
    const fazCartao = ([tipo, valor]) => {
      if (tipo === 'foto') return k.el('div.cartao', {}, k.foto(valor));
      if (tipo === 'grupo') return k.el('div.cartao.grupo', {}, k.logo('marca', 'branco'), k.el('b', { texto: valor }));
      if (tipo === 'item') {
        const [nome, descricao, preco] = valor;
        return k.el('div.cartao.item', {}, k.el('div', {}, k.el('b', { texto: nome }), k.el('p', { texto: descricao })), k.el('span', { texto: `${c.moeda} ${preco}`.trim() }));
      }
      if (tipo === 'especime') {
        especime = k.el('div.cartao.especime', { texto: GLIFOS[0], style: { fontSize: `${h * 0.62}px` } });
        return especime;
      }
      return k.el('div.cartao.marca', {}, k.logo('marca', 'branco'));
    };

    const topo0 = k.A / 2 - passo / 2 - h / 2; // as duas linhas da parada ficam centradas no palco
    const esquerda0 = k.L / 2 - ((nColunas - 1) * passoX) / 2 - w / 2;
    const cartoes = [];
    for (let linha = 0; linha < linhas; linha += 1) {
      for (let coluna = 0; coluna < nColunas; coluna += 1) {
        const no = fazCartao(qual(linha, coluna));
        Object.assign(no.style, { width: `${w}px`, height: `${h}px`, fontSize: no.style.fontSize || `${w * 0.1}px` });
        cartoes.push({ no, x: esquerda0 + coluna * passoX, base: linha * passo });
      }
    }
    palco.append(...cartoes.map((x) => x.no));

    // rolagem: as colunas andam presas umas às outras; o que sai pelo alto volta por baixo fora de quadro
    const dobra = k.gsap.utils.wrap(-2 * passo, periodo - 2 * passo);
    const rolagem = { y: 0 };
    const posiciona = () => cartoes.forEach(({ no, x, base: y }) => k.gsap.set(no, { x, y: topo0 + dobra(y - rolagem.y) }));
    posiciona();

    // o espécime troca de glifo a cada um ou dois quadros, sem relação com a rolagem
    const sorte = k.sorte(7);
    const glifoDoQuadro = [];
    for (let g = 0; glifoDoQuadro.length <= duracao * QUADROS_POR_SEGUNDO; g += 1) {
      const quadros = sorte() < 0.5 ? 1 : 2;
      for (let q = 0; q < quadros; q += 1) glifoDoQuadro.push(g % GLIFOS.length);
    }

    const tl = k.tl();
    const ease = k.CustomEase.create('arrancada', CURVA);
    for (let i = 0; i < ARRANCADAS; i += 1) {
      const de = (i * periodo) / ARRANCADAS;
      tl.fromTo(rolagem, { y: de }, { y: de + periodo / ARRANCADAS, duration: ARRANCADA, ease, immediateRender: false }, i * ARRANCADA);
    }
    tl.eventCallback('onUpdate', () => {
      posiciona();
      if (!especime) return;
      const glifo = GLIFOS[glifoDoQuadro[Math.floor(tl.time() * QUADROS_POR_SEGUNDO)] ?? 0];
      if (especime.textContent !== glifo) especime.textContent = glifo;
    });
    tl.to({}, { duration: 0 }, duracao);
    return tl;
  },
};
