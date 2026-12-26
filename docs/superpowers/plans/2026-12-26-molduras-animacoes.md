# Molduras verticais e animações · Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar as caixas 16:9 por molduras verticais com prévia ao vivo e tela cheia, colocar palco + lista nas pastas de Projetos e mosaico em Meu universo, e adicionar cursor PLAY, entradas, títulos letra a letra e letreiro.

**Architecture:** `VideoCard` passa a ser uma moldura sem controles (capa + vídeo mudo + botão que abre a tela cheia). Um `VideoModalProvider` no `App` guarda o player em tela cheia. `StageCollection` substitui `VideoCollection` nas pastas. As animações ficam no `ScrollMotion` (GSAP) e num `PlayCursor` pequeno.

**Tech Stack:** React 19, Vite 8, GSAP 3.15 (ScrollTrigger, SplitText), node:test + jsdom, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-26-molduras-animacoes-design.md`

## Global Constraints

- Sem novas dependências.
- Com `prefers-reduced-motion: reduce`: sem prévia automática, sem cursor PLAY, letreiro parado, sem entradas animadas. Capa e clique para abrir continuam.
- Moldura: 9:16, cantos 18px, borda creme `box-shadow: 0 0 0 3px var(--cream)`. Guaraná: 1:1.
- Molduras sem `controls` e sem `autoplay` no HTML. O player em tela cheia tem `controls`.
- Texto do botão de fechar: `FECHAR ✕`. Letreiro: `CRIAÇÃO ✳ NARRATIVA ✳ MOVIMENTO ✳ RITMO ✳ DETALHE`.
- O mockup `mockups/` é apagado no fim, sem commit.

## Review Focus

- Abrir a tela cheia com um vídeo de pasta tocando a prévia: a prévia pausa, e ao fechar o foco volta à moldura clicada. (Task 1)
- Fechar uma pasta com o palco tocando: o vídeo pausa (comportamento atual que não pode se perder). (Task 2)
- Pasta com um vídeo só: o palco aparece sem lista quebrada (lista com 1 item). (Task 2)
- Vídeo com `src` inválido ou ausente: continua mostrando "Vídeo em breve", sem botão de abrir. (Task 1)
- Largura 375px: sem rolagem horizontal em Projetos e Meu universo. (Task 5)

---

### Task 1: Moldura vertical, prévia e tela cheia

**Files:**
- Modify: `src/components/VideoCard.jsx`
- Create: `src/components/VideoModal.jsx`
- Create: `src/components/useReelPreview.js`
- Modify: `src/data/portfolio.js` (campo `shape: "square"` no Guaraná)
- Modify: `src/App.jsx` (envolver o conteúdo com `VideoModalProvider`)
- Modify: `src/styles.css`
- Modify: `tests/video-entry.js` (exportar `VideoModalProvider`)
- Test: `tests/video.test.mjs`

**Interfaces:**
- Produces: `VideoModalProvider({ children })`; `useVideoModal(): { open(video: {src, title}, returnFocus?: HTMLElement): void }`. Sem provider, `open` é `null` e a moldura não mostra o botão de abrir.
- Produces: `useReelPreview(stageRef, videoRef, { enabled = true }): { playing: boolean, play(): void, pause(): void }`. Com mouse (`(hover: hover)`), toca no `pointerenter` e pausa no `pointerleave`. Com toque, toca quando ≥60% está visível (IntersectionObserver) e só um vídeo toca por vez (variável no módulo). Não faz nada com reduced motion.
- Produces: `VideoCard({ video, index = 0, className = "", showCaption = true, autoPreview = false })`. Raiz `figure.video-card.reel-frame` (+ `.reel-square` quando `video.shape === "square"`). Dentro: `img.reel-poster` (some com `.is-playing`), `video` com `muted loop playsInline preload="none"` e sem `controls`, e `button.reel-open` com `aria-label="Assistir {title} em tela cheia"`. `autoPreview` faz o vídeo tocar ao montar (usado pelo palco).

- [ ] **Step 1: Atualizar os testes**

Em `tests/video.test.mjs`:
- `"portfolio videos render as vertical frames with posters, no controls, no autoplay"`: para cada vídeo dos dados, o HTML tem `class="video-card reel-frame`, `poster` ou `img` com `video.poster`, `muted=""`, `preload="none"`, e não tem `controls` nem `autoplay`. O Guaraná tem `reel-square`.
- `"clicking a frame opens the fullscreen player with sound and controls"`: renderizar com o `VideoModalProvider`, clicar em `button.reel-open`. Esperado: `[role="dialog"][aria-modal="true"]` com `aria-label` igual ao título, `video[controls]` com o mesmo `src`, `video.muted === false`, e o botão com texto `FECHAR ✕`.
- `"escape closes the player and returns focus to the frame"`: depois de abrir, disparar `keydown` Escape. O diálogo some e `document.activeElement` é o `button.reel-open`.
- Manter "missing videos render a reserved slot", "unsupported paths…" (sem `button.reel-open` no estado reservado) e "closing a contents folder pauses its video".
- Remover o teste antigo de `controls=""` e o de preload `metadata`.

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm.cmd test`
Expected: FAIL nos três testes novos.

- [ ] **Step 3: Implementar `VideoModal.jsx`, `useReelPreview.js` e o novo `VideoCard.jsx`**

Modal: `div.video-modal` fixo, fundo `#0d1f28f2`, vídeo com `max-height: 86vh` e borda creme, `autoPlay` só dentro do modal. Ao abrir: pausar todos os `video` da página. Fechar com ESC, clique no fundo ou botão, e devolver o foco a `returnFocus`. CSS da moldura conforme as Global Constraints. Hover: `translateY(-6px) scale(1.02)` em 0.5s. Remover o preload `metadata` dos dados (agora tudo `none`, com capa).

- [ ] **Step 4: Rodar e ver passar**

Run: `npm.cmd test`
Expected: PASS (os testes de paginação ainda passam, porque a `VideoCollection` continua existindo até a Task 2).

- [ ] **Step 5: Commit**

`git commit -m "feat: molduras verticais com prévia e tela cheia"`

### Task 2: Palco + lista nas pastas de Projetos

**Files:**
- Create: `src/components/StageCollection.jsx`
- Delete: `src/components/VideoCollection.jsx`
- Modify: `src/App.jsx` (usar `StageCollection` no `content` de cada capítulo)
- Modify: `tests/video-entry.js` (trocar a exportação)
- Modify: `src/styles.css`
- Test: `tests/video.test.mjs`

**Interfaces:**
- Consumes: `VideoCard` com `autoPreview` (Task 1).
- Produces: `StageCollection({ videos, title })`. Raiz `div.stage-collection`: à esquerda `VideoCard` com `key={video.src}` e `className="stage-reel"`; à direita `ol.stage-list` com um `button.stage-item` por vídeo (`aria-pressed` no ativo, número `01`… e título). Clicar troca o ativo. A moldura entra com `clip-path: inset(0 0 100% 0) → inset(0)` em 550ms.

- [ ] **Step 1: Substituir o teste de paginação**

`"a folder stage switches videos from its list"`: com 3 vídeos, há 1 `.stage-reel`, 3 `.stage-item`, o primeiro com `aria-pressed="true"`. Clicar no terceiro: ele fica com `aria-pressed="true"` e o `video` da moldura tem o `src` do terceiro.
`"a folder with one video shows the stage and a single list item"`: 1 `.stage-reel`, 1 `.stage-item`.

- [ ] **Step 2: Rodar e ver falhar** — `npm.cmd test`, FAIL (módulo inexistente).

- [ ] **Step 3: Implementar `StageCollection` e o CSS**

Grade `340px 1fr`, `gap: 40px`. Itens em Martian Mono `clamp(18px, 2.2vw, 28px)`, inativos com `opacity: .45`, ativo com `▶` à direita. Abaixo de 800px: uma coluna, palco com `max-width: 300px` centralizado. Quadrado no palco: largura total da coluna.

- [ ] **Step 4: Rodar e ver passar** — `npm.cmd test`, PASS.

- [ ] **Step 5: Commit** — `git commit -m "feat: palco e lista nas pastas de projetos"`

### Task 3: Mosaico em Meu universo

**Files:**
- Modify: `src/data/portfolio.js` (ordem: Dr. Bernardo, Coloração, Vídeo legalzão)
- Modify: `src/components/UniverseSection.jsx`
- Modify: `src/styles.css` (`.universe-grid`)

**Interfaces:**
- Consumes: `VideoCard` (Task 1).

- [ ] **Step 1: Trocar a grade**

`grid-template-columns: 1.35fr 1fr 1fr`, sem alturas fixas. Item 0 com `grid-row: span 2` em 9:16, itens 1 e 2 em `aspect-ratio: 9/12` (a moldura usa `object-fit: cover`). Abaixo de 800px: duas colunas, item 0 ocupando as duas. Remover as regras antigas `.universe-item-N .video-stage`.

- [ ] **Step 2: Verificar**

Run: `npm.cmd test` → PASS. O teste de navegador `#work .video-card` continua contando 3.

- [ ] **Step 3: Commit** — `git commit -m "feat: mosaico em meu universo"`

### Task 4: Cursor PLAY, entradas, títulos e letreiro

**Files:**
- Create: `src/components/PlayCursor.jsx`
- Create: `src/components/Marquee.jsx`
- Modify: `src/components/ScrollMotion.tsx`
- Modify: `src/components/UniverseSection.jsx`, `src/components/StageCollection.jsx` (marcar as molduras com `data-reel-enter`)
- Modify: `src/App.jsx` (montar `PlayCursor`; `Marquee` entre a pasta de Projetos e `UniverseSection`)
- Modify: `src/styles.css`

**Interfaces:**
- Produces: `PlayCursor()`: um `div.play-cursor[aria-hidden]` de 84px, creme, texto `PLAY`, que segue o ponteiro e aparece (`scale(1)`) sobre `.reel-frame`. Só monta com `(pointer: fine)` e sem reduced motion. Sobre `.reel-frame`, `cursor: none` só quando o `PlayCursor` está ativo (classe `has-play-cursor` no `body`).
- Produces: `Marquee({ words: string[] })`: `div.marquee[aria-hidden]` inclinado `-1.5deg`, fundo `var(--blue)`, texto duplicado correndo em 22s linear. Parado com reduced motion.
- ScrollMotion: `[data-reel-enter]` de `{ opacity: 0, y: 50, rotate: -3, scale: .94 }` para o estado normal, em 0.9s `power3.out`, com stagger 0.09. Títulos `.ftp-head-title, #universe-title` divididos em letras com `GsapSplitText` (mesma animação do topo: `from { opacity: 0, y: 44, rotateX: -22 }`), disparando a 88% da tela. Tudo dentro do `matchMedia("(prefers-reduced-motion: no-preference)")` que já existe.

- [ ] **Step 1: Implementar os três itens**
- [ ] **Step 2: Verificar** — `npm.cmd test` → PASS; `npm.cmd run build` sem erros.
- [ ] **Step 3: Commit** — `git commit -m "feat: cursor play, entradas, títulos animados e letreiro"`

### Task 5: Verificação no navegador e limpeza

**Files:**
- Modify: `tests/portfolio-browser.mjs` (se algum seletor antigo quebrar)
- Delete: `mockups/molduras.html`

- [ ] **Step 1:** Com o servidor rodando, `npm.cmd run test:e2e` → PASS (inclui "sem rolagem horizontal" em todas as larguras do teste).
- [ ] **Step 2:** No navegador, em 1440px e 375px: passar o mouse toca a prévia; clicar abre a tela cheia com som; ESC fecha; trocar itens no palco; fechar uma pasta pausa o vídeo; o mosaico sem barras; o cursor PLAY; os títulos e o letreiro. Com reduced motion emulado: nada toca sozinho e o clique ainda abre.
- [ ] **Step 3:** Apagar `mockups/` e commitar: `git commit -m "chore: ajustes finais das molduras"`.
