// Vocabulário TÉRA para os moldes. Tudo o que aparece escrito num molde sai daqui ou do campo `conteudo`
// do próprio molde: é o que a geração troca depois. Nada aqui anuncia espetáculo, data ou preço de verdade:
// são textos de exemplo, tirados do conceito e dos fatos da marca.

export const MARCA = Object.freeze({
  nome: 'TÉRA',
  assinatura: 'TÉRA Bradesco',
  conceito: 'Da matéria à luz',
  lugar: 'Mata São Paulo',
  endereco: 'Rua Itapeva, 538',
  cidade: 'São Paulo',
  perfil: '@terasaopaulo',
});

/** Os quatro rótulos de canto mais usados (alto-esq, alto-dir, base-esq, base-dir). */
export const CANTOS = Object.freeze([MARCA.nome, MARCA.conceito, MARCA.lugar, MARCA.perfil]);

export const PALAVRAS = Object.freeze([
  'Matéria', 'Luz', 'Presença', 'Comunhão', 'Ritual', 'Mistério', 'Criação', 'Origem', 'Subsolo', 'Pedra', 'Terra', 'Escavação',
]);

export const FRASES = Object.freeze([
  'Da matéria à luz',
  'O extraordinário tem endereço',
  'A terra é a origem',
  'A luz é a possibilidade',
  'O que não se mostra também se deseja',
  'Uma sala que muda a cada projeto',
  'No subsolo, o extraordinário',
  'Estar junto é o acontecimento',
]);

/**
 * Textos de post: título e texto de apoio, para peças que falam mais do que um cartaz. Saem do conceito e dos seis
 * atributos da casa; nenhum anuncia espetáculo, artista, data ou preço.
 */
export const POSTS = Object.freeze([
  { titulo: 'A terra é a origem', texto: 'A TÉRA fica no subsolo do antigo Hospital Matarazzo. É de baixo, da matéria, que a sala começa.' },
  { titulo: 'A luz é a possibilidade', texto: 'Três paredes e o teto são imagem. O que se vê muda de lugar e de escala a cada projeto.' },
  { titulo: 'Uma sala que muda a cada projeto', texto: 'Palco, plateia e imagem trocam de posição. O espaço tem muitos estados e nenhum é o definitivo.' },
  { titulo: 'Estar junto é o acontecimento', texto: 'Aqui o público participa. Cada pessoa vê de um ponto, e a noite só existe com todos na sala.' },
  { titulo: 'No subsolo, o extraordinário', texto: 'Muitas linguagens na mesma sala. Som, imagem e matéria falam ao corpo inteiro, não só aos olhos.' },
  { titulo: 'O extraordinário tem endereço', texto: 'Sala de espetáculos do Mata São Paulo. Rua Itapeva, 538, São Paulo. A programação sai em @terasaopaulo.' },
  { titulo: 'O que não se mostra também se deseja', texto: 'O tempo aqui é outro. A noite começa antes da primeira cena e continua depois da última.' },
  { titulo: 'Da matéria à luz', texto: 'Pedra, terra e concreto de um lado. Do outro, a imagem que ocupa as paredes e o teto. A sala vive entre os dois.' },
]);

/** Os seis atributos da sala, com uma linha cada. */
export const ATRIBUTOS = Object.freeze([
  { nome: 'Multilinguagem', texto: 'Muitas linguagens na mesma sala.' },
  { nome: 'Multissensorialidade', texto: 'O que se vê, se ouve e se sente.' },
  { nome: 'Multiperspectiva', texto: 'Cada lugar da sala vê outra coisa.' },
  { nome: 'Múltiplos estados do espaço', texto: 'A sala muda a cada projeto.' },
  { nome: 'Participação ativa', texto: 'O público faz parte.' },
  { nome: 'Tempo expandido', texto: 'A noite não cabe no relógio.' },
]);

export const DIAS =Object.freeze(['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']);
export const HORAS = Object.freeze(['19h', '20h', '21h', '22h']);

/** Programação de exemplo: nomes genéricos de formato, sem artista nem data real. */
export const PROGRAMA = Object.freeze([
  { quando: 'Quinta · 21h', o_que: 'Concerto', onde: 'Sala TÉRA' },
  { quando: 'Sexta · 21h', o_que: 'Criação original', onde: 'Sala TÉRA' },
  { quando: 'Sábado · 20h', o_que: 'Apresentação especial', onde: 'Sala TÉRA' },
  { quando: 'Domingo · 19h', o_que: 'Formato inédito', onde: 'Sala TÉRA' },
]);

/** Sinalização da casa: destinos e setas. */
export const SINAIS = Object.freeze([
  { destino: 'Plateia', seta: '↑' },
  { destino: 'Foyer', seta: '←' },
  { destino: 'Bilheteria', seta: '→' },
  { destino: 'Chapelaria', seta: '←' },
  { destino: 'Sanitários', seta: '↓' },
  { destino: 'Saída', seta: '→' },
]);

/**
 * Programação de exemplo em grupos (dia → sessões): [formato, uma linha, hora]. Nomes genéricos de formato, sem
 * artista, data ou preço de verdade. É o que os moldes de lista, mural e quadros mostram (a casa não comunica bar).
 */
export const GRADE = Object.freeze([
  { grupo: 'Quinta', itens: [['Concerto', 'som e imagem na sala inteira', '21h'], ['Criação original', 'feita para as quatro telas', '19h'], ['Sessão tardia', 'a sala em outro estado', '23h']] },
  { grupo: 'Sexta', itens: [['Sessão especial', 'palco e plateia trocam de lugar', '21h'], ['Formato inédito', 'cada lugar vê outra coisa', '20h']] },
  { grupo: 'Sábado', itens: [['Noite longa', 'começa antes da primeira cena', '20h'], ['Encontro', 'o público faz parte', '18h']] },
]);

/** Itens de interface: botões e ligações de página ou de perfil. */
export const LIGACOES = Object.freeze(['Programação', 'Ingressos', 'A sala', 'Como chegar', 'Acessibilidade', 'Imprensa', 'Contato']);

/**
 * Fotos do banco da marca (arquivos em midia/p e midia/g), com o que mostram.
 * Banco novo (21/11/2026): as cenas da sala em Gaussian splat das aplicações aprovadas, recortadas sem logo
 * (monta-banco.mjs), mais as fotos reais do espaço. cor: a luz âmbar e rosa da sala. pb: as mesmas cenas e a
 * sala real em preto e branco. Formato: r = retrato, p = paisagem, q = quadrado.
 */
const BANCO = Object.freeze({
  'splat__sala': { tom: 'cor', forma: 'p', ve: 'a sala em splat: pilar de pedra e escadas rolantes, bordas rasgadas sobre preto' },
  'splat__sala-r': { tom: 'cor', forma: 'r', ve: 'a sala em splat, de perto: o pilar e as duas escadas rolantes' },
  'splat__fuga': { tom: 'cor', forma: 'r', ve: 'riscos âmbar em fuga, a câmera atravessando a matéria' },
  'splat__corredor-teto': { tom: 'cor', forma: 'p', ve: 'corredor de pilares esticado em perspectiva, laranja sobre preto' },
  'splat__corredor-chao': { tom: 'cor', forma: 'p', ve: 'chão do corredor estirado em faixas âmbar' },
  'splat__escada-alto': { tom: 'cor', forma: 'p', ve: 'topo das escadas rolantes derretendo, claraboia azul ao fundo' },
  'splat__escada-base': { tom: 'cor', forma: 'p', ve: 'base das escadas rolantes em ondas, pontos de luz laranja' },
  'splat__riscos': { tom: 'cor', forma: 'p', ve: 'cortina de riscos verticais, âmbar e rosa caindo do preto' },
  'splat__riscos-r': { tom: 'cor', forma: 'r', ve: 'riscos verticais de luz âmbar caindo do preto' },
  'splat__relva': { tom: 'cor', forma: 'q', ve: 'relva de partículas rosa, verde e creme' },
  'splat__relva-r': { tom: 'cor', forma: 'r', ve: 'campo de partículas rosa e creme, denso' },
  'splat__borrao': { tom: 'cor', forma: 'p', ve: 'faixas horizontais rosa e laranja, a sala virando luz' },
  'splat__borrao-r': { tom: 'cor', forma: 'r', ve: 'faixas horizontais rosa e pêssego, lisas' },
  'splat__borrao-q': { tom: 'cor', forma: 'q', ve: 'faixas rosa desfiando em laranja queimado' },
  'splat__diagonais': { tom: 'cor', forma: 'p', ve: 'faixas diagonais âmbar e verde, superfície esticada' },
  'splat__sala-larga': { tom: 'cor', forma: 'p', ve: 'a sala em splat, arquivo largo e grande para atravessar várias lâminas' },
  'splat__corredor-largo': { tom: 'cor', forma: 'p', ve: 'o chão do corredor em faixas âmbar, panorâmico, para atravessar várias lâminas' },
  'sala__pilares-cor': { tom: 'cor', forma: 'p', ve: 'a sala real: fileira de pilares brutos iluminados em laranja' },
  'splat-pb__sala': { tom: 'pb', forma: 'p', ve: 'a sala em splat, preto e branco: pilar e escadas rolantes' },
  'splat-pb__sala-r': { tom: 'pb', forma: 'r', ve: 'a sala em splat, preto e branco, de perto' },
  'splat-pb__fuga': { tom: 'pb', forma: 'r', ve: 'riscos em fuga, preto e branco' },
  'splat-pb__riscos-r': { tom: 'pb', forma: 'r', ve: 'riscos verticais de luz, preto e branco' },
  'splat-pb__relva-r': { tom: 'pb', forma: 'r', ve: 'campo de partículas, preto e branco' },
  'splat-pb__borrao-r': { tom: 'pb', forma: 'r', ve: 'faixas horizontais de luz, preto e branco' },
  'sala__escada-rolante': { tom: 'pb', forma: 'p', ve: 'a sala real: pilar de pedra e escadas rolantes no subsolo' },
  'sala__pilares': { tom: 'pb', forma: 'p', ve: 'a sala real: fileira de pilares brutos iluminados de baixo' },
  // tiradas da ferramenta Matéria (gerador-materia/), limpas, sem logo
  'materia__corredor-fuga': { tom: 'cor', forma: 'p', ve: 'a sala por dentro da malha: pilares de pedra em laranja, uma lâmina rosa atravessando' },
  'materia__corredor-retrato': { tom: 'cor', forma: 'r', ve: 'o corredor de pilares em pé, a pedra iluminada de baixo' },
  'materia__fuga-lente-larga': { tom: 'cor', forma: 'r', ve: 'a parede virando fuga radial rosa, um pilar aceso no fundo' },
  'materia__borrao-rasante': { tom: 'cor', forma: 'p', ve: 'borrão horizontal creme e rosa sobre pedra escura' },
  'materia__riscos-verticais': { tom: 'cor', forma: 'r', ve: 'riscos verticais laranja, rosa e preto' },
  'materia__faixas-diagonais': { tom: 'cor', forma: 'p', ve: 'faixas diagonais rosa e terra, superfície esticada' },
  'materia__relva-surfels': { tom: 'cor', forma: 'q', ve: 'relva de partículas rosa com a sala laranja no horizonte' },
  'materia__relva-franjas': { tom: 'cor', forma: 'q', ve: 'relva em franjas verde, rosa e vermelho' },
  'materia__surfels-nuvem': { tom: 'cor', forma: 'p', ve: 'nuvem de partículas rosa e marrom, de lado' },
  'materia__nuvem-marrom': { tom: 'cor', forma: 'p', ve: 'riscos marrons e laranja em diagonal, escuro' },
  'materia__sala-rasgada': { tom: 'cor', forma: 'q', ve: 'a sala reconhecível, pilares e chão com as bordas rasgadas sobre preto' },
  'materia__sala-rasgada-alta': { tom: 'cor', forma: 'r', ve: 'a sala vista de cima, teto e pilares com as bordas rasgadas' },
  'materia__fatias': { tom: 'cor', forma: 'p', ve: 'a sala cortada em fatias, um pilar desfiando no centro' },
  'materia__luz-faixa': { tom: 'cor', forma: 'r', ve: 'escuro com uma faixa de luz âmbar varrendo o chão e um pilar' },
  'materia-pb__escadas-rasgadas': { tom: 'pb', forma: 'r', ve: 'pilar e escadas rolantes em relevo, preto e branco, bordas rasgadas' },
  'materia-pb__escadas-riscos': { tom: 'pb', forma: 'r', ve: 'riscos verticais de luz em cinza' },
  'materia-pb__ondas': { tom: 'pb', forma: 'p', ve: 'ondas e faixas em cinza, a sala esticada de lado' },
});

/** O banco anterior (imagens geradas, não são da sala). Fica como opção: abra a galeria com ?banco=antigo. */
const BANCO_ANTIGO = Object.freeze({
  'sacralidade-1': { tom: 'pb', forma: 'r', ve: 'parede de pedra cortada por uma faixa de luz na diagonal' },
  'sacralidade-2': { tom: 'pb', forma: 'r', ve: 'galeria de arcos de concreto com um rasgo de luz no chão' },
  'sacralidade-3': { tom: 'pb', forma: 'r', ve: 'luz caindo sobre alvenaria bruta e entulho' },
  'sacralidade-4': { tom: 'pb', forma: 'r', ve: 'janela estreita iluminando parede de tijolo' },
  'sacralidade-5': { tom: 'pb', forma: 'r', ve: 'escada de pedra descendo no escuro, um ponto de luz no fundo' },
  'sacralidade-banco-1': { tom: 'pb', forma: 'r', ve: 'corredor escavado com degraus e uma luz ao fundo' },
  'comunhao-banco-2': { tom: 'pb', forma: 'r', ve: 'piso de tábuas com um facho de luz vindo do alto' },
  'ineditismo-banco-1': { tom: 'pb', forma: 'r', ve: 'estrutura de palco e treliças dentro da ruína' },
  'ineditismo-banco-2': { tom: 'pb', forma: 'r', ve: 'nicho de pedra com um plano de luz suave no centro' },
  'materia-luz__limiar-de-luz': { tom: 'cor', forma: 'r', ve: 'silhueta de uma pessoa diante de uma coluna de luz rosa e azul' },
  'materia-luz__patrimonio-cru': { tom: 'cor', forma: 'p', ve: 'salão antigo em tons de âmbar com velas no chão' },
  'materia-luz__vao-das-portas': { tom: 'cor', forma: 'p', ve: 'portas altas abertas com terra iluminada derramando para dentro' },
  'materia-luz__vigas-contra-rocha': { tom: 'cor', forma: 'p', ve: 'vigas de madeira e rocha sob luz âmbar e poeira' },
  'arquitetura__casarao-ambar': { tom: 'cor', forma: 'p', ve: 'casarão iluminado à noite entre árvores' },
  'arquitetura__fita-digital-escadaria': { tom: 'cor', forma: 'r', ve: 'fita de luz líquida colorida descendo uma escadaria vermelha' },
  'arquitetura__rio-digital-arquitetura': { tom: 'cor', forma: 'p', ve: 'rio de luz iridescente correndo entre pilares' },
  'granular__pointcloud-granular': { tom: 'cor', forma: 'p', ve: 'relevo de pontos de luz coloridos sobre preto' },
  'granular__subsolo-vagalumes': { tom: 'cor', forma: 'p', ve: 'túnel de tijolos escuro com pontos de luz azuis' },
  'mata__botanica-iridescente': { tom: 'cor', forma: 'r', ve: 'folhas com brilho azul e violeta no escuro' },
  'plasma__ingresso-materia': { tom: 'cor', forma: 'p', ve: 'cartão preto com um risco iridescente sobre pedra' },
  'plasma__macro-fluido-perlaceo': { tom: 'cor', forma: 'q', ve: 'fluido perolado em leque, vermelho, verde e azul' },
  'plasma__materia-plasma-hero': { tom: 'cor', forma: 'p', ve: 'ondas de plasma azul e magenta sobre preto' },
  'plasma__ooh-plasma-borda': { tom: 'cor', forma: 'r', ve: 'painel de rua à noite com luz iridescente escorrendo pela borda' },
  'plasma__plasma-rocha-macro': { tom: 'cor', forma: 'p', ve: 'luz colorida brotando de dentro de uma rocha' },
  'plasma__tubos-organicos-mata': { tom: 'cor', forma: 'p', ve: 'tubos de luz rosa e azul enrolados no escuro' },
  'silhuetas__silhuetas-contraluz': { tom: 'cor', forma: 'p', ve: 'silhuetas de pessoas contra uma névoa azul e magenta' },
});

/** Cada foto do banco anterior e a que entra no lugar dela (mesma forma sempre que deu). */
const TROCAS = Object.freeze({
  'sacralidade-1': 'splat-pb__sala-r',
  'sacralidade-2': 'sala__pilares',
  'sacralidade-3': 'splat-pb__riscos-r',
  'sacralidade-4': 'splat-pb__fuga',
  'sacralidade-5': 'sala__escada-rolante',
  'sacralidade-banco-1': 'materia-pb__escadas-rasgadas',
  'comunhao-banco-2': 'splat-pb__borrao-r',
  'ineditismo-banco-1': 'splat-pb__relva-r',
  'ineditismo-banco-2': 'materia-pb__escadas-riscos',
  'materia-luz__limiar-de-luz': 'splat__sala-r',
  'materia-luz__patrimonio-cru': 'materia__corredor-fuga',
  'materia-luz__vao-das-portas': 'splat__borrao',
  'materia-luz__vigas-contra-rocha': 'splat__corredor-chao',
  'arquitetura__casarao-ambar': 'sala__pilares-cor',
  'arquitetura__fita-digital-escadaria': 'splat__fuga',
  'arquitetura__rio-digital-arquitetura': 'materia__faixas-diagonais',
  'granular__pointcloud-granular': 'materia__surfels-nuvem',
  'granular__subsolo-vagalumes': 'splat__escada-base',
  'mata__botanica-iridescente': 'splat__riscos-r',
  'plasma__ingresso-materia': 'splat__diagonais',
  'plasma__macro-fluido-perlaceo': 'materia__relva-surfels',
  'plasma__materia-plasma-hero': 'splat__corredor-teto',
  'plasma__ooh-plasma-borda': 'materia__riscos-verticais',
  'plasma__plasma-rocha-macro': 'splat__escada-alto',
  'plasma__tubos-organicos-mata': 'splat__riscos',
  'silhuetas__silhuetas-contraluz': 'splat__sala',
});

const QUER_O_ANTIGO = typeof location !== 'undefined' && new URLSearchParams(location.search).get('banco') === 'antigo';

/**
 * Todas as fotos que um molde pode citar. Os nomes do banco anterior continuam valendo: cada um aponta para a
 * foto nova (campo `arquivo`) e já traz a forma e a descrição dela.
 */
export const FOTOS = Object.freeze({
  ...BANCO,
  ...Object.fromEntries(Object.entries(BANCO_ANTIGO).map(([id, dados]) => [
    id,
    QUER_O_ANTIGO ? dados : Object.freeze({ ...BANCO[TROCAS[id]], arquivo: TROCAS[id] }),
  ])),
});

/** Nome do arquivo (sem extensão) em midia/p e midia/g para uma foto citada por um molde. */
export const arquivoDaFoto = (id) => FOTOS[id]?.arquivo ?? id;

const DO_BANCO = Object.keys(QUER_O_ANTIGO ? { ...BANCO_ANTIGO, 'sala__escada-rolante': 0, 'sala__pilares': 0 } : BANCO);
export const FOTOS_PB = Object.freeze(DO_BANCO.filter((id) => FOTOS[id].tom === 'pb'));
export const FOTOS_COR = Object.freeze(DO_BANCO.filter((id) => FOTOS[id].tom === 'cor'));
export const TODAS_AS_FOTOS = Object.freeze(DO_BANCO);
