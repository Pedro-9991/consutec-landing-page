# HANDOFF — Landing Consutec v2

Registro de continuidade entre modelos (Claude, Codex ou outro). Fica na raiz, fora de `dist/`.

## Pasta BPO · CP4

- CP4.1 — Foto de repouso e três materiais derivados dos quatro PNG originais.
- CP4.2 — Capa presa à dobra inferior, divisórias intercaladas com três folhas e troca de assunto por ponteiro, foco ou toque. A seção usa HTML legível e a foto quando o JavaScript ou um material está indisponível.

- CP4.3 — Legenda com altura estável e abertura baseada no tempo decorrido. A seleção mais recente governa a animação mesmo quando há uma virada em andamento. Escape fecha a pasta e devolve o foco ao assunto.

A composição usa os quatro originais de `materiais/bpo/pasta-sanfonada/`. A foto completa é a alternativa estática. `dist/assets/imagens/bpo/` contém quatro WebP, 130.770 bytes ao todo. Os assuntos e descrições ficam em `.bpo-desk`, no HTML. A geometria da capa, das folhas e da dobra está em `dist/assets/js/pasta-bpo.js`. As máscaras das divisórias e o sublinhado ficam em `dist/assets/css/pasta-bpo.css`.

Os testes em Chrome cobriram 320, 375, 768 e 1440 px, mouse, foco, Enter, Espaço, Escape e toque emulado. A troca rápida terminou com uma única seleção e a mesma pose final do modo estático. A pausa geral e a preferência de movimento reduzido aplicaram a seleção imediatamente. A página abriu do disco, da raiz HTTP e do subcaminho do Pages. Também foram testados JavaScript desativado e uma falha de carregamento da folha. Safari e aparelhos físicos ainda não foram verificados.

## Como retomar

1. Ler `AGENTS.md`, `README.md` e este arquivo.
2. Conferir `git branch --show-current` (branch do CP4 `feat/cp4-pasta-bpo`), `git log --oneline -15` e `git diff main...HEAD --stat`.
3. Se o código estiver à frente do último checkpoint abaixo, reconciliar este registro antes de continuar.
4. Executar a "Próxima ação" registrada no fim do arquivo.

## Objetivo

Próxima versão da landing estática da Consutec Contabilidade, entregue como PR de rascunho para revisão do proprietário. Merge, publicação, hospedagem e oferta comercial ficam com o proprietário.

## Restrições permanentes

- Somente `dist/` é publicado (workflow `.github/workflows/pages.yml` faz deploy da `main`). Não fazer merge.
- `dist/index.html` deve abrir direto do disco (`file://`), por servidor estático e sob `/consutec-landing-page/`. Todos os caminhos relativos.
- Paleta: #FFFFFF base, #111111 texto, #F5F5F5 superfícies, #E52421 acento.
- Preservar catálogo, limites de atendimento, canais comerciais, telefones, endereço, horários e fatos do levantamento (`referencias/Levantamento_Consutec_Landing_Page_Interface.docx`).
- Sem slogans genéricos, números decorativos ou promessas de resultado.
- GLB de 17 MB (`materiais/marca/textured.glb`) apenas como fonte; a abertura usa `dist/assets/marca/c-malha.js` + pôster.
- Movimento reduzido e JS desativado: tudo visível e nítido.
- Mapa só carrega por escolha do visitante.

## Requisitos (frentes)

| # | Frente | Estado |
|---|--------|--------|
| 0 | Leitura, branch, prévia da base | concluída |
| 1 | Abertura: palco branco único, C 3D maior, oscilação ±12–18° em 8–12 s, hover recua e inclina, remover moldura/mostrador/faixa/slider | implementada; oscilação e hover vistos em 1440/768/375; movimento reduzido e sem WebGL pendentes (frente 7) |
| 2 | Navegação (desktop e celular, foco, Escape, âncoras) + botão "Instagram da Consutec" com brilho sobre roxo | implementada e testada no Chromium (CP2); Firefox/Safari por conferir na frente 7 |
| 3 | Revelação de textos por rolagem (14–22 px, blur 4–6 px, 450–650 ms, IntersectionObserver, uma vez) | implementada e testada no Chromium (CP3) |
| 4 | BPO: pasta vermelha em camadas que abre e folheia em 3 estados | concluída e testada no Chromium |
| 5 | Atualidades: chamada editorial curta + `dist/atualidades/reforma-tributaria.html`; manter #atualidades, #reforma, #jornada | implementada no PR #4 |
| 6 | Avaliações (3 trechos literais) + rodapé reorganizado | implementada no PR #4 |
| 7 | Validação 320/375/768/1440, movimento reduzido, sem JS, sem WebGL, rede (sem GLB), capturas, vídeo, PR rascunho | testes editoriais no PR #4 e testes do BPO no CP4.3 |

## Ordem planejada

0 → 1 → 2 → 3 → 4 → 5 → 6 → 7. Um commit pequeno por frente, com este arquivo atualizado no mesmo commit.

## Prévia e testes

- Prévia: `python3 -m http.server 8000 --directory dist` e abrir `http://localhost:8000`.
- Subcaminho do Pages: `mkdir -p /tmp/pages && ln -sfn "$PWD/dist" /tmp/pages/consutec-landing-page && python3 -m http.server 8100 --directory /tmp/pages`, abrir `http://localhost:8100/consutec-landing-page/`.
- Disco: abrir `dist/index.html` diretamente.

## Decisões

- **site.css reescrito** (frente 1): a base tinha várias camadas de sobrescrita no fim do arquivo. Consolidado por seção, mesmos seletores das seções ainda não redesenhadas.
- **Abertura** (`.hero`, `.hero-stage` em `index.html`; `stage` em `site.js`): oscilação senoidal de ±15° em torno de −4°, ciclo de 10 s (`PERIOD`, `AMPLITUDE`, `BASE_YAW`). A fase inicial reproduz a pose do pôster (−18°) para a troca pôster→canvas não saltar. Hover só dentro de `.sculpture`: amplitude cai 55 %, escala recua 5,5 %, inclina até 15° na direção do cursor; tudo suavizado por exponencial, então a saída retoma sem salto. Toque é ignorado (rolagem nativa, `touch-action: pan-y`).
- **Luz vermelha**: gradiente radial `closest-side` que chega a 0 antes da borda da caixa, sem retângulo. Anima só com `.motion-on` e `.in-view`.
- **Pausa geral**: botão "Pausar animações" na barra utilitária (fora da marca). Preferência em `sessionStorage` (`consutec-pausa`). Oculto quando o sistema pede movimento reduzido.
- **Movimento reduzido / economia de dados**: a malha não é pedida; fica o pôster estático. Sem WebGL ou erro de carga: `onFallback` mantém o pôster.
- **Fatos 2008 / +300**: mantidos (levantamento, item 25), mas como linha de texto discreta sob a abertura, sem números grandes.
- **model.js**: iluminação passou para o fragment shader (difusa + especular curto + contorno quente); a luz acompanha levemente o ponteiro. Canvas até 1600 px.

- **Cabeçalho fixo** (frente 2): `.mast` é `position: sticky` (a barra utilitária rola e some). `--bar-h` (76 px; 64 px até 760 px) define a altura mínima da barra; `--header-h` é a altura real medida por `site.js` (ResizeObserver) e alimenta `scroll-padding-top`. Duas variáveis para evitar laço (min-height = medida + borda). Sem JS, até 760 px o cabeçalho deixa de ser fixo e a navegação ocupa uma linha própria.
- **Ordem DOM** do cabeçalho: marca → botão Menu → navegação → WhatsApp. O botão Menu tem rótulo visível ("Menu", ícone troca para X). No celular, com JS, a navegação é um painel absoluto sob o cabeçalho (não altera `--header-h`).
- **Rótulos do WhatsApp**: "Falar com a equipe" a partir de 1000 px; "WhatsApp" de 420 a 999 px; só ícone abaixo de 420 px. O `aria-label` "Falar com a equipe pelo WhatsApp" contém os rótulos visíveis.
- **Menu**: Escape fecha e devolve o foco ao botão; fecha ao escolher link, clicar fora, tirar o foco do cabeçalho e ao voltar ao desktop (> 760 px).
- **Instagram**: `.insta-btn` sob "Conheça os serviços", mesmo destino e mesmo ícone do rodapé. Base `#43187f`; `::before` ilumina o fundo e `::after` (multiply) tinge ícone e letras com lilás, magenta e coral; passa em 7 s, com repouso. Pior contraste do texto no ciclo: 5,28:1 (hover: 4,9:1), calculado por script local (as paradas de cor estão no CSS) e conferido em quadros no navegador. Sem `.motion-on` (movimento reduzido, pausa geral, sem JS) o brilho fica fora do botão e sobra o roxo liso.
- **Branch extra no remoto**: `redesign/experiencia-consutec` (c0e43a2) é uma linha anterior e divergente da `main` (não tem pages.yml nem HANDOFF). Não foi usada. Cabe ao proprietário decidir se a apaga.

- **Revelação por rolagem** (frente 3): `site.js` (bloco final) marca com `.rv` os textos que começam abaixo da primeira tela (lista `SELECTORS`; novos itens entram por seletor ou `data-reveal`; `.hero` e `.story` ficam de fora). Valores: 18 px, blur 5 px, opacidade/filtro 550 ms e subida 620 ms, escalonamento de 70 ms (máx. 3 passos) entre vizinhos que entram juntos. Sem filtro em seções inteiras; a classe sai ao fim (≈800 ms), sem filtro residual. O foco (`focusin`) revela sem espera; `:focus-within` também. Só vale com `.motion-on` (sem JS, movimento reduzido ou pausa geral = tudo visível). Itens contidos em outro item não animam sozinhos.

## Falhas abertas

- Barra utilitária quebra em duas linhas em 320 px (horário). Já existia; não afeta o cabeçalho fixo. Avaliar na frente 6/7.
- O artigo e seu retorno à seção Atualidades estão no PR #4.

## Checkpoints

- **CP0** — Branch `v0/landing-v2-composicao` criada a partir de `main` (372d509). Prévia da base no ar (serviço `site`, porta 8000).
- **CP1** — Frente 1: palco único, sem moldura/mostrador/slider; C oscila e responde ao ponteiro.
- **CP2** — Frente 2 completa: botão Instagram + cabeçalho fixo e menu acessível (branch `feat/consutec-v2-retomada`, partindo da `main` em bb853af). Testado em 320/375/768/1440 px (sem overflow; menu em uma linha em 768; âncoras abaixo do cabeçalho; Enter/Tab/Escape e foco), sem JS, movimento reduzido e pausa geral.
- **CP3** — Frente 3: revelação de textos por rolagem (granular, uma vez, com foco e âncora revelando de imediato). Testada em 1440 e 375 px, âncora direta, salto de rolagem, tabulação rápida (60 Tab), movimento reduzido, pausa geral e sem JS.

## Próxima ação

O CP4 está pronto na branch `feat/cp4-pasta-bpo`. Na integração com `feat/consutec-editorial` (PR #4), preservar as duas folhas de estilo em sequência, o script da pasta e a seção `.bpo-desk`, junto com o artigo e os demais ajustes editoriais. Conferir os registros das duas branches ao conciliar este HANDOFF. A publicação da `main` é uma etapa separada.
