// Quadros da programação (antes "Comanda"): uma parede de quadrados (fotos da casa, sessões da programação com a hora
// em número grande, os dias, o logo e uma letra que
// soletra) desce sem parar, dobra na base e segue deitada pelo chão em perspectiva, vindo na direção de quem
// olha. Cada quadrado vivo toca a sua miniatura (letras trocando, fotos trocando) por cima do andar da esteira.
// Referência: savee-tile-belt (descida linear de ≈ 20 % da altura por segundo, uma fileira de 25 % da largura
// por segundo; dobra em 76 % com sombra; chão em perspectiva forte). O vídeo fecha em 4,96 s; aqui o período
// tem 7 fileiras, e o laço, 7 s.

import { GRADE } from '../conteudo.js';

const FILEIRAS_POR_PERIODO = 7;
const FILEIRAS_POR_SEGUNDO = 1;
const DURACAO = FILEIRAS_POR_PERIODO / FILEIRAS_POR_SEGUNDO;
const DOBRA = 0.76; // altura da dobra parede-chão, em fração do quadro
const GIRO_DO_CHAO = 78; // graus do chão em relação à parede
const LETRAS_POR_SEGUNDO = 14;
const TROCA_DE_FOTO = 0.5;
// a ordem dos quadrados ao longo da esteira (repete): cada tipo puxa o próximo conteúdo da sua lista
const PADRAO = ['foto', 'item', 'soletra', 'foto', 'grupo', 'foto', 'item', 'troca', 'foto', 'logo', 'item', 'foto', 'item', 'foto'];

export default {
  id: 'belt',
  nome: 'Quadros da programação',
  origem: 'savee-tile-belt',
  familia: 'grade de imagens',
  usos: ['programacao', 'midia-interna', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    grade: GRADE,
    rotulo: 'Programação',
    soletra: 'Matéria',
    fotos: ['materia-luz__patrimonio-cru', 'plasma__macro-fluido-perlaceo', 'sacralidade-2', 'materia-luz__vigas-contra-rocha',
      'mata__botanica-iridescente', 'arquitetura__casarao-ambar', 'sacralidade-banco-1', 'plasma__plasma-rocha-macro',
      'silhuetas__silhuetas-contraluz', 'granular__subsolo-vagalumes'],
  },
  css: `
    background: #000;
    .banco { display: none; }
    .cena { position: absolute; inset: 0; perspective-origin: 50% 20%; }
    .parede, .chao { position: absolute; left: 0; width: 100%; overflow: hidden; }
    .parede { top: 0; height: ${DOBRA * 100}%; }
    .chao { top: ${DOBRA * 100}%; transform-origin: 50% 0; }
    .faixa { position: absolute; left: 0; top: 0; width: 100%; will-change: transform; }
    .quadro { position: absolute; overflow: hidden; border-radius: 0.9cqmin; container-type: size; background: #0b0b0b center / cover no-repeat; color: #fff; }
    .quadro.claro { background-color: #fff; color: #000; }
    .quadro .texto { position: absolute; left: 8cqw; top: 8cqh; right: 8cqw; display: flex; flex-direction: column; gap: 3.5cqh; }
    .quadro .nome { font-family: var(--m-titulo); font-weight: 300; font-size: 13cqw; line-height: 1; letter-spacing: -0.02em; }
    .quadro .desc { font-family: var(--m-mono); font-size: 5.2cqw; line-height: 1.3; letter-spacing: 0.04em; text-transform: uppercase; }
    .quadro .preco { position: absolute; right: 7cqw; bottom: 4cqh; font-family: var(--m-titulo); font-weight: 300; font-size: 34cqw; line-height: 0.9; letter-spacing: -0.04em; }
    .quadro .grupo { position: absolute; left: 8cqw; bottom: 8cqh; right: 8cqw; font-family: var(--m-titulo); font-weight: 300; font-size: 15cqw; line-height: 0.95; letter-spacing: -0.02em; }
    .quadro .marcador { position: absolute; left: 8cqw; top: 8cqh; font-family: var(--m-mono); font-size: 5.4cqw; letter-spacing: 0.06em; text-transform: uppercase; }
    .quadro .letra { position: absolute; inset: 0; display: grid; place-items: center; font-family: var(--m-titulo); font-weight: 300; font-size: 78cqw; line-height: 1; }
    .quadro .m-logo { position: absolute; left: 50%; top: 50%; translate: -50% -50%; width: 62cqw; }
    .dobra { position: absolute; left: 0; right: 0; top: ${(DOBRA - 0.13) * 100}%; height: 22%; pointer-events: none;
      background: linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.7) 59%, rgba(0, 0, 0, 0.35) 78%, transparent 100%); }
    /* ajuste de 22/11/2026 */
    .quadro .letra { display: none; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    const banco = k.el('div.banco', {}, fotos.map((f) => k.foto(f)));
    const url = (n) => `url("${banco.children[n % fotos.length].getAttribute('src')}")`;
    const itens = [c.grade].flat().flatMap((g) => g.itens);
    const grupos = [c.grade].flat().map((g) => g.grupo);
    const letras = [...String(c.soletra).toUpperCase().replace(/\s+/g, '')];

    // quadrados de ~20 % da altura, como no 4:5 (4 colunas); no deitado cabem mais colunas, no story menos
    const colunas = Math.max(3, Math.min(7, Math.round(k.L / (0.2 * k.A))));
    const lado = k.L / colunas;
    const folga = 0.004 * Math.min(k.L, k.A);
    const periodo = FILEIRAS_POR_PERIODO * lado;
    const paredeAlta = DOBRA * k.A;
    const perspectiva = 0.52 * k.A;
    const giro = (GIRO_DO_CHAO * Math.PI) / 180;
    const chaoAlto = Math.min(0.45 * k.A, (0.88 * perspectiva) / Math.sin(giro));
    const periodos = Math.ceil((periodo + paredeAlta + chaoAlto) / periodo);

    // o conteúdo de um período: o padrão percorre as posições e cada tipo pega o próximo da sua lista
    const contadores = { foto: 0, item: 0, grupo: 0, troca: 0 };
    const receita = Array.from({ length: FILEIRAS_POR_PERIODO * colunas }, (_, n) => {
      const tipo = PADRAO[n % PADRAO.length];
      const i = contadores[tipo] ?? 0;
      if (tipo in contadores) contadores[tipo] = i + 1;
      return { tipo, i, claro: tipo === 'item' && i % 2 === 0 };
    });

    const vivos = { soletra: [], troca: [] };
    const quadro = ({ tipo, i, claro }, deFrente) => {
      if (tipo === 'foto') return k.el('div.quadro', { style: { backgroundImage: url(i) } });
      if (tipo === 'item') {
        const [nome, desc, preco] = itens[i % itens.length];
        return k.el(`div.quadro${claro ? '.claro' : ''}`, {}, k.el('div.texto', {}, k.el('div.nome', { texto: nome }), k.el('div.desc', { texto: desc })),
          k.el('div.preco', { texto: preco }));
      }
      if (tipo === 'grupo') return k.el('div.quadro', {}, k.el('div.marcador', { texto: c.rotulo }), k.el('div.grupo', { texto: grupos[i % grupos.length] }));
      // o logo oficial só aparece de frente, na parede; no chão (inclinado em perspectiva) o quadro fica liso
      if (tipo === 'logo') return deFrente ? k.el('div.quadro', {}, k.logo('marca', 'branco')) : k.el('div.quadro');
      if (tipo === 'soletra') {
        const letra = k.el('div.letra', { texto: letras[0] });
        vivos.soletra.push(letra);
        return k.el('div.quadro', { style: { backgroundImage: url(7) } }, letra);
      }
      const no = k.el('div.quadro', { style: { backgroundImage: url(3 + i * 3) } });
      vivos.troca.push({ no, base: 3 + i * 3 });
      return no;
    };
    const faixa = (deFrente) => k.el('div.faixa', { style: { height: `${periodos * periodo}px` } },
      Array.from({ length: periodos * receita.length }, (_, n) => {
        const linha = Math.floor(n / colunas);
        const coluna = n % colunas;
        const no = quadro(receita[n % receita.length], deFrente);
        Object.assign(no.style, { left: `${coluna * lado + folga}px`, top: `${linha * lado + folga}px`, width: `${lado - 2 * folga}px`, height: `${lado - 2 * folga}px` });
        return no;
      }));

    const faixaDaParede = faixa(true);
    const faixaDoChao = faixa(false);
    const parede = k.el('div.parede', {}, faixaDaParede);
    const chao = k.el('div.chao', { style: { height: `${chaoAlto}px`, transform: `rotateX(${GIRO_DO_CHAO}deg)` } }, faixaDoChao);
    const cena = k.el('div.cena', { style: { perspective: `${perspectiva.toFixed(0)}px` } }, parede, chao);
    palco.append(banco, cena, k.el('div.dobra'));

    // as miniaturas: a letra soletra a palavra, as fotos vivas trocam a cada meio segundo
    const voltas = Math.max(1, Math.round((DURACAO * LETRAS_POR_SEGUNDO) / letras.length));
    const passoDaLetra = DURACAO / (voltas * letras.length);
    let letraAtual = -1;
    let fotoAtual = -1;
    const anima = (t) => {
      const l = Math.floor(t / passoDaLetra + 1e-3) % letras.length;
      if (l !== letraAtual) { letraAtual = l; vivos.soletra.forEach((no) => { no.textContent = letras[l]; }); }
      const f = Math.floor(t / TROCA_DE_FOTO + 1e-3) % 3;
      if (f !== fotoAtual) { fotoAtual = f; vivos.troca.forEach(({ no, base }) => { no.style.backgroundImage = url(base + f); }); }
    };

    // a esteira: as duas faixas andam juntas; a do chão começa onde a parede termina
    const tl = k.tl();
    const relogio = { t: 0 };
    tl.fromTo(faixaDaParede, { y: -periodo }, { y: 0, duration: DURACAO, ease: 'none' }, 0);
    tl.fromTo(faixaDoChao, { y: -periodo - paredeAlta }, { y: -paredeAlta, duration: DURACAO, ease: 'none' }, 0);
    tl.to(relogio, { t: DURACAO, duration: DURACAO, ease: 'none' }, 0);
    anima(0);
    tl.eventCallback('onUpdate', () => anima(relogio.t));
    tl.to({}, { duration: 0 }, DURACAO);
    return tl;
  },
};
