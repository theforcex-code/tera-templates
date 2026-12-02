// Carrossel Panorama: uma foto larga da sala de verdade atravessa as lâminas de frase dentro de UMA janela de
// cantos arredondados. A janela começa na capa e termina na última lâmina de frase; cada lâmina mostra um trecho
// da mesma foto, e a janela cortada na emenda é o que puxa o dedo. Sobre a foto (escurecida no alto), uma frase
// curta por lâmina; fora dela, rótulos miúdos em mono. O fecho fecha a faixa dentro da lâmina, com a outra foto
// da sala, e assina com o logo.
// Original TÉRA (sem vídeo de referência).

import { FRASES, LIGACOES, MARCA, PALAVRAS, arquivoDaFoto } from '../conteudo.js';

const MARGEM = 7;     // cqw: respiro lateral de cada lâmina
const RECUO = 5;      // cqw: a frase fica recuada da borda da janela
// onde a faixa corta a foto na altura: a foto é bem mais alta que a janela; aqui ficam o pilar e as escadas subindo
const FOCO_DA_FOTO = '50% 36%';
// grão de película por cima da foto ampliada (ruído cinza em SVG, parado): a ampliação vira textura e não borrão
const GRAO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0.6 0.6 0.6 0 -0.4 0.6 0.6 0.6 0 -0.4 0.6 0.6 0.6 0 -0.4 0 0 0 0 1'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E")`;
// palavra de uma ou duas letras não fica sozinha no fim da linha ("No subsolo, o / extraordinário")
const amarra = (texto) => String(texto).replace(/(^|\s)(\S{1,2})\s+/g, '$1$2 ');

export default {
  id: 'carrossel-panorama',
  tipo: 'carrossel',
  nome: 'Panorama',
  origem: 'original',
  familia: 'carrossel de foto larga',
  usos: ['carrossel'],
  formatos: ['4:5', '1:1'],
  conteudo: {
    sobre: LIGACOES[2],                 // A sala
    foto: 'splat__sala-larga',            // a foto larga, contínua, de lâmina em lâmina
    fotoDoFecho: 'sala__pilares-cor',
    frases: [FRASES[6], FRASES[2], FRASES[5], FRASES[1]],
    rotulos: [MARCA.lugar, PALAVRAS[8], PALAVRAS[11], MARCA.cidade],
    endereco: MARCA.endereco,
    lugar: MARCA.lugar,
    perfil: MARCA.perfil,
    arraste: 'Arraste',
  },
  css: `
    background: #000;
    .c-lamina { background: #000; color: #fff; }
    .cabeca, .rodape { position: absolute; left: ${MARGEM}cqw; right: ${MARGEM}cqw; display: flex; justify-content: space-between; align-items: center;
      font-family: var(--m-mono); font-size: 2.5cqw; line-height: 1; letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap; }
    .cabeca { top: 4.4cqh; height: 5.7cqw; }
    .rodape { bottom: 4.4cqh; }
    .cabeca .m-logo { width: 27cqw; }
    .janela, .quadro { position: absolute; top: 13cqh; bottom: 13cqh; border-radius: 3cqw; overflow: hidden; background: #111; }
    .janela { z-index: 2; }
    .quadro { left: ${MARGEM}cqw; right: ${MARGEM}cqw; }
    .foto { position: absolute; inset: 0; filter: contrast(1.14) brightness(0.86); }
    .janela .foto { object-position: ${FOCO_DA_FOTO}; }
    .quadro .foto { object-position: 50% 50%; }
    .veu, .grao { position: absolute; inset: 0; pointer-events: none; }
    .janela .veu { background: linear-gradient(180deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.5) 30%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.28) 100%); }
    .quadro .veu { background: linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), linear-gradient(180deg, rgba(0,0,0,0.6), rgba(0,0,0,0) 36%); }
    .grao { background-image: ${GRAO}; background-size: 22cqw; mix-blend-mode: overlay; opacity: 0.5; }
    /* fio fino na borda da janela: onde a foto escurece, o canto arredondado continua a se ler contra o preto */
    .janela::after, .quadro::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
      border: 0.16cqw solid rgba(255,255,255,0.3); }
    .frase { position: absolute; z-index: 3; left: ${MARGEM + RECUO}cqw; right: ${MARGEM + RECUO}cqw; top: 17.5cqh; margin: 0;
      font-family: var(--m-titulo); font-weight: 300; font-size: 8.4cqw; line-height: 1.03; letter-spacing: -0.035em; text-wrap: balance; }
    .quadro .m-logo { position: absolute; left: 50%; top: 56%; width: 44cqw; transform: translate(-50%, -50%); }
    @container (aspect-ratio > 0.9) {
      .cabeca { top: 4cqh; }
      .rodape { bottom: 4cqh; }
      .janela, .quadro { top: 14.5cqh; bottom: 14.5cqh; }
      .frase { top: 19.5cqh; font-size: 7cqw; }
      .quadro .m-logo { width: 34cqw; }
    }
  `,
  monta(palco, c, k) {
    const frases = [c.frases].flat().filter(Boolean);
    const rotulos = [c.rotulos].flat();
    const n = frases.length + 1;
    const { trilho, laminas, tl } = k.carrossel(n);

    frases.forEach((frase, i) => {
      const alto = i === 0 ? k.logo('linha', 'branco') : k.el('span', { texto: c.sobre });
      const baixo = i === 0 ? `${c.arraste} →` : '→';
      laminas[i].append(
        k.el('div.cabeca', {}, alto, k.el('span', { texto: k.pagina(i, n) })),
        k.el('p.frase', { texto: amarra(frase) }),
        k.el('div.rodape', {}, k.el('span', { texto: rotulos[i] ?? '' }), k.el('span', { texto: baixo })),
      );
    });

    // o fecho: a mesma faixa, agora fechada dentro da lâmina, com a outra foto da sala e o logo sobre ela escurecida
    const ultima = laminas[n - 1];
    ultima.append(
      k.el('div.cabeca', {}, k.el('span', { texto: c.sobre }), k.el('span', { texto: k.pagina(n - 1, n) })),
      k.el('div.quadro', {}, k.foto(c.fotoDoFecho, { class: 'foto' }), k.el('div.veu'), k.el('div.grao'), k.logo('empilhada', 'branco')),
      k.el('p.frase', { texto: amarra(c.endereco) }),
      k.el('div.rodape', {}, k.el('span', { texto: c.lugar }), k.el('span', { texto: c.perfil })),
    );

    // a janela atravessa as emendas: vai da margem da capa até a margem da última lâmina de frase.
    // A foto vem no tamanho grande, porque é ampliada várias vezes (object-fit: cover, sem esticar).
    const janela = k.el('div.janela', { style: { left: `${MARGEM}cqw`, width: `${frases.length * 100 - 2 * MARGEM}cqw` } },
      k.foto(c.foto, { src: `midia/g/${arquivoDaFoto(c.foto)}.webp`, class: 'foto' }), k.el('div.veu'), k.el('div.grao'));
    trilho.append(janela);
    return tl;
  },
};
