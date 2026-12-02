// Ficha de um molde: o molde em tamanho grande dentro da moldura do formato (post, story, tela),
// com controle do tempo, troca de formato, edição do conteúdo e o vídeo de referência ao lado.
// Um carrossel abre como publicação: passa com o dedo (ou as setas), tem pontinhos e contador, e pode ser
// visto em tira, com todas as lâminas lado a lado.

import { monta, FORMATOS, USOS, el, sorte } from './motor.js';
import { FOTOS, arquivoDaFoto } from './conteudo.js';
import { ligaPontos } from './pontos.js';
import { criaTempo, ajustesLimpos } from './tempo-camadas.js';

const { gsap } = window;
const ESPERA_DA_EDICAO_MS = 380;
const MOLDURAS = { '4:5': 'post', '9:16': 'story', '1:1': 'quadrado', '16:9': 'tela', '3:1': 'painel' };
const ONDE = { '4:5': 'Post do Instagram', '9:16': 'Story e totem vertical', '1:1': 'Quadrado', '16:9': 'Tela da casa e OOH', '3:1': 'Painel de rua' };

const ehFoto = (v) => typeof v === 'string' && Object.hasOwn(FOTOS, v);
const ehListaDeFotos = (v) => Array.isArray(v) && v.length > 0 && v.every(ehFoto);
const ehListaDeTexto = (v) => Array.isArray(v) && v.every((x) => typeof x === 'string');
const ehTextoSimples = (v) => typeof v === 'string' || typeof v === 'number';
// lista de itens só de texto (os posts de um molde: título e texto): cada item vira um cartão de campos
// lista de itens de texto: objetos chatos (posts) ou linhas de tabela (listas de textos)
const ehListaDeItens = (v) => Array.isArray(v) && v.length > 0 && v.every((x) => x && typeof x === 'object'
  && Object.keys(x).length > 0 && Object.values(x).every((y) => ehTextoSimples(y) && !ehFoto(y)));
const TEXTO_LONGO = 48;         // acima disso o campo vira caixa de várias linhas
const rotuloDe = (chave) => chave.replaceAll('_', ' ').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
const relogio = (s) => s.toFixed(1).padStart(4, '0');
const ehCarrossel = (molde) => molde?.tipo === 'carrossel';
const entre = (v, minimo, maximo) => Math.max(minimo, Math.min(maximo, v));
const ASSENTO_S = 0.5;          // tempo que a lâmina leva para assentar depois de solta
const EMBALO_DO_DEDO = 0.18;    // quanto a velocidade do dedo empurra a escolha da lâmina
const EMBALO_MAXIMO = 0.6;

/**
 * @param {{ dialogo: HTMLDialogElement, vizinho: (molde: object, passo: number) => object, aoAbrir?: Function, aoFechar?: Function }} opcoes
 */
export function criaFicha({ dialogo, vizinho, aoAbrir = () => {}, aoFechar = () => {}, aoMudar = () => {}, aoUsar = () => {}, aoTempo = () => {} }) {
  // tempo: os ajustes que a linha do tempo do estúdio pôs por cima da animação do template (js/tempo-camadas.js)
  const camadas = criaTempo();
  const estado = { molde: null, formato: '4:5', conteudo: {}, tempo: {}, montado: null, arrastando: false, semente: 1, pedido: 0, tira: false, desligaPontos: null, assenta: null };

  // ---- esqueleto (montado uma vez) ----
  const nome = el('h2.ficha-nome', { id: 'ficha-nome' });
  const sobre = el('p.rotulo.ficha-sobre');
  const anterior = el('button.botao-redondo', { type: 'button', 'aria-label': 'Template anterior', texto: '←' });
  const seguinte = el('button.botao-redondo', { type: 'button', 'aria-label': 'Próximo template', texto: '→' });
  const fechar = el('button.botao-redondo', { type: 'button', 'aria-label': 'Fechar', texto: '✕' });
  // só aparece quando o estúdio pede uma escolha (o caminho Criar → Templates)
  const botaoUsar = el('button.botao-fino.botao-usar', { type: 'button', hidden: '', texto: 'Usar no Criar' });
  // o template como está agora na ficha: é este pacote que o estúdio leva para o Criar e que a conversa muda
  const pacote = () => ({
    id: estado.molde.id, nome: estado.molde.nome, formato: estado.formato,
    formatos: (estado.molde.formatos?.length ? estado.molde.formatos : ['4:5']).filter((f) => FORMATOS[f]),
    conteudo: structuredClone(estado.conteudo),
    ...(Object.keys(estado.tempo).length ? { tempo: structuredClone(estado.tempo) } : {}),
  });
  const avisa = () => { if (estado.molde) aoMudar(pacote()); };
  botaoUsar.addEventListener('click', () => { if (estado.molde) aoUsar(pacote()); });

  const palco = el('div.palco.ficha-palco');
  const contador = el('span.moldura-contador');
  const perfil = el('div.moldura-topo', { 'aria-hidden': 'true' }, el('span.moldura-avatar'), el('span.moldura-perfil', { texto: 'terasaopaulo' }), contador);
  const pontos = el('div.moldura-pontos', { role: 'group', 'aria-label': 'Lâminas' });
  const acoes = el('div.moldura-base', {}, pontos);
  const passaAntes = el('button.passa.passa-antes', { type: 'button', 'aria-label': 'Lâmina anterior', texto: '‹' });
  const passaDepois = el('button.passa.passa-depois', { type: 'button', 'aria-label': 'Próxima lâmina', texto: '›' });
  const moldura = el('div.moldura', {}, perfil, palco, acoes, passaAntes, passaDepois);
  const caixa = el('div.cena-caixa', {}, moldura, el('div.tira-fim'));
  const onde = el('p.rotulo.cena-onde');
  const video = el('video.referencia-video', { muted: '', loop: '', playsinline: '', preload: 'none' });
  const referencia = el('figure.referencia', { hidden: '' }, video, el('figcaption.rotulo', { texto: 'Referência' }));
  const cena = el('div.cena', {}, caixa, referencia);

  const tocar = el('button.tocar', { type: 'button', 'aria-label': 'Pausar', 'data-estado': 'tocando' });
  const trilho = el('input.trilho', { type: 'range', min: '0', max: '1', step: '0.01', value: '0', 'aria-label': 'Tempo do template' });
  const tempo = el('span.rotulo.tempo');
  const transporte = el('div.transporte', {}, tocar, trilho, tempo);

  const caixaFormatos = el('div.segmento.ficha-formatos', { role: 'group', 'aria-label': 'Formato' });
  const caixaUsos = el('div.ficha-usos');
  const caixaCampos = el('div.campos');
  const botaoFotos = el('button.botao-fino', { type: 'button', texto: 'Trocar fotos' });
  const botaoCopiar = el('button.botao-fino', { type: 'button', texto: 'Copiar conteúdo' });
  const botaoReferencia = el('button.botao-fino', { type: 'button', 'aria-pressed': 'false', texto: 'Ver referência' });
  const botaoTira = el('button.botao-fino', { type: 'button', 'aria-pressed': 'false', texto: 'Ver em tira' });
  const sobreCarrossel = el('p.rotulo.ficha-sobre');
  const secaoCarrossel = el('section', { hidden: '' }, el('h3.rotulo', { texto: 'Carrossel' }), sobreCarrossel, el('div.painel-botoes', {}, botaoTira));
  const aviso = el('p.ficha-aviso', { role: 'status' });

  const painel = el('aside.painel', { 'aria-label': 'Ajustes do template' },
    el('section', {}, el('h3.rotulo', { texto: 'Formato' }), caixaFormatos, onde),
    secaoCarrossel,
    el('section', {}, el('h3.rotulo', { texto: 'Onde serve' }), caixaUsos),
    el('section', {}, el('h3.rotulo', { texto: 'Conteúdo' }), caixaCampos, el('div.painel-botoes', {}, botaoFotos, botaoCopiar)),
    el('section', {}, el('h3.rotulo', { texto: 'Origem' }), sobre, el('div.painel-botoes', {}, botaoReferencia)),
    aviso);

  dialogo.replaceChildren(
    el('header.ficha-topo', {}, el('div.ficha-titulo', {}, nome), el('div.ficha-nav', {}, botaoUsar, anterior, seguinte, fechar)),
    el('div.ficha-corpo', {}, el('div.ficha-palco-area', {}, cena, transporte), painel));

  // ---- montagem ----

  async function remonta({ noTempo = 0, comEntrada = false } = {}) {
    const pedido = ++estado.pedido;
    const tocando = estado.montado ? !estado.montado.tl.paused() : true;
    soltaCarrossel();
    camadas.solta();
    estado.montado?.desmonta();
    estado.montado = null;
    const razao = FORMATOS[estado.formato].razao;
    const carrossel = ehCarrossel(estado.molde);
    const emTira = carrossel && estado.tira;
    // carrossel é sempre publicação (também no quadrado); em tira, a moldura some e as lâminas ficam lado a lado
    moldura.dataset.formato = emTira ? 'tira' : carrossel ? 'post' : MOLDURAS[estado.formato];
    moldura.classList.toggle('de-carrossel', carrossel && !emTira);
    cena.classList.toggle('em-tira', emTira);
    palco.classList.toggle('c-aberto', emTira);
    palco.classList.toggle('c-dedo', carrossel && !emTira);
    transporte.hidden = emTira;
    cena.style.setProperty('--razao', String(razao));
    onde.textContent = carrossel ? 'Carrossel do Instagram' : ONDE[estado.formato];
    await new Promise((resolve) => { requestAnimationFrame(resolve); }); // o palco precisa do tamanho novo antes de montar
    try {
      const montado = await monta(estado.molde, palco, { conteudo: estado.conteudo, tamanho: 'g', formato: estado.formato, toca: false });
      if (pedido !== estado.pedido) { montado.desmonta(); return; }
      estado.montado = montado;
      // num carrossel o tempo é o do dedo: as camadas aparecem, mas só dá para esconder
      camadas.liga(montado.tl, palco, { leitura: carrossel });
      camadas.aplica(estado.tempo);
      montado.duracao = montado.tl.duration();
      trilho.max = String(montado.duracao);
      const vivo = montado.tl.data?.carrossel ?? null;
      cena.style.setProperty('--laminas', String(vivo?.n ?? 1));
      if (vivo) sobreCarrossel.textContent = `${vivo.n} lâminas · arraste para passar`;
      if (emTira) {
        montado.tl.pause(0);
        caixa.scrollLeft = 0;
      } else {
        montado.tl.time(Math.min(noTempo, montado.duracao));
        if (tocando) montado.tl.play();
        if (vivo) ligaCarrossel(vivo);
      }
      aviso.textContent = '';
      aoTempo(camadas.retrato());
      if (comEntrada) gsap.fromTo(moldura, { opacity: 0, scale: 0.965 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'expo.out', clearProps: 'transform,opacity' });
    } catch (erro) {
      aviso.textContent = `Este template não montou com esse conteúdo: ${erro.message}`;
    }
    pintaTocar();
  }

  // ---- carrossel: pontinhos, contador, setas e o dedo ----

  const carrosselVivo = () => (estado.tira ? null : estado.montado?.tl.data?.carrossel ?? null);

  function ligaCarrossel(vivo) {
    estado.desligaPontos = ligaPontos(pontos, vivo, {
      aoEscolher: (i) => vaiPara(i),
      aoAcender: (i) => {
        contador.textContent = `${i + 1}/${vivo.n}`;
        passaAntes.disabled = i === 0;
        passaDepois.disabled = i === vivo.n - 1;
      },
    });
  }
  function soltaCarrossel() {
    estado.assenta?.kill();
    estado.assenta = null;
    estado.desligaPontos?.();
    estado.desligaPontos = null;
    contador.textContent = '';
    dedo = null;
  }

  /** Leva o carrossel até a lâmina pedida, com a mesma régua de posição que o dedo usa. */
  function vaiPara(alvo, duracao = ASSENTO_S) {
    const vivo = carrosselVivo();
    if (!vivo) return;
    estado.assenta?.kill();
    const tl = estado.montado.tl;
    tl.pause();
    const guia = { p: vivo.posicao() };
    estado.assenta = gsap.to(guia, { p: entre(alvo, 0, vivo.n - 1), duration: duracao, ease: 'power3.out', onUpdate: () => { tl.time(vivo.tempoDe(guia.p)); } });
    pintaTocar();
  }
  passaAntes.addEventListener('click', () => { const vivo = carrosselVivo(); if (vivo) vaiPara(Math.round(vivo.posicao()) - 1); });
  passaDepois.addEventListener('click', () => { const vivo = carrosselVivo(); if (vivo) vaiPara(Math.round(vivo.posicao()) + 1); });

  let dedo = null; // { id, x0, de, x, quando, embalo }: o arrasto em curso sobre o palco
  palco.addEventListener('pointerdown', (evento) => {
    const vivo = carrosselVivo();
    if (!vivo || evento.button > 0) return;
    estado.assenta?.kill();
    estado.montado.tl.pause();
    pintaTocar();
    dedo = { id: evento.pointerId, x0: evento.clientX, de: vivo.posicao(), x: evento.clientX, quando: evento.timeStamp, embalo: 0 };
    palco.setPointerCapture(evento.pointerId);
  });
  palco.addEventListener('pointermove', (evento) => {
    const vivo = carrosselVivo();
    if (!dedo || !vivo || evento.pointerId !== dedo.id) return;
    const largura = palco.clientWidth || 1;
    const passou = evento.timeStamp - dedo.quando;
    if (passou > 0) dedo.embalo = ((dedo.x - evento.clientX) / largura / passou) * 1000; // lâminas por segundo, para a frente é positivo
    dedo.x = evento.clientX;
    dedo.quando = evento.timeStamp;
    estado.montado.tl.time(vivo.tempoDe(entre(dedo.de - (evento.clientX - dedo.x0) / largura, 0, vivo.n - 1)));
  });
  const soltaDedo = (evento) => {
    const vivo = carrosselVivo();
    if (!dedo || evento.pointerId !== dedo.id) return;
    const { de, embalo } = dedo;
    dedo = null;
    if (!vivo) return;
    // como no Instagram: no máximo uma lâmina por gesto, e um empurrão rápido basta para passar
    const pedida = Math.round(vivo.posicao() + entre(embalo * EMBALO_DO_DEDO, -EMBALO_MAXIMO, EMBALO_MAXIMO));
    vaiPara(entre(pedida, Math.round(de) - 1, Math.round(de) + 1));
  };
  palco.addEventListener('pointerup', soltaDedo);
  palco.addEventListener('pointercancel', soltaDedo);

  botaoTira.addEventListener('click', async () => {
    estado.tira = !estado.tira;
    pintaTira();
    await remonta({ noTempo: 0, comEntrada: true });
    if (!estado.tira) estado.montado?.tl.play();
    pintaTocar();
  });
  function pintaTira() {
    botaoTira.setAttribute('aria-pressed', String(estado.tira));
    botaoTira.textContent = estado.tira ? 'Ver uma a uma' : 'Ver em tira';
  }
  // na tira, a roda do mouse anda para o lado
  caixa.addEventListener('wheel', (evento) => {
    if (!estado.tira || Math.abs(evento.deltaY) <= Math.abs(evento.deltaX)) return;
    evento.preventDefault();
    caixa.scrollLeft += evento.deltaY;
  }, { passive: false });

  let esperaDaEdicao = 0;
  function muda(chave, valor) {
    estado.conteudo = { ...estado.conteudo, [chave]: valor };
    clearTimeout(esperaDaEdicao);
    esperaDaEdicao = setTimeout(() => remonta({ noTempo: 0 }), ESPERA_DA_EDICAO_MS);
    avisa();
  }

  // ---- campos de conteúdo ----

  function campo(chave, valor) {
    const id = `campo-${chave}`;
    const rotulo = el('label.campo-rotulo', { for: id, texto: rotuloDe(chave) });
    if (ehFoto(valor) || ehListaDeFotos(valor)) {
      const lista = [valor].flat();
      return el('div.campo', {}, el('span.campo-rotulo', { texto: `${rotuloDe(chave)} · ${lista.length}` }),
        el('div.campo-fotos', {}, lista.slice(0, 12).map((f) => el('img', { src: `midia/p/${arquivoDaFoto(f)}.webp`, alt: FOTOS[f].ve, title: FOTOS[f].ve, loading: 'lazy' }))));
    }
    if (typeof valor === 'string' || typeof valor === 'number') {
      const entrada = el('input.campo-entrada', { id, type: 'text', value: String(valor), autocomplete: 'off', spellcheck: 'false' });
      entrada.addEventListener('input', () => muda(chave, entrada.value));
      return el('div.campo', {}, rotulo, entrada);
    }
    if (ehListaDeTexto(valor)) {
      const area = el('textarea.campo-entrada', { id, rows: String(Math.min(8, Math.max(2, valor.length))), spellcheck: 'false' });
      area.value = valor.join('\n');
      area.addEventListener('input', () => {
        const linhas = area.value.split('\n').map((l) => l.trim()).filter(Boolean);
        if (linhas.length) muda(chave, linhas);
      });
      return el('div.campo', {}, el('label.campo-rotulo', { for: id, texto: `${rotuloDe(chave)} · um por linha` }), area);
    }
    if (ehListaDeItens(valor)) {
      const comParte = (item, parte, texto) => (Array.isArray(item) ? item.map((x, n) => (String(n) === parte ? texto : x)) : { ...item, [parte]: texto });
      const trocaParte = (i, parte, texto) => muda(chave, estado.conteudo[chave].map((item, j) => (j === i ? comParte(item, parte, texto) : item)));
      const nomeDaParte = (item, parte) => (Array.isArray(item) ? `coluna ${Number(parte) + 1}` : rotuloDe(parte));
      return el('div.campo', {}, el('span.campo-rotulo', { texto: `${rotuloDe(chave)} · ${valor.length}` }),
        valor.map((item, i) => el('div.campo-item', {}, el('span.campo-rotulo', { texto: String(i + 1) }),
          Object.entries(item).map(([parte, texto]) => {
            const longo = String(texto).length > TEXTO_LONGO;
            const entrada = el(longo ? 'textarea.campo-entrada' : 'input.campo-entrada', { 'aria-label': `${nomeDaParte(item, parte)} ${i + 1}`, placeholder: nomeDaParte(item, parte), spellcheck: 'false', ...(longo ? { rows: '3' } : { type: 'text', autocomplete: 'off' }) });
            entrada.value = String(texto);
            entrada.addEventListener('input', () => trocaParte(i, parte, entrada.value));
            return entrada;
          }))));
    }
    // lista estruturada (programação com vários níveis): editável como dados
    const area = el('textarea.campo-entrada.campo-dados', { id, rows: '6', spellcheck: 'false' });
    area.value = JSON.stringify(valor, null, 1);
    area.addEventListener('input', () => {
      try {
        muda(chave, JSON.parse(area.value));
        area.removeAttribute('aria-invalid');
      } catch {
        area.setAttribute('aria-invalid', 'true');
      }
    });
    return el('div.campo', {}, el('label.campo-rotulo', { for: id, texto: `${rotuloDe(chave)} · dados` }), area);
  }

  function desenhaCampos() {
    const chaves = Object.keys(estado.molde.conteudo ?? {});
    caixaCampos.replaceChildren(...chaves.map((chave) => campo(chave, estado.conteudo[chave])));
    botaoFotos.hidden = !chaves.some((c) => ehFoto(estado.conteudo[c]) || ehListaDeFotos(estado.conteudo[c]));
  }

  botaoFotos.addEventListener('click', () => {
    estado.semente += 1;
    const acaso = sorte(estado.semente * 7919);
    const outra = (foto) => {
      const iguais = Object.keys(FOTOS).filter((f) => !FOTOS[f].arquivo && FOTOS[f].tom === FOTOS[foto].tom && arquivoDaFoto(f) !== arquivoDaFoto(foto));
      return iguais[Math.floor(acaso() * iguais.length)] ?? foto;
    };
    const novo = { ...estado.conteudo };
    for (const [chave, valor] of Object.entries(novo)) {
      if (ehFoto(valor)) novo[chave] = outra(valor);
      else if (ehListaDeFotos(valor)) novo[chave] = valor.map(outra);
    }
    estado.conteudo = novo;
    desenhaCampos();
    remonta({ noTempo: 0 });
    avisa();
  });

  botaoCopiar.addEventListener('click', async () => {
    const pacote = JSON.stringify({ molde: estado.molde.id, formato: estado.formato, conteudo: estado.conteudo }, null, 2);
    try {
      await navigator.clipboard.writeText(pacote);
      aviso.textContent = 'Conteúdo copiado: é este pacote que a geração preenche.';
    } catch {
      aviso.textContent = 'O navegador não deixou copiar.';
    }
  });

  botaoReferencia.addEventListener('click', () => {
    const mostrar = referencia.hidden;
    referencia.hidden = !mostrar;
    botaoReferencia.setAttribute('aria-pressed', String(mostrar));
    botaoReferencia.textContent = mostrar ? 'Esconder referência' : 'Ver referência';
    if (mostrar) {
      video.src = `referencia/${estado.molde.origem}.mp4`;
      video.play().catch(() => {});
    } else {
      video.pause();
    }
    remonta({ noTempo: estado.montado?.tl.time() ?? 0 });
  });

  // ---- transporte ----

  function pintaTocar() {
    const parado = !estado.montado || estado.montado.tl.paused();
    tocar.dataset.estado = parado ? 'parado' : 'tocando';
    tocar.setAttribute('aria-label', parado ? 'Tocar' : 'Pausar');
  }
  function alterna() {
    if (!estado.montado) return;
    estado.montado.tl.paused(!estado.montado.tl.paused());
    pintaTocar();
  }
  tocar.addEventListener('click', alterna);
  trilho.addEventListener('pointerdown', () => { estado.arrastando = true; });
  trilho.addEventListener('pointerup', () => { estado.arrastando = false; });
  trilho.addEventListener('input', () => {
    if (!estado.montado) return;
    estado.montado.tl.pause().time(Number(trilho.value));
    pintaTocar();
  });
  const acompanha = () => {
    if (!estado.montado) return;
    const t = estado.montado.tl.time();
    if (!estado.arrastando) trilho.value = String(t);
    trilho.style.setProperty('--p', String(estado.montado.duracao ? t / estado.montado.duracao : 0));
    tempo.textContent = `${relogio(t)} / ${relogio(estado.montado.duracao)} s`;
  };

  // ---- abrir, trocar, fechar ----

  function desenhaFormatos() {
    const formatos = estado.molde.formatos?.length ? estado.molde.formatos : ['4:5'];
    caixaFormatos.replaceChildren(...formatos.filter((f) => FORMATOS[f]).map((f) => {
      const botao = el('button', { type: 'button', 'aria-pressed': String(f === estado.formato), title: FORMATOS[f].nome, 'aria-label': `${FORMATOS[f].nome} ${f}`, texto: f });
      botao.addEventListener('click', () => {
        if (estado.formato === f) return;
        estado.formato = f;
        desenhaFormatos();
        remonta({ noTempo: 0, comEntrada: true });
        avisa();
      });
      return botao;
    }));
  }

  function mostra(molde, { formato } = {}) {
    estado.molde = molde;
    estado.tira = false;
    pintaTira();
    secaoCarrossel.hidden = !ehCarrossel(molde);
    estado.conteudo = structuredClone(molde.conteudo ?? {});
    estado.tempo = {};
    const aceitos = molde.formatos?.length ? molde.formatos : ['4:5'];
    estado.formato = aceitos.includes(formato ?? estado.formato) ? (formato ?? estado.formato) : aceitos[0];
    nome.textContent = molde.nome;
    const original = molde.origem === 'original';
    sobre.textContent = original ? `${molde.familia} · original TÉRA` : `${molde.familia} · ${molde.origem}`;
    // molde original não tem vídeo de referência
    botaoReferencia.hidden = true; // publicação: a referência não vai ao ar
    if (original && !referencia.hidden) {
      referencia.hidden = true;
      video.pause();
      botaoReferencia.setAttribute('aria-pressed', 'false');
      botaoReferencia.textContent = 'Ver referência';
    }
    caixaUsos.replaceChildren(...(molde.usos ?? []).map((u) => el('span.chapa.parada', { texto: USOS[u] ?? u })));
    if (!referencia.hidden) { video.src = `referencia/${molde.origem}.mp4`; video.play().catch(() => {}); }
    desenhaFormatos();
    desenhaCampos();
    aoAbrir(molde);
    avisa();
    return remonta({ noTempo: 0, comEntrada: true });
  }

  anterior.addEventListener('click', () => mostra(vizinho(estado.molde, -1)));
  seguinte.addEventListener('click', () => mostra(vizinho(estado.molde, 1)));
  fechar.addEventListener('click', () => dialogo.close());
  dialogo.addEventListener('click', (evento) => { if (evento.target === dialogo) dialogo.close(); });
  dialogo.addEventListener('keydown', (evento) => {
    if (evento.target.closest('input[type="text"], textarea')) return;
    if (evento.key === 'ArrowLeft' && evento.target !== trilho) mostra(vizinho(estado.molde, -1));
    else if (evento.key === 'ArrowRight' && evento.target !== trilho) mostra(vizinho(estado.molde, 1));
    else if (evento.key === ' ' && evento.target.tagName !== 'BUTTON') { evento.preventDefault(); alterna(); }
  });
  dialogo.addEventListener('close', () => {
    gsap.ticker.remove(acompanha);
    estado.pedido += 1;
    soltaCarrossel();
    camadas.solta();
    estado.montado?.desmonta();
    estado.montado = null;
    video.pause();
    aoFechar();
  });

  let esperaDoTamanho = 0;
  new ResizeObserver(() => {
    if (!dialogo.open || !estado.montado) return;
    clearTimeout(esperaDoTamanho);
    esperaDoTamanho = setTimeout(() => remonta({ noTempo: estado.montado?.tl.time() ?? 0 }), 300);
  }).observe(cena);

  let acordaTocando = false;
  return {
    /** A página-mãe escondeu a galeria, ou voltou a mostrá-la: a ficha aberta para e depois segue de onde estava. */
    repousa(sim) {
      if (!dialogo.open || !estado.montado) return;
      if (sim) {
        acordaTocando = !estado.montado.tl.paused();
        estado.montado.tl.pause();
        video.pause();
      } else if (acordaTocando) {
        acordaTocando = false;
        estado.montado.tl.play();
        if (!referencia.hidden) video.play().catch(() => {});
      }
    },
    /** O estúdio pede (ou deixa de pedir) uma escolha: o botão "Usar no Criar" aparece ou some. */
    escolhe(sim) {
      botaoUsar.hidden = !sim;
    },
    /**
     * A conversa do estúdio mudou o template: só entram as chaves que o template tem, com valor do mesmo jeito
     * (texto, lista, foto do banco), e o formato só se o template aceitar. Devolve o pacote como ficou.
     */
    aplica({ conteudo = {}, formato, tempo } = {}) {
      if (!estado.molde) return null;
      const mesmoJeito = (antes, novo) => {
        if (ehFoto(antes)) return ehFoto(novo);
        if (ehListaDeFotos(antes)) return ehListaDeFotos(novo);
        if (Array.isArray(antes)) return Array.isArray(novo);
        if (antes && typeof antes === 'object') return Boolean(novo) && typeof novo === 'object' && !Array.isArray(novo);
        return ehTextoSimples(novo);
      };
      const novo = { ...estado.conteudo };
      for (const [chave, valor] of Object.entries(conteudo ?? {})) {
        if (Object.hasOwn(novo, chave) && mesmoJeito(novo[chave], valor)) novo[chave] = valor;
      }
      estado.conteudo = novo;
      const aceitos = estado.molde.formatos?.length ? estado.molde.formatos : ['4:5'];
      const trocaDeFormato = Boolean(formato) && aceitos.includes(formato) && FORMATOS[formato] && formato !== estado.formato;
      if (trocaDeFormato) estado.formato = formato;
      if (tempo !== undefined) estado.tempo = ajustesLimpos(tempo);
      desenhaFormatos();
      desenhaCampos();
      remonta({ noTempo: 0, comEntrada: trocaDeFormato });
      return pacote();
    },
    /** A linha do tempo do estúdio: lê as camadas, põe ajustes, leva o cursor e toca. */
    tempo: {
      retrato: () => (estado.montado ? camadas.retrato() : null),
      instante: () => (estado.montado ? { t: estado.montado.tl.time(), duracao: estado.montado.duracao, tocando: !estado.montado.tl.paused() } : null),
      /** fim: o gesto acabou, o ajuste entra no template (e segue para o estúdio guardar). */
      ajusta(ajustes, { fim = false, n } = {}) {
        if (!estado.montado) return;
        const limpos = ajustesLimpos(ajustes);
        camadas.aplica(limpos);
        estado.montado.duracao = estado.montado.tl.duration();
        trilho.max = String(estado.montado.duracao);
        aoTempo({ ...camadas.retrato(), pedido: n }); // o estúdio sabe a qual pedido dele este retrato responde
        if (!fim) return;
        estado.tempo = limpos;
        avisa();
      },
      ir(t) {
        if (!estado.montado || !Number.isFinite(t)) return;
        estado.assenta?.kill();
        estado.montado.tl.pause().time(entre(t, 0, estado.montado.duracao));
        pintaTocar();
      },
      toca(sim) {
        if (!estado.montado) return;
        estado.montado.tl.paused(!sim);
        pintaTocar();
      },
      /** O estúdio tem a linha do tempo dele: o transporte da ficha sai de cena. */
      comLinha(sim) { dialogo.classList.toggle('com-linha', Boolean(sim)); },
    },
    abre(molde, opcoes) {
      if (!dialogo.open) {
        dialogo.showModal();
        gsap.ticker.add(acompanha);
        gsap.fromTo(painel, { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.6, ease: 'expo.out', clearProps: 'transform,opacity' });
      }
      return mostra(molde, opcoes);
    },
  };
}
