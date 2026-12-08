# HANDOFF — Landing Consutec v2

Registro de continuidade entre modelos (Claude, Codex ou outro). Fica na raiz, fora de `dist/`.

## Consulta e cartas do escritório · 8 de dezembro de 2026

Acabamento autorizado diretamente na main. A interface usa “dúvidas”, com revelação suave por rolagem, linha superior vermelha com brilho discreto e selo animado sobre branco após envio confirmado. O endpoint e o teste de recebimento real continuam pendentes.

O botão abaixo de “Dúvidas frequentes” abre `dist/consulta.html`. A consulta cobre todo o catálogo. A pasta do BPO volta a tratar apenas das rotinas financeiras. O fluxo de envio direto aguarda o endpoint e o teste de recebimento com o escritório. Até lá, o visitante pode revisar e enviar a mensagem pelo próprio aplicativo de e-mail.

As cartas de trajetória, rotina e atendimento ficam em “O escritório” e abrem com teclado ou toque mesmo sem JavaScript. A abertura conserva um halo discreto atrás do C. Para retomar a revisão, rode `node ferramentas/verificar.mjs` e `node ferramentas/testar-formulario.mjs`.

## Polimento da landing · 8 de dezembro de 2026

- Retomada a tipografia sem serifa dos links. O Instagram conserva o efeito no texto e no ícone sobre fundo branco, com contorno roxo de 2 px. Os três destaques ocupam um painel vertical único, e o C brilhante do rodapé foi otimizado para WebP.
- A névoa diagonal cobre a área do título e do C na abertura e reaparece junto de “Antes de conversar”. No celular, o arraste horizontal gira o C e soltar o gesto devolve a oscilação. O artigo reaproveita a revelação da landing, com deslocamento de 7 px, desfoque de 1 px e transição de 320 ms.
- O formulário do BPO abre em `details`. Quando o serviço aceita o envio, aparece a confirmação com selo vermelho e retorno à abertura. O e-mail direto permanece disponível enquanto o endpoint está pendente. A confirmação foi exercitada com o receptor local, sem enviar dados ao escritório.
- Revisão de código das alterações e dos fluxos adjacentes. O formulário usa POST declarado no HTML, validação nativa sem JS quando há destino e validação inline com JS. Escape dentro do formulário preserva o foco. A entrada por rolagem transiciona apenas na revelação. O servidor de teste valida o caminho a partir do diretório servido.

## Acabamento para apresentação comercial · 7 de dezembro de 2026

O roteiro vigente é [Acabamento da landing page](referencias/acabamento/PROMPT-OPUS.md). A branch de trabalho atual é `feat/acabamento-entrega`, criada a partir da `origin/main` atualizada (`eed1dfd`, após integração do PR #7). O histórico de CP0 a CP7 abaixo documenta a base anterior.

| Frente | Estado atual | Registro e evidências |
| --- | --- | --- |
| Base e materiais | Concluída | Capturas iniciais em `referencias/acabamento/evidencias/00-base/` e ferramentas de teste em `ferramentas/` |
| Cabeçalho e rodapé | Concluída | WhatsApp único no topo; rodapé preto com navegação, canais, endereço, `assinatura-rodape.webp` e `.foot-end` sem linha; evidências em `01-cabecalho-rodape/` |
| Primeira dobra | Concluída | Serifada média nos links `.under`/equivalentes, Instagram branco com contorno roxo e gradiente interno nos caracteres/SVG, e três faixas empilhadas; evidências em `02-primeira-dobra/` |
| Formulário BPO | Interface pronta; transporte validado com receptor simulado | Falta definir o endpoint público (ex.: Formspree) confirmado para `consuteccontabilidade@hotmail.com` e validar recebimento real; evidências em `03-formulario-bpo/` |
| Qualidade do C | Concluída | Malha UV 18.000 tri + WebP 1024 px (`366 KB` gzip), mipmaps/anisotropia e `1,5×` mín. em DPR 1; comparativo em `04-c-3d/` |
| Aceite da landing | Prévia e testes integrados concluídos; pendente confirmação externa | Fachada integrada, bateria em 320/375/768/1440 px aprovada; falta endpoint do formulário, recebimento real, Firefox/Safari/aparelhos físicos e revisão editorial/técnica |

### Registro do acabamento

- **CP-A5 · Fotografia da fachada e validação integrada**:
  - **Feito**: exportada versão responsiva leve da fachada (`dist/assets/imagens/escritorio/kinbor-fachada-480.webp` 480×614 / 25,3 KB e `kinbor-fachada-720.webp` 720×921 / 43,8 KB) a partir de `materiais/escritorio/kinbor-office/01-fachada.jpeg`, integrada ao cartão de endereço (`#contato` · `.address`) com legenda factual (“Edifício Kinbor Office · Sala 909”) e texto alternativo descritivo sem sugerir posse do edifício inteiro. As demais imagens do complexo permaneceram apenas em `materiais/`.
  - **Teste**: bateria integrada em Chrome (`node ferramentas/verificar.mjs`, `node ferramentas/testar-formulario.mjs`, `node ferramentas/comparar-c.mjs`, `node ferramentas/capturas.mjs referencias/acabamento/evidencias/05-entrega`) cobrindo 320, 375, 768 e 1440 px, `/`, `/consutec-landing-page/`, `file://`, ida/volta ao artigo e acesso direto a `#jornada`, proporção das logos, troca rápida das folhas do BPO por ponteiro/toque/teclado (`Enter`, `Escape`), mapa sob demanda, formulário em sucesso/falha/limite/duplo clique/sem JS (simulado), movimento reduzido, pausa global e ausência de JS/WebGL. Zero transbordamento, zero erros de console, zero download do GLB e zero requisições externas na carga inicial.
  - **Limitações e pendências externas**: testes executados apenas em Chromium headless no Windows (Firefox, Safari e aparelhos físicos ainda não verificados); transporte do formulário validado contra receptor local simulado (`/__receptor-simulado`), faltando configurar o endpoint público (ex.: Formspree para `consuteccontabilidade@hotmail.com`) e confirmar o recebimento real na caixa da equipe junto à revisão técnica/editorial do diretor antes do merge na `main`.
  - **Próxima ação**: publicar a branch `feat/acabamento-entrega`, abrir o novo PR com a prévia e as evidências e encaminhar ao proprietário para configuração do endpoint do formulário e revisão comercial.

- **CP-A4 · Acabamento do C em 3D**:
  - **Diagnóstico**: na base (`13.784` triângulos, `6.813` vértices), o descarte de `TEXCOORD_0` e o cozimento da textura em cores por vértice causavam manchas e degraus de interpolação ao redor do filete prateado e das bordas internas/externas do C, agravados pela redução geométrica uniforme na silhueta e por renderização `1×` (640 px) em telas DPR 1.
  - **Modificação**: gerada nova malha compacta (`dist/assets/marca/c-malha.js`, `18.000` triângulos, `17.932` vértices, índices `UNSIGNED_SHORT`) a partir de `materiais/marca/textured.glb` preservando costuras UV e vincos por simplificação QEM, com `baseColorTexture` WebP `1024×1024` em `data:` URI (compatível com `file://` sem bloqueio CORS). Atualizado `dist/assets/js/model.js` para amostrar `sampler2D` com mipmaps (`LINEAR_MIPMAP_LINEAR`), `CLAMP_TO_EDGE`, filtragem anisotrópica (até 4×) e resolução mínima `1,5×` em DPR 1 (`960 px`; `1280 px` em DPR 2). Atualizado também o pôster `dist/assets/marca/c-escultura.webp` (`33.038` bytes, antes `44.164` bytes) na pose inicial `(-18°, -6°, 0,9)`.
  - **Comparação e métricas** (`node ferramentas/comparar-c.mjs` em `referencias/acabamento/evidencias/04-c-3d/comparativo-c-antes-depois.png` e `metricas.json`): antes `219.421` B brutos (`139.567` B gzip), `13.784` tri, `0,007 ms/quadro` (120 quadros em DPR 1/2); depois `578.170` B brutos (`365.955` B gzip, 97,8% menor que o GLB de 17,1 MB), `18.000` tri, `0,004 ms/quadro` em DPR 1 e `0,005 ms/quadro` em DPR 2. Validados `file://`, ausência de WebGL, `prefers-reduced-motion: reduce` e pausa sem erros de console.
  - **Próxima ação**: executar a Frente 5 (avaliar e integrar a fotografia de fachada em “O escritório”/contato se pertinente, rodar validação completa em 320/375/768/1440 px, teclado, estados de falha/sucesso e atualizar `HANDOFF.md`).

- **CP-A3 · Formulário de contato do BPO**:
  - **Feito (interface)**: substituído o botão anterior em `.bpo-action` por formulário curto integrado ao final da seção (`action action` em desktop, sem comprimir nem deslocar `.bpo-visual` ao trocar de folha), com rótulos persistentes (`Nome`, `E-mail para retorno`, `Assunto` com as 5 opções pedidas, `Dúvida (opcional)` limitada a 400 caracteres e sugestão pela folha ativa sem sobrescrever escolha manual), campo honeypot `_gotcha`, explicação sucinta do uso dos dados, validação associada aos controles (`aria-invalid` + `#err-bpo-*`), bloqueio de reenvio duplicado, preservação dos dados em erro e caminho direto real por `mailto:consuteccontabilidade@hotmail.com` (com dados preenchidos) e WhatsApp quando não há endpoint ativo ou sem JavaScript. Nenhum endpoint fictício ou envio para a própria página foi deixado em `dist/`.
  - **Teste (interface e transporte simulado separadamente)**: `node ferramentas/testar-formulario.mjs` validou: (1) interface — estabilidade de largura/posição da pasta ao trocar folhas, sugestão de assunto sem sobrescrever escolha manual, foco e mensagens de erro associadas, ausência de POST sem endpoint e modo sem JS; (2) transporte simulado via `/__receptor-simulado` em `ferramentas/servidor.mjs` — `200 OK`, bloqueio de clique duplo em resposta lenta (`1,5 s`), preservação da mensagem em `422` e `429` e falha de rede, além de envio HTML nativo (`POST`) sem JS. Capturas em `referencias/acabamento/evidencias/03-formulario-bpo/` e conferência geral em `node ferramentas/verificar.mjs`.
  - **Configuração pendente para recebimento real**: definir `action` e `data-endpoint` em `<form class="bpo-form">` (`dist/index.html`) com a URL pública do formulário (ex.: Formspree) confirmada na caixa `consuteccontabilidade@hotmail.com`, ativar proteção antispam no provedor e realizar um envio identificado de teste com confirmação de recebimento pela equipe.
  - **Próxima ação**: executar a Frente 4 (diagnóstico geométrico/visual e refino do C em 3D comparando na mesma pose com `materiais/marca/Consutec_simbolo.webp`).

- **CP-A2 · Primeira dobra (tipografia de links, Instagram e três faixas)**:
  - **Feito**: aplicada a serifada média (`var(--serif)`, peso `500`) aos links `.under` (“Conheça os serviços”, “Voltar ao início”, “Ver avaliações no Google”, “Traçar rota”, “Voltar a Atualidades”) e equivalentes (`.svc-body a`, `.topic-contact`, `.foot-route`), separando o símbolo de seta do sublinhado. Reformulado `.insta-btn` para fundo branco estável com contorno roxo contínuo (`rgba(67, 24, 127, .42)`) e gradiente animado estritamente dentro dos caracteres (`background-clip: text` com fallback sólido) e do traço SVG (`<linearGradient>` com `stop-color`), fechando o ciclo em `#43187f` (contraste mínimo `6,04:1` sobre branco) e congelando em roxo estático na pausa, movimento reduzido e sem JS. Transformado `.hero-facts` em faixa vertical única com três painéis empilhados em desktop e celular (branco `#ffffff`, vermelho `#d11e1b` com contraste `5,36:1`, preto `#111111`), na redação exata solicitada.
  - **Teste**: `node ferramentas/capturas.mjs referencias/acabamento/evidencias/02-primeira-dobra`, `node ferramentas/verificar.mjs` (320, 375, 768, 1440 px, `/consutec-landing-page/` e `file://`) e verificação específica a 320 px com pausa manual e `prefers-reduced-motion: reduce`; zero transbordamento horizontal, zero erros e roxo estático confirmado.
  - **Próxima ação**: implementar a Frente 3 (formulário curto e acessível de contato na seção BPO Financeiro em `.bpo-action`, validado com receptor simulado e distinguindo configuração de endpoint real).

- **CP-A1 · Cabeçalho, rodapé preto e assinatura**:
  - **Feito**: removidos o botão `Menu`, o `#mainnav` e os ouvintes/regras exclusivos do menu em `dist/index.html`, `dist/assets/js/site.js` e `dist/assets/css/site.css`, mantendo apenas a assinatura à esquerda e o botão do WhatsApp à direita em todas as larguras (preservando o atalho de teclado para o conteúdo, a pausa de animações e as âncoras). Gerada `dist/assets/marca/assinatura-rodape.webp` (686×256, transparência preservada) a partir de `materiais/marca/consutec-branca-transparente.png`. Reformulado o `.site-footer` sobre `#111111` em 4 grupos (identidade, navegação com Serviços/O escritório/Atualidades/Contato, atendimento com WhatsApp/fixo/e-mail/Instagram, escritório com endereço/horário/rota), retirada a borda horizontal de `.foot-end` e harmonizado o rodapé de `dist/atualidades/reforma-tributaria.html` com caminhos relativos (`../`).
  - **Teste**: `node ferramentas/capturas.mjs referencias/acabamento/evidencias/01-cabecalho-rodape` e `node ferramentas/verificar.mjs` em 320, 375, 768 e 1440 px, sob `/`, `/consutec-landing-page/` e `file://`, com zero transbordamento horizontal, zero erros de console, zero imagens quebradas e `foot-end` sem borda superior.
  - **Próxima ação**: implementar a Frente 2 (tipografia editorial nos links `.under` e equivalentes, botão Instagram branco com contorno roxo e gradiente interno nos caracteres/ícone, e bloco `.hero-facts` transformado em três painéis verticais empilhados).

- **CP-A0 · Base e capturas iniciais**:
  - **Feito**: preservados os utilitários locais em `ferramentas/` (`servidor.mjs`, `cdp.mjs`, `capturas.mjs`, `smoke.mjs`) e registradas as capturas da base (`origin/main` pós-PR #7) em `referencias/acabamento/evidencias/00-base/` na nova branch `feat/acabamento-entrega`.
  - **Teste**: `node ferramentas/capturas.mjs referencias/acabamento/evidencias/00-base` em Chrome headless (desktop 1440×900 DPR 1 e celular 375×812 DPR 2); `relatorio.json` confirma WebGL ativo (`canvas: true`), zero erros de console e acionamento das 3 folhas do BPO (ponteiro no desktop e toque no celular) além do artigo `dist/atualidades/reforma-tributaria.html`.
  - **Próxima ação**: implementar a Frente 1 (cabeçalho simplificado, rodapé preto com navegação institucional, nova assinatura `consutec-branca-transparente.png` e ajuste de `.foot-end`).

A nova marca com transparência e as quatro fotos distintas foram preservadas fora de `dist/`. O recorte de “Conheça os serviços” é referência do estilo a alterar. O briefing identifica os seis arquivos. Para continuidade, atualizar esta tabela e registrar cada incremento com o que foi feito, arquivos envolvidos, teste executado e próximo passo. O SHA pode ser obtido pelo histórico do respectivo commit.

Na base integrada, os testes em Chrome passaram em 320, 375, 768 e 1440 px para a pasta e os recursos editoriais. Foram conferidos o percurso do artigo, as abas, o rodapé, o mapa sob demanda, teclado, toque emulado, movimento reduzido, alternativas sem JS/WebGL e os caminhos de arquivo local, HTTP e subdiretório. O teste do formulário pertence à próxima implementação.

## Pasta BPO · CP4

- CP4.1 — Foto de repouso e três materiais derivados dos quatro PNG originais.
- CP4.2 — Capa presa à dobra inferior, divisórias intercaladas com três folhas e troca de assunto por ponteiro, foco ou toque. A seção usa HTML legível e a foto quando o JavaScript ou um material está indisponível.

- CP4.3 — Legenda com altura estável e abertura baseada no tempo decorrido. A seleção mais recente governa a animação mesmo quando há uma virada em andamento. Escape fecha a pasta e devolve o foco ao assunto.

A composição usa os quatro originais de `materiais/bpo/pasta-sanfonada/`. A foto completa é a alternativa estática. `dist/assets/imagens/bpo/` contém quatro WebP, 130.770 bytes ao todo. Os assuntos e descrições ficam em `.bpo-desk`, no HTML. A geometria da capa, das folhas e da dobra está em `dist/assets/js/pasta-bpo.js`. As máscaras das divisórias e o sublinhado ficam em `dist/assets/css/pasta-bpo.css`.

Os testes em Chrome cobriram 320, 375, 768 e 1440 px, mouse, foco, Enter, Espaço, Escape e toque emulado. A troca rápida terminou com uma única seleção e a mesma pose final do modo estático. A pausa geral e a preferência de movimento reduzido aplicaram a seleção imediatamente. A página abriu do disco, da raiz HTTP e do subcaminho do Pages. Também foram testados JavaScript desativado e uma falha de carregamento da folha. Safari e aparelhos físicos ainda não foram verificados.

## Como retomar

1. Ler `AGENTS.md`, `README.md` e este arquivo.
2. Conferir a branch de trabalho `feat/acabamento-landing`, o histórico recente e as mudanças locais antes de editar.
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
| 5 | Atualidades: chamada editorial curta + `dist/atualidades/reforma-tributaria.html`; manter #atualidades, #reforma, #jornada | implementada e testada (CP5); revisão técnica do diretor pendente |
| 6 | Avaliações (3 trechos literais) + rodapé reorganizado | implementada e testada (CP6); revisão editorial antes de publicar |
| 7 | Validação integrada | CP4 e frente editorial testados em Chromium. Conferir novamente após o acabamento. |

## Ordem planejada

As frentes editoriais 5–7 e a pasta do CP4 compõem a base de acabamento. As decisões abaixo registram a evolução das versões anteriores.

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
- **CP7 da prévia atual** — Chromium com 320/375/768/1440 px. Conferidos navegação por teclado, alinhamento das ações, acesso direto a `#jornada`, ida e volta do artigo, mapa simulado após ação, carregamento dos recursos, leitura sem JS, movimento reduzido e pôster sem WebGL. Verificados `file://`, servidor HTTP e subcaminho. A abertura não baixou o GLB. A validação posterior da pasta está registrada em CP4.3.

## Próxima ação

Configurar o endpoint público do formulário BPO associado a `consuteccontabilidade@hotmail.com` e confirmar o recebimento com um envio identificado. Conferir o gesto do C em celular físico e revisar o conteúdo editorial com a equipe.
