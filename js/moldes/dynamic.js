// Mural: a câmera voa sobre um mural de imagens com legenda, de grupo em grupo, em chicotadas.
// A palavra fica fixa no meio e inverte as cores de tudo o que passa por baixo.
// Referência: savee-tile-dynamic (8 chicotadas em 11,4 s, expo.inOut, laço fechado).

const GRUPOS = [
  // posição do centro de cada parada no mural (em telas) e os cartões daquela parada
  { x: 0, y: 0, cartoes: [{ foto: 'sacralidade-4', l: 48, t: -2, w: 46, r: 0.8, rotulo: 'Subsolo' }, { foto: 'plasma__macro-fluido-perlaceo', l: 2, t: 74, w: 40, r: 1.25, rotulo: 'Luz' }] },
  { x: 0.2, y: 1.15, cartoes: [{ foto: 'materia-luz__limiar-de-luz', l: 4, t: 8, w: 52, r: 0.72, rotulo: 'Limiar' }, { foto: 'plasma__plasma-rocha-macro', l: 72, t: 2, w: 34, r: 1.3, rotulo: 'Rocha' }] },
  { x: 1.3, y: 1.4, cartoes: [{ foto: 'sacralidade-banco-1', l: 6, t: -4, w: 50, r: 0.75, rotulo: 'Escavação' }, { foto: 'granular__pointcloud-granular', l: 62, t: 72, w: 30, r: 1, rotulo: 'Matéria' }] },
  { x: 1.5, y: 0.3, cartoes: [{ foto: 'ineditismo-banco-1', l: 54, t: 2, w: 40, r: 0.8, rotulo: 'Palco' }, { foto: 'mata__botanica-iridescente', l: 0, t: 30, w: 30, r: 0.7, rotulo: 'Mata' }, { foto: 'plasma__materia-plasma-hero', l: 52, t: 80, w: 44, r: 1.6, rotulo: 'Plasma' }] },
  { x: 2.6, y: 0.1, cartoes: [{ foto: 'sacralidade-2', l: 28, t: 6, w: 48, r: 0.8, rotulo: 'Arcos' }, { foto: 'silhuetas__silhuetas-contraluz', l: -6, t: 76, w: 38, r: 1.5, rotulo: 'Plateia' }] },
  { x: 2.8, y: 1.2, cartoes: [{ foto: 'arquitetura__fita-digital-escadaria', l: 8, t: 4, w: 46, r: 0.75, rotulo: 'Travessia' }, { foto: 'sacralidade-1', l: 66, t: -2, w: 30, r: 0.8, rotulo: 'Pedra' }] },
  { x: 1.6, y: 2.5, cartoes: [{ foto: 'materia-luz__vigas-contra-rocha', l: 22, t: -2, w: 56, r: 1.5, rotulo: 'Rocha' }, { foto: 'comunhao-banco-2', l: 0, t: 72, w: 34, r: 0.8, rotulo: 'Presença' }, { foto: 'plasma__tubos-organicos-mata', l: 58, t: 76, w: 38, r: 1.4, rotulo: 'Criação' }] },
  { x: 0.4, y: 2.4, cartoes: [{ foto: 'plasma__ooh-plasma-borda', l: 56, t: 0, w: 38, r: 0.8, rotulo: 'Rua Itapeva' }, { foto: 'sacralidade-3', l: 30, t: 68, w: 34, r: 0.8, rotulo: 'Alvenaria' }, { foto: 'granular__subsolo-vagalumes', l: -4, t: 80, w: 30, r: 1.5, rotulo: 'Vagalumes' }] },
];

// instante de partida de cada chicotada, como no vídeo (picos em 0,75 / 2,21 / 3,63 / 4,92 / 6,33 / 7,88 / 9,17 / 10,83)
const PARTIDAS = [0.1, 1.56, 2.98, 4.27, 5.68, 7.23, 8.52, 10.18];
const DURACAO_DA_CHICOTADA = 1.3;
const DURACAO_DO_LACO = 11.4;

export default {
  id: 'dynamic',
  nome: 'Mural',
  origem: 'savee-tile-dynamic',
  familia: 'zoom e câmera',
  usos: ['ooh', 'midia-interna', 'post'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: { palavra: 'TÉRA', assinatura: 'TÉRA Bradesco' },
  css: `
    background: #0b0b0b;
    .mural { position: absolute; inset: 0; will-change: transform; }
    .parada { position: absolute; width: 100cqw; height: 100cqh; }
    .cartao { position: absolute; }
    .cartao .quadro { overflow: hidden; border-radius: 1.6cqmin; background: #151515; }
    .cartao figcaption { margin-top: 1.4cqmin; text-align: center; font-family: var(--m-mono); font-size: max(1.7cqw, 1.3cqh); letter-spacing: 0.05em; text-transform: uppercase; line-height: 1.5; }
    .cartao figcaption b { display: block; font-weight: 400; color: #fff; }
    .cartao figcaption i { display: block; font-style: normal; color: #cfcfcf; }
    .palavra { position: absolute; left: -1.5cqw; right: -1.5cqw; top: 50%; translate: 0 -50%; z-index: 5; text-align: center; white-space: nowrap;
      font-family: var(--m-titulo); font-weight: 500; font-size: 38cqw; letter-spacing: -0.05em; line-height: 0.8; color: #fff; mix-blend-mode: difference; }
    @container (aspect-ratio > 1.2) { .palavra { font-size: 30cqw; } }
    /* quando a palavra é o nome da casa, entra o desenho oficial, com respiro nas bordas */
    /* o logo oficial só existe em preto ou branco: aqui ele fica branco, sem inverter as cores do que passa por baixo */
    .palavra.marca { left: 9cqw; right: 9cqw; line-height: 0; mix-blend-mode: normal; }
    .palavra.marca .m-logo { width: 100%; height: auto; }
    @container (aspect-ratio > 1.2) { .palavra.marca { left: 24cqw; right: 24cqw; } }
  `,
  monta(palco, c, k) {
    const mural = k.el('div.mural');
    GRUPOS.forEach((grupo) => {
      const parada = k.el('div.parada', { style: { left: `${grupo.x * 100}cqw`, top: `${grupo.y * 100}cqh` } });
      grupo.cartoes.forEach((cartao) => {
        parada.append(k.el('figure.cartao', { style: { left: `${cartao.l}%`, top: `${cartao.t}%`, width: `${cartao.w}%` } },
          k.el('div.quadro', { style: { aspectRatio: String(cartao.r) } }, k.foto(cartao.foto)),
          k.el('figcaption', {}, k.el('b', { texto: cartao.rotulo }), k.el('i', { texto: c.assinatura }))));
      });
      mural.append(parada);
    });
    // a primeira parada repetida depois da última: o laço fecha sem salto
    const ehONomeDaCasa = /^t[ée]ra$/i.test(String(c.palavra).trim());
    const palavra = ehONomeDaCasa
      ? k.el('div.palavra.marca', {}, k.logo('marca', 'branco'))
      : k.el('div.palavra', { texto: c.palavra });
    palco.append(mural, palavra);

    const tl = k.tl();
    const destino = (i) => ({ x: -GRUPOS[i].x * k.L, y: -GRUPOS[i].y * k.A });
    k.gsap.set(mural, { ...destino(0), scale: 1, transformOrigin: '50% 50%' });
    PARTIDAS.forEach((partida, i) => {
      const proximo = (i + 1) % GRUPOS.length;
      const alvo = destino(proximo);
      // a origem do zoom acompanha a parada de chegada, para o cartão crescer a partir do centro da tela
      tl.to(mural, { x: alvo.x, y: alvo.y, duration: DURACAO_DA_CHICOTADA, ease: 'expo.inOut' }, partida);
      tl.fromTo(mural, { '--borrao': 0 }, { '--borrao': 1, duration: DURACAO_DA_CHICOTADA / 2, ease: 'power3.in', yoyo: true, repeat: 1 }, partida);
      tl.fromTo(mural.children[proximo], { scale: 0.93 }, { scale: 1.04, duration: 0.7, ease: 'power2.out', transformOrigin: '50% 50%', immediateRender: false }, partida + 0.5);
    });
    // respiro do logo: a legenda que entra na faixa do logo apaga aos poucos e volta quando sai dela
    const legendas = ehONomeDaCasa ? [...mural.querySelectorAll('figcaption')] : [];
    const RESPIRO = 0.035 * k.A;
    const cuidaDoRespiro = () => {
      if (!legendas.length) return;
      const faixa = palavra.getBoundingClientRect();
      legendas.forEach((legenda) => {
        const r = legenda.getBoundingClientRect();
        const foraNaHorizontal = r.right < faixa.left || r.left > faixa.right;
        const distancia = Math.max(faixa.top - r.bottom, r.top - faixa.bottom);
        const visivel = foraNaHorizontal ? 1 : Math.max(0, Math.min(1, distancia / RESPIRO));
        legenda.style.opacity = visivel.toFixed(2);
      });
    };
    tl.eventCallback('onUpdate', () => {
      const b = Number(k.gsap.getProperty(mural, '--borrao')) || 0;
      mural.style.filter = b > 0.02 ? `blur(${(b * 0.9).toFixed(2)}cqmin)` : 'none';
      cuidaDoRespiro();
    });
    // a primeira parada começa já aproximada, igual a como termina: o laço fecha sem salto
    tl.set(mural.children[0], { scale: 1.04 }, 0);
    tl.to({}, { duration: 0 }, DURACAO_DO_LACO);
    cuidaDoRespiro();
    return tl;
  },
};
