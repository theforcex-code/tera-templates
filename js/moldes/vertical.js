// Tambor: a tela de um aplicativo da TÉRA com uma coluna de seções no centro. A seção da vez é um cartão grande;
// as vizinhas aparecem em cima e embaixo como tiras finas, cada vez mais estreitas (silhueta de tambor). A cada
// 0,667 s a coluna salta uma posição num corte seco, o cartão novo se alarga com uma pancada e a luz de fundo
// troca para a da foto da vez (no vídeo é a cor chapada da imagem; aqui é a própria foto, apagada, sobre o preto).
// Referência: savee-tile-vertical (4,63 s, sete saltos; aqui duas voltas do tambor para o laço passar de 6 s).

import { LIGACOES, MARCA } from '../conteudo.js';

const PRIMEIRO_SALTO = 1 / 3;
const BATIDA = 2 / 3; // 16 quadros a 24 q/s
const VOLTAS = 2;
const TIRAS_POR_LADO = 3;
const LARGURAS_DAS_TIRAS = [0.34, 0.28, 0.22]; // fração do lado menor, da mais perto à mais longe do centro
const ALTURA_DA_TIRA = 0.05;
const CENTRAL = { largura: 0.4, altura: 0.44, centroY: 0.49 };
const LUZ_DE_FUNDO = 0.22;

export default {
  id: 'vertical',
  nome: 'Tambor',
  origem: 'savee-tile-vertical',
  familia: 'carrossel',
  usos: ['interface', 'slideshow'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    // uma seção do site por foto; a barra de baixo imita a de um aplicativo
    secoes: [...LIGACOES],
    topo: [MARCA.conceito, MARCA.perfil],
    // a barra abre com o logo oficial (não vai o nome digitado), seguido do endereço e de um botão
    barra: [MARCA.endereco, LIGACOES[1]],
    fotos: [
      'plasma__materia-plasma-hero', 'sacralidade-2', 'materia-luz__limiar-de-luz', 'mata__botanica-iridescente',
      'sacralidade-banco-1', 'plasma__plasma-rocha-macro', 'arquitetura__casarao-ambar',
    ],
  },
  css: `
    background: #000;
    .fundo { position: absolute; inset: 0; }
    .fundo img { position: absolute; inset: 0; transform: scale(1.15); }
    .item { position: absolute; overflow: hidden; border-radius: 1.4cqmin; background: #111; transform-origin: 50% 50%; }
    .item .nome { position: absolute; left: 2.4cqmin; bottom: 2cqmin; font-size: 4.6cqmin; line-height: 1; color: #fff; }
    .item .indice { position: absolute; left: 2.4cqmin; top: 2cqmin; font-size: 1.7cqmin; color: #fff; }
    .topo, .barra { position: absolute; left: 3cqmin; right: 3cqmin; z-index: 20; color: #fff; font-size: 1.7cqmin; }
    .topo { top: 2.4cqmin; height: 2cqmin; }
    .topo span { position: absolute; top: 0; }
    .topo .t-0 { left: 50%; transform: translateX(-50%); }
    .topo .t-1 { right: 0; }
    .barra { bottom: 2.4cqmin; display: flex; align-items: center; gap: 1cqmin; }
    .barra .m-logo { height: 2.6cqmin; margin-right: 2.4cqmin; }
    /* ajuste de 22/11/2026: botão de linha é sempre arredondado (a regra geral zera os cantos; o botão é a exceção) */
    .barra span { border: 0.22cqmin solid #fff; border-radius: 99cqmin !important; padding: 0.9cqmin 1.6cqmin; white-space: nowrap; }
    .barra .b-0 { flex: 1; text-align: center; }
  `,
  monta(palco, c, k) {
    const { gsap } = k;
    const fotos = [c.fotos].flat();
    const secoes = [c.secoes].flat();
    const n = fotos.length;
    // em tela alta o tambor cresce um pouco para não sumir no meio
    const u = Math.min(k.L, k.A) * (k.razao < 0.7 ? 1.15 : 1);
    const pctX = (v) => `${(v / k.L) * 100}%`;
    const pctY = (v) => `${(v / k.A) * 100}%`;

    // ---- geometria de cada posição do tambor (d = distância até o centro, de -3 a 3) ----
    const larguraC = CENTRAL.largura * u;
    const alturaC = CENTRAL.altura * u;
    const topoC = CENTRAL.centroY * k.A - alturaC / 2;
    const alturaTira = ALTURA_DA_TIRA * u;
    const lugar = (d) => {
      const longe = Math.abs(d);
      if (longe === 0) return { left: pctX((k.L - larguraC) / 2), top: pctY(topoC), width: pctX(larguraC), height: pctY(alturaC), zIndex: 10, autoAlpha: 1, borderRadius: '2cqmin' };
      if (longe > TIRAS_POR_LADO) return { autoAlpha: 0 };
      const largura = LARGURAS_DAS_TIRAS[longe - 1] * u;
      const top = d < 0 ? topoC - longe * alturaTira : topoC + alturaC + (longe - 1) * alturaTira;
      return { left: pctX((k.L - largura) / 2), top: pctY(top), width: pctX(largura), height: pctY(alturaTira), zIndex: 10 - longe, autoAlpha: 1, borderRadius: '1.4cqmin' };
    };
    const distancia = (i, atual) => {
      const d = (((i - atual) % n) + n) % n;
      return d > n / 2 ? d - n : d;
    };

    // ---- elementos ----
    const luzes = fotos.map((foto) => k.foto(foto));
    const fundo = k.el('div.fundo', {}, luzes);
    const itens = fotos.map((foto, i) => k.el('div.item', {},
      k.foto(foto),
      k.el('span.m-mono.indice', { texto: `${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}` }),
      k.el('span.m-titulo.nome', { texto: secoes[i % secoes.length] ?? '' })));
    const textos = itens.map((item) => [...item.querySelectorAll('span')]);
    const topo = k.el('div.topo.m-mono', {}, [c.topo].flat().slice(0, 2).map((t, i) => k.el(`span.t-${i}`, { texto: t })));
    const barra = k.el('div.barra.m-mono', {}, k.logo('marca', 'branco'),
      [c.barra].flat().slice(0, 2).map((t, i) => k.el(`span.b-${i}`, { texto: t })));
    palco.append(fundo, ...itens, topo, barra);

    // ---- estado do instante zero ----
    const poe = (alvo, atual, quando) => {
      itens.forEach((item, i) => {
        const d = distancia(i, atual);
        const estado = { ...lugar(d), scaleX: 1, scaleY: 1 };
        if (alvo) alvo.set(item, estado, quando); else gsap.set(item, estado);
        const texto = { autoAlpha: d === 0 ? 1 : 0 };
        if (alvo) alvo.set(textos[i], texto, quando); else gsap.set(textos[i], texto);
      });
    };
    poe(null, 0);
    gsap.set(luzes, { autoAlpha: (i) => (i === 0 ? LUZ_DE_FUNDO : 0) });

    const tl = k.tl();
    const saltos = n * VOLTAS;
    for (let s = 0; s < saltos; s += 1) {
      const t = PRIMEIRO_SALTO + s * BATIDA;
      const atual = (s + 1) % n;
      const anterior = s % n;
      // salto seco: todas as posições mudam no mesmo quadro
      poe(tl, atual, t);
      // pancada: o cartão novo chega estreito e se alarga
      tl.fromTo(itens[atual], { scaleX: 0.75, scaleY: 0.92 }, { scaleX: 1, scaleY: 1, duration: 0.17, ease: 'power3.out', immediateRender: false }, t);
      // a luz de fundo passa para a da foto nova
      tl.to(luzes[anterior], { autoAlpha: 0, duration: 0.2, ease: 'power2.out' }, t);
      tl.to(luzes[atual], { autoAlpha: LUZ_DE_FUNDO, duration: 0.2, ease: 'power2.out' }, t);
    }
    tl.to({}, { duration: 0 }, saltos * BATIDA);
    return tl;
  },
};
