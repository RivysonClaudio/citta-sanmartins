# Torre Aurora - o jogo

Condomínio Città San Martin (Recife) em 3D, para explorar com um personagem: três torres de 12 andares (Aurora, Marco Zero, Capibaribe), térreo de lazer na Aurora, piscina, deck e jardins, tudo dentro de um muro. Mundo aberto, sem objetivo.

## Regras do dono do projeto
- **O book de vendas é a autoridade.** Planta, portas, janelas, lazer e orientação seguem o PDF do book. Na dúvida, confira a página antes de mexer. Coloque o PDF nesta pasta para consultar.
- Não inventar cômodo, porta ou recurso que não foi pedido.
- Responder em português, direto.
- O personagem é original. Não copiar personagem protegido de outro jogo.

Páginas do book: 9 fachada · 13–14 deck e piscina · 20 salão · 21 gourmet · 29–31 gamer, sports bar e cine · 33–41 demais áreas de lazer · 50–51 plantas dos apartamentos · 52 térreo da Aurora · 53 pavimento tipo · 54 implantação.

## Como montar
Os arquivos de `src/` são pedaços de **um único módulo** e são só concatenados, nesta ordem: `head.html`, `engine.js`, `data.js`, `furniture.js`, `building.js`, `garden.js`, `human.js`, `game.js`. Edite `src/`, nunca o `index.html`.

- `node build.mjs` gera `index.html` (o three.js 0.160.0 vem do jsDelivr)
- `npm install` e depois `node build.mjs --offline` gera `Torre-Aurora-o-jogo.html`, arquivo único que roda sem internet

## O que tem em cada arquivo
- `engine.js`: renderizador, luz, materiais e texturas feitas em canvas; `batch()` junta caixas por material e `resolve()` desfaz faces no mesmo plano dentro de um lote
- `data.js`: plantas dos apartamentos (`T33`, `T34`) em pixels das folhas do book, com `k` pixels por metro, e a lista `UNITS`
- `furniture.js`: móveis
- `building.js`: paredes, portas, janelas, escada, elevadores, fachada e pele externa do térreo; as plantas do lazer (`LAZER`) ficam aqui
- `garden.js`: área externa
- `human.js`: boneco do Mixamo (`assets/character.glb`) e a ligação das animações com o jogo
- `tools/convert-character.py`: gera o `assets/character.glb` a partir dos arquivos FBX baixados do Mixamo
- `game.js`: controles, física, câmera, visibilidade, carregamento e laço principal

## Convenções
- Mundo: x = leste, z = sul (piscina em +z), y = altura. Pé-direito de piso a piso `FH` = 2,8 m.
- Cada torre usa coordenada local de z: `TZ` é a posição e `FZ` o sentido. A Aurora (torre 0) é **espelhada**: escada e lazer viram para a piscina, elevadores e entrada para a Marco Zero. Converta com `toL()` e `toW()`.
- Existe um só modelo de andar, reaproveitado em todos os andares e torres.
- Visibilidade por cômodo: `reveal()` segue portas e janelas a partir de dentro; `peek()` recorta pelo retângulo do vão quando a câmera está fora. Cômodo não revelado não é desenhado.
- Câmera por ambiente (`modeOf`): espaço amplo em 3ª pessoa; cômodo apertado, escada e elevador em 1ª.
- Porta de apartamento e elevador abrem com E. As demais portas ficam abertas, como no book.
- Correr: toque duplo na mesma tecla de movimento ou no joystick, Shift, ou o botão Correr. Use `e.timeStamp`, não `performance.now()`: com quadro lento o segundo falha.

## Defeitos que já aconteceram
- **Textura piscando:** duas faces no mesmo plano. `resolve()` só enxerga dentro de um lote; entre lotes diferentes, afaste à mão alguns milímetros.
- **Fresta mostrando o vazio:** paredes que não se encostam. Vale conferir contra o book se o espaço existe.
- **Travada ao entrar na torre:** material compilado na hora. Tudo passa por `preload()`; material novo precisa entrar lá.
- **Câmera alternando 1ª e 3ª pessoa:** não decidir por quadro, e sim por ambiente.

## Teste no console do navegador
`window.G` expõe o estado. Exemplos:
- `G.set({x:17.9,z:0,n:5,tw:0,y:14})` leva ao corredor do 5º andar da Aurora (`tw:-1` = área externa, `n` = andar)
- `G.cam_(yaw, pitch, distancia)` posiciona a câmera
- `G.seen` lista os cômodos visíveis; `G.R.info.render` mostra o custo de desenho
