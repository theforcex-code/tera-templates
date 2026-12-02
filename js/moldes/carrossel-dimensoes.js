// Carrossel Seis dimensões: capa, uma lâmina por característica dos espetáculos multidimensionais e o fecho.
// Metade de cima é tipografia (numeral, nome ajustado à largura, descrição); metade de baixo é uma fita contínua de
// cartões de foto que atravessa todas as emendas. O passo dos cartões não é 100cqw, então cada lâmina corta a fita
// num ponto diferente. A fita começa no preto e branco (matéria) e termina na cor (luz).
// Original TÉRA (sem vídeo de referência).

import { MARCA } from '../conteudo.js';

const MARGEM = 7;                 // cqw: respiro lateral de cada lâmina
const VAO = 2.5;                  // cqw: espaço entre dois cartões da fita
const TAMANHO_DE_MEDIDA = 100;    // px: tamanho em que o nome é medido antes de ganhar o tamanho final
const NOME_MAXIMO = 12.5;         // cqw: o nome não passa disto, por curto que seja
const NOME_UMA_LINHA = 8.4;       // cqw: abaixo disto, um nome de várias palavras vai para duas linhas
const LIGA = /^(d[aeo]s?|e|em|n[ao]s?|à|ao)\s/i; // palavrinhas que começam bem uma segunda linha

/** Onde a fita termina para que nenhuma emenda caia num vão nem corte só uma lasca de cartão. */
function fimDaFita(n, cartoes) {
  let melhor = { fim: n * 100 - MARGEM, sobra: -Infinity };
  for (let fim = n * 100 - MARGEM; fim >= (n - 1) * 100 + 30; fim -= 0.5) {
    const largura = (fim - MARGEM - (cartoes - 1) * VAO) / cartoes;
    const passo = largura + VAO;
    let sobra = Infinity;
    for (let emenda = 1; emenda < n && emenda * 100 < fim; emenda += 1) {
      const dentro = (emenda * 100 - MARGEM) % passo;
      sobra = Math.min(sobra, dentro > largura ? -1 : Math.min(dentro, largura - dentro));
    }
    if (sobra > melhor.sobra + 0.5) melhor = { fim, sobra };
  }
  return melhor.fim;
}

export default {
  id: 'carrossel-dimensoes',
  tipo: 'carrossel',
  nome: 'Seis dimensões',
  origem: 'original',
  familia: 'carrossel de lista',
  usos: ['carrossel'],
  formatos: ['4:5', '1:1'],
  conteudo: {
    sobre: 'Seis características',
    titulo: 'Espetáculos multidimensionais',
    dimensoes: [
      { nome: 'Multilinguagem', texto: 'Música, performance, audiovisual, instalação, dança, gastronomia, moda, ciência e tecnologia podem coexistir.' },
      { nome: 'Multissensorialidade', texto: 'Visão, som, luz, matéria, temperatura, espacialidade e movimento.' },
      { nome: 'Multiperspectiva', texto: 'Não existe um único ponto de vista; cada pessoa constrói a própria experiência.' },
      { nome: 'Múltiplos estados do espaço', texto: 'A sala muda de configuração, comportamento e escala a cada projeto.' },
      { nome: 'Participação ativa', texto: 'O público deixa de ser espectador e passa a integrar a experiência.' },
      { nome: 'Tempo expandido', texto: 'O espetáculo pode começar antes da apresentação e continuar depois dela, física ou digitalmente.' },
    ],
    // a fita, da esquerda para a direita: primeiro a matéria (preto e branco), depois a luz (cor)
    fotos: [
      'sala__escada-rolante', 'sacralidade-banco-1', 'sala__pilares', 'sacralidade-5', 'ineditismo-banco-1',
      'materia-luz__vigas-contra-rocha', 'plasma__plasma-rocha-macro', 'materia-luz__limiar-de-luz',
      'silhuetas__silhuetas-contraluz', 'arquitetura__rio-digital-arquitetura', 'plasma__macro-fluido-perlaceo',
    ],
    assinatura: MARCA.conceito,
    perfil: MARCA.perfil,
    arraste: 'Arraste',
  },
  css: `
    background: #000;
    .c-lamina { background: #000; color: #fff; }
    .cabeca { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; top: 5cqh; display: flex; justify-content: space-between; align-items: center;
      font-family: var(--m-mono); font-size: 2.5cqw; letter-spacing: 0.08em; text-transform: uppercase; }
    .cabeca .m-logo { width: 27cqw; }
    .rodape { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; bottom: 4.6cqh; display: flex; justify-content: space-between; align-items: baseline;
      font-family: var(--m-mono); font-size: 2.5cqw; letter-spacing: 0.08em; text-transform: uppercase; }

    .topo { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; top: 11cqh; display: grid; grid-template-columns: 40cqw 1fr; align-items: start; }
    .numeral { margin: 0; font-family: var(--m-titulo); font-weight: 300; font-size: 30cqw; line-height: 0.74; letter-spacing: -0.06em; margin-left: -0.06em; }
    .texto { margin: 0; padding-top: 0.6cqh; font-family: var(--m-titulo); font-weight: 300; font-size: 3.8cqw; line-height: 1.2; letter-spacing: -0.01em; text-wrap: pretty; }
    .nome { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; bottom: 50cqh; margin: 0;
      font-family: var(--m-titulo); font-weight: 300; line-height: 0.96; letter-spacing: -0.045em; }
    .nome span { display: block; width: max-content; white-space: nowrap; }

    .capa { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; bottom: 50cqh; display: grid; gap: 4cqh; }
    .titulo { margin: 0; font-family: var(--m-titulo); font-weight: 300; line-height: 0.96; letter-spacing: -0.045em; }
    .titulo span { display: block; width: max-content; white-space: nowrap; }
    .sobre { font-family: var(--m-mono); font-size: 2.5cqw; letter-spacing: 0.08em; text-transform: uppercase; }

    .fecho { position: absolute; left: ${MARGEM}cqw; top: 11cqh; }
    .fecho .m-logo { width: 40cqw; }

    .cartao { position: absolute; z-index: 2; top: 55cqh; height: 35cqh; overflow: hidden; border-radius: 2.6cqw; background: #111; }

    @container (aspect-ratio > 0.9) {
      .topo { top: 10cqh; grid-template-columns: 34cqw 1fr; }
      .numeral { font-size: 27cqw; }
      .texto { font-size: 3.4cqw; line-height: 1.16; }
      .nome, .capa { bottom: 49cqh; }
      .capa { gap: 3cqh; }
      .cartao { top: 56cqh; height: 32cqh; border-radius: 2.2cqw; }
      .fecho { top: 10cqh; }
      .fecho .m-logo { width: 30cqw; }
    }
  `,
  monta(palco, c, k) {
    const dimensoes = [c.dimensoes].flat();
    const fotos = [c.fotos].flat();
    const n = dimensoes.length + 2;
    // oito lâminas: a parada encurta um pouco para o laço não passar de ~18 s
    const { trilho, laminas, tl } = k.carrossel(n, { parada: n > 7 ? 1.55 : 1.7 });
    const rodape = (i, direita) => k.el('div.rodape', {}, k.el('span', { texto: k.pagina(i, n) }), k.el('span', { texto: direita }));
    const largura = ((100 - 2 * MARGEM) * k.L) / 100;
    const maximo = (NOME_MAXIMO * k.L) / 100;
    const umaLinha = (NOME_UMA_LINHA * k.L) / 100;

    // um nome ocupa a largura da lâmina: mede as quebras possíveis (uma linha, ou duas onde houver espaço) e fica
    // com a de uma linha se ela não ficar miúda; senão, com a que deixar a letra maior. O nome cresce de baixo
    // para cima (preso logo acima da fita) e não pode subir além de `teto` (px desde o alto da lâmina).
    const ajusta = (no, texto, lamina, teto) => {
      const palavras = String(texto).split(/\s+/);
      const quebras = [[palavras.join(' ')]];
      for (let i = 1; i < palavras.length; i += 1) quebras.push([palavras.slice(0, i).join(' '), palavras.slice(i).join(' ')]);
      no.style.fontSize = `${TAMANHO_DE_MEDIDA}px`;
      const chao = no.getBoundingClientRect().bottom - lamina.getBoundingClientRect().top;
      const altura = Math.max(chao - teto, 1);
      const medidas = quebras.map((linhas) => {
        no.replaceChildren(...linhas.map((l) => k.el('span', { texto: l })));
        const maior = Math.max(...[...no.children].map((s) => s.getBoundingClientRect().width), 1);
        const alto = no.getBoundingClientRect().height || TAMANHO_DE_MEDIDA;
        return { linhas, tamanho: Math.min(maximo, (TAMANHO_DE_MEDIDA * largura) / maior, (TAMANHO_DE_MEDIDA * altura) / alto) };
      });
      // quebrar antes de "do", "da", "de"… lê melhor ("Múltiplos estados / do espaço"): ganha um pouco de vantagem
      const nota = (m) => m.tamanho * (m.linhas.length > 1 && LIGA.test(m.linhas[1]) ? 1.08 : 1);
      const escolhida = medidas[0].tamanho >= umaLinha ? medidas[0] : medidas.reduce((a, b) => (nota(b) > nota(a) + 0.5 ? b : a));
      no.replaceChildren(...escolhida.linhas.map((l) => k.el('span', { texto: l })));
      no.style.fontSize = `${escolhida.tamanho}px`;
    };

    const folga = 0.035 * k.A;
    const fundoDe = (no, lamina) => no.getBoundingClientRect().bottom - lamina.getBoundingClientRect().top;

    // capa
    const titulo = k.el('h2.titulo');
    const cabecaDaCapa = k.el('div.cabeca', {}, k.logo('linha', 'branco'));
    laminas[0].append(cabecaDaCapa, k.el('div.capa', {}, k.el('span.sobre', { texto: c.sobre }), titulo), rodape(0, `${c.arraste} →`));
    ajusta(titulo, c.titulo, laminas[0], fundoDe(cabecaDaCapa, laminas[0]) + 0.12 * k.A);

    // uma lâmina por característica
    dimensoes.forEach((d, i) => {
      const lamina = laminas[i + 1];
      const nome = k.el('h3.nome');
      const topo = k.el('div.topo', {}, k.el('p.numeral', { texto: String(i + 1).padStart(2, '0') }), k.el('p.texto', { texto: d.texto }));
      lamina.append(
        k.el('div.cabeca', {}, k.el('span', { texto: c.sobre }), k.el('span', { texto: `${String(i + 1).padStart(2, '0')} / ${String(dimensoes.length).padStart(2, '0')}` })),
        topo, nome, rodape(i + 1, '→'));
      ajusta(nome, d.nome, lamina, fundoDe(topo, lamina) + folga);
    });

    // fecho: o logo no alto e o conceito no lugar do nome, logo acima de onde a fita acaba na luz
    const ultima = laminas[n - 1];
    const fecho = k.el('div.fecho', {}, k.logo('empilhada', 'branco'));
    const conceito = k.el('h3.nome');
    ultima.append(fecho, conceito, rodape(n - 1, c.perfil));
    ajusta(conceito, c.assinatura, ultima, fundoDe(fecho, ultima) + folga);

    // a fita de cartões, no trilho: da margem da capa até onde as emendas cortem bem todos os cartões
    if (fotos.length) {
      const fim = fimDaFita(n, fotos.length);
      const larguraDoCartao = (fim - MARGEM - (fotos.length - 1) * VAO) / fotos.length;
      trilho.append(...fotos.map((foto, i) => k.el('figure.cartao', {
        style: { left: `${MARGEM + i * (larguraDoCartao + VAO)}cqw`, width: `${larguraDoCartao}cqw` },
      }, k.foto(foto))));
    }
    return tl;
  },
};
