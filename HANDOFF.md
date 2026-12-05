# HANDOFF — Landing Consutec v2

Registro de continuidade entre modelos (Claude, Codex ou outro). Fica na raiz, fora de `dist/`.

## Como retomar

1. Ler `AGENTS.md`, `README.md` e este arquivo.
2. Conferir `git branch --show-current` (esperado: `feat/consutec-editorial`; `feat/consutec-v2-retomada` já foi integrada no PR #3 e `feat/cp4-pasta-bpo` ficou reservada para o BPO), `git log --oneline -15` e `git diff main...HEAD --stat`.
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
| 4 | BPO: pasta vermelha em camadas que abre e folheia em 3 estados | adiada a pedido do proprietário, para depois das demais frentes |
| 5 | Atualidades: chamada editorial curta + `dist/atualidades/reforma-tributaria.html`; manter #atualidades, #reforma, #jornada | implementada e testada (CP5); revisão técnica do diretor pendente |
| 6 | Avaliações (3 trechos literais) + rodapé reorganizado | implementada e testada (CP6); revisão editorial antes de publicar |
| 7 | Validação 320/375/768/1440, movimento reduzido, sem JS, sem WebGL, rede (sem GLB), capturas, vídeo, PR rascunho | prévia atual verificada no Chromium; validar o CP4 quando for retomado |

## Ordem planejada

O proprietário pediu executar 5 → 6 → 7 após o CP3 e retomar o CP4 por último, com revisão própria. Ao voltar à pasta, parta da base mais recente ou incorpore este PR à branch do BPO antes de editar.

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

- Barra utilitária a 320 px recebeu espaçamento compacto.
- Revisão técnica do artigo e revisão editorial dos depoimentos pelo proprietário/diretor antes da publicação. Firefox e Safari não foram executados nesta sessão.

## Checkpoints

- **CP0** — Branch `v0/landing-v2-composicao` criada a partir de `main` (372d509). Prévia da base no ar (serviço `site`, porta 8000).
- **CP1** — Frente 1: palco único, sem moldura/mostrador/slider; C oscila e responde ao ponteiro.
- **CP2** — Frente 2 completa: botão Instagram + cabeçalho fixo e menu acessível (branch `feat/consutec-v2-retomada`, partindo da `main` em bb853af). Testado em 320/375/768/1440 px (sem overflow; menu em uma linha em 768; âncoras abaixo do cabeçalho; Enter/Tab/Escape e foco), sem JS, movimento reduzido e pausa geral.
- **CP3** — Frente 3: revelação de textos por rolagem (granular, uma vez, com foco e âncora revelando de imediato). Testada em 1440 e 375 px, âncora direta, salto de rolagem, tabulação rápida (60 Tab), movimento reduzido, pausa geral e sem JS.

- **CP5** — A landing abre um artigo estático de Reforma Tributária com índice, cronograma e fontes (consulta em 05/12/2026). Os painéis `#reforma` e `#jornada` continuam navegáveis por teclado e URL. O artigo volta a Atualidades e mantém o contato contextual.
- **CP6** — Três trechos de avaliações da captura fornecida pelo proprietário, sem nomes, média ou contagem. Rodapé reorganizado com assinatura, navegação e Instagram. Na abertura, Instagram e serviços ficam lado a lado; nas larguras compactas, o botão exibe “Instagram”.
- **CP7 da prévia atual** — Chromium com 320/375/768/1440 px. Conferidos navegação por teclado, alinhamento das ações, acesso direto a `#jornada`, ida e volta do artigo, mapa simulado após ação, carregamento dos recursos, leitura sem JS, movimento reduzido e pôster sem WebGL. Verificados `file://`, servidor HTTP e subcaminho. A abertura não baixou o GLB. Revisão do CP4 é uma etapa posterior.

## Retomada da pasta BPO

Quando o proprietário pedir, retome o CP4 e seus incrementos em um PR próprio. Os pontos de entrada são `.bpo` em `dist/index.html`, a seção BPO de `site.css` e as fotografias `hero.webp` e `hero-small.webp`. Primeiro valide base, capa, pivô e fallback. Depois sincronize os três assuntos, a folha e o sublinhado por mouse, teclado e toque. Teste mudança de seleção no meio da virada, pausa, movimento reduzido, altura estável e leitura sem JS. Registre cada incremento no HANDOFF antes de começar o seguinte.
