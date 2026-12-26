# Molduras verticais e animações dos vídeos

## Por quê

7 dos 9 vídeos são verticais (reels) e o Guaraná é quadrado, mas todas as
molduras do site são horizontais. O vídeo ocupa um terço da caixa e o resto vira
barra azul. Além disso, os vídeos ficam parados até alguém clicar no player
padrão do navegador. O objetivo é o cliente sentir "esse cara edita bem" sem
precisar clicar em nada.

## Abordagens consideradas (mockup em `mockups/molduras.html`)

- **A · Fileira de reels**: vídeos lado a lado, arrastáveis. Cabe qualquer
  quantidade, mas fica parecido com um feed comum.
- **B · Mosaico com destaque**: um vídeo grande e os outros menores. Editorial,
  bom para 3 a 5 vídeos.
- **C · Palco + lista**: um vídeo grande e nomes grandes ao lado. Clicar troca o
  vídeo. Dramático, mostra um por vez.

**Escolha do Felipe: B e C.** Divisão (decisão do Claude, pode ser corrigida):
C dentro das três pastas de Projetos, B em Meu universo.

## O que muda

### Projetos (C · palco + lista)
- Dentro de cada pasta aberta: vídeo em moldura vertical 9:16 à esquerda
  (quadrada para o Guaraná), cantos arredondados, borda creme. À direita, a lista
  com os nomes dos vídeos da pasta, numerados, em Martian Mono grande.
- Clicar num nome troca o vídeo com um efeito de cortina, e a prévia toca sem
  som. O item ativo fica destacado com ▶.
- No celular, o palco fica em cima e a lista embaixo.
- A paginação de 4 em 4 deixa de existir: a lista mostra todos os vídeos.

### Meu universo (B · mosaico)
- Grade com um vídeo grande ocupando duas linhas (Dr. Bernardo) e os outros dois
  menores ao lado (Coloração, Vídeo legalzão), todos sem barras (preenchendo a
  moldura). No celular, o grande fica em cima e os dois menores lado a lado.

### Comportamento dos vídeos (todas as seções)
- Capa visível até a prévia tocar. Sem os controles do navegador na moldura.
- Computador: passar o mouse toca a prévia sem som; tirar o mouse pausa.
- Celular: a prévia toca sem som quando o vídeo está na tela, um por vez.
- Clicar abre o vídeo em tela cheia com som, num painel escuro com borda creme e
  botão "FECHAR ✕". ESC ou clicar fora fecha, e o foco volta ao vídeo clicado.
  Ali dentro ficam os controles do navegador.

### Animações
- Cursor vira um círculo creme "PLAY" sobre os vídeos (só com mouse).
- Molduras entram ao rolar com leve rotação e escala, usando o ScrollMotion
  (GSAP) que já existe.
- Títulos das seções (Projetos, Tem detalhe..., Quem sou eu?, Contato) entram
  letra a letra, com o mesmo SplitText do topo.
- Letreiro inclinado correndo entre Projetos e Meu universo:
  CRIAÇÃO ✳ NARRATIVA ✳ MOVIMENTO ✳ RITMO ✳ DETALHE.
- Com "reduzir movimento" ligado no sistema: nada de prévia automática, cursor,
  letreiro em movimento ou entradas animadas. Capas e clique para abrir
  continuam funcionando.

## Fora do escopo
- Novos vídeos, renomear títulos, textos das seções.
- Mudar o topo (showreel) e o Contato.

## Restrições
- Sem novas dependências: GSAP e React já estão no projeto.
- Os testes existentes de vídeo mudam (as molduras não têm mais `controls`; o
  player em tela cheia tem). Atualizar os testes junto.
- O mockup em `mockups/` é apagado no fim, sem commit.

## Decisões deixadas para quem implementar
- Velocidades e curvas exatas das animações (seguir o mockup).
- Estrutura dos componentes (por exemplo, `ReelFrame`, `StageCollection`,
  `VideoModal`).
