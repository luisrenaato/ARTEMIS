# 🌙 ARTEMIS — Lunar Landing Site Navigator

Ferramenta 3D para explorar um terreno lunar e avaliar locais de pouso pela visibilidade do Sol e da Terra ao longo do tempo.

<a href="https://developer.mozilla.org/pt-BR/docs/Web/JavaScript"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" width="30" alt="JavaScript"></a> <a href="https://threejs.org"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/threejs/threejs-original.svg" width="30" alt="Three.js"></a> <a href="https://nodejs.org"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg" width="30" alt="Node.js"></a>

![A Lua 3D do ARTEMIS girando](docs/artemis-lua-girando.gif)

_A Lua do ARTEMIS girando: o globo e o terreno são gerados por código, sem nenhuma imagem pronta._

## 📋 Sobre

O ARTEMIS é um navegador de locais de pouso lunar. Ele gera um terreno da Lua por código (um modelo digital de elevação sintético, com crateras), renderiza a cena em 3D no navegador e calcula, para cada local candidato, o perfil de horizonte em 360 graus e quanto tempo o Sol e a Terra ficam visíveis acima dele — informação que decide se um ponto serve para pousar, gerar energia e se comunicar com a Terra.

Este é o **Incremento 1** do projeto: o algoritmo de horizonte e a visibilidade geométrica são reais; o relevo, a Lua, o Sol e a Terra são sintéticos e simulados (não são dados LOLA nem efemérides SPICE, como o próprio projeto avisa). O próximo passo planejado é trocar o terreno sintético por um recorte real do LOLA e as posições simuladas por efemérides SPICE.

![Cena principal do ARTEMIS, com a Lua 3D e o painel dos sítios de demonstração](docs/artemis-cena.png)

_A cena principal do aplicativo: a Lua 3D gerada pelo projeto e o painel com os sítios de demonstração (A, B e C)._


---

## ✨ Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| Terreno procedural | DEM sintético de 128 x 128 pontos (40 x 40 km) com crateras de bacia, borda e ejecta geradas por código |
| Perfil de horizonte | Horizonte calculado por ray marching com curvatura lunar, em 360 azimutes por local |
| Visibilidade do Sol e da Terra | Séries temporais de visibilidade ao longo de um mês sinódico, com estados visível, parcial e oculto |
| Métricas por local | Percentual de tempo visível, maior janela contínua e número de transições |
| Cena 3D | Terreno e globo lunar texturizados por código, céu estrelado, câmera e linha do tempo interativas |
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
| `index.html` | Marcação da interface |
| `css/style.css` | Estilos (paleta azul/amarelo em variáveis CSS) |
| `js/core.js` | Núcleo científico, sem DOM: DEM sintético, horizonte por ray marching com curvatura, visibilidade do Sol e da Terra, janelas e métricas |
| `js/procedural.js` | Lua (globo) e textura do terreno gerados por código |
| `js/app.js` | Cena 3D, câmera, linha do tempo e painéis |
| `js/ui.js` | Painéis recolhíveis (sítios, dados e tempo), com comportamento próprio no celular |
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

## 🧭 Como usar, passo a passo

1. **Gire a Lua** arrastando a cena, para se localizar.
2. Clique em **“Descer ao polo sul”** — é perto do polo sul que as próximas missões vão pousar, e é lá que o terreno de demonstração fica.
3. **Escolha um sítio** (A, B ou C) no painel de sítios. A câmera desce até ele e o painel de dados mostra o perfil do horizonte e as métricas daquele lugar.
4. Aperte **“Reproduzir”** na linha do tempo e veja o mês sinódico (29,53 dias) passar: o Sol e a Terra sobem e descem em relação ao horizonte do sítio, nas velocidades de 6 h/s ou 1 d/s.
5. Compare os três sítios repetindo o passo 3 — a pergunta que o ARTEMIS responde para cada um é dupla: **tem Sol ali?** (energia) e **dá para ver a Terra dali?** (comunicação).

No celular, os painéis de sítios, dados e tempo recolhem pelos botões do topo, para a cena 3D ficar com a tela.

---

## 📐 Como ler os resultados

Para cada sítio, o núcleo calcula primeiro o **perfil de horizonte**: em cada um dos 360 azimutes (0° = norte, 90° = leste), qual é a elevação do ponto mais alto do terreno naquela direção, já descontada a curvatura da Lua (raio de 1.737,4 km). Depois, hora a hora ao longo de um mês sinódico, ele compara a elevação do Sol e da Terra com o horizonte na direção deles:

| Estado | Significado |
|---|---|
| Visível | O disco inteiro (Sol ou Terra) está acima do horizonte |
| Parcial | Parte do disco está acima e parte atrás do terreno |
| Oculto | O disco inteiro está abaixo do horizonte |

Dessa série hora a hora saem as métricas do painel:

| Métrica | O que ela diz |
|---|---|
| Sol visível / Terra com visada | Percentual do mês sinódico em que o corpo está visível ou parcial |
| Maior período de Sol | A maior janela contínua de Sol, em horas — é o que dimensiona bateria e operação |
| Transições do Sol | Quantas vezes o Sol entra ou sai de vista no mês |

---

## 🔢 Os três sítios, em números

Valores calculados pelo núcleo sobre o terreno sintético (os mesmos que os testes conferem):

| Sítio | Horizonte (mín.–máx.) | Sol visível | Maior período de Sol | Transições | Terra com visada |
|---|---|---|---|---|---|
| A — piso da cratera | 8,77°–10,95° | 0,0% | 0 h | 0 | 0,0% |
| B — pico | −0,09°–19,43° | 52,8% | 270 h | 2 | 0,0% |
| C — borda da cratera | −0,09°–28,05° | 33,0% | 234 h | 2 | 36,2% |

A leitura é direta: no piso da cratera (A), o horizonte nunca baixa de 8,77°, e o Sol simulado nunca passa disso — um pouso ali ficaria no escuro o mês inteiro. O pico (B) é o campeão de Sol, com uma janela contínua de 270 horas, mas nunca enxerga a Terra. A borda (C) troca parte do Sol por comunicação: é o único dos três com visada para a Terra. É exatamente esse tipo de troca que a escolha de um local de pouso precisa pesar.

---

## ✅ O que é real e o que é demonstração

| Parte | Estado |
|---|---|
| Algoritmo de horizonte (ray marching com curvatura lunar) | Real |
| Visibilidade geométrica do Sol e da Terra e métricas | Real |
| Relevo (DEM de 128 x 128 sobre 40 x 40 km) | Sintético, gerado por código — não é dado LOLA |
| Posições do Sol e da Terra | Simuladas — não são efemérides SPICE |
| Lua, textura do terreno e céu | Gerados por código, sem imagem pronta |

---

## 🧪 Testes

`npm test` roda 11 verificações do núcleo científico, sem navegador: o mergulho do horizonte sem terreno confere com a fórmula analítica, os azimutes de norte e leste apontam para onde devem, a curvatura bate com o valor esperado a 9 km, o piso da cratera recebe menos Sol que o pico, e nenhum perfil gera NaN. O núcleo (`js/core.js`) não depende do DOM justamente para poder ser testado assim, direto no Node.

---

## 📖 Glossário rápido

| Termo | Significado |
|---|---|
| DEM | Modelo digital de elevação: a grade de alturas do terreno |
| Azimute | Direção no plano horizontal, em graus a partir do norte |
| Elevação | Altura angular acima do horizonte local, em graus |
| Mês sinódico | O ciclo completo das fases, 29,53 dias — o “dia” de um lugar na Lua |
| Ray marching | Avançar passo a passo ao longo de uma direção amostrando o terreno, para achar o ponto mais alto |
| LOLA | O altímetro a laser da sonda LRO, que mapeou o relevo real da Lua |
| SPICE | O sistema de efemérides da NASA para posições reais de corpos celestes |

---

## 🎬 Roteiro de 1 minuto

Para apresentar o ARTEMIS sem enrolar, nesta ordem:

1. **O problema (10s):** pousar na Lua não é só achar um lugar plano — é achar um lugar onde o Sol aparece o bastante para gerar energia e a Terra aparece o bastante para se comunicar. Um morro no caminho muda tudo.
2. **A cena (20s):** abra o aplicativo, gire a Lua 3D e mostre os três sítios candidatos (A, B e C) no painel. O terreno é gerado por código, sem imagem pronta.
3. **A leitura (20s):** escolha um sítio e mostre o perfil de horizonte em 360 graus e as séries de visibilidade do Sol e da Terra ao longo do mês sinódico — visível, parcial, oculto.
4. **O limite honesto (10s):** o algoritmo de horizonte é real e testado (11 verificações); o relevo e as posições ainda são sintéticos. O próximo passo é trocar pelos dados reais do LOLA e pelas efemérides SPICE.

---

## ❓ Perguntas frequentes

**Precisa instalar alguma coisa para abrir?**
Não. É só abrir o `index.html` no navegador — o único requisito é internet, para carregar o Three.js via CDN. Node.js só entra para rodar os testes do núcleo (`npm test`).

**Os números dos sítios A, B e C valem para a Lua de verdade?**
Não ainda. Eles são calculados sobre o terreno sintético e com posições simuladas do Sol e da Terra. O que já é real é o método: o algoritmo de horizonte com curvatura e as métricas de visibilidade são os mesmos que serão usados quando entrarem os dados do LOLA e as efemérides SPICE.

**Por que o Sítio A nunca vê o Sol?**
Porque ele fica no piso de uma cratera de 9 km de raio: o horizonte dele nunca baixa de 8,77° em nenhuma direção, e o Sol simulado nunca sobe acima disso ao longo do mês sinódico. É o exemplo mais claro do problema que o ARTEMIS existe para mostrar — lugar plano não é o mesmo que lugar bom para pousar.

**Ele guarda ou envia algum dado meu?**
Não. O código próprio não usa `localStorage`, cookies nem chamadas de rede (`fetch`): tudo roda no seu navegador e nada fica salvo entre visitas. A única requisição externa é carregar a biblioteca Three.js do CDN, para desenhar a cena 3D.

**Por que acompanhar um mês sinódico inteiro, e não um dia só?**
Porque na Lua o ciclo de luz de um lugar dura 29,53 dias. Uma foto de um instante não diz se haverá energia e comunicação ao longo da missão; a série hora a hora, com os estados visível, parcial e oculto, é o que permite comparar os sítios com justiça.

**E no celular, ele aguenta?**
A cena limita a resolução de desenho a no máximo 2× a densidade da tela (`js/app.js`), para não gastar GPU à toa, e em telas de até 700px os painéis laterais abrem um de cada vez (`js/ui.js`) — o botão **Limpar** esconde todos para ver só a Lua. Limite honesto: o FPS real ainda não foi medido num aparelho físico; até essa medição, trate o desempenho no celular como promissor, não provado.

**Como controlo a passagem do tempo?**
O botão **Reproduzir/Pausar** avança o instante simulado em 6 horas, 1 dia (padrão) ou 3 dias por segundo real, à sua escolha; o controle deslizante vai de 0 a 708 horas e, ao chegar ao fim do mês sinódico (29,53 dias), a reprodução recomeça do início em laço.

**Como aproximo e afasto a câmera?**
Com a roda do mouse sobre a cena: na vista da Lua inteira a distância fica entre 36 e 150, e nas vistas de terreno entre 3 e 120 — os limites evitam entrar dentro do relevo ou se perder no espaço. Arrastar gira a cena; na vista do polo, se você ficar mais de 3 segundos sem tocar, a câmera volta a girar devagar sozinha (na vista perto do sítio, não gira).

**Escondi os painéis com o Limpar. Como trago de volta?**
É só tocar em **Limpar** de novo: ele guarda a combinação de painéis que estava aberta e restaura exatamente essa combinação (`js/ui.js`). No celular (até 700px), abrir **Sítios** fecha **Dados** e vice-versa, para um painel não cobrir o outro; a tela já abre com Dados e Tempo visíveis e Sítios fechado.

**Preciso rodar `npm install` antes dos testes?**
Não. O `package.json` não declara dependências: `npm test` só executa `node tests/core.test.js`, que importa o núcleo científico (`js/core.js`, sem DOM), imprime PASS/FAIL de cada verificação e termina com código de saída 1 se alguma falhar — então dá para conferir o algoritmo sem instalar nada além do Node.js.

**O que aparece na aba e ao compartilhar o link?**
A página declara `lang="pt-BR"`, título "ARTEMIS — Lunar Landing Site Navigator" e viewport com `viewport-fit=cover` para telas com notch (`index.html`). Limite honesto: ainda não há meta description, theme-color nem favicon, então a prévia ao compartilhar pode vir sem descrição e com ícone padrão do navegador.

**Como sei qual painel, vista ou sítio está ativo?**
Pelo estado pressionado do próprio botão: painéis, vistas (Lua/Polo/Sítio) e sítios usam `aria-pressed`, atualizado em `js/ui.js` e `js/app.js` a cada troca, e o botão ativo ganha destaque visual em `css/style.css`. Assim, quem usa leitor de tela ouve o estado e quem enxerga vê o mesmo estado — não são duas marcações separadas que podem divergir.

**E se a cena 3D não carregar?**
Confira duas coisas: internet, porque o Three.js r128 vem do CDN cdnjs (`index.html`), e WebGL ativo no navegador, porque a cena é desenhada com `THREE.WebGLRenderer` com antialiasing (`js/app.js`). Limite honesto: ainda não há tela de reserva nem aviso amigável se o CDN ou o WebGL falharem — nesse caso a página pode abrir sem a Lua 3D. Ao girar ou redimensionar a janela, a cena se reajusta sozinha: o código escuta `resize`, atualiza tamanho e proporção da câmera (`js/app.js`) e reorganiza os painéis (`js/ui.js`).

## ♿ Acessibilidade

- A cena 3D, a navegação de painéis e os controles de tempo (reproduzir/pausar, velocidade e instante) têm `aria-label` em português, para leitor de tela anunciar o que cada controle faz.
- Com `prefers-reduced-motion` ativado no sistema, as animações dos painéis são desligadas (`css/style.css`).
- Limite honesto: a leitura dos resultados ainda depende dos painéis visuais; não há descrição textual automática da cena 3D nem dos gráficos por sítio.

---

## 📌 Status

Incremento 1 concluído: três locais candidatos avaliáveis na cena 3D. Próximo passo planejado: dados reais (LOLA e SPICE) no lugar dos sintéticos.
