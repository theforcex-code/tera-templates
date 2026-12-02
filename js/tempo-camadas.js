// As camadas de um template, lidas da linha do tempo dele: cada elemento que se mexe vira uma camada, cada
// animação vira um trecho com keyframe de entrada e de saída. É o que a linha do tempo do estúdio mostra e muda:
// quando o trecho começa, quanto dura, a curva e os valores de partida e de chegada, além da duração da peça
// inteira e de esconder uma camada. O template em si não é reescrito: os ajustes são aplicados por cima da
// linha do tempo montada, e valem de novo a cada remontagem.
//
// Ajustes: { escala?: número, t?: { [chave]: { inicio?, duracao?, curva?, de?: {…}, para?: {…} } }, ocultas?: [id] }
// A chave de um trecho é "i" (a i-ésima animação do template) ou "i.j" (o j-ésimo alvo de uma animação em cascata).

const { gsap } = window;

const CURVAS = Object.freeze(['none', 'power1.out', 'power2.out', 'power3.out', 'power4.out', 'power1.in', 'power2.in', 'power3.in',
  'power1.inOut', 'power2.inOut', 'power3.inOut', 'power4.inOut', 'expo.out', 'expo.in', 'expo.inOut', 'sine.inOut', 'circ.out', 'back.out']);
const NAO_SAO_VALORES = new Set(['duration', 'ease', 'stagger', 'delay', 'immediateRender', 'startAt', 'overwrite', 'repeat', 'repeatDelay',
  'yoyo', 'yoyoEase', 'id', 'data', 'lazy', 'paused', 'keyframes', 'runBackwards', 'inherit', 'callbackScope', 'reversed', 'repeatRefresh',
  'clearProps', 'parent', 'defaults', 'autoRevert']);
const ESCALA_MINIMA = 0.1;
const ESCALA_MAXIMA = 10;
const MAXIMO_DE_PARADAS = 60;
const CLASSE_OCULTA = 'tera-oculta';

const ehValor = (nome, v) => !NAO_SAO_VALORES.has(nome) && !nome.startsWith('on') && (typeof v === 'number' || typeof v === 'string');
const valoresDe = (vars) => Object.fromEntries(Object.entries(vars ?? {}).filter(([nome, v]) => ehValor(nome, v)));
const arredonda = (n) => Math.round(n * 1000) / 1000;
const humano = (classe) => classe.replace(/^[a-z]-/, '').replaceAll('-', ' ');

function nomeDaCamada(alvo) {
  if (!(alvo instanceof Element)) {
    const chaves = Object.keys(alvo ?? {}).filter((k) => !k.startsWith('_'));
    return { nome: `Movimento · ${chaves.join(', ') || 'valor'}`, tipo: 'movimento' };
  }
  const classe = [...alvo.classList].find((c) => !/mask|line|char|word/i.test(c)) ?? '';
  const peca = [...alvo.classList].find((c) => c.startsWith('m-logo-') && c !== 'm-logo-peca' && c !== 'm-logo-vivo');
  if (peca) return { nome: `Logo · ${peca.replace('m-logo-', '')}`, tipo: 'logo' };
  if (alvo.matches('.m-logo, .m-logo-vivo, [class*="logo"]')) return { nome: 'Logo', tipo: 'logo' };
  if (alvo.matches('img')) return { nome: `Foto · ${decodeURIComponent((alvo.getAttribute('src') ?? '').split('/').pop().replace(/\.\w+$/, '')) || 'imagem'}`, tipo: 'imagem' };
  if (alvo.matches('video, canvas, svg')) return { nome: classe ? humano(classe) : alvo.tagName.toLowerCase(), tipo: 'imagem' };
  const texto = alvo.textContent.replace(/\s+/g, ' ').trim();
  if (texto && alvo.children.length <= 1) return { nome: texto.slice(0, 48), tipo: 'texto' };
  if (texto) return { nome: classe ? humano(classe) : `bloco · ${texto.slice(0, 28)}`, tipo: 'bloco' };
  return { nome: classe ? humano(classe) : alvo.tagName.toLowerCase(), tipo: 'forma' };
}

/** O bloco de onde a camada saiu (o título, o texto de apoio): o primeiro antepassado com classe própria. */
function grupoDaCamada(alvo, palco) {
  if (!(alvo instanceof Element)) return '';
  for (let no = alvo.parentElement; no && no !== palco; no = no.parentElement) {
    const classe = [...no.classList].find((c) => !/mask|line|char|word/i.test(c));
    if (classe) return humano(classe);
  }
  return '';
}

export function criaTempo() {
  let tl = null;
  let palco = null;
  let animacoes = []; // uma por animação do template, na ordem em que o template as criou
  let camadas = [];   // { id, alvo, nome, tipo, grupo, trechos: [chave] }
  let ajustes = {};
  let somenteLeitura = false;
  let curvasDoTemplate = [];

  // quanto vale, em segundos da peça, o relógio de dentro de uma linha do tempo aninhada
  function baseDe(pai, vistos = new Map()) {
    if (!pai || pai === tl) return { zero: 0, k: 1 };
    if (vistos.has(pai)) return vistos.get(pai);
    const acima = baseDe(pai.parent, vistos);
    const base = { zero: acima.zero + pai.startTime() * acima.k, k: acima.k / (pai.timeScale() || 1) };
    vistos.set(pai, base);
    return base;
  }

  function fotografa(tw) {
    const vars = tw.vars ?? {};
    return {
      curva: typeof vars.ease === 'string' ? vars.ease : null,
      // a curva só existe no tween depois de ele começar: a original é refeita do que o template escreveu
      curvaOriginal: typeof vars.ease === 'function' ? vars.ease : gsap.parseEase(vars.ease || gsap.defaults().ease || 'power1.out'),
      easeOriginal: vars.ease,
      de: vars.runBackwards ? valoresDe(vars) : vars.startAt ? valoresDe(vars.startAt) : null,
      para: vars.runBackwards ? null : valoresDe(vars),
      varsOriginais: { ...vars, startAt: vars.startAt ? { ...vars.startAt } : undefined },
    };
  }

  function le() {
    animacoes = [];
    camadas = [];
    curvasDoTemplate = [];
    if (!tl) return;
    const bases = new Map();
    const porAlvo = new Map();
    const naCamada = (alvo, chave) => {
      if (!alvo || typeof alvo !== 'object' || typeof alvo === 'function') return;
      if (!(alvo instanceof Element) && Object.keys(alvo).every((k) => k.startsWith('_'))) return; // o marcador do fim da peça
      if (!porAlvo.has(alvo)) porAlvo.set(alvo, []);
      porAlvo.get(alvo).push(chave);
    };
    tl.getChildren(true, true, false).forEach((tw, i) => {
      const base = baseDe(tw.parent, bases);
      const inicio = base.zero + tw.startTime() * base.k;
      const total = (tw.totalDuration() / (tw.timeScale() || 1)) * base.k;
      const interno = tw.timeline && typeof tw.timeline.getChildren === 'function' ? tw.timeline : null;
      const partes = [];
      if (interno) {
        const fator = interno.duration() > 0 ? total / interno.duration() : base.k;
        interno.getChildren(false, true, false).forEach((filho, j) => {
          const parte = { chave: `${i}.${j}`, tw: filho, inicio0: inicio + filho.startTime() * fator, duracao0: filho.totalDuration() * fator, dur0: filho.duration(), ...fotografa(filho) };
          partes.push(parte);
          filho.targets().forEach((alvo) => naCamada(alvo, parte.chave));
        });
      } else {
        const parte = { chave: String(i), tw, inicio0: inicio, duracao0: total, dur0: tw.duration(), ...fotografa(tw) };
        partes.push(parte);
        tw.targets().forEach((alvo) => naCamada(alvo, parte.chave));
      }
      for (const parte of partes) if (parte.curva && !curvasDoTemplate.includes(parte.curva)) curvasDoTemplate.push(parte.curva);
      animacoes.push({ i, tw, interno, partes, inicio0: inicio, duracao0: total, dur0: tw.duration(), ehLinha: false });
    });
    // linhas do tempo aninhadas, filhas diretas da peça: entram na conta da duração inteira
    for (const filha of tl.getChildren(false, false, true)) animacoes.push({ ehLinha: true, tw: filha, inicio0: filha.startTime(), ts0: filha.timeScale() || 1, partes: [] });

    const emOrdem = [...porAlvo.keys()].sort((a, b) => {
      const ea = a instanceof Element;
      const eb = b instanceof Element;
      if (ea && eb) return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      return ea ? -1 : eb ? 1 : 0;
    });
    camadas = emOrdem.map((alvo) => ({ alvo, ...nomeDaCamada(alvo), grupo: grupoDaCamada(alvo, palco), trechos: porAlvo.get(alvo) }));
    // o que está parado na peça (logo, pé, rótulos, o que vai dentro de uma lâmina) também é camada: dá para esconder
    const mexidos = emOrdem.filter((a) => a instanceof Element);
    const parados = [...palco.querySelectorAll('*')].filter((no) => {
      if (no.ownerSVGElement) return false;
      const temCorpo = no.matches('img, svg, video, canvas') || [...no.childNodes].some((f) => f.nodeType === Node.TEXT_NODE && f.textContent.trim());
      return temCorpo && !mexidos.some((m) => m === no || no.contains(m));
    }).slice(0, MAXIMO_DE_PARADAS);
    camadas.push(...parados.map((alvo) => ({ alvo, ...nomeDaCamada(alvo), grupo: grupoDaCamada(alvo, palco), trechos: [] })));
    camadas.forEach((camada, n) => { camada.id = `c${n}`; });
  }

  const escalaDe = (a) => (Number.isFinite(a?.escala) ? Math.max(ESCALA_MINIMA, Math.min(ESCALA_MAXIMA, a.escala)) : 1);
  function finalDe(parte, a) {
    const o = a?.t?.[parte.chave] ?? {};
    const inicio = Number.isFinite(o.inicio) ? Math.max(0, o.inicio) : parte.inicio0;
    const duracao = parte.duracao0 > 0 && Number.isFinite(o.duracao) ? Math.max(0.02, o.duracao) : parte.duracao0;
    return { inicio, duracao, o };
  }
  const curvaValida = (nome) => typeof nome === 'string' && (CURVAS.includes(nome) || curvasDoTemplate.includes(nome));

  function poeCurvaEValores(parte, o) {
    const tw = parte.tw;
    const curva = curvaValida(o.curva) ? o.curva : null;
    tw._ease = curva ? gsap.parseEase(curva) : parte.curvaOriginal;
    tw.vars.ease = curva ?? parte.easeOriginal;
    const mexe = (o.de && Object.keys(o.de).length > 0) || (o.para && Object.keys(o.para).length > 0);
    if (!mexe && !parte.mexido) return false;
    const frente = tw.vars.runBackwards ? o.de : o.para;
    for (const nome of Object.keys(valoresDe(parte.varsOriginais))) tw.vars[nome] = parte.varsOriginais[nome];
    for (const [nome, v] of Object.entries(frente ?? {})) if (Object.hasOwn(valoresDe(parte.varsOriginais), nome) && ehValor(nome, v)) tw.vars[nome] = v;
    if (parte.varsOriginais.startAt) {
      tw.vars.startAt = { ...parte.varsOriginais.startAt };
      for (const [nome, v] of Object.entries(o.de ?? {})) if (Object.hasOwn(tw.vars.startAt, nome) && ehValor(nome, v)) tw.vars.startAt[nome] = v;
    }
    parte.mexido = Boolean(mexe);
    return true;
  }

  function aplica(novos = {}) {
    ajustes = novos && typeof novos === 'object' ? novos : {};
    if (!tl) return;
    const ocultas = new Set(Array.isArray(ajustes.ocultas) ? ajustes.ocultas : []);
    for (const camada of camadas) if (camada.alvo instanceof Element) camada.alvo.classList.toggle(CLASSE_OCULTA, ocultas.has(camada.id));
    if (somenteLeitura) return;
    const k = escalaDe(ajustes);
    const agora = tl.totalTime();
    const aRefazer = [];
    for (const anim of animacoes) for (const parte of anim.partes) if (poeCurvaEValores(parte, finalDe(parte, ajustes).o)) aRefazer.push(parte.tw);
    // valores novos só valem numa animação que ainda não começou: a peça volta ao zero, esquece e torna ao instante
    if (aRefazer.length) { tl.totalTime(0, true); for (const tw of aRefazer) tw.invalidate(); }

    for (const anim of animacoes.filter((a) => a.ehLinha)) { anim.tw.startTime(anim.inicio0 * k); anim.tw.timeScale(anim.ts0 / k); }
    const bases = new Map();
    for (const anim of animacoes) {
      if (anim.ehLinha) continue;
      const base = baseDe(anim.tw.parent, bases);
      const finais = anim.partes.map((parte) => { const f = finalDe(parte, ajustes); return { parte, inicio: f.inicio * k, duracao: f.duracao * k }; });
      if (anim.interno) {
        const comeco = Math.min(...finais.map((f) => f.inicio));
        for (const f of finais) {
          f.parte.tw.startTime((f.inicio - comeco) / base.k);
          if (f.parte.duracao0 > 0) f.parte.tw.duration(f.parte.dur0 * (f.duracao / f.parte.duracao0));
        }
        anim.tw.startTime((comeco - base.zero) / base.k);
        anim.tw.duration(anim.interno.duration());
      } else if (finais.length) {
        const f = finais[0];
        anim.tw.startTime((f.inicio - base.zero) / base.k);
        if (f.parte.duracao0 > 0) anim.tw.duration(f.parte.dur0 * (f.duracao / f.parte.duracao0));
      }
    }
    tl.duration(); // refaz a conta da duração antes de voltar ao instante
    tl.totalTime(agora, true);
    tl.render(tl.totalTime(), true, true);
  }

  function retrato() {
    if (!tl) return null;
    const k = escalaDe(ajustes);
    const partes = new Map(animacoes.flatMap((anim) => anim.partes.map((parte) => [parte.chave, { parte, anim }])));
    const ocultas = new Set(Array.isArray(ajustes.ocultas) ? ajustes.ocultas : []);
    return {
      duracao: arredonda(tl.duration()),
      escala: k,
      somenteLeitura,
      curvas: [...new Set([...curvasDoTemplate, ...CURVAS])],
      ajustes: structuredClone(ajustes),
      camadas: camadas.map((camada) => ({
        id: camada.id, nome: camada.nome, tipo: camada.tipo, grupo: camada.grupo, oculta: ocultas.has(camada.id),
        trechos: camada.trechos.map((chave) => {
          const { parte, anim } = partes.get(chave);
          const f = finalDe(parte, ajustes);
          const de = parte.de ? { ...parte.de, ...(f.o.de ?? {}) } : null;
          const para = parte.para ? { ...parte.para, ...(f.o.para ?? {}) } : null;
          return {
            chave, animacao: anim.i, emCascata: anim.partes.length > 1,
            inicio: arredonda(f.inicio * k), duracao: arredonda(f.duracao * k),
            curva: curvaValida(f.o.curva) ? f.o.curva : parte.curva, curvaDoTemplate: parte.curva,
            de, para, mudado: Object.keys(f.o).length > 0,
          };
        }),
      })),
    };
  }

  return {
    /** A ficha montou (ou remontou) o template: lê as camadas e põe os ajustes por cima. */
    liga(linha, noPalco, { leitura = false } = {}) {
      tl = linha;
      palco = noPalco;
      somenteLeitura = leitura;
      le();
    },
    solta() { tl = null; palco = null; animacoes = []; camadas = []; },
    aplica,
    retrato,
    ajustes: () => ajustes,
  };
}

/** Os ajustes como podem ser guardados: só o que este arquivo entende, com limites. */
export function ajustesLimpos(bruto) {
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return {};
  const limpo = {};
  if (Number.isFinite(bruto.escala) && bruto.escala !== 1) limpo.escala = Math.max(ESCALA_MINIMA, Math.min(ESCALA_MAXIMA, bruto.escala));
  const t = {};
  for (const [chave, o] of Object.entries(bruto.t ?? {}).slice(0, 400)) {
    if (!/^\d{1,4}(\.\d{1,4})?$/.test(chave) || !o || typeof o !== 'object') continue;
    const um = {};
    if (Number.isFinite(o.inicio)) um.inicio = Math.max(0, o.inicio);
    if (Number.isFinite(o.duracao)) um.duracao = Math.max(0.02, o.duracao);
    if (typeof o.curva === 'string' && o.curva.length <= 40) um.curva = o.curva;
    for (const lado of ['de', 'para']) {
      const valores = Object.entries(o[lado] ?? {}).filter(([nome, v]) => nome.length <= 40 && ehValor(nome, v) && String(v).length <= 60).slice(0, 24);
      if (valores.length) um[lado] = Object.fromEntries(valores);
    }
    if (Object.keys(um).length) t[chave] = um;
  }
  if (Object.keys(t).length) limpo.t = t;
  const ocultas = (Array.isArray(bruto.ocultas) ? bruto.ocultas : []).filter((id) => typeof id === 'string' && /^c\d{1,3}$/.test(id)).slice(0, 80);
  if (ocultas.length) limpo.ocultas = ocultas;
  return limpo;
}
