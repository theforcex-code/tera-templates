// Sala sanfonada: a câmera está dentro de uma sala de paredes dobradas em sanfona (quinas que alternam para perto e
// para longe), forradas de ladrilhos quadrados: fotos do banco e ladrilhos de letra com a programação da casa. A sala
// deriva devagar e dá dois arrancos para a esquerda por ciclo; ao lado de uma letra fixa, um ladrilho troca de letra
// como um painel de aeroporto, soletrando o dia do programa com velocidades que mudam. Cada ciclo mostra um dia, com
// a hora e o nome do programa no ladrilho de baixo; alguns ladrilhos de foto trocam de imagem de vez em quando.
// Referência: savee-tile-walls (4,96 s, um ciclo). Aqui o ciclo se repete uma vez por dia do programa (dois por
// padrão, 9,92 s), porque o laço precisa passar de 6 s.

import { DIAS, HORAS, MARCA, PALAVRAS, PROGRAMA } from '../conteudo.js';

const DURACAO_DO_CICLO = 4.96;
const GRAUS_POR_DOBRA = 15; // uma dobra = uma face que vai para o fundo e outra que volta
const PERTO = 0.75; // distância das quinas que apontam para a câmera, em relação às do fundo
// distância da câmera ao plano do quadro, em larguras do 4:5 que cabe no palco; as quinas do fundo ficam nessa
// distância (o tamanho da sala não muda a imagem, só a abertura da lente muda)
const PERSPECTIVA = 1.3;
const COLUNAS = 2; // ladrilhos por face, na largura
const ARRANCOS = [[0.69, 0.96], [2.98, 1.04]]; // [início, duração]: picos em 1,17 e 3,50
const PARTE_DOS_ARRANCOS = 0.8; // do giro de um ciclo; o resto é a deriva lenta
// [a partir de, segundos por letra]: corre, desacelera na pausa entre os arrancos e volta a correr
const RITMO_DAS_LETRAS = [[0, 0.042], [0.45, 0.083], [1.12, 0.11], [2.0, 0.25], [3.3, 0.05], [3.5, 0.083], [4.0, 0.125]];
const PRIMEIRA_TROCA = 0.1;
const ULTIMA_TROCA = 4.83;
const POSICAO_DO_LETREIRO = 0.32; // fração da largura onde o letreiro está no quadro 0
const VIRADAS = 6; // ladrilhos de foto que trocam de imagem de vez em quando
const BORRAO_MAXIMO_CQMIN = 0.3;
const MODOS_DO_LETREIRO = [
  { fundo: '#121212', cor: '#fff', foto: false },
  { fundo: '#121212', cor: '#fff', foto: true },
  { fundo: '#fff', cor: '#000', foto: false },
];
const SORTEIO = ['foto', 'foto', 'foto', 'dia', 'foto', 'palavra', 'foto', 'hora', 'foto', 'conceito', 'foto', 'dia', 'palavra'];
const GRAU = Math.PI / 180;

const resto = (a, b) => ((a % b) + b) % b;
const letrasDe = (palavra) => Array.from(String(palavra).toLocaleUpperCase('pt-BR')).filter((letra) => letra.trim());
const VOGAL = /[AEIOUÁÉÍÓÚÂÊÔÃÕÀ]/;

/**
 * Onde quebrar a palavra em duas linhas: na fronteira de sílaba (consoante seguida de vogal, sem separar ch/lh/nh
 * nem br, cl, tr…) mais perto do meio — QUAR/TA, SEGUN/DA, e não QUA/RTA, SEGU/NDA. Sem fronteira, corta ao meio.
 */
function corteSilabico(letras) {
  const maiusculas = letras.map((letra) => letra.toLocaleUpperCase('pt-BR'));
  const vogal = (letra) => VOGAL.test(letra ?? '');
  const fronteiras = [];
  for (let i = 1; i < maiusculas.length - 1; i += 1) {
    const atual = maiusculas[i];
    const antes = maiusculas[i - 1];
    if (vogal(atual) || !vogal(maiusculas[i + 1])) continue;
    const digrafo = (atual === 'H' && 'CLN'.includes(antes)) || ('RL'.includes(atual) && 'BCDFGPTV'.includes(antes));
    const fronteira = digrafo ? i - 1 : i;
    if (fronteira >= 2 && maiusculas.length - fronteira >= 2) fronteiras.push(fronteira);
  }
  if (!fronteiras.length) return Math.ceil(letras.length / 2);
  const meio = letras.length / 2;
  // empate: fica a quebra mais adiante (primeira linha mais longa)
  return fronteiras.reduce((melhor, f) => (Math.abs(f - meio) <= Math.abs(melhor - meio) ? f : melhor));
}

/** "Sábado · 20h" → dia e hora; o resto do item vai para o ladrilho do programa. */
function divide(item) {
  const [dia = '', hora = ''] = String(item?.quando ?? '').split('·').map((parte) => parte.trim());
  return { dia, hora, oQue: item?.o_que ?? '', onde: item?.onde ?? '' };
}

/** Instantes de troca do letreiro num ciclo: segue o ritmo do vídeo e fecha a palavra (volta à 1ª letra). */
function trocasDoLetreiro(quantasLetras) {
  const ritmo = (t) => RITMO_DAS_LETRAS.reduce((atual, [desde, passo]) => (t >= desde ? passo : atual), RITMO_DAS_LETRAS[0][1]);
  const gera = (escala) => {
    const tempos = [];
    for (let t = PRIMEIRA_TROCA; t <= ULTIMA_TROCA; t += ritmo(t) * escala) tempos.push(t);
    return tempos;
  };
  const alvo = Math.max(quantasLetras, Math.round(gera(1).length / quantasLetras) * quantasLetras);
  let curta = 0.25;
  let longa = 4;
  for (let i = 0; i < 40; i += 1) {
    const meio = (curta + longa) / 2;
    if (gera(meio).length > alvo) curta = meio; else longa = meio;
  }
  const tempos = gera(longa);
  if (tempos.length >= alvo) return tempos.slice(0, alvo);
  return Array.from({ length: alvo }, (_, i) => PRIMEIRA_TROCA + (i * (ULTIMA_TROCA - PRIMEIRA_TROCA)) / (alvo - 1));
}

/** Geometria da sanfona vista de dentro: quinas alternando perto/longe ao redor da câmera. */
function geometria(k) {
  const u = Math.min(k.L, k.A / 1.25);
  const raio = PERSPECTIVA * u;
  const dobras = k.paisagem ? 4 : 2;
  const quina = (j) => {
    const angulo = (j * GRAUS_POR_DOBRA * GRAU) / 2;
    const r = (resto(j, 2) === 0 ? PERTO : 1) * raio;
    return [r * Math.sin(angulo), -r * Math.cos(angulo)];
  };
  const face = (f) => {
    const [ax, az] = quina(f);
    const [bx, bz] = quina(f + 1);
    const dx = bx - ax;
    const dz = bz - az;
    return { x: (ax + bx) / 2, z: (az + bz) / 2, largura: Math.hypot(dx, dz), giro: Math.atan2(-dz, dx) / GRAU, angulo: ((f + 0.5) * GRAUS_POR_DOBRA) / 2 };
  };
  const lado = face(0).largura / COLUNAS;
  return {
    perspectiva: raio, lado, face,
    linhas: Math.max(4, Math.round((4 * k.A) / (1.25 * u))),
    periodo: dobras * GRAUS_POR_DOBRA,
    facesPorPeriodo: dobras * 2,
    meiaAbertura: Math.atan(k.L / 2 / raio) / GRAU,
  };
}

/** O que vai em cada ladrilho de um período da parede (o período se repete em volta da sala). */
function planta(g, c, sorte) {
  const listas = {
    foto: [c.fotos].flat(), dia: [c.dias].flat(), hora: [c.horas].flat(),
    palavra: [c.palavras].flat(), conceito: [c.conceito].flat(),
  };
  const contas = {};
  const proximo = (tipo) => {
    contas[tipo] = (contas[tipo] ?? -1) + 1;
    return listas[tipo][contas[tipo] % listas[tipo].length];
  };
  const meio = Math.floor((g.linhas - 1) / 2);
  const reservados = new Map([[`1:${meio}:0`, 'fixa'], [`1:${meio}:1`, 'letreiro'], [`1:${meio + 1}:0`, 'hora-do-dia'],
    [`1:${meio + 1}:1`, 'evento'], [`1:${meio - 1}:1`, 'marca']]);
  return Array.from({ length: g.facesPorPeriodo }, (_, f) => {
    const ladrilhos = [];
    for (let linha = 0; linha < g.linhas; linha += 1) {
      for (let coluna = 0; coluna < COLUNAS; coluna += 1) {
        const reservado = reservados.get(`${f}:${linha}:${coluna}`);
        let tipo = reservado ?? SORTEIO[Math.floor(sorte() * SORTEIO.length)];
        const vizinho = coluna > 0 ? ladrilhos[ladrilhos.length - 1].tipo : 'foto';
        if (!reservado && (!listas[tipo]?.length || (tipo !== 'foto' && vizinho !== 'foto'))) tipo = 'foto';
        const tom = sorte() < 0.5 ? 'claro' : 'escuro';
        ladrilhos.push({ tipo, tom, valor: listas[tipo] ? proximo(tipo) : null, face: f });
      }
    }
    return ladrilhos;
  });
}

/** Escolhe os ladrilhos de foto que viram e quando (uma ida e volta por ciclo, dentro do ciclo). */
function marcaViradas(mapa, fotos, ciclos, sorte) {
  const candidatos = mapa.flat().filter((d) => d.tipo === 'foto' && d.face !== 1);
  const escolhidos = candidatos.map((d) => [sorte(), d]).sort((a, b) => a[0] - b[0]).slice(0, VIRADAS).map(([, d]) => d);
  escolhidos.forEach((d, i) => {
    d.virada = fotos[(fotos.indexOf(d.valor) + 5 + i) % fotos.length];
    d.intervalos = Array.from({ length: ciclos }, (_, ciclo) => {
      const liga = ciclo * DURACAO_DO_CICLO + 0.3 + sorte() * (DURACAO_DO_CICLO - 1.5);
      return [liga, liga + 0.4 + sorte() * 0.8];
    });
  });
}

/** Um ladrilho pronto; os que mudam com o tempo ficam guardados em `refs`. */
function ladrilho(d, k, refs) {
  const classe = `div.ladrilho.${d.tipo}.${d.tom}`;
  if (d.tipo === 'foto') {
    const filhos = [k.foto(d.valor)];
    if (d.virada) {
      const outra = k.foto(d.virada);
      refs.viradas.push({ img: outra, intervalos: d.intervalos, visivel: true });
      filhos.push(outra);
    }
    return k.el(classe, {}, filhos);
  }
  if (d.tipo === 'fixa') {
    const letra = k.el('span.m-titulo.letra');
    refs.fixas.push(letra);
    return k.el('div.ladrilho.fixa.claro', {}, letra);
  }
  if (d.tipo === 'letreiro') {
    const foto = k.foto(refs.fundoDoLetreiro);
    const letra = k.el('span.m-titulo.letra');
    const no = k.el('div.ladrilho.letreiro.escuro', {}, foto, letra);
    refs.letreiros.push({ no, foto, letra });
    return no;
  }
  if (d.tipo === 'hora-do-dia') {
    const hora = k.el('span.m-titulo');
    refs.horas.push(hora);
    return k.el(`div.ladrilho.hora.${d.tom}`, {}, hora);
  }
  if (d.tipo === 'evento') {
    const oQue = k.el('span.m-fino.o-que');
    const onde = k.el('span.m-mono.onde');
    refs.eventos.push({ oQue, onde });
    return k.el('div.ladrilho.evento.claro', {}, oQue, onde);
  }
  // as paredes ficam em perspectiva e o logo oficial não pode aparecer inclinado: o ladrilho da marca fica liso
  // e o logo assina de frente, fixo no canto (ver monta)
  if (d.tipo === 'marca') return k.el(classe);
  if (d.tipo === 'dia') {
    // o dia quebrado em duas linhas na sílaba, letra do tamanho que a linha mais longa deixa
    const letras = Array.from(String(d.valor));
    const corte = letras.length > 4 ? corteSilabico(letras) : letras.length;
    const linhas = [letras.slice(0, corte).join(''), letras.slice(corte).join('')].filter(Boolean);
    const maior = Math.max(...linhas.map((linha) => linha.length));
    return k.el(classe, {}, k.el('span.m-titulo', { texto: linhas.join('\n'), style: { fontSize: `${Math.min(44, 125 / maior)}cqw` } }));
  }
  const fino = d.tipo === 'palavra' || d.tipo === 'conceito';
  return k.el(classe, {}, k.el(fino ? 'span.m-fino' : 'span.m-titulo', { texto: d.valor }));
}

export default {
  id: 'walls',
  nome: 'Sala sanfonada',
  origem: 'savee-tile-walls',
  familia: '3D',
  usos: ['midia-interna', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    cantos: [MARCA.nome],   // vira o logo oficial, de frente, no canto de cima
    // um ciclo por item (de 2 a 3): o letreiro soletra o dia; a hora e o programa ficam no ladrilho de baixo
    programa: PROGRAMA.slice(2).map((item) => ({ ...item })),
    dias: [...DIAS],
    horas: [...HORAS],
    palavras: [...PALAVRAS],
    conceito: MARCA.conceito,
    fundo_do_letreiro: 'plasma__macro-fluido-perlaceo',
    fotos: [
      'sacralidade-1', 'materia-luz__limiar-de-luz', 'sacralidade-2', 'plasma__macro-fluido-perlaceo', 'sacralidade-3',
      'arquitetura__fita-digital-escadaria', 'sacralidade-4', 'mata__botanica-iridescente', 'sacralidade-5',
      'silhuetas__silhuetas-contraluz', 'sacralidade-banco-1', 'plasma__tubos-organicos-mata', 'comunhao-banco-2',
      'granular__pointcloud-granular', 'ineditismo-banco-1', 'materia-luz__patrimonio-cru',
    ],
  },
  css: `
    background: #000;
    .cena { position: absolute; inset: 0; perspective-origin: 50% 50%; }
    .sala { position: absolute; left: 50%; top: 50%; width: 0; height: 0; transform-style: preserve-3d; }
    .face { position: absolute; left: 0; top: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); container-type: size; }
    .face.sombra::after { content: ''; position: absolute; inset: 0; background: rgba(0, 0, 0, 0.12); pointer-events: none; }
    .ladrilho { position: relative; overflow: hidden; container-type: size; border-radius: 3cqw; display: grid;
      place-items: center; text-align: center; min-width: 0; min-height: 0; }
    .claro { background: #fff; color: #000; }
    .escuro { background: #121212; color: #fff; }
    .ladrilho img { position: absolute; inset: 0; }
    .ladrilho .m-logo { position: static; width: 64%; height: auto; }
    .letra { position: relative; font-size: 92cqh; line-height: 0.8; }
    .dia span { line-height: 0.84; white-space: pre-line; }
    .hora span { font-size: 42cqw; line-height: 0.8; }
    .palavra span { font-size: 16cqw; line-height: 1; padding: 0 6cqw; overflow-wrap: anywhere; }
    .conceito span { font-size: 14cqw; line-height: 1; padding: 0 8cqw; }
    .evento { place-items: start; align-content: space-between; padding: 8cqw; text-align: left; }
    .evento .o-que { font-size: 13cqw; line-height: 1.02; }
    .evento .onde { font-size: 6.4cqw; }
    /* ajuste de 22/11/2026 */
    .ladrilho .letra { display: none; }
    .ladrilho.letreiro img { visibility: visible !important; }
  `,
  monta(palco, c, k) {
    const g = geometria(k);
    const sorte = k.sorte(8);
    const cqw = (v) => `${((v / k.L) * 100).toFixed(4)}cqw`;
    const programas = [c.programa].flat().filter(Boolean).map(divide);
    const ciclos = Math.min(3, Math.max(2, programas.length));
    const dias = Array.from({ length: ciclos }, (_, i) => programas[i % programas.length] ?? divide({}));
    const agenda = dias.map((dia) => {
      const letras = letrasDe(dia.dia);
      return { ...dia, letras: letras.length ? letras : [' '], trocas: trocasDoLetreiro(Math.max(1, letras.length)) };
    });
    const duracao = ciclos * DURACAO_DO_CICLO;

    // ---- parede: um período de ladrilhos, repetido em volta da sala só onde a câmera chega a olhar ----
    const fotos = [c.fotos].flat();
    const mapa = planta(g, c, sorte);
    marcaViradas(mapa, fotos, ciclos, sorte);
    const refs = { fixas: [], letreiros: [], horas: [], eventos: [], viradas: [], fundoDoLetreiro: c.fundo_do_letreiro ?? fotos[0] };
    const passo = GRAUS_POR_DOBRA / 2;
    const olharInicial = g.face(1).angulo + Math.atan(((0.5 - POSICAO_DO_LETREIRO) * k.L) / g.perspectiva) / GRAU;
    const margem = g.meiaAbertura + 12;
    const altura = g.lado * g.linhas;
    const faces = [];
    for (let f = Math.floor((olharInicial - margem) / passo); f <= Math.ceil((olharInicial + g.periodo + margem) / passo); f += 1) {
      const geo = g.face(f);
      const no = k.el(`div.face${resto(f, 2) ? '.sombra' : ''}`, {
        style: {
          width: cqw(geo.largura), height: cqw(altura), gap: cqw(0.035 * g.lado), padding: cqw(0.0175 * g.lado),
          gridTemplateRows: `repeat(${g.linhas}, minmax(0, 1fr))`,
          transform: `translate3d(${cqw(geo.x - geo.largura / 2)}, ${cqw(-altura / 2)}, ${cqw(geo.z)}) rotateY(${geo.giro.toFixed(3)}deg)`,
        },
      }, mapa[resto(f, g.facesPorPeriodo)].map((d) => ladrilho(d, k, refs)));
      faces.push({ no, angulo: geo.angulo, visivel: true });
    }
    const sala = k.el('div.sala', {}, faces.map((face) => face.no));
    const cena = k.el('div.cena', { style: { perspective: cqw(g.perspectiva) } }, sala);
    palco.append(cena, k.cantos(c.cantos));

    // ---- desenho de cada instante: giro da sala, letreiro, programa do dia e viradas ----
    const estado = { deriva: 0, arranco: 0, borrao: 0 };
    let letraAtual = '';
    let cicloAtual = -1;
    const poeDia = (dia) => {
      refs.fixas.forEach((no) => { no.textContent = dia.letras[0]; });
      refs.horas.forEach((no) => { no.textContent = dia.hora; });
      refs.eventos.forEach(({ oQue, onde }) => { oQue.textContent = dia.oQue; onde.textContent = dia.onde; });
    };
    const poeLetra = (letra, modo) => {
      refs.letreiros.forEach(({ no, foto, letra: span }) => {
        span.textContent = letra;
        no.style.backgroundColor = modo.fundo;
        no.style.color = modo.cor;
        foto.style.visibility = modo.foto ? 'visible' : 'hidden';
      });
    };
    const desenha = (t) => {
      const olhar = olharInicial + resto(estado.deriva + estado.arranco, g.periodo);
      sala.style.transform = `translateZ(${cqw(g.perspectiva)}) rotateY(${olhar.toFixed(4)}deg)`;
      faces.forEach((face) => {
        const visivel = Math.abs(face.angulo - olhar) < margem;
        if (visivel !== face.visivel) { face.visivel = visivel; face.no.style.visibility = visivel ? 'visible' : 'hidden'; }
      });
      cena.style.filter = estado.borrao > 0.02 ? `blur(${(estado.borrao * BORRAO_MAXIMO_CQMIN).toFixed(3)}cqmin)` : 'none';
      const ciclo = Math.min(ciclos - 1, Math.max(0, Math.floor(t / DURACAO_DO_CICLO + 1e-9)));
      const dia = agenda[ciclo];
      if (ciclo !== cicloAtual) { cicloAtual = ciclo; letraAtual = ''; poeDia(dia); }
      const local = t - ciclo * DURACAO_DO_CICLO;
      const indice = dia.trocas.filter((troca) => troca <= local + 1e-6).length % dia.letras.length;
      if (`${indice}` !== letraAtual) {
        letraAtual = `${indice}`;
        poeLetra(dia.letras[indice], MODOS_DO_LETREIRO[indice % MODOS_DO_LETREIRO.length]);
      }
      refs.viradas.forEach((virada) => {
        const visivel = virada.intervalos.some(([liga, desliga]) => t >= liga && t < desliga);
        if (visivel !== virada.visivel) { virada.visivel = visivel; virada.img.style.visibility = visivel ? 'visible' : 'hidden'; }
      });
    };
    desenha(0);

    // ---- linha do tempo: deriva constante + dois arrancos expo por ciclo, com um borrão curto no pico ----
    const tl = k.tl();
    tl.eventCallback('onUpdate', () => desenha(tl.time()));
    const giroDoArranco = (g.periodo * PARTE_DOS_ARRANCOS) / ARRANCOS.length;
    let giro = 0;
    for (let ciclo = 0; ciclo < ciclos; ciclo += 1) {
      ARRANCOS.forEach(([inicio, dur]) => {
        const comeco = ciclo * DURACAO_DO_CICLO + inicio;
        giro += giroDoArranco;
        tl.to(estado, { arranco: giro, duration: dur, ease: 'expo.inOut' }, comeco);
        tl.to(estado, { borrao: 1, duration: 0.14, ease: 'power2.in' }, comeco + dur / 2 - 0.14);
        tl.to(estado, { borrao: 0, duration: 0.2, ease: 'power2.out' }, comeco + dur / 2);
      });
    }
    tl.to(estado, { deriva: ciclos * g.periodo * (1 - PARTE_DOS_ARRANCOS), duration: duracao, ease: 'none' }, 0);
    tl.to({}, { duration: 0 }, duracao);
    return tl;
  },
};
