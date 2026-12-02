// Movimento do logo TÉRA Bradesco: entrada, saída e dois laços de espera (idle), para qualquer molde assinar igual.
// O desenho é sempre o oficial: as letras de TÉRA vêm de k.logoVivo() e a palavra "bradesco" do próprio arquivo
// do logo em linha, recortado. Nada é deformado: as peças só andam na vertical por trás de máscaras retas, e o
// logo termina sempre inteiro. Só de frente (nunca em plano 3D), só em preto ou branco.
//
//   const assina = criaAssinatura(k, { cor: 'branco' });   // assina.raiz é a <div>: dê largura no CSS do molde
//   assina.some();                       // estado "antes da entrada" (use se o molde começa sem o logo)
//   assina.entra(tl, 0.4);               // 1,25 s: as letras sobem da linha de base, o acento sai do É, "bradesco" corre
//   assina.idleAcento(tl, 3);            // 0,9 s: o acento mergulha no É e volta
//   assina.idleRolo(tl, 3);              // 2,4 s: cada letra dá uma volta, uma depois da outra
//   assina.sai(tl, 8);                   // 0,9 s: tudo segue para cima e some na máscara
// Todas devolvem o instante em que terminam.

const SVG_NS = 'http://www.w3.org/2000/svg';
const LARGURA_DA_LINHA = 947.816;      // caixa do logo em linha (TÉRA + BRADESCO, logo final de 24/11/2026)
const LARGURA_DE_TERA = 456.612;       // caixa de TÉRA sozinho
const ALTURA_DAS_LETRAS = 139.742;     // da linha de base ao topo do T
const CAIXA_DO_ACENTO = { x: 154.6, y: -52, largura: 66, altura: 39 };   // janela por onde o acento sai do É
const CORTE_DA_PALAVRA = 50;           // % da largura do logo em linha onde começa "bradesco"
const CURSO = ALTURA_DAS_LETRAS + 6;   // quanto uma letra anda para sumir da máscara
const CURSO_DO_ACENTO = 44;
const PASSO_DO_ROLO = 0.5;             // s entre uma letra e a seguinte: uma volta inteira cabe aqui, nunca duas letras fora

export const CSS_DA_ASSINATURA = `
  .assina { position: relative; }
  .assina > img { display: block; width: 100%; height: auto; }
  .assina > svg { position: absolute; left: 0; top: 0; width: ${(LARGURA_DE_TERA / LARGURA_DA_LINHA) * 100}%; height: auto; overflow: visible; }
`;

let serie = 0;

export function criaAssinatura(k, { cor = 'branco' } = {}) {
  const { gsap } = k;
  const { svg, pecas } = k.logoVivo();
  const [t, e, r, a, acento] = pecas;
  serie += 1;
  const mascara = (id, x, y, largura, altura) => {
    const corte = document.createElementNS(SVG_NS, 'clipPath');
    corte.setAttribute('id', id);
    corte.setAttribute('clipPathUnits', 'userSpaceOnUse');
    const caixa = document.createElementNS(SVG_NS, 'rect');
    for (const [nome, valor] of Object.entries({ x, y, width: largura, height: altura })) caixa.setAttribute(nome, String(valor));
    corte.append(caixa);
    return corte;
  };
  const grupo = (id, filhos) => {
    const g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('clip-path', `url(#${id})`);
    g.append(...filhos);
    return g;
  };
  const idLetras = `assina-letras-${serie}`;
  const idAcento = `assina-acento-${serie}`;
  const defs = document.createElementNS(SVG_NS, 'defs');
  defs.append(
    mascara(idLetras, -2, 0, LARGURA_DE_TERA + 4, ALTURA_DAS_LETRAS),
    mascara(idAcento, CAIXA_DO_ACENTO.x, CAIXA_DO_ACENTO.y, CAIXA_DO_ACENTO.largura, CAIXA_DO_ACENTO.altura));
  svg.replaceChildren(defs, grupo(idLetras, [t, e, r, a]), grupo(idAcento, [acento]));
  svg.style.color = cor === 'preto' ? '#000' : '#fff';

  const palavra = k.logo('linha', cor, { alt: '' });
  const inteira = `inset(0% 0% 0% ${CORTE_DA_PALAVRA}%)`;
  const fechadaADireita = `inset(0% ${100 - CORTE_DA_PALAVRA}% 0% ${CORTE_DA_PALAVRA}%)`;   // nada entrou ainda
  const fechadaAEsquerda = 'inset(0% 0% 0% 100%)';                                           // já saiu tudo
  palavra.style.clipPath = inteira;
  const raiz = k.el('div.assina', { role: 'img', 'aria-label': 'TÉRA Bradesco' }, palavra, svg);
  const letras = [t, e, r, a];

  return {
    raiz, letras, acento, palavra,
    /** Estado de antes da entrada: nada à vista. */
    some() {
      gsap.set(letras, { y: CURSO });
      gsap.set(acento, { y: CURSO_DO_ACENTO });
      gsap.set(palavra, { clipPath: fechadaADireita });
    },
    entra(tl, quando = 0) {
      tl.fromTo(letras, { y: CURSO }, { y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.07, immediateRender: false }, quando);
      tl.fromTo(acento, { y: CURSO_DO_ACENTO }, { y: 0, duration: 0.45, ease: 'power3.out', immediateRender: false }, quando + 0.6);
      tl.fromTo(palavra, { clipPath: fechadaADireita }, { clipPath: inteira, duration: 0.6, ease: 'power3.inOut', immediateRender: false }, quando + 0.65);
      return quando + 1.25;
    },
    sai(tl, quando = 0) {
      tl.fromTo(palavra, { clipPath: inteira }, { clipPath: fechadaAEsquerda, duration: 0.5, ease: 'power3.inOut', immediateRender: false }, quando);
      tl.fromTo(acento, { y: 0 }, { y: CURSO_DO_ACENTO, duration: 0.3, ease: 'power3.in', immediateRender: false }, quando + 0.05);
      tl.fromTo(letras, { y: 0 }, { y: -CURSO, duration: 0.6, ease: 'power3.in', stagger: 0.06, immediateRender: false }, quando + 0.12);
      return quando + 0.9;
    },
    /** Espera 1: o acento mergulha no É e volta. O resto do logo não se mexe. */
    idleAcento(tl, quando = 0) {
      tl.fromTo(acento, { y: 0 }, { y: CURSO_DO_ACENTO, duration: 0.32, ease: 'power3.in', immediateRender: false }, quando);
      tl.fromTo(acento, { y: CURSO_DO_ACENTO }, { y: 0, duration: 0.5, ease: 'expo.out', immediateRender: false }, quando + 0.4);
      return quando + 0.9;
    },
    /** Espera 2: cada letra sai por cima e volta por baixo, uma depois da outra, como um placar. */
    idleRolo(tl, quando = 0) {
      letras.forEach((letra, i) => {
        const comeco = quando + i * PASSO_DO_ROLO;
        tl.fromTo(letra, { y: 0 }, { y: -CURSO, duration: 0.34, ease: 'power3.in', immediateRender: false }, comeco);
        tl.fromTo(letra, { y: CURSO }, { y: 0, duration: 0.55, ease: 'expo.out', immediateRender: false }, comeco + 0.34);
      });
      return quando + PASSO_DO_ROLO * (letras.length - 1) + 0.89;
    },
  };
}
