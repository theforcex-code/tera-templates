// Golpe: composições "palavra / foto / palavra" numa lista vertical em olho de peixe. A cada golpe a lista
// anda um passo em 0,2 s: a palavra de cima atravessa a foto e vira a de baixo, a foto que sai encolhe até
// virar miniatura na borda e a nova cresce da miniatura do topo. As palavras são encadeadas (a de baixo de
// uma composição é a de cima da seguinte) e de vez em quando um clarão em negativo mostra outra composição.
// O logo assina na lateral esquerda, sobre a frase.
// Referência: savee-tile-punch (12,83 s; golpes de 0,21 s power3.inOut; clarões de 4 quadros).

import { FRASES, MARCA, PALAVRAS } from '../conteudo.js';

const DURACAO_DO_LACO = 12.83;
const GOLPE = 0.21;            // um passo, power3.inOut
const CLARAO = 0.17;           // 4 quadros em negativo
const BORRAO_MAXIMO = 0;            // sem desfoque no golpe (ajuste de 22/11/2026)
const COMPOSICOES = 6;         // 3 palavras × 2 voltas, cada composição com a sua foto
// movimentos da lista: fim do golpe (s) e passos (+ a nova composição desce do alto, − sobe por baixo);
// os golpes de vários passos têm início próprio e curva power2.inOut. Soma = +12, duas voltas inteiras.
const MOVIMENTOS = [
  { inicio: 0.37, fim: 1.04, passos: 6 },
  { fim: 1.45, passos: 1 }, { fim: 2.05, passos: 1 }, { fim: 2.7, passos: 1 },
  { fim: 3.3, passos: -1 }, { fim: 3.62, passos: -1 },
  { inicio: 3.72, fim: 3.98, passos: -3 },
  { fim: 4.12, passos: 1 }, { fim: 4.3, passos: 1 }, { fim: 4.62, passos: 1 }, { fim: 4.95, passos: 1 },
  { fim: 5.5, passos: 1 }, { fim: 5.91, passos: 1 }, { fim: 6.37, passos: 1 },
  { inicio: 6.7, fim: 7.45, passos: -5 },
  { fim: 7.8, passos: 1 }, { fim: 8.45, passos: 1 }, { fim: 9.15, passos: 1 }, { fim: 9.62, passos: -1 },
  { fim: 10.4, passos: 1 }, { fim: 11, passos: 1 }, { fim: 11.72, passos: 1 }, { fim: 12.45, passos: 1 },
];
// clarões: instante e a composição que aparece em negativo, parada
const CLAROES = [
  { t: 1.21, composicao: 2 }, { t: 2.79, composicao: 1 }, { t: 4.42, composicao: 0 },
  { t: 7.58, composicao: 3 }, { t: 9.21, composicao: 4 },
];

/** Interpolação linear por trechos: pontos [[x, y], ...] em x crescente; fora dos extremos, fica no extremo. */
function trechos(pontos) {
  return (x) => {
    if (x <= pontos[0][0]) return pontos[0][1];
    for (let i = 1; i < pontos.length; i += 1) {
      const [x1, y1] = pontos[i];
      if (x <= x1) {
        const [x0, y0] = pontos[i - 1];
        return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
      }
    }
    return pontos[pontos.length - 1][1];
  };
}

export default {
  id: 'punch',
  nome: 'Golpe',
  origem: 'savee-tile-punch',
  familia: 'tipografia',
  usos: ['ooh', 'midia-interna'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    palavras: PALAVRAS.slice(0, 3),
    esquerda: [FRASES[0]],
    direita: [MARCA.lugar, MARCA.perfil],
    fotos: [
      'sacralidade-1', 'materia-luz__limiar-de-luz', 'arquitetura__casarao-ambar',
      'sacralidade-5', 'plasma__tubos-organicos-mata', 'silhuetas__silhuetas-contraluz',
    ],
  },
  css: `
    background: #000;
    .cena { position: absolute; inset: 0; background: #000; }
    .lista { position: absolute; inset: 0; }
    .foto { position: absolute; left: 50%; top: 0; border-radius: 1.8cqmin; overflow: hidden; background: #111; will-change: transform; }
    .foto img { position: absolute; inset: 0; }
    .palavra { position: absolute; left: 50%; top: 0; z-index: 2; white-space: nowrap; color: #fff; will-change: transform;
      font-family: var(--m-titulo); font-weight: 500; line-height: 0.8; letter-spacing: -0.035em; }
    .palavra span { display: inline-block; }
    .lado { position: absolute; top: 50%; translate: 0 -50%; z-index: 3; color: #fff;
      font-family: var(--m-mono); font-size: min(max(1.4cqw, 1.1cqh), 1.5cqw); line-height: 1.35; letter-spacing: 0.06em; text-transform: uppercase; }
    .lado p { margin: 0; }
    .lado .m-logo { display: block; height: min(max(1.9cqw, 1.5cqh), 2cqw); width: auto; margin-bottom: min(max(2.4cqw, 1.9cqh), 2.6cqw); }
    .esq { left: 3cqw; }
    .dir { right: 3cqw; text-align: right; }
    .ponto { position: absolute; bottom: 2cqmin; width: 0.8cqmin; aspect-ratio: 1; border-radius: 50%; background: #fff; }
    .ponto.a { left: 2cqmin; }
    .ponto.b { right: 2cqmin; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const palavras = [c.palavras].flat();
    // posições na lista (em passos): foto da composição j em j; palavra entre j e j+1 em j + 0,5.
    // Lendo de cima para baixo, cada composição é (palavra n, foto, palavra n+1), encadeadas.
    const elementos = [];
    const lista = k.el('div.lista');
    for (let j = 0; j < COMPOSICOES; j += 1) {
      const foto = k.el('figure.foto', {}, k.foto(fotos[j % fotos.length]));
      const texto = palavras[(palavras.length - (j % palavras.length)) % palavras.length];
      const palavra = k.el('div.palavra', {}, k.el('span', { texto }));
      lista.append(foto, palavra);
      elementos.push({ no: foto, base: j, tipo: 'foto' }, { no: palavra, base: j + 0.5, tipo: 'palavra' });
    }
    const lado = (classe, linhas, ...antes) => k.el(`div.lado.${classe}`, {}, antes, linhas.map((l) => k.el('p', { texto: l })));
    const cena = k.el('div.cena', {}, lista, lado('esq', [c.esquerda].flat(), k.logo('linha', 'branco')), lado('dir', [c.direita].flat()),
      k.el('i.ponto.a'), k.el('i.ponto.b'));
    palco.append(cena);

    // corpo das palavras: todas iguais, a mais larga com 80 % da largura (e no máximo 22 % da altura)
    const nosDePalavra = elementos.filter((e) => e.tipo === 'palavra').map((e) => e.no);
    nosDePalavra.forEach((p) => { p.style.fontSize = '100px'; });
    const maisLarga = Math.max(...nosDePalavra.map((p) => p.firstChild.getBoundingClientRect().width));
    const corpo = Math.min((100 * 0.56 * k.L) / maisLarga, 0.13 * k.A);
    nosDePalavra.forEach((p) => { p.style.fontSize = `${corpo}px`; });

    // a foto ocupa o que sobra entre as duas palavras (retrato, no máximo 60 % da largura)
    const palavraAlta = 0.8 * corpo;
    const margem = 0.015 * k.A;
    const folga = 0.02 * k.A;
    const espaco = k.A - 2 * margem - 2 * palavraAlta - 2 * folga;
    const fotoLarga = Math.min(0.6 * k.L, 0.8 * espaco);
    const fotoAlta = Math.min(espaco, fotoLarga / 0.62);
    elementos.filter((e) => e.tipo === 'foto').forEach((e) => { e.no.style.width = `${fotoLarga}px`; e.no.style.height = `${fotoAlta}px`; });

    // olho de peixe: centro de cada elemento (px) e escala em função da distância d ao centro, em passos
    const meio = k.A / 2;
    const vizinha = meio - fotoAlta / 2 - folga - palavraAlta / 2;   // palavra de cima em repouso
    const miniatura = 0.03 * k.A + 0.05 * fotoAlta;                   // foto vizinha encolhida na borda
    const altura = trechos([
      [-1.6, k.A * 1.05], [-1.5, k.A - 0.015 * k.A], [-1, k.A - miniatura], [-0.5, k.A - vizinha],
      [0, meio], [0.5, vizinha], [1, miniatura], [1.5, 0.015 * k.A], [1.6, -0.05 * k.A],
    ]);
    const escalaDaFoto = trechos([[0, 1], [1, 0.1]]);
    const escalaDaPalavra = trechos([[0.5, 1], [1, 0.4], [1.5, 0.25]]);
    const volta = k.gsap.utils.wrap(-COMPOSICOES / 2, COMPOSICOES / 2);
    const borraoMaximo = BORRAO_MAXIMO * Math.min(k.L, k.A);

    const lista0 = { p: 0 };
    const layout = (t) => {
      const clarao = CLAROES.find((x) => t >= x.t && t < x.t + CLARAO);
      const p = clarao ? clarao.composicao : lista0.p;
      elementos.forEach(({ no, base, tipo }) => {
        const d = volta(base - p);
        const ad = Math.abs(d);
        const foto = tipo === 'foto';
        // em repouso só a composição do centro aparece; as miniaturas vivem durante o golpe
        const alpha = foto ? Math.min(1, Math.max(0, (1 - ad) / 0.03)) : Math.min(1, Math.max(0, (1.5 - ad) / 0.03));
        k.gsap.set(no, {
          xPercent: -50, yPercent: -50, y: altura(d),
          scale: foto ? escalaDaFoto(ad) : escalaDaPalavra(ad), autoAlpha: alpha,
        });
      });
      const passo = p - Math.floor(p);
      const borrao = clarao ? 0 : borraoMaximo * Math.sin(Math.PI * passo) ** 2;
      lista.style.filter = borrao > 0.05 ? `blur(${borrao.toFixed(2)}px)` : 'none';
      cena.style.filter = 'none'; // o clarão invertido saiu no ajuste de 22/11/2026
    };
    layout(0);

    const tl = k.tl();
    const ini = { immediateRender: false };
    let p = 0;
    let livre = 0;
    MOVIMENTOS.forEach(({ inicio, fim, passos }) => {
      const varios = inicio !== undefined;
      let comeca = varios ? inicio : Math.max(fim - GOLPE, livre);
      let termina = fim;
      // no vídeo, o golpe que cai em cima de um clarão espera o clarão acabar e vem logo em seguida
      const clarao = varios ? undefined : CLAROES.find((x) => x.t < termina && x.t + CLARAO > comeca);
      if (clarao) {
        comeca = clarao.t + CLARAO;
        termina = Math.max(termina, comeca + 0.15);
      }
      tl.fromTo(lista0, { p }, { p: p + passos, duration: termina - comeca, ease: varios ? 'power2.inOut' : 'power3.inOut', ...ini }, comeca);
      p += passos;
      livre = termina;
    });
    tl.eventCallback('onUpdate', () => layout(tl.time()));
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
