// Túnel de sinais: a tela de sinalização mostra um destino com uma seta grande; de tempos em tempos o sinal recua e
// vira a camada de um túnel de retângulos concêntricos, cada um uma foto do banco. A câmera atravessa as camadas em
// passos secos de 1/12 s (o túnel pulsa, quase sem direção), torce em espiral no meio e pousa no sinal seguinte, que
// cresce do centro até encher a tela. No terceiro túnel, reto e curto, as fotos piscam em tela cheia e o laço volta
// ao primeiro sinal.
// Referência: savee-tile-zoom (13,7 s; três túneis com pausas de 0,4–0,9 s no mesmo retrato). Aqui cada túnel pousa
// num sinal diferente e as pausas sobem para 1,3 s, para dar leitura de longe; dentro de cada túnel os tempos são os
// do vídeo.

import { MARCA, SINAIS } from '../conteudo.js';

const RAZAO = 0.75; // cada camada tem 0,75 do tamanho da de fora
const CAMADAS = 16; // quantas camadas ficam montadas de uma vez (a 16ª já tem 1 % do quadro)
const PAUSA = 1.3;
const RECUO = 0.12; // o sinal encolhe para 0,8 e vira camada
const FUNDO_DO_RECUO = Math.log(0.8) / Math.log(RAZAO);
const TUNEL = 4.08;
const PASSOS = 49; // 12 passos por segundo
const POUSO = 0.38;
const FUNDO_DO_POUSO = Math.log(0.5) / Math.log(RAZAO); // o sinal seguinte aparece com metade do quadro
const DISTANCIA = 52; // camadas entre um sinal e o seguinte
const TUNEL_CURTO = 1.8;
const PASSOS_CURTOS = 22;
const LAMPEJO = 1 / 12;
const LAMPEJOS = 7;
// torção em graus por camada (cada camada gira isso a mais que a de fora), nos instantes do vídeo contados do
// começo do túnel: sobe a partir de 0,7 s, troca de sentido no meio e desfaz até 3,16 s; o resto do túnel é reto
const TORCAO = [[0.7, 9, 0.5, 'power2.inOut'], [1.6, -10, 0.5, 'sine.inOut'], [2.3, 8, 0.45, 'sine.inOut'], [2.85, 0, 0.31, 'power2.in']];
const GIRO_DA_SETA = { '↑': 0, '→': 90, '↓': 180, '←': -90 };

export default {
  id: 'zoom',
  nome: 'Túnel de sinais',
  origem: 'savee-tile-zoom',
  familia: 'zoom e câmera',
  usos: ['sinalizacao', 'ooh'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    // um sinal por túnel (três): destino e seta, para ler de longe
    sinais: SINAIS.slice(0, 3).map((sinal) => ({ ...sinal })),
    lugar: MARCA.lugar,
    fotos: [
      'materia-luz__vigas-contra-rocha', 'silhuetas__silhuetas-contraluz', 'sacralidade-2', 'plasma__materia-plasma-hero',
      'materia-luz__patrimonio-cru', 'sacralidade-banco-1', 'arquitetura__casarao-ambar', 'plasma__ooh-plasma-borda',
    ],
  },
  css: `
    background: #000;
    .reserva { display: none; }
    .camada { position: absolute; inset: 0; overflow: hidden; border-radius: 2.4cqmin; transform-origin: 50% 50%;
      box-shadow: 0 0 2.5cqmin rgba(0, 0, 0, 0.55); }
    .sinal { position: absolute; inset: 0; background: #000; color: #fff; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 5cqmin; }
    .seta { position: relative; width: 34cqmin; height: 34cqmin; container-type: size; }
    .haste { position: absolute; left: 43cqw; width: 14cqw; top: 16cqh; bottom: 3cqh; background: currentColor; border-radius: 2cqw; }
    .ponta { position: absolute; left: 50cqw; top: 15cqh; width: 52cqw; height: 52cqh; border-top: 14cqw solid currentColor;
      border-left: 14cqw solid currentColor; border-radius: 2cqw 0 0 0; transform: translateX(-50%) rotate(45deg); transform-origin: 50% 50%; }
    .destino { font-size: 13cqmin; line-height: 0.9; }
    .interface { position: absolute; inset: 0; z-index: 100; pointer-events: none; color: #fff; font-size: 1.7cqmin; }
    .interface > * { position: absolute; white-space: nowrap; }
    .interface .m-logo { top: 3cqmin; left: 50%; height: 2.6cqmin; transform: translateX(-50%); }
    .interface .lugar { top: 3.4cqmin; right: 3.4cqmin; }
    .interface .rumo { bottom: 3.4cqmin; }
    .interface .rumo-0 { left: 3.4cqmin; }
    .interface .rumo-1 { left: 50%; transform: translateX(-50%); }
    .interface .rumo-2 { right: 3.4cqmin; }
  `,
  monta(palco, c, k) {
    const { gsap } = k;
    const fotos = [c.fotos].flat();
    const sinais = [c.sinais].flat().filter(Boolean).slice(0, 3);
    while (sinais.length < 3) sinais.push(sinais[sinais.length - 1] ?? { destino: '', seta: '↑' });
    const rotas = fotos.map((foto) => k.foto(foto).getAttribute('src'));

    // ---- camadas: um conjunto fixo que vai recebendo as camadas do túnel à medida que a câmera avança ----
    const ondeHaSinal = new Map(sinais.map((sinal, i) => [i * DISTANCIA, sinal]));
    const conteudoDa = (indice) => ondeHaSinal.get(indice) ?? ((indice % fotos.length) + fotos.length) % fotos.length;
    const camadas = Array.from({ length: CAMADAS }, () => {
      const seta = k.el('div.seta', {}, k.el('i.haste'), k.el('i.ponta'));
      const destino = k.el('span.m-titulo.destino');
      const sinal = k.el('div.sinal', {}, seta, destino);
      const img = k.foto(fotos[0]);
      return { no: k.el('div.camada', {}, img, sinal), img, sinal, seta, destino, indice: null, visivel: true };
    });
    const poeConteudo = (camada, indice) => {
      camada.indice = indice;
      const conteudo = conteudoDa(indice);
      const ehSinal = typeof conteudo === 'object';
      // '' herda da camada: um filho com 'visible' apareceria mesmo com a camada escondida
      camada.sinal.style.visibility = ehSinal ? '' : 'hidden';
      camada.img.style.visibility = ehSinal ? 'hidden' : '';
      if (ehSinal) {
        camada.destino.textContent = conteudo.destino ?? '';
        camada.seta.style.transform = `rotate(${GIRO_DA_SETA[conteudo.seta] ?? 0}deg)`;
      } else if (camada.img.getAttribute('src') !== rotas[conteudo]) {
        camada.img.setAttribute('src', rotas[conteudo]);
      }
    };

    // ---- interface miúda por cima: logo, lugar e os três rumos da casa ----
    const interfaceDaTela = k.el('div.interface.m-mono', {},
      k.logo('marca', 'branco'),
      k.el('span.lugar', { texto: c.lugar ?? '' }),
      sinais.map((sinal, i) => k.el(`span.rumo.rumo-${i}`, { texto: `${sinal.destino} ${sinal.seta}` })));
    // as fotos já carregadas desde o início (a troca de imagem de cada camada fica instantânea)
    const reserva = k.el('div.reserva', {}, fotos.map((foto) => k.foto(foto)));
    palco.append(reserva, ...camadas.map((camada) => camada.no), interfaceDaTela);

    // ---- desenho: z é a profundidade da câmera em camadas; nada mais fundo que `limite` aparece ----
    const estado = { z: 0, limite: 0, torcao: 0 };
    const desenha = () => {
      const base = Math.floor(estado.z + 1e-9);
      for (let j = 0; j < CAMADAS; j += 1) {
        const indice = base + j;
        const camada = camadas[((indice % CAMADAS) + CAMADAS) % CAMADAS];
        const profundidade = indice - estado.z;
        const visivel = indice <= estado.limite + 1e-6 && RAZAO ** profundidade > 0.012;
        if (visivel !== camada.visivel) { camada.visivel = visivel; camada.no.style.visibility = visivel ? 'visible' : 'hidden'; }
        if (!visivel) continue;
        if (camada.indice !== indice) poeConteudo(camada, indice);
        camada.no.style.zIndex = String(j + 1);
        camada.no.style.transform = `scale(${(RAZAO ** profundidade).toFixed(5)}) rotate(${(estado.torcao * profundidade).toFixed(3)}deg)`;
      }
    };
    gsap.set(estado, { z: 0, limite: 0, torcao: 0 });
    desenha();

    // ---- linha do tempo: pausa no sinal, recuo, túnel em degraus com torção, pouso no sinal seguinte ----
    const tl = k.tl();
    tl.eventCallback('onUpdate', desenha);
    // a cada volta do laço a câmera recomeça no primeiro sinal
    tl.set(estado, { z: 0, limite: 0, torcao: 0 }, 0);
    let t = 0;
    // o sinal encolhe e vira a camada de fora do túnel; dali em diante aparece tudo até o destino seguinte
    const recua = (sinal, destino) => {
      t += PAUSA;
      tl.fromTo(estado, { z: sinal }, { z: sinal - FUNDO_DO_RECUO, duration: RECUO, ease: 'power2.in', immediateRender: false }, t);
      t += RECUO;
      tl.set(estado, { limite: destino }, t);
    };
    for (let s = 0; s < 2; s += 1) {
      const sinal = s * DISTANCIA;
      const proximo = sinal + DISTANCIA;
      recua(sinal, proximo);
      tl.fromTo(estado, { z: sinal - FUNDO_DO_RECUO }, { z: proximo - FUNDO_DO_POUSO, duration: TUNEL, ease: `steps(${PASSOS})`, immediateRender: false }, t);
      TORCAO.forEach(([quando, valor, dur, ease]) => tl.to(estado, { torcao: valor, duration: dur, ease }, t + quando));
      t += TUNEL;
      tl.fromTo(estado, { z: proximo - FUNDO_DO_POUSO }, { z: proximo, duration: POUSO, ease: 'power2.out', immediateRender: false }, t);
      t += POUSO;
    }
    // terceiro túnel: reto e curto; pousa numa foto e as fotos piscam em tela cheia, um quadro de 1/12 s cada
    const terceiro = 2 * DISTANCIA;
    const pouso = terceiro + PASSOS_CURTOS;
    recua(terceiro, pouso);
    tl.fromTo(estado, { z: terceiro - FUNDO_DO_RECUO }, { z: pouso, duration: TUNEL_CURTO, ease: `steps(${PASSOS_CURTOS})`, immediateRender: false }, t);
    t += TUNEL_CURTO;
    for (let i = 0; i < LAMPEJOS; i += 1) tl.set(estado, { z: pouso + i, limite: pouso + i }, t + i * LAMPEJO);
    tl.to({}, { duration: 0 }, t + LAMPEJOS * LAMPEJO);
    return tl;
  },
};
