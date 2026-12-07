# Acabamento da landing page da Consutec

Você é o agente responsável por implementar o acabamento da landing page institucional da Consutec Contabilidade. Trabalhe em português do Brasil. Entregue uma prévia navegável que o proprietário possa apresentar ao cliente, com as mudanças salvas na branch e evidência do que foi testado. A prioridade visual é fazer o escritório parecer reconhecível e confiável, com detalhes que continuem bons em um celular comum.

## Ponto de partida

Abra o repositório `Pedro-9991/consutec-landing-page` na branch existente `feat/acabamento-landing`. Ela reúne a `main` de base `fd14272`, com o CP4 já integrado pelo PR #6, e o editorial do PR #4 em `999b637`. Consulte o HEAD atual e preserve commits feitos depois dessa preparação. Leia `AGENTS.md`, `README.md`, a seção de acabamento de `HANDOFF.md` e os dados institucionais em `referencias/Levantamento_Consutec_Landing_Page_Interface.docx`. Com uma cópia antiga, busque a branch remota e use um checkout limpo, preservando alterações locais. Trabalhe nessa branch já criada. O projeto publica somente `dist/` e pode ser testado com `python -m http.server 8000 --directory dist`.

Antes da primeira edição, abra a página e o artigo, fotografe o estado inicial da abertura, dos botões e do rodapé em desktop e celular e acione as três folhas do BPO. Preserve o artigo, as âncoras, os textos confirmados, as avaliações literais, os canais comerciais por intenção, o mapa sob demanda, o efeito de entrada por rolagem e a interação aprovada da pasta.

## Mapa da execução

```mermaid
flowchart TD
    A[Base integrada e capturas iniciais] --> B[Cabeçalho, rodapé e assinatura]
    B --> C[Tipografia, Instagram e três faixas]
    C --> D[Formulário de contato BPO]
    D --> E[Refino visual do C em 3D]
    E --> F[Prévia, testes e entrega]
    D --> G[Confirmação de recebimento pelo escritório]
    G --> F
```

Implemente uma frente por vez. Ao terminar cada incremento verificável, salve o código e atualize `HANDOFF.md` no mesmo commit. Envie uma mensagem curta com resultado visível, arquivos, teste e próximo passo. Na frente do formulário, registre separadamente interface e entrega da mensagem. Na frente 3D, registre diagnóstico, modificação e comparação visual. Se o contexto estiver acabando, registre o que funciona, a última ação testada e a primeira ação pendente antes de continuar. Se houver 403 no push, preserve os commits locais e forneça o SHA e a forma de retomar. Se só houver edição local, ainda entregue os arquivos e a prévia. As atualizações de progresso pertencem ao chat e ao HANDOFF.

### 1. Cabeçalho e rodapé

- No cabeçalho da landing, manter a marca à esquerda e somente o botão do WhatsApp à direita em todas as larguras. Remover o acionador “Menu” e os links de seção desse cabeçalho do DOM e da ordem de tabulação. Limpar os ouvintes e regras exclusivos do menu. Preservar o atalho de teclado para o conteúdo, a pausa global de animações e as âncoras. No artigo, preservar o retorno editorial à landing.
- Fazer do rodapé preto o principal ponto de navegação institucional. Organizar marca e razão social, links das seções e atendimento em grupos legíveis. Incluir Serviços, O escritório, Atualidades e Contato, com os destinos existentes. Tornar fáceis de encontrar o Instagram, o endereço e os canais e horários confirmados. Conferir cada link no desktop e no celular.
- A nova assinatura está em `materiais/marca/consutec-branca-transparente.png` (1372 × 512, com transparência). Usar derivado proporcional em `dist/assets/marca/` se ajudar o carregamento. A marca tem letras vermelhas e detalhes brancos que aparecem sobre o preto. Dar largura e respiro para o nome e “Contabilidade” serem legíveis. Conferir o logo no fundo real. Preservar cores e formato, evitar placa branca, distorção ou filtro de inversão.
- Em `.foot-end`, retirar a linha horizontal que delimita “Consutec Contabilidade e Assessoria Ltda.” e “Voltar ao início”. Conservar os dois conteúdos, resolver o agrupamento com espaço e usar a nova tipografia de links. Se o artigo tiver sua própria assinatura de rodapé, harmonizar o acabamento e conferir seus caminhos relativos.

### 2. Tipografia e primeira dobra

- A captura `referencias/acabamento/tipografia-atual-exemplo.png` identifica o negrito que desagrada ao proprietário. Começar por “Conheça os serviços”, “Voltar ao início” e links de função equivalente. Experimentar uma serifada editorial de peso médio, por exemplo a família serifada já carregada no site, e conferir os acentos, o foco e a leitura a 320 px. Manter os títulos e a tipografia de leitura já aprovados. Aplicar a mudança aos seletores pertinentes.
- Manter o Instagram ao lado de “Conheça os serviços”. Fundo branco, contorno roxo contínuo e discreto e cor-base roxa no texto e no ícone. A passagem lenta de cores aparece **somente dentro dos caracteres e dos traços do ícone**. Fechar o ciclo em roxo. O preenchimento branco e o contorno permanecem estáveis durante toda a animação. Remover o antigo banho de cor do botão. Usar uma solução adequada a cada superfície, por exemplo texto recortado pelo gradiente e traço SVG com gradiente. Verificar cores intermediárias sobre branco, foco visível e roxo estático na pausa, no movimento reduzido e quando o efeito é incompatível. Equilibrar altura óptica, tamanho do ícone, espaçamento e área de toque dos dois links.
- Logo após a primeira dobra, apresentar os três fatos como uma única faixa institucional **vertical**, com três painéis empilhados de cima para baixo em desktop e celular. Uma informação por painel, com altura natural, alinhamento comum e área colorida claramente distinta. Usar exatamente esta ordem e redação:
  1. Branco, texto escuro — **Desde julho de 2008** em Praia Grande.
  2. Vermelho, texto legível — **Mais de 300 empresas** atendidas na trajetória.
  3. Preto, texto claro — **Presencial e online** em todo o estado de São Paulo.
  Transformar o bloco `.hero-facts` existente para evitar repetição. No texto explicativo e nos contatos, manter a precisão do levantamento sobre a sede em Praia Grande e o alcance online estadual.

### 3. Formulário do BPO

Substituir a ação “Conversar sobre BPO” em `.bpo-action` por um formulário curto e personalizado de contato. Integrá-lo ao final da seção sem comprimir a figura nem deslocar a pasta toda vez que uma folha muda. Pode ser um formulário em linha ou uma expansão acionada por “Consultar sobre BPO”, com foco e retorno previsíveis. Usar rótulos persistentes, espaçamento e tipografia da landing.

- Pedir nome, e-mail para retorno e assunto. Incluir uma dúvida opcional com limite curto. Oferecer contas a pagar, contas a receber, fluxo de caixa, implantação/acompanhamento do Conta Azul e “Outra dúvida sobre BPO”. Explicar em uma frase que a equipe usará o contato para responder. Evitar documentos, anexos e dados financeiros. Se usar a folha ativa como sugestão, não sobrescrever o assunto que o visitante escolheu no formulário.
- Preferir a integração de contato já aprovada pela empresa, se houver. Caminho viável para a hospedagem estática é um formulário HTML com POST ao endpoint público da conta da empresa, como Formspree, com envio assíncrono opcional. Configurar o destinatário no provedor. O e-mail institucional que já consta da landing é `consuteccontabilidade@hotmail.com`; confirmar a caixa receptora para o formulário. Manter credenciais privadas fora de `dist/` e do Git.
- Validar os campos e associar mensagens de erro ao respectivo controle. Durante o envio, impedir duplicações. Confirmar sucesso apenas após o provedor aceitar a solicitação. Em erro de rede, limite ou rejeição, preservar a mensagem digitada e permitir nova tentativa. Com o endpoint configurado, o envio HTML deve funcionar também sem JavaScript. Conferir antispam no serviço receptor e descrever sucintamente o tratamento das informações conforme a configuração efetiva.
- Se faltar o endpoint, terminar a interface e os testes com um receptor local simulado, identificá-los no HANDOFF e deixar um caminho de contato verdadeiro por e-mail na prévia. Impedir envio acidental para a própria página ou para um endereço fictício. Registrar o único dado de configuração que falta. Para o aceite comercial, combinar com o proprietário um envio identificado de teste e confirmar o recebimento na caixa da equipe. O restante do acabamento pode avançar enquanto essa confirmação estiver pendente.

### 4. Acabamento do C em 3D

A posição, o tamanho aparente, a oscilação espontânea, o recuo e a inclinação por ponteiro já foram aprovados. Trabalhar a qualidade da peça. Usar `materiais/marca/Consutec_simbolo.webp` como referência de silhueta e proporção e `materiais/marca/textured.glb` como fonte de geometria. Inspecionar `dist/assets/js/model.js`, `dist/assets/marca/c-malha.js` e o pôster. A base tem 13.784 triângulos e já usa antialiasing no WebGL e iluminação por fragmento.

1. Comparar a mesma pose com o símbolo oficial e identificar onde a imagem perde definição. Observar a curva externa, a abertura interna, as arestas das três colunas e a transição entre vermelho, luz e sombra. Distinguir serrilhado de contorno, normais mal suavizadas e reflexo excessivo.
2. Corrigir o defeito observado com a menor intervenção eficaz. Avaliar normais, luz, resolução real do canvas e fidelidade da malha. Se houver perda geométrica visível, derivar uma malha compacta melhor a partir do original e preservar arestas estruturais. Respeitar o formato dos índices suportados pelo renderizador. O GLB integral permanece como material de produção fora do carregamento da página.
3. Anexar comparação antes/depois no mesmo ângulo, tamanho, iluminação de referência e viewport, com detalhe ampliado da curva. Informar peso transferido, triângulos se alterados e custo de renderização em condições comparáveis. Preservar pôster e alternativas em economia de dados, pausa, movimento reduzido, perda de contexto e falta de WebGL. Manter o efeito agradável também em DPR 1 e 2.

### 5. Fotografias e entrega

Os originais ficam em `materiais/escritorio/kinbor-office/`. A sequência é fachada, identificação do hall, acesso e corredor, hall dos elevadores. São imagens do complexo onde funciona o escritório. Usar no máximo uma na landing. A fachada é a primeira opção caso ajude a reconhecer o prédio junto ao endereço ou à seção “O escritório”. Se escolhida, exportar uma versão responsiva leve com dimensões e texto alternativo factual. As demais ficam no acervo, fora de `dist/`. Evitar sugerir que o hall ou o edifício inteiro pertence à Consutec.

Testar a landing e o percurso de ida e volta ao artigo em 320, 375, 768 e 1440 px. Conferir foco, contraste do rodapé e do Instagram, destinos de navegação e contato, proporção da logo, três painéis, formulário em sucesso e falha, e troca rápida das folhas por ponteiro, toque e teclado. Verificar ausência de rolagem horizontal, movimento reduzido, pausa global, ausência de JS, ausência de WebGL, caminhos relativos e recursos carregados pelo navegador. Testar do disco, por HTTP e sob `/consutec-landing-page/`. Usar dados fictícios nos testes locais. Registrar as limitações de navegador ou aparelho.

Entregar o link do PR de trabalho atualizado, o commit, como abrir a prévia, capturas desktop e celular, o comparativo do C e o resultado do teste de contato. Distinguir o que está implementado, o que foi testado com simulação e o que ainda depende de confirmação externa. A publicação da versão comercial fica para a decisão do proprietário.
