# TÉRA · Templates

Os 119 templates de movimento do TÉRA Bradesco, em arquivo aberto: HTML, CSS e JavaScript, com animação em GSAP.
É a mesma página que está no ar em **https://tera-templates.vercel.app/** (foto do dia 02/12/2026).

![A grade de templates](capturas/grade-mesa.png)

## Ver

Abra o link acima. Cada azulejo é um template tocando. Clicar abre a ficha: ali dá para trocar texto e imagem,
mudar de formato (post 4:5, story 9:16, quadrado 1:1, tela 16:9, painel 3:1) e arrastar o tempo.

## Abrir no computador

A página carrega os templates como módulos, então precisa de um servidor local (dois cliques no `index.html` não bastam).
Qualquer um serve:

- **VS Code:** abrir a pasta e usar a extensão *Live Server* ("Open with Live Server" no `index.html`).
- **Node:** `npx serve` dentro da pasta e abrir o endereço que ele mostra.

Não tem instalação nem etapa de montagem: o que está na pasta é o que roda.

## Onde está cada coisa

| Pasta ou arquivo | O que é |
|---|---|
| `js/moldes/` | Um arquivo por template (119). É aqui que se mexe no desenho e no movimento de cada um. |
| `moldes.json` | A lista dos templates que a página mostra. Template novo entra aqui. |
| `js/motor.js` | Monta o template no palco e devolve a linha do tempo. O contrato de um template está no alto do arquivo. |
| `js/conteudo.js` | Textos e fotos de exemplo que os templates usam (nome da marca, programação, banco de fotos). |
| `js/acento.js`, `js/cubo.js`, `js/simples.js`, `js/logo-*.js` | As famílias: vários templates nascem da mesma base (acento do logo, cubo da sala, entra e sai simples, logo em movimento). |
| `js/galeria.js`, `js/ficha.js` | A página em volta: a grade e a ficha de cada template. |
| `css/tokens.css` | Cores, letras e medidas da identidade. |
| `css/moldes.css` | O que vale para toda peça dentro do palco. |
| `marca/` | O logo TÉRA Bradesco em SVG (em linha, empilhado e só a marca; preto e branco). |
| `midia/g`, `midia/p` | As fotos de exemplo, em tamanho grande e pequeno. |
| `vendor/` | GSAP e complementos (SplitText, CustomEase, Flip, Observer). |

## Como é um template

Cada arquivo de `js/moldes/` exporta um objeto:

```js
export default {
  id: 'bump',                 // o nome do arquivo
  nome: 'Fita',               // o nome que aparece na grade
  familia: 'carrossel',
  usos: ['slideshow', 'midia-interna'],
  formatos: ['4:5', '9:16', '16:9'],
  conteudo: { /* textos e fotos que a ficha deixa trocar */ },
  css: `/* o estilo, só deste template */`,
  monta(palco, c, k) { /* cria os elementos e devolve a timeline do GSAP */ },
};
```

Tudo o que se mexe fica dentro da timeline devolvida por `monta`. É isso que deixa a ficha pausar, arrastar o tempo e
parar num quadro exato. As medidas dentro do palco são relativas ao tamanho da peça (`cqw`, `cqh`, `cqmin`), para o
mesmo template servir em todos os formatos.

## Identidade

- **Cores:** preto e branco. A cor entra só como luz (o degradê `--luz` em `css/tokens.css`).
- **Letras:** Mundial nos títulos e Indivisible no texto, as duas do Adobe Fonts (chegam pela internet; sem conexão a
  página cai nas letras de reserva). IBM Plex Mono nos rótulos.
- **Títulos:** caixa de frase, peso 500.
- **Logo:** só preto ou branco, nunca deformado. A assinatura é "TÉRA Bradesco".
- **Dentro das peças:** nada redondo, e o texto nunca vai dentro de uma chapa (caixa de cor atrás da letra).

## O que não está aqui

Só os templates do TÉRA. Os vídeos de referência, o som e a música ficaram de fora.

Material de trabalho da marca TÉRA Bradesco, para uso no projeto.
