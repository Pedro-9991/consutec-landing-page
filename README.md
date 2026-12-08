# Consutec Contabilidade

Landing page estática para revisão da Consutec, com o catálogo institucional, os canais de contato e a seção Atualidades. HTML, CSS e JavaScript locais. A abertura usa o modelo do C fornecido pela Consutec. Na seção de BPO Financeiro, uma pasta sanfonada apresenta as contas a pagar, as contas a receber e o fluxo de caixa.

## Abrir e editar

O [roteiro de acabamento](referencias/acabamento/PROMPT-OPUS.md) reúne as solicitações do proprietário, os arquivos de referência e os critérios de aceite. O estado de cada frente está em [HANDOFF.md](HANDOFF.md).

Abra `dist/index.html` no navegador ou sirva `dist/` em um servidor estático. Para testar localmente com Python, use `python -m http.server 8000 --directory dist` e abra `http://localhost:8000`. O projeto não requer instalação de pacotes nem compilação.

- `dist/index.html` contém o catálogo, os canais de contato, as avaliações e as chamadas de Atualidades.
- `dist/consulta.html` abre pelo botão abaixo das dúvidas frequentes. O visitante escolhe o serviço, descreve a pergunta e informa o contato para retorno. Para habilitar o envio direto, configure o atributo `action` do formulário com o endpoint público confirmado pelo escritório. Enquanto isso, o visitante pode concluir o envio no aplicativo de e-mail.
- `dist/atualidades/reforma-tributaria.html` contém o artigo editorial, com índice, cronograma e retorno à landing.
- `dist/assets/css/site.css` define cores, espaçamento, tipografia e pontos de quebra.
- `dist/assets/js/site.js` controla menu móvel, abas de atualidades, entradas por rolagem, giro do símbolo e abertura opcional do mapa.
- `dist/assets/js/model.js` desenha o C em WebGL. O modelo original em `materiais/marca/textured.glb` tem 249.920 triângulos e 17,1 MB. A malha compacta em `dist/assets/marca/c-malha.js` preserva o volume, os vincos e a textura WebP (1024 px) com 18.000 triângulos e 578 KB (366 KB comprimidos). Pode ser aberta diretamente do disco.
- A abertura começa pelo pôster de 33 KB e carrega a malha quando o símbolo está visível. Em economia de dados ou movimento reduzido, permanece o pôster. O símbolo oscila sozinho e reage ao ponteiro em dispositivos com mouse. A barra superior permite pausar as animações. Sem WebGL, a página usa o pôster.
- A pasta do BPO usa `dist/assets/js/pasta-bpo.js`, `dist/assets/css/pasta-bpo.css` e quatro WebP em `dist/assets/imagens/bpo/`. Os PNG originais ficam em `materiais/bpo/pasta-sanfonada/`. Passe o ponteiro, toque ou use Tab para selecionar uma folha. Escape fecha a pasta. Sem JavaScript, a foto acompanha a lista das três rotinas.

Os pedidos de reunião e orçamento abrem o WhatsApp, onde o visitante revisa e envia a mensagem. Para atualizar um número, confira tanto a apresentação quanto os destinos wa.me e tel. O mapa consulta o Google apenas quando o visitante escolhe carregá-lo. A rota está disponível também sem JavaScript.

## Revisão e publicação

A versão é para aprovação do diretor Francisco Ribamar Alves Coelho. O artigo de Reforma Tributária e o resumo de Escala 6×1 e jornada têm data de consulta e fontes oficiais nos próprios artigos; o diretor deve conferir redação, vigência, eventuais decisões judiciais posteriores e aplicabilidade antes da publicação. Ao atualizar um tema, revisar o resumo e o link e alterar a data da consulta. O projeto inclui as perguntas comerciais como contatos contextualizados. Depoimentos, registro profissional e qualificações exigem verificação prévia.

Após aprovação, publicar somente o conteúdo de `dist/` na hospedagem estática escolhida. Configurar a URL canônica e a imagem de compartilhamento quando o domínio de produção estiver definido. Confirmar o destino da Área do Cliente legada e eventuais redirecionamentos antes da troca de domínio.

## Conferência da entrega

Foram conferidos no navegador o catálogo expansível, a navegação entre abas por clique e teclado, o menu móvel e a criação e remoção do mapa. As larguras de janela de 320, 375, 768 e 1440 px foram verificadas para transbordamento horizontal. A rota, os números e o texto de cada conversa podem ser conferidos localmente, sem enviar mensagens. Antes da estreia, validar na conta e no aparelho da empresa o destino do mapa, a abertura do WhatsApp e a revisão editorial.

## Referências da seção Atualidades

- Receita Federal · Entenda a Reforma Tributária do Consumo. https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/reforma-tributaria-do-consumo/entenda
- Presidência da República · Emenda Constitucional 141, especialmente art. 6º. https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc141.htm
- STF · Acompanhamento da ADI 8051. https://portal.stf.jus.br/processos/detalhe.asp?incidente=7759706
- Ministério da Fazenda · Cronograma de transição. https://www.gov.br/fazenda/pt-br/acesso-a-informacao/acoes-e-programas/reforma-tributaria/perguntas-e-respostas/como-sera-a-transicao-para
