![ARTEMIS — Lunar Landing Site Navigator](assets/banner.svg)

# ARTEMIS — Lunar Landing Site Navigator

Ferramenta 3D para explorar um terreno lunar e avaliar locais de pouso pela visibilidade do Sol e da Terra ao longo do tempo.

<a href="https://developer.mozilla.org/pt-BR/docs/Web/JavaScript"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" width="30" alt="JavaScript"></a> <a href="https://threejs.org"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/threejs/threejs-original.svg" width="30" alt="Three.js"></a> <a href="https://nodejs.org"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg" width="30" alt="Node.js"></a>

![A Lua 3D do ARTEMIS girando](docs/artemis-lua-girando.gif)

_A Lua do ARTEMIS girando: o globo usa o mosaico real da Lua da NASA (LROC WAC 4K) com relevo do altímetro LOLA e o terreno é gerado por código._

## 📋 Sobre

O ARTEMIS é um navegador de locais de pouso lunar. Ele gera um terreno da Lua por código (um modelo digital de elevação sintético, com crateras), renderiza a cena em 3D no navegador e calcula, para cada local candidato, o perfil de horizonte em 360 graus e quanto tempo o Sol e a Terra ficam visíveis acima dele — informação que decide se um ponto serve para pousar, gerar energia e se comunicar com a Terra.

Este é o **Incremento 1** do projeto: o algoritmo de horizonte e a visibilidade geométrica são reais; o relevo do terreno, o Sol e a Terra são sintéticos e simulados; o globo lunar usa dados reais da NASA — mosaico de cor LROC WAC 4K e elevação LOLA (normal map + displacement) do CGI Moon Kit (SVS 4720); o terreno de pouso e as efemérides continuam sintéticos/simulados, como o próprio projeto avisa. O próximo passo planejado é trocar o terreno sintético por um recorte real do LOLA e as posições simuladas por efemérides SPICE.

![Cena principal do ARTEMIS, com a Lua 3D e o painel dos sítios de demonstração](docs/artemis-cena.png)

_A cena principal do aplicativo: a Lua realista com textura NASA LROC/LOLA, a galáxia espiral de partículas ao fundo e o painel com os sítios de demonstração (A, B e C)._


---

## ✨ Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| Terreno procedural | DEM sintético de 128 x 128 pontos (40 x 40 km) com crateras de bacia, borda e ejecta geradas por código |
| Perfil de horizonte | Horizonte calculado por ray marching com curvatura lunar, em 360 azimutes por local |
| Visibilidade do Sol e da Terra | Séries temporais de visibilidade ao longo de um mês sinódico, com estados visível, parcial e oculto |
| Métricas por local | Percentual de tempo visível, maior janela contínua e número de transições |
| Cena 3D | Terreno texturizado por código, globo lunar realista (NASA LROC 4K + LOLA), galáxia espiral de partículas animada, câmera e linha do tempo interativas |
| Acabamento 3D/fundo | Galáxia espiral 3D de partículas (76 mil pontos: braços, bojo, faixas de poeira e rotação diferencial no shader), faixa da Via Láctea em partículas, Lua realista: mosaico LROC WAC 4096×2048, normal map gerado da elevação LOLA, displacement + bump do mesmo LOLA, Sol de lado com terminador marcado, albedo escuro real e earthshine fraca (molde STL anterior virou só fallback sem textura), cor sRGB + tone mapping ACES, halo de earthshine e cometas cenográficos — nenhum fundo é imagem pronta |
| Identidade visual | Marca própria (Lua cheia com mares/crateras e terminador, órbita passando atrás e na frente, trajetória pontilhada até o polo sul marcado em amarelo suave) no favicon, no topo e na tela inicial; banner do README na mesma pegada — vidro escuro, azul claro e amarelo só como dado do Sol |
| Textura sempre + polo em alta resolução | O globo e o terreno nascem texturizados (textura procedural síncrona no primeiro quadro, sem fase lisa enquanto a NASA baixa; preload das imagens) e trocam para o mosaico LROC 4K com earthshine no lado escuro; no polo, malha visual densa (384×384 desktop / 256×256 celular, micro-relevo só de desenho — núcleo científico intacto), textura de 4096 (2048 no celular) a partir do recorte das terras altas do sul da imagem NASA + detalhe fino, anisotropia 16, sombra que não vira breu e câmera menos deitada — sem pixelado no zoom |
| Solo fluido + Lua distante com contraste | Solo sem “queijo suíço”: craterinhas só de desenho caíram de 750 para 170 na malha (rasas) e de ~900 para ~200 na textura do polo, com bordas em gradiente suave em vez de anel duro, micro-relevo e normal map mais leves e segunda passada suavizada da imagem NASA (reduz e amplia de volta — funde o grão do JPEG sem blur de canvas, que travava) com tom aprofundado; de longe, Lua com menos luz ambiente/earthshine e exposição calibrada (mares escuros de verdade, sem branco lavado), normal/displacement mais suaves e supersampling de 1,5× em desktop 1× para borda e textura sem serrilhado |
| Borda da Lua suave | A silhueta (limb) não craquela mais: o displacement usa a elevação LOLA suavizada (reduz para 256×128 e amplia de volta, com cópias laterais para a emenda de longitude não virar degrau) em escala baixa (0,16), normal/bump mais leves no ângulo rasante e malha do globo mais densa (512×256 desktop / 320×160 celular) — só o relevo largo mexe no contorno, o detalhe fino fica na textura/normal |
| Interface limpa | Painéis de vidro escuro com bordas suaves, escolhas (sítios e câmera) em grade espaçada sem sobreposição — o marcador do polo some em vez de ficar por cima do cartão —, ação principal em branco neutro e amarelo suave só como dado do Sol; seleção em azul claro, layout conferido em desktop e celular |
| Mobile flexível | Vertical e horizontal de verdade: celular deitado não cai no layout desktop — quem manda é a altura, painéis viram colunas laterais com rolagem própria (um por vez), topo e linha do tempo compactos, tela inicial larga e baixa com o botão sempre visível, `100dvh` + safe-area do notch nos dois sentidos e cena 3D reajustada ao girar; conferido em prints de 320×568 a 932×430 nos dois sentidos, sem sobreposição |
| Toque e acessibilidade | Pinça para zoom no celular, `prefers-reduced-motion` respeitado (sem rotação/cometas automáticos), aviso claro se o Three.js/WebGL não carregar |
| Testes do núcleo | O núcleo científico roda sem DOM e tem testes próprios (`tests/core.test.js`) |

<img src="docs/artemis-terreno.png" alt="Relevo sombreado do terreno sintético gerado pelo núcleo do ARTEMIS" width="420">

_O relevo do terreno sintético (o DEM gerado pelo núcleo do projeto, com a grande cratera do Sítio A): é sobre esse terreno que o horizonte e a visibilidade são calculados._


---

## 🔭 Os locais candidatos

| Local | Posição no terreno | Expectativa |
|---|---|---|
| Sítio A — piso da cratera | Depressão de 9 km de raio | Horizonte alto em todas as direções |
| Sítio B — pico | Massivo isolado de cerca de 2 km | Horizonte baixo, Sol visível por mais tempo |
| Sítio C — borda da cratera | Aresta entre a depressão e o terreno aberto | Caso intermediário |

![Vista do terreno no polo sul, com o painel de dados do Sítio A](docs/artemis-polo-sul.png)

_Vista do terreno no polo sul ao lado do painel de dados de um sítio: perfil do horizonte em 360 graus e a visibilidade do Sol e da Terra ao longo do tempo._

---

## 🗂️ Estrutura do repositório

| Caminho | O que é |
|---|---|
| `index.html` | Marcação da interface (favicon e tela inicial com a marca) |
| `assets/logo.svg` · `assets/favicon.svg` · `assets/banner.svg` | Identidade visual: marca, favicon e banner do README |
| `assets/logo.png` · `assets/apple-touch-icon.png` | Marca em PNG (compartilhamento e ícone de tela inicial) |
| `css/style.css` | Estilos (paleta azul/amarelo em variáveis CSS) |
| `js/core.js` | Núcleo científico, sem DOM: DEM sintético, horizonte por ray marching com curvatura, visibilidade do Sol e da Terra, janelas e métricas |
| `js/procedural.js` | Textura do terreno gerada por código |
| `js/galaxy.js` | Galáxia espiral 3D de partículas + faixa da Via Láctea (shader, rotação diferencial) |
| `assets/moon-color-4k.jpg` | Mosaico de cor real da Lua, LROC WAC 4096×2048 (NASA SVS CGI Moon Kit, domínio público) |
| `assets/moon-albedo-4k.jpg` | Albedo do globo derivado do mosaico LROC: escurecido e neutralizado para o albedo real da Lua (~0,12), sem o bege claro do mosaico cru |
| `assets/moon-normal-4k.jpg` | Normal map 4096×2048 gerado da elevação LOLA (Sobel, relevo realçado) |
| `assets/moon-height-2k.jpg` | Elevação LOLA 2048×1024 para displacement + bump |
| `js/moon-data.js` | Molde 3D anterior (`moon_3_s9zv.stl` amostrado) — hoje só fallback se a textura NASA não carregar |
| `js/app.js` | Cena 3D, câmera, linha do tempo e painéis |
| `tests/core.test.js` | Testes do núcleo científico |
| `package.json` | Metadados do projeto e o script de testes |
| `LEIA-ME.md` | Notas originais do projeto (o que é real e o que é demonstração) |


---

## 🛠️ Tecnologias

| Tecnologia | Uso |
|---|---|
| JavaScript (puro) | Núcleo científico, geração procedural e interface |
| Three.js (via CDN) | Cena 3D do terreno e do globo lunar |
| HTML5 e CSS3 | Interface e estilos |
| Node.js | Execução dos testes do núcleo |


---

## 🚀 Como executar

1. Clone o repositório.
2. Dê dois cliques em `index.html` (é preciso internet para carregar o Three.js via cdnjs).
3. Para rodar os testes do núcleo: `npm test` (ou `node tests/core.test.js`).


---

## 📌 Status

Incremento 1 concluído: três locais candidatos avaliáveis na cena 3D. Próximo passo planejado: dados reais (LOLA e SPICE) no lugar dos sintéticos.

Melhorias recentes de cena (sem mudar o núcleo científico nem as métricas): solo com bem menos buracos e textura mais real/fluida (craterinhas de desenho reduzidas e rasas, bordas suaves, imagem NASA suavizada e com tom aprofundado) e Lua distante com mais contraste/qualidade (menos earthshine, supersampling no desktop); textura sempre visível de longe e no polo (sem fase lisa, malha visual densa, textura do terreno em alta resolução, luz do polo legível) e ícone refeito (Lua cheia com terminador, órbita e polo marcado); fundo refeito sem imagem pronta — galáxia espiral 3D de partículas girando com rotação diferencial, faixa da Via Láctea em partículas e Lua realista com dados NASA (LROC WAC 4K + normal/displacement LOLA; antes era o molde STL com cor por vértice, que virou fallback); cor sRGB/ACES e texturas de albedo em sRGB, halo atrás da Lua, marcador do polo que some quando ele está atrás do globo, sombra visual do terreno com cache por azimute/elevação (menos ray marching por quadro), `dt` limitado ao voltar de outra aba, suavização de câmera independente da taxa de quadros, zoom por pinça e respeito a `prefers-reduced-motion`.
