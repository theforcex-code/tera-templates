// Cobra: um rastro de fotos empilhadas entra pela borda alta da esquerda, serpenteia em S cruzando a palavra
// fixa no centro (o logo da casa, que inverte as cores por cima das fotos) e sai pelo canto alto-esquerdo; cada quadro deixa
// uma cópia no rastro e a foto da cabeça troca 6 vezes por segundo.
// Referência: savee-tile-20-snake (8,88 s; entra em 0,16, sai em 7,5, a cauda recolhe mais rápido e some em 8,7).

const DURACAO = 8.88;
const PASSOS_POR_SEGUNDO = 24; // uma cópia por quadro, como no vídeo
const PASSOS_POR_FOTO = 4; // a foto da cabeça troca a cada 1/6 s
const RASTRO = 36; // cópias = 1,5 s de caminho
const LADO = 38; // lado da foto em % da largura (quadrada)
const SAIDA = 7.42; // a cauda começa a recolher mais depressa
const ENCURTA = 0.234; // quanto o atraso da cauda encolhe por segundo na saída (1,5 s → 1,2 s)

// centro da foto da cabeça (em % do quadro) ao longo do tempo, medido no vídeo
const CAMINHO = [
  [0, -22, -6], [0.12, -22, -6], [0.16, -16, 3], [0.33, -10, 10], [0.5, -3, 17], [0.66, 3, 24], [0.83, 11, 30],
  [1.0, 18, 37], [1.5, 46, 43], [1.83, 58, 43], [2.0, 66, 43], [2.5, 79, 50], [2.83, 78, 63], [3.0, 72, 70],
  [3.5, 60, 82], [4.0, 43, 72], [4.5, 27, 64], [4.83, 21, 61], [5.0, 33, 61], [5.5, 53, 57], [5.83, 75, 54],
  [6.0, 78, 50], [6.33, 58, 43], [6.66, 37, 34], [7.0, 18, 26], [7.33, 9, 16], [7.5, -24, -18], [DURACAO + 2, -24, -18],
];

function pontoNoCaminho(t) {
  const i = Math.max(0, CAMINHO.findIndex(([tempo]) => tempo > t) - 1);
  const [t0, x0, y0] = CAMINHO[i];
  const [t1, x1, y1] = CAMINHO[Math.min(i + 1, CAMINHO.length - 1)];
  const f = t1 > t0 ? Math.min(1, Math.max(0, (t - t0) / (t1 - t0))) : 0;
  return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f };
}

export default {
  id: '20-snake',
  nome: 'Cobra',
  origem: 'savee-tile-20-snake',
  familia: 'grade de imagens',
  usos: ['midia-interna', 'post', 'story'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    palavra: 'TÉRA', // vira o logo oficial
    fotos: ['sacralidade-1', 'plasma__macro-fluido-perlaceo', 'sacralidade-2', 'materia-luz__limiar-de-luz', 'sacralidade-banco-1',
      'mata__botanica-iridescente', 'ineditismo-banco-1', 'plasma__tubos-organicos-mata', 'sacralidade-4', 'silhuetas__silhuetas-contraluz',
      'sacralidade-5', 'arquitetura__fita-digital-escadaria', 'comunhao-banco-2', 'plasma__materia-plasma-hero'],
  },
  css: `
    background: #000;
    .banco { display: none; }
    .copia { position: absolute; left: 0; top: 0; border-radius: 1.6cqmin; background-size: cover; background-position: center; will-change: transform; }
    .palavra { position: absolute; inset: 0; display: grid; place-items: center; z-index: 100; padding-top: 1cqh;
      font-family: var(--m-titulo); font-weight: 300; font-size: min(17cqw, 22cqh); letter-spacing: -0.04em; line-height: 0.8;
      color: #fff; mix-blend-mode: difference; }
    .palavra .m-logo { width: min(44cqw, 57cqh); }
    /* o logo oficial só existe em preto ou branco: sobre as fotos ele fica branco, sem inverter as cores */
    .palavra.marca { mix-blend-mode: normal; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    // as fotos ficam carregadas num banco escondido; as cópias do rastro só trocam o fundo
    const banco = k.el('div.banco', {}, fotos.map((f) => k.foto(f)));
    const enderecos = [...banco.children].map((img) => `url("${img.getAttribute('src')}")`);
    // no deitado a foto se mede pela altura (como no 4:5), senão ela tomaria a tela inteira
    const lado = (LADO / 100) * Math.min(k.L, k.A * 0.8);
    const copias = Array.from({ length: RASTRO }, (_, j) => k.el('div.copia', { style: { width: `${lado}px`, height: `${lado}px`, zIndex: String(RASTRO - j) } }));
    const fotoAtual = new Array(RASTRO).fill(-1);
    // o nome da casa entra como logo oficial (nunca digitado); outra palavra entra como texto
    const ehMarca = /^t[ée]ra$/i.test(String(c.palavra ?? '').trim());
    const palavra = ehMarca ? k.el('div.palavra.marca', {}, k.logo('marca', 'branco')) : k.el('div.palavra', { texto: c.palavra });
    palco.append(banco, ...copias, palavra);

    // cada cópia j mostra o estado da cabeça j quadros atrás: posição e foto daquele quadro
    const desenha = (t) => {
      const passo = Math.floor(t * PASSOS_POR_SEGUNDO + 1e-3);
      const atrasoMaximo = (RASTRO - 1) - Math.max(0, t - SAIDA) * ENCURTA * PASSOS_POR_SEGUNDO;
      copias.forEach((copia, j) => {
        const p = Math.max(0, passo - j);
        const ponto = pontoNoCaminho(p / PASSOS_POR_SEGUNDO);
        const x = (ponto.x / 100) * k.L - lado / 2;
        const y = (ponto.y / 100) * k.A - lado / 2;
        copia.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        copia.style.visibility = j > atrasoMaximo ? 'hidden' : 'visible';
        const foto = Math.floor(p / PASSOS_POR_FOTO) % fotos.length;
        if (fotoAtual[j] !== foto) {
          fotoAtual[j] = foto;
          copia.style.backgroundImage = enderecos[foto];
        }
      });
    };

    const tl = k.tl();
    const relogio = { t: 0 };
    tl.to(relogio, { t: DURACAO, duration: DURACAO, ease: 'none' }, 0);
    desenha(0);
    tl.eventCallback('onUpdate', () => desenha(relogio.t));
    tl.to({}, { duration: 0 }, DURACAO);
    return tl;
  },
};
