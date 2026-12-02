// Carrossel Semana: a programação de exemplo, uma data por lâmina. Uma régua do tempo CONTÍNUA (fio com um tique a
// cada quarto de hora) corre da capa ao fecho. Em cada lâmina de data: o dia em letras gigantes, o formato do
// espetáculo em título e o lugar em mono; embaixo, a régua com as horas da noite, e a hora do espetáculo grande,
// em pé sobre o seu tique. Em cada emenda, um cartão de foto de cantos arredondados fica a cavalo da régua: metade
// numa lâmina, metade na seguinte. No fecho, o logo ocupa o lugar da hora: a última marca da régua.
// Original TÉRA (sem vídeo de referência).

import { HORAS, LIGACOES, MARCA, PROGRAMA } from '../conteudo.js';

const MARGEM = 7;              // cqw: respiro lateral de cada lâmina
const TAMANHO_DE_MEDIDA = 200; // px: tamanho em que as palavras gigantes são medidas antes de caber na largura
const HORA_LARGURA = 10;       // cqw entre duas horas cheias na régua
const PASSO_DO_TIQUE = HORA_LARGURA / 4; // cqw: um tique a cada quarto de hora (divide 100: cai igual em toda lâmina)
const CENTRO_DAS_HORAS = 50;   // cqw: as horas da noite ficam centradas na lâmina, entre os dois cartões
const DESVIO_DOS_CARTOES = [-2.5, 2, -1.5, 2.5, -2];   // cqh: cada cartão um pouco acima ou abaixo do fio

/** "Sábado · 20h" → { dia: 'SÁB', hora: '20h' } */
function separa(quando) {
  const [dia = '', hora = ''] = String(quando).split('·').map((parte) => parte.trim());
  return { dia: dia.toLowerCase().replace(/^./, (letra) => letra.toUpperCase()), hora }; // por extenso, caixa de frase (ajuste de 22/11/2026)
}
const capitular = (texto) => texto.toLowerCase().replace(/^./, (letra) => letra.toUpperCase());

export default {
  id: 'carrossel-semana',
  tipo: 'carrossel',
  nome: 'Semana',
  origem: 'original',
  familia: 'carrossel de programação',
  usos: ['carrossel'],
  formatos: ['4:5', '1:1'],
  conteudo: {
    titulo: 'Esta semana',
    programa: PROGRAMA,
    horas: HORAS,
    fotos: [
      'materia-luz__limiar-de-luz',
      'plasma__macro-fluido-perlaceo',
      'silhuetas__silhuetas-contraluz',
      'arquitetura__rio-digital-arquitetura',
      'mata__botanica-iridescente',
    ],
    chamada: LIGACOES[1],               // Ingressos
    perfil: MARCA.perfil,
    lugar: MARCA.lugar,
    arraste: 'Arraste',
  },
  css: `
    background: #000;
    .c-trilho { --regua: 75cqh; }    /* altura do fio do tempo (tudo o que é da régua se mede daqui) */
    .c-lamina { background: #000; color: #fff; }
    .cabeca { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; top: 4.4cqh; height: 5.7cqw; display: flex; justify-content: space-between; align-items: center;
      font-family: var(--m-mono); font-size: 2.5cqw; line-height: 1; letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap; }
    .cabeca .m-logo { width: 27cqw; }
    .gigante { position: absolute; left: ${MARGEM}cqw; top: 11.5cqh; margin: 0; white-space: nowrap;
      font-family: var(--m-titulo); font-weight: 500; line-height: 0.78; letter-spacing: -0.045em; }
    .gigante.duas { line-height: 0.86; }
    .info { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; top: 38.5cqh; display: flex; flex-direction: column; align-items: flex-start; gap: 1.8cqh; }
    .indice { position: absolute; left: ${MARGEM}cqw; bottom: calc(100cqh - var(--regua) + 2.6cqh); }
    .titulo { margin: 0; font-family: var(--m-titulo); font-weight: 500; font-size: 7.2cqw; line-height: 0.98; letter-spacing: -0.03em; text-wrap: balance; }
    .leve { margin: 0; font-family: var(--m-titulo); font-weight: 300; font-size: 7.2cqw; line-height: 1.05; letter-spacing: -0.035em; }
    .mono { font-family: var(--m-mono); font-size: 2.6cqw; line-height: 1.2; letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap; }
    .fio { position: absolute; z-index: 2; top: var(--regua); height: 0.2cqw; background: #fff; }
    .tiques { position: absolute; z-index: 2; top: var(--regua); height: 1.2cqh; background-image: repeating-linear-gradient(90deg, #fff 0 0.2cqw, transparent 0.2cqw ${PASSO_DO_TIQUE}cqw); }
    .ponta { position: absolute; z-index: 2; top: var(--regua); width: 1.8cqw; aspect-ratio: 1; border-radius: 50%; background: #fff; transform: translate(-50%, -45%); }
    .marco { position: absolute; top: var(--regua); width: 0.2cqw; height: 2.4cqh; background: #fff; transform: translateX(-50%); }
    .rotulo { position: absolute; top: calc(var(--regua) + 3.4cqh); transform: translateX(-50%); text-transform: none; }
    .hora { position: absolute; bottom: calc(100cqh - var(--regua) + 2.2cqh); margin: 0; transform: translateX(-50%); white-space: nowrap;
      font-family: var(--m-titulo); font-weight: 300; font-size: 12.5cqw; line-height: 0.8; letter-spacing: -0.04em; }
    .marca { position: absolute; left: 50%; bottom: calc(100cqh - var(--regua) + 3cqh); width: 34cqw; transform: translateX(-50%); }
    .arraste { position: absolute; left: ${MARGEM}cqw; top: calc(var(--regua) + 3.4cqh); }
    .cartao { position: absolute; z-index: 3; overflow: hidden; border-radius: 2.6cqw; background: #111; }
    /* fio fino na borda: onde a foto é escura, o canto do cartão ainda se lê contra o preto */
    .cartao::after { content: ""; position: absolute; inset: 0; border-radius: inherit; border: 0.16cqw solid rgba(255,255,255,0.28); pointer-events: none; }
    @container (aspect-ratio > 0.9) {
      .c-trilho { --regua: 73cqh; }
      .gigante { top: 12cqh; }
      .info { top: 36cqh; gap: 1.4cqh; }
      .titulo, .leve { font-size: 5.6cqw; }
      .hora { font-size: 10cqw; }
      .marca { width: 26cqw; }
    }
    /* ajuste de 22/11/2026: sai a régua (fio, tiques, marcos, pontas e horas miúdas) e o fio dos cartões */
    .fio, .tiques, .ponta, .marco, .rotulo, .cartao::after { display: none; }
    .leve, .hora { font-weight: 500; }
    .gigante { line-height: 0.92; letter-spacing: -0.04em; }
  `,
  monta(palco, c, k) {
    const programa = [c.programa].flat().filter(Boolean);
    const fotos = [c.fotos].flat().filter(Boolean);
    const horas = [c.horas].flat().filter(Boolean);
    const n = programa.length + 2;
    const { trilho, laminas, tl } = k.carrossel(n);
    const ultima = n - 1;
    const cartao = k.quadrado ? { l: 34, a: 34 } : { l: 40, a: 29 };   // cqw de largura, cqh de altura
    const largura = (100 - 2 * MARGEM) * (k.L / 100);                  // px: a largura útil de uma lâmina

    // capa: o título em duas linhas gigantes, os dias da semana e o começo da régua
    const capa = k.el('h2.gigante.duas', { style: { fontSize: `${TAMANHO_DE_MEDIDA}px` } },
      ...String(c.titulo).split(/\s+/).flatMap((palavra, i) => (i ? [k.el('br'), palavra] : [palavra])));
    laminas[0].append(
      k.el('div.cabeca', {}, k.logo('linha', 'branco'), k.el('span', { texto: k.pagina(0, n) })),
      capa,
      k.el('span.arraste.mono', { texto: `${c.arraste} →` }),
    );
    // os dias da semana ficam em pé sobre a régua, onde as lâminas de data põem a hora
    laminas[0].append(k.el('p.leve.indice', { texto: programa.map((p) => capitular(separa(p.quando).dia.slice(0, 3))).join(' · ') }));

    // datas
    const dias = programa.map((item, i) => {
      const { dia, hora } = separa(item.quando);
      const lamina = laminas[i + 1];
      const gigante = k.el('h2.gigante', { texto: dia, style: { fontSize: `${TAMANHO_DE_MEDIDA}px` } });
      lamina.append(
        k.el('div.cabeca', {}, k.el('span', { texto: c.titulo }), k.el('span', { texto: k.pagina(i + 1, n) })),
        gigante,
        k.el('div.info', {}, k.el('h3.titulo', { texto: item.o_que }), k.el('span.mono', { texto: item.onde })),
      );
      // as horas da noite na régua; a do espetáculo vem grande, em pé sobre o seu tique
      const lista = horas.includes(hora) ? horas : [...horas, hora];
      const primeira = CENTRO_DAS_HORAS - ((lista.length - 1) * HORA_LARGURA) / 2;
      lista.forEach((h, j) => {
        const x = `${primeira + j * HORA_LARGURA}cqw`;
        lamina.append(
          k.el('div.marco', { style: { left: x } }),
          k.el('span.rotulo.mono', { texto: h, style: { left: x } }),
        );
        if (h === hora) lamina.append(k.el('p.hora', { texto: h, style: { left: x } }), k.el('div.ponta', { style: { left: x } }));
      });
      return gigante;
    });

    // fecho: a chamada no lugar do dia, o perfil no lugar do formato, o logo no lugar da hora
    const chamada = k.el('h2.gigante', { texto: c.chamada, style: { fontSize: `${TAMANHO_DE_MEDIDA}px` } });
    laminas[ultima].append(
      k.el('div.cabeca', {}, k.el('span', { texto: c.titulo }), k.el('span', { texto: k.pagina(ultima, n) })),
      chamada,
      k.el('div.info', {}, k.el('p.leve', { texto: c.perfil }), k.el('span.mono', { texto: c.lugar })),
      k.logo('empilhada', 'branco', { class: 'm-logo marca' }),
    );

    // as palavras gigantes cabem na largura: os dias numa medida só (a do mais largo); capa e fecho, cada um na sua.
    // Mede-se a largura de layout (offsetWidth), que não muda se o palco estiver escalado na galeria.
    const cabe = (els, alvo) => {
      const medida = Math.max(...els.map((el) => el.offsetWidth), 1);
      const tamanho = (TAMANHO_DE_MEDIDA * alvo) / medida;
      for (const el of els) el.style.fontSize = `${tamanho}px`;
    };
    cabe(dias, largura * (k.quadrado ? 0.5 : 0.64));
    cabe([capa], largura * (k.quadrado ? 0.62 : 0.97));
    cabe([chamada], largura * (k.quadrado ? 0.5 : 0.64));
    // a chamada do fecho assenta na mesma linha de base dos dias (na tira, as palavras gigantes ficam alinhadas)
    if (dias.length) {
      const baseDosDias = dias[0].offsetTop + dias[0].offsetHeight;
      chamada.style.top = `${((baseDosDias - chamada.offsetHeight) / k.A) * 100}cqh`;
    }

    // a régua do tempo: um fio só, da margem da capa à margem do fecho
    const inicio = MARGEM;
    const fim = ultima * 100 + 100 - MARGEM;
    const faixa = { left: `${inicio}cqw`, width: `${fim - inicio}cqw` };
    trilho.append(
      k.el('div.fio', { style: faixa }),
      k.el('div.tiques', { style: { ...faixa, backgroundPosition: `${(((CENTRO_DAS_HORAS - inicio) % PASSO_DO_TIQUE) + PASSO_DO_TIQUE) % PASSO_DO_TIQUE}cqw 0` } }),
      k.el('div.ponta', { style: { left: `${inicio}cqw` } }),
      k.el('div.ponta', { style: { left: `${fim}cqw` } }),
    );

    // um cartão de foto a cavalo de cada emenda, sobre o fio
    for (let e = 1; e < n; e += 1) {
      const foto = fotos[(e - 1) % Math.max(fotos.length, 1)];
      if (!foto) continue;
      const desvio = DESVIO_DOS_CARTOES[(e - 1) % DESVIO_DOS_CARTOES.length];
      trilho.append(k.el('div.cartao', {
        style: { left: `${e * 100 - cartao.l / 2}cqw`, width: `${cartao.l}cqw`, top: `calc(var(--regua) - ${cartao.a / 2 - desvio}cqh)`, height: `${cartao.a}cqh` },
      }, k.foto(foto)));
    }
    return tl;
  },
};
