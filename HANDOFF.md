# HANDOFF — Landing Consutec v2

Registro de continuidade entre modelos (Claude, Codex ou outro). Fica na raiz, fora de `dist/`.

## Como retomar

1. Ler `AGENTS.md`, `README.md` e este arquivo.
2. Conferir `git branch --show-current` (esperado: `v0/landing-v2-composicao`), `git log --oneline -15` e `git diff main...HEAD --stat`.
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
| 2 | Navegação (desktop e celular, foco, Escape, âncoras) + botão "Instagram da Consutec" com brilho sobre roxo | por iniciar |
| 3 | Revelação de textos por rolagem (14–22 px, blur 4–6 px, 450–650 ms, IntersectionObserver, uma vez) | por iniciar |
| 4 | BPO: pasta vermelha em camadas que abre e folheia em 3 estados | por iniciar |
| 5 | Atualidades: chamada editorial curta + `dist/atualidades/reforma-tributaria.html`; manter #atualidades, #reforma, #jornada | por iniciar |
| 6 | Avaliações (3 trechos literais) + rodapé reorganizado | por iniciar |
| 7 | Validação 320/375/768/1440, movimento reduzido, sem JS, sem WebGL, rede (sem GLB), capturas, vídeo, PR rascunho | por iniciar |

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

## Falhas abertas

- (nenhuma ainda)

## Checkpoints

- **CP0** — Branch `v0/landing-v2-composicao` criada a partir de `main` (372d509). Prévia da base no ar (serviço `site`, porta 8000).
- **CP1** — Frente 1: palco único, sem moldura/mostrador/slider; C oscila e responde ao ponteiro.

## Próxima ação

Frente 2 em `dist/index.html` (cabeçalho), `site.css` (seção Cabeçalho) e `site.js` (Menu): cabeçalho fixo, ordem DOM marca → botão de menu → nav → WhatsApp, rótulos responsivos do WhatsApp, foco/Escape/seleção, `--header-h` medido para não cobrir âncoras; botão "Instagram da Consutec" sob "Conheça os serviços". Pronto quando: 768 px sem quebra de linha no menu, âncoras visíveis abaixo do cabeçalho, brilho do Instagram com contraste ≥ 4,5:1.
