// Degradê: duas fileiras de cópias da mesma foto em tamanhos graduais, uma pendurada no alto e outra apoiada
// na base, espelhadas. A cada 0,83 s o degradê se inverte num chicote (expo.inOut com o meio no corte) e a foto
// troca no quadro do meio. No meio do laço cada cópia ganha um rastro em escada de clones.
// Referência: savee-tile-gradual (batida de 20 quadros; aqui 18 batidas = 3 voltas de 6 fotos, 15 s).

import { MARCA } from '../conteudo.js';

const QUADROS_POR_SEGUNDO = 24;
const COLUNAS_DE_ROTULOS = 4;
const LINHAS_DE_ROTULOS = 9;
const LINHA_DO_LOGO = 4; // a linha do meio da grade fica livre para o logo
const BATIDA = 20 / QUADROS_POR_SEGUNDO;
const PRIMEIRO_CORTE = BATIDA / 2;
const BATIDAS_NO_LACO = 18;
const RASTRO = { de: 8, ate: 12, parcialAte: 13, clones: 5, parciais: 2, antecipa: 2 / QUADROS_POR_SEGUNDO };
const BORRAO_CQMIN = 0.7;

// caixa-base de cada cópia = a maior (43 % × 45 %); as outras são a mesma caixa em escala
const LARGURA_BASE = 43;
// degradê A da fileira de cima: grande à esquerda (x em % da largura, escala relativa à caixa-base)
const ESTADO_A = [{ x: 0, s: 1 }, { x: 50, s: 0.63 }, { x: 82, s: 0.3 }, { x: 101, s: 0.13 }];
// degradê B = espelho de A (a mesma cópia continua na mesma ordem, só o tamanho se inverte)
const ESTADO_B = ESTADO_A.map((_, i) => {
  const par = ESTADO_A[ESTADO_A.length - 1 - i];
  return { x: 100 - par.x - LARGURA_BASE * par.s, s: par.s };
});

export default {
  id: 'gradual',
  nome: 'Degradê',
  origem: 'savee-tile-gradual',
  familia: 'grade de imagens',
  usos: ['post', 'story'],
  formatos: ['4:5', '9:16', '1:1', '16:9'],
  conteudo: {
    rotulos: [MARCA.conceito, MARCA.lugar, MARCA.endereco, MARCA.perfil],
    fotos: ['silhuetas__silhuetas-contraluz', 'sacralidade-2', 'plasma__macro-fluido-perlaceo', 'materia-luz__vigas-contra-rocha', 'mata__botanica-iridescente', 'arquitetura__casarao-ambar'],
  },
  css: `
    background: #000;
    .reserva { position: absolute; width: 1px; height: 1px; opacity: 0; overflow: hidden; pointer-events: none; }
    .fileiras { position: absolute; inset: 0; }
    .copia { position: absolute; left: 0; width: ${LARGURA_BASE}%; height: 45%; }
    .alto .copia { top: 0; }
    .base .copia { bottom: 0; }
    .camada { position: absolute; inset: 0; border-radius: 3cqmin; background: #111 var(--foto) center / cover no-repeat; box-shadow: 0 0 0 0.35cqmin #000; }
    .clone { filter: brightness(0.62); }
    .rotulos { position: absolute; inset: 0; z-index: 5; display: grid; grid-template-columns: repeat(${COLUNAS_DE_ROTULOS}, 1fr); grid-template-rows: repeat(${LINHAS_DE_ROTULOS}, 1fr);
      padding: 1.2cqh 2cqw; pointer-events: none; }
    .rotulos span { font-family: var(--m-mono); font-size: max(1.15cqh, 0.9cqw); line-height: 1; letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; color: #fff; }
    /* o logo oficial assina uma vez só, no vão entre as duas fileiras, com respiro dos dois lados */
    .assinatura { position: absolute; left: 50%; top: 50%; z-index: 6; translate: -50% -50%; line-height: 0; }
    .assinatura .m-logo { height: max(3.4cqh, 2.6cqw); }
  `,
  monta(palco, c, k) {
    const fotos = [c.fotos].flat();
    // as fotos entram como fundo das cópias; as <img> da reserva só garantem que já estão carregadas
    const reserva = k.el('div.reserva', {}, fotos.map((f) => k.foto(f)));
    const enderecos = [...reserva.children].map((img) => `url("${img.getAttribute('src')}")`);

    const fileira = (lado, sinalY) => k.el(`div.fileira.${lado}`, {}, ESTADO_A.map(() => k.el('div.copia', {},
      // clones atrás (o primeiro é o mais distante), a cópia na frente
      Array.from({ length: RASTRO.clones }, (_, j) => {
        const passo = RASTRO.clones - j;
        return k.el('div.camada.clone', { style: { transform: `translate(${-passo * 6}%, ${sinalY * passo * 5.5}%)` } });
      }),
      k.el('div.camada'))));
    const alto = fileira('alto', -1);
    const base = fileira('base', 1);
    const fileiras = k.el('div.fileiras', {}, alto, base);
    // a grade miúda são rótulos de texto
    // (rótulos de texto, um por coluna; o nome da casa nunca é digitado: entra como logo, uma vez, no vão do meio)
    const textos = [c.rotulos].flat();
    const rotulos = k.el('div.rotulos', {}, Array.from({ length: COLUNAS_DE_ROTULOS * LINHAS_DE_ROTULOS }, (_, i) => k.el('span', {
      texto: Math.floor(i / COLUNAS_DE_ROTULOS) === LINHA_DO_LOGO ? '' : textos[(i % COLUNAS_DE_ROTULOS) % textos.length],
    })));
    palco.append(reserva, fileiras, rotulos, k.el('div.assinatura', {}, k.logo('linha', 'branco')));

    const g = k.gsap;
    const copiasAlto = [...alto.children];
    const copiasBase = [...base.children];
    const clones = [...palco.querySelectorAll('.clone')];
    const clonesParciais = clones.filter((el) => [...el.parentNode.children].indexOf(el) >= RASTRO.clones - RASTRO.parciais);
    // fileira de cima pendurada (origem no canto de cima), a de baixo apoiada (origem no canto de baixo); a de baixo é o espelho
    const poe = (estado, espelho) => ({ x: (i) => ((espelho ? estado[i] : estado[i]).x / 100) * k.L, scale: (i) => estado[i].s });
    const estadoDaBatida = (n) => (n % 2 === 0 ? ESTADO_A : ESTADO_B);
    const espelhoDe = (estado) => (estado === ESTADO_A ? ESTADO_B : ESTADO_A);

    g.set(copiasAlto, { transformOrigin: '0% 0%', ...poe(ESTADO_B) });
    g.set(copiasBase, { transformOrigin: '0% 100%', ...poe(ESTADO_A) });
    g.set(fileiras, { '--foto': enderecos[0], '--borrao': 0 });
    g.set(clones, { autoAlpha: 0 });

    const tl = k.tl();
    for (let n = 0; n < BATIDAS_NO_LACO; n += 1) {
      const corte = PRIMEIRO_CORTE + n * BATIDA;
      const estado = estadoDaBatida(n);
      // chicote: o meio (mais rápido) cai exatamente no corte
      tl.to(copiasAlto, { ...poe(estado), duration: BATIDA, ease: 'expo.inOut' }, corte - BATIDA / 2);
      tl.to(copiasBase, { ...poe(espelhoDe(estado)), duration: BATIDA, ease: 'expo.inOut' }, corte - BATIDA / 2);
      tl.set(fileiras, { '--foto': enderecos[(n + 1) % fotos.length] }, corte);
      tl.fromTo(fileiras, { '--borrao': 0 }, { '--borrao': 1, duration: 0.09, ease: 'power2.in', yoyo: true, repeat: 1, immediateRender: false }, corte - 0.09);
    }
    // rastro em escada no meio do laço, e a saída com poucos clones
    const inicioDoRastro = PRIMEIRO_CORTE + RASTRO.de * BATIDA - RASTRO.antecipa;
    tl.set(clones, { autoAlpha: 1 }, inicioDoRastro);
    tl.set(clones, { autoAlpha: 0 }, PRIMEIRO_CORTE + RASTRO.ate * BATIDA - RASTRO.antecipa);
    tl.set(clonesParciais, { autoAlpha: 1 }, PRIMEIRO_CORTE + RASTRO.ate * BATIDA - RASTRO.antecipa);
    tl.set(clonesParciais, { autoAlpha: 0 }, PRIMEIRO_CORTE + RASTRO.parcialAte * BATIDA - RASTRO.antecipa);

    tl.eventCallback('onUpdate', () => {
      const b = Number(g.getProperty(fileiras, '--borrao')) || 0;
      fileiras.style.filter = b > 0.02 ? `blur(${(b * BORRAO_CQMIN).toFixed(2)}cqmin)` : 'none';
    });
    tl.to({}, { duration: 0 }, BATIDAS_NO_LACO * BATIDA);
    return tl;
  },
};
