// Vitrine: três fileiras de cartões (fotos e ligações do site) correm em sentidos alternados atrás da frase;
// a câmera mergulha no cartão do "carregando", que vira o cartão principal; quatro cartões se revezam
// empurrando um ao outro da direita para a esquerda; no fim a câmera recua e as fileiras voltam a correr.
// Referência: savee-tile-showcase-08 (9,96 s; a emenda do laço é a mesma do vídeo: as fileiras param e
// recomeçam correndo, mas aqui na mesma posição).

import { FRASES, LIGACOES, MARCA } from '../conteudo.js';

const DURACAO_DO_LACO = 9.96;
// deslocamento das fileiras no instante zero (e no fim), em passos da grade: cima/baixo à esquerda, meio à direita
const DESVIO = [-1.34, 1.17, -1.34];
const ENTRADA = { duracao: 1, ease: 'expo.out' };
const MERGULHO = { inicio: 1.29, duracao: 0.4, ease: 'expo.out', escala: 2.5 };
const TROCA_DE_PALCO = 1.8;
const TROCAS = [1.88, 3.46, 4.96, 6.54];
// saída: o cartão anda até sumir pela esquerda; chegada: entra a 60 % da largura à direita, passa do centro e volta
const SAIDA = { duracao: 0.25, ease: 'power2.out', folga: 0.02 };
const CHEGADA = { atraso: 0.04, duracao: 0.8, ease: 'back.out(1.4)', de: 0.6 };
const RECUO = { inicio: 7.33, duracao: 0.25, ease: 'power2.in' };
const SAIDA_DA_GRADE = { inicio: 7.45, duracao: 2.3, ease: 'power3.out' };
// o carregador: 8 pontos que giram e trocam de arranjo (anel, cruz, quadrado), voltando à cruz no fim do laço
const VOLTAS_DO_CARREGADOR = 5;
const ARRANJOS = {
  anel: Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)]),
  cruz: Array.from({ length: 8 }, (_, i) => {
    const r = i % 2 === 0 ? 1 : 0.42;
    return [r * Math.cos((i * Math.PI) / 4), r * Math.sin((i * Math.PI) / 4)];
  }),
  quadrado: [[0.75, 0], [0.75, 0.75], [0, 0.75], [-0.75, 0.75], [-0.75, 0], [-0.75, -0.75], [0, -0.75], [0.75, -0.75]],
};
const MUDANCAS = [[0.3, 'anel'], [0.9, 'cruz'], [1.3, 'anel'], [6.75, 'quadrado'], [7.05, 'anel'], [7.25, 'cruz'],
  [7.6, 'quadrado'], [8.4, 'anel'], [9.2, 'cruz']];

export default {
  id: 'showcase-08',
  nome: 'Vitrine',
  origem: 'savee-tile-showcase-08',
  familia: 'carrossel',
  usos: ['interface', 'post'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: {
    titulo: FRASES[0],
    rotulo: MARCA.lugar,
    // três fileiras; texto solto = foto do banco, { ligacao } = cartão de ligação do site, { carregando } = o alvo do mergulho
    fotosDaGrade: [
      ['sacralidade-2', { ligacao: LIGACOES[0] }, 'plasma__tubos-organicos-mata', 'sacralidade-4', { ligacao: LIGACOES[3], claro: true }, 'granular__pointcloud-granular'],
      [{ ligacao: LIGACOES[2], claro: true }, 'materia-luz__vao-das-portas', { carregando: true }, 'mata__botanica-iridescente', { ligacao: LIGACOES[4] }, 'sacralidade-banco-1'],
      ['arquitetura__casarao-ambar', { ligacao: LIGACOES[1], claro: true }, 'silhuetas__silhuetas-contraluz', 'comunhao-banco-2', { ligacao: LIGACOES[5] }, 'plasma__ooh-plasma-borda'],
    ],
    principais: [
      { carregando: true },
      { foto: 'materia-luz__limiar-de-luz', ligacao: LIGACOES[2] },
      { ligacao: LIGACOES[1], claro: true },
      { foto: 'plasma__macro-fluido-perlaceo', ligacao: LIGACOES[0] },
    ],
  },
  css: `
    background: #000;
    .titulo { position: absolute; left: 0; right: 0; top: 50%; translate: 0 -50%; text-align: center; color: #fff; }
    .titulo h2 { font-family: var(--m-titulo); font-weight: 300; font-size: min(9cqw, 8cqh); letter-spacing: -0.03em; white-space: nowrap; }
    .titulo p { margin-top: 1.6cqmin; font-family: var(--m-mono); font-size: max(1.5cqw, 1.2cqh); letter-spacing: 0.06em; text-transform: uppercase; }
    .grade { position: absolute; inset: 0; transform-origin: 50% 50%; }
    .fileira { position: absolute; left: 0; top: 0; will-change: transform; }
    .cartao { position: absolute; overflow: hidden; border-radius: 1.4cqmin; background: #1a1a1a; color: #fff; }
    .cartao img { position: absolute; inset: 0; }
    .cartao.claro { background: #fff; color: #000; }
    .cartao .nome { position: absolute; left: 8%; bottom: 8%; right: 8%; font-family: var(--m-titulo); font-weight: 500;
      letter-spacing: -0.02em; font-size: 1em; line-height: 0.95; }
    .cartao .seta { position: absolute; right: 8%; top: 7%; font-family: var(--m-mono); font-size: 0.8em; }
    .cartao.com-foto .nome, .cartao.com-foto .seta { color: #fff; }
    .cartao:not(.com-foto) .nome { font-size: 1.75em; line-height: 0.9; }
    .principal { position: absolute; border-radius: 3cqmin; }
    .assinatura { position: absolute; left: 50%; bottom: 4cqmin; z-index: 5; translate: -50% 0; height: max(2.6cqmin, 1.6cqh); width: auto; }
    .ponto { position: absolute; left: 50%; top: 50%; width: 9%; aspect-ratio: 1; margin: -4.5% 0 0 -4.5%; border-radius: 50%; background: #000; }
    .cartao:not(.claro) .ponto { background: #fff; }
    .pontos { position: absolute; inset: 0; }
  `,
  monta(palco, c, k) {
    const altura = Math.min(0.25 * k.A, 0.3125 * k.L);
    const largura = altura * 0.704;
    const passo = largura / 0.22 * 0.35;
    const escalaDaLetra = largura * 0.09;
    const raioDoPonto = (escala) => largura * 0.3 * escala;

    const pontosDe = [];
    const cartao = (item, escala = 1) => {
      const estilo = { width: `${largura * escala}px`, height: `${altura * escala}px`, fontSize: `${escalaDaLetra * escala}px` };
      if (item.carregando) {
        const pontos = Array.from({ length: 8 }, () => k.el('i.ponto'));
        const roda = k.el('div.pontos', {}, pontos);
        pontosDe.push({ pontos, roda, raio: raioDoPonto(escala) });
        return k.el('div.cartao.claro', { style: estilo }, roda);
      }
      const foto = typeof item === 'string' ? item : item.foto;
      const classes = ['div.cartao', foto ? 'com-foto' : '', !foto && item.claro ? 'claro' : ''].filter(Boolean).join('.');
      return k.el(classes, { style: estilo },
        foto ? k.foto(foto) : null,
        item.ligacao ? k.el('span.nome', { texto: item.ligacao }) : null,
        item.ligacao ? k.el('span.seta', { texto: '↗' }) : null);
    };

    // grade: cada fileira cobre o quadro mesmo deslocada; o carregador fica no centro do quadro com a grade em repouso
    const alturas = [0.16, 0.5, 0.84];
    const alcance = Math.ceil((k.L / 2 + Math.max(...DESVIO.map(Math.abs)) * passo + largura) / passo) + 1;
    const fileiras = c.fotosDaGrade.map((itens, f) => {
      const meio = f === 1;
      const centro = itens.findIndex((it) => it?.carregando);
      const deslocaMeio = meio ? 0 : 0.5;
      const fileira = k.el('div.fileira', { style: { top: `${alturas[f] * k.A - altura / 2}px` } });
      const outros = itens.filter((it) => !it?.carregando);
      for (let j = -alcance; j <= alcance; j += 1) {
        const item = meio && j === 0 && centro >= 0 ? itens[centro] : outros[(((j + alcance) % outros.length) + outros.length) % outros.length];
        const no = cartao(item);
        no.style.left = `${k.L / 2 + (j + deslocaMeio) * passo - largura / 2}px`;
        fileira.append(no);
      }
      return fileira;
    });
    const grade = k.el('div.grade', {}, fileiras);
    const titulo = k.el('div.titulo', {}, k.el('h2', { texto: c.titulo }), k.el('p', { texto: c.rotulo }));
    const principais = c.principais.map((item) => {
      const no = cartao(item, MERGULHO.escala);
      no.classList.add('principal');
      // centrado por left/top (o x do revezamento fica livre para o GSAP)
      no.style.left = `${(k.L - largura * MERGULHO.escala) / 2}px`;
      no.style.top = `${(k.A - altura * MERGULHO.escala) / 2}px`;
      return no;
    });
    palco.append(titulo, grade, ...principais, k.logo('linha', 'branco', { class: 'm-logo assinatura' }));

    const desvio = (f) => DESVIO[f] * passo;
    const pontos = pontosDe.flatMap((p) => p.pontos.map((ponto, i) => ({ ponto, i, raio: p.raio })));
    const poeArranjo = (nome) => pontos.forEach(({ ponto, i, raio }) => k.gsap.set(ponto, { x: ARRANJOS[nome][i][0] * raio, y: ARRANJOS[nome][i][1] * raio }));

    // instante zero: grade deslocada (correndo), cartões principais escondidos, carregador em cruz
    fileiras.forEach((fileira, f) => k.gsap.set(fileira, { x: desvio(f) }));
    k.gsap.set(grade, { scale: 1, autoAlpha: 1 });
    k.gsap.set(principais, { autoAlpha: 0, x: 0 });
    const foraAEsquerda = -(k.L + largura * MERGULHO.escala) / 2 - SAIDA.folga * k.L;
    k.gsap.set(pontosDe.map((p) => p.roda), { rotation: 0 });
    poeArranjo('cruz');

    const tl = k.tl();
    fileiras.forEach((fileira, f) => {
      tl.fromTo(fileira, { x: desvio(f) }, { x: 0, ...ENTRADA, immediateRender: false }, 0);
      tl.fromTo(fileira, { x: 0 }, { x: desvio(f), duration: SAIDA_DA_GRADE.duracao, ease: SAIDA_DA_GRADE.ease, immediateRender: false }, SAIDA_DA_GRADE.inicio);
    });
    tl.fromTo(grade, { scale: 1 }, { scale: MERGULHO.escala, duration: MERGULHO.duracao, ease: MERGULHO.ease, immediateRender: false }, MERGULHO.inicio);
    // troca de palco: a grade ampliada dá lugar ao cartão principal no mesmo lugar e tamanho
    tl.set(grade, { autoAlpha: 0 }, TROCA_DE_PALCO);
    tl.set(principais[0], { autoAlpha: 1 }, TROCA_DE_PALCO);
    TROCAS.forEach((instante, i) => {
      const sai = principais[i % principais.length];
      const entra = principais[(i + 1) % principais.length];
      tl.fromTo(sai, { x: 0 }, { x: foraAEsquerda, duration: SAIDA.duracao, ease: SAIDA.ease, immediateRender: false }, instante);
      tl.set(sai, { autoAlpha: 0 }, instante + SAIDA.duracao);
      tl.set(entra, { autoAlpha: 1 }, instante + CHEGADA.atraso);
      tl.fromTo(entra, { x: CHEGADA.de * k.L }, { x: 0, duration: CHEGADA.duracao, ease: CHEGADA.ease, immediateRender: false }, instante + CHEGADA.atraso);
    });
    // recuo: o carregador volta a ser cartão da grade e a grade encolhe até o tamanho de repouso
    tl.set(principais[0], { autoAlpha: 0 }, RECUO.inicio);
    tl.set(grade, { autoAlpha: 1 }, RECUO.inicio);
    tl.fromTo(grade, { scale: MERGULHO.escala }, { scale: 1, duration: RECUO.duracao, ease: RECUO.ease, immediateRender: false }, RECUO.inicio);

    // o carregador gira sem parar e troca de arranjo; os dois carregadores (grade e principal) andam juntos
    tl.fromTo(pontosDe.map((p) => p.roda), { rotation: 0 }, { rotation: 360 * VOLTAS_DO_CARREGADOR, duration: DURACAO_DO_LACO, ease: 'none', immediateRender: false }, 0);
    let anterior = 'cruz';
    MUDANCAS.forEach(([instante, nome]) => {
      const de = anterior;
      pontos.forEach(({ ponto, i, raio }) => {
        tl.fromTo(ponto, { x: ARRANJOS[de][i][0] * raio, y: ARRANJOS[de][i][1] * raio },
          { x: ARRANJOS[nome][i][0] * raio, y: ARRANJOS[nome][i][1] * raio, duration: 0.25, ease: 'power2.inOut', immediateRender: false }, instante);
      });
      anterior = nome;
    });
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    return tl;
  },
};
