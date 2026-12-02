// Ficha técnica: fotos em tela cheia trocando por corte seco num compasso fixo (0,375 s), sob uma moldura
// parada de rótulos miúdos em letra mono. Cada corte assenta a foto com um encolhimento quase invisível.
// Referência: savee-tile-showcase-04 (6 fotos em 2,25 s; aqui 16 fotos no mesmo compasso = laço de 6 s).

import { MARCA, PROGRAMA } from '../conteudo.js';

const COMPASSO = 0.375;        // 9 quadros a 24 qps por foto
const PRIMEIRO_CORTE = 0.08;   // no vídeo o primeiro corte vem 2 quadros depois do início
const ASSENTA = { de: 1.02, duracao: 0.17 };

export default {
  id: 'showcase-04',
  nome: 'Ficha técnica',
  origem: 'savee-tile-showcase-04',
  familia: 'outro',
  usos: ['story', 'post'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: {
    fotos: [
      'sacralidade-1', 'plasma__macro-fluido-perlaceo', 'sacralidade-2', 'materia-luz__limiar-de-luz',
      'sacralidade-5', 'plasma__plasma-rocha-macro', 'ineditismo-banco-1', 'materia-luz__vao-das-portas',
      'sacralidade-banco-1', 'mata__botanica-iridescente', 'comunhao-banco-2', 'arquitetura__fita-digital-escadaria',
      'sacralidade-3', 'silhuetas__silhuetas-contraluz', 'ineditismo-banco-2', 'plasma__materia-plasma-hero',
    ],
    topo: [MARCA.nome, MARCA.conceito, MARCA.perfil],
    lista: { titulo: `Programação (${PROGRAMA.length})`, itens: PROGRAMA.map((p) => `${p.quando} · ${p.o_que}`) },
    lado: MARCA.lugar,
    rodape: { titulo: 'Endereço', itens: [MARCA.endereco, MARCA.cidade] },
  },
  css: `
    background: #000;
    .foto { position: absolute; inset: 0; visibility: hidden; }
    .foto.vista { visibility: visible; }
    /* sem mix-blend difference: sobre as fotos de cinza médio ele deixava os rótulos cinza e ilegíveis; branco com sombra curta */
    .moldura { position: absolute; inset: 0; z-index: 5; pointer-events: none; color: #fff;
      text-shadow: 0 0 0.15em rgba(0,0,0,0.7), 0 0 0.6em rgba(0,0,0,0.5);
      font-family: var(--m-mono); font-size: max(1.75cqw, 1.3cqh); letter-spacing: 0.05em; text-transform: uppercase; line-height: 1.45; }
    .moldura > * { position: absolute; white-space: nowrap; }
    .t0 { top: 3cqmin; left: 3.4cqmin; }
    .t1 { top: 3cqmin; left: 35%; }
    .t2 { top: 3cqmin; right: 3.4cqmin; }
    .lista { top: 50%; left: 3.4cqmin; }
    .lado { top: 50%; right: 3.4cqmin; }
    .rodape { bottom: 3cqmin; left: 3.4cqmin; }
    .moldura .m-logo { bottom: 3cqmin; right: 3.4cqmin; height: max(2.4cqw, 1.8cqh); }
    .moldura b { display: block; font-weight: 400; margin-bottom: 0.6em; }
    .moldura i { display: block; font-style: normal; }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat().map((nome) => k.foto(nome, { class: 'foto' }));
    const bloco = (classe, { titulo, itens }) => k.el(`div.${classe}`, {}, k.el('b', { texto: titulo }), itens.map((t) => k.el('i', { texto: t })));
    const moldura = k.el('div.moldura', {},
      c.topo.map((t, i) => k.el(`span.t${i}`, { texto: t })),
      bloco('lista', c.lista),
      k.el('span.lado', { texto: c.lado }),
      bloco('rodape', c.rodape),
      k.logo('linha', 'branco'));   // a assinatura TÉRA Bradesco é o logotipo oficial, nunca texto
    palco.append(...fotos, moldura);

    const total = fotos.length;
    const duracao = total * COMPASSO;
    const freada = k.gsap.parseEase('power2.out');
    // relógio do laço: tudo (qual foto, o assentamento) sai dele, então arrastar o tempo dá sempre o mesmo quadro
    const relogio = { t: 0 };
    let vista = 0;
    const atualiza = () => {
      const t = relogio.t;
      // cortes desde o início do laço; antes do primeiro corte ainda vale o último corte do laço anterior
      const n = Math.floor((t - PRIMEIRO_CORTE) / COMPASSO + 1e-6);
      const i = (((n + 1) % total) + total) % total;
      const desdeOCorte = t - (PRIMEIRO_CORTE + n * COMPASSO);
      if (i !== vista) {
        fotos[vista].classList.remove('vista');
        fotos[i].classList.add('vista');
        vista = i;
      }
      const assentou = freada(Math.min(1, Math.max(0, desdeOCorte / ASSENTA.duracao)));
      k.gsap.set(fotos[i], { scale: ASSENTA.de + (1 - ASSENTA.de) * assentou });
    };
    k.gsap.set(fotos, { scale: 1, transformOrigin: '50% 50%' });
    fotos[0].classList.add('vista');
    atualiza();

    const tl = k.tl();
    tl.fromTo(relogio, { t: 0 }, { t: duracao, duration: duracao, ease: 'none', immediateRender: false }, 0);
    tl.eventCallback('onUpdate', atualiza);
    tl.to({}, { duration: 0 }, duracao);
    return tl;
  },
};
