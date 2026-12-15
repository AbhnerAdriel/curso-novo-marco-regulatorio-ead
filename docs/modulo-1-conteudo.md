# Módulo 01 — conteúdo e conferência da fonte

Fonte: `Modulo_1_Fundamentos_e_Evolucao_Historica.pdf`, fornecido pelo solicitante, com 31 páginas. O arquivo permanece sem alteração em `assets/documents/modulo-1/fundamentos-e-evolucao-historica.pdf` apenas para conferência interna. Não acompanha o ZIP nem é mencionado nas aulas.

O material foi reorganizado em 18 páginas HTML. A reorganização conserva as passagens didáticas, quadros, citações, objetivos, dicas, perguntas de prática, alternativas, respostas, referências e ressalvas. A revisão solicitada removeu as notas editoriais, as menções à fonte PDF e o anúncio de uma avaliação final inexistente. Os títulos adicionais servem à orientação de leitura. As atualizações dos Módulos 02, 03 e 04 estão documentadas separadamente.

| Página HTML | Conteúdo | Páginas do PDF |
| --- | --- | --- |
| 01 | Boas-vindas, conversa, percurso, como estudar e vídeo de abertura | 1–2 |
| 02 | Apresentação, objetivos, situação-problema e reflexão | 3–4 |
| 03 | Conceitos e características da EaD | 5 |
| 04 | Moore, Chaves, distância transacional e atividade | 5–6 |
| 05 | Correspondência, rádio, televisão e MEB | 8 |
| 06 | LDB e Sistema UAB | 8–10 |
| 07 | Linha do tempo, dois vídeos e atividade | 10–11 |
| 08 | Expansão, matrículas e desafios de qualidade | 12–13 |
| 09 | Evolução normativa, quadro comparativo e atividades | 13–15 |
| 10 | HQ completa em seis cenas e imagem original | 15–17 |
| 11 | Situação-problema e tipos de atividade pedagógica | 18–20 |
| 12 | Atividade síncrona mediada | 21–22 |
| 13 | Tutor, mediador, Polo EaD e atividades | 23–24 |
| 14 | Formatos de oferta e atualização normativa | 25 |
| 15 | Vedações e atividade | 25–26 |
| 16 | Quem pode mediar, limites da tutoria e vídeo ABMES | 27 |
| 17 | Avaliação, transição, checklist e vídeo Semesp | 28–29 |
| 18 | Referências completas | 30–31 |

A página 7 do PDF está em branco. A página 16 contém a imagem da HQ e não possui camada textual. A imagem foi extraída sem alteração e permanece disponível, além da nova apresentação em HTML.

## Recursos de leitura

- Três conversas com Marina, Prof.ª Helena e Davi. Todas as mensagens aparecem inicialmente; o leitor pode escolher a apresentação progressiva.
- HQ com as seis cenas, falas, placas, legendas e atribuição. O texto é selecionável, os personagens são ilustrados em SVG e há modo de leitura por cena. A imagem original pode ser aberta e ampliada.
- Os seis quadros numerados e o quadro inicial de unidades mantêm todos os dados. No celular, a rolagem horizontal fica restrita ao quadro; o quadro de matrículas também apresenta barras proporcionais aos números fornecidos.
- Três reflexões com dicas expansíveis, oito questões de verdadeiro ou falso e duas questões de múltipla escolha. O feedback original pode ser consultado diretamente ou após selecionar uma resposta.
- Checklist com os cinco itens originais e contagem dos itens conferidos durante a leitura.
- Cinco vídeos com incorporação responsiva em 16:9, sem barras de rolagem, e link para abrir em nova aba. As URLs são as fornecidas pelo solicitante; nenhuma fala dos vídeos foi transcrita ou resumida.

As anotações editoriais, como “a gravar”, “Substitua o link ao publicar” e “Substitua pela URL exata”, foram retiradas a pedido do solicitante, assim como as caixas de notas. A orientação de estudo durante o webinar Semesp continua como descrição do vídeo. A instrução de diagramação abaixo da HQ foi removida; a imagem conserva seu atributo de texto alternativo e pode ser ampliada pelo controle “Ampliar a HQ”. A referência de Chaves e a ressalva sobre a atualização do CNE permanecem integrais.

O questionário final indicado na fonte não existe e foi removido do conteúdo, do título da última página e da configuração de conexões. As dez questões interativas de prática permanecem nas aulas.

## Arquivos e verificação

`projects/modulo-1/source-content.js` contém o texto por página, extraído com PyMuPDF. `content.js` reúne esses trechos sem resumi-los e declara os dados dos quadros. `comic.js` contém a transcrição da imagem. `styles.css` importa `assets/css/learning-resources.css`, compartilhado com o Módulo 02. A extração foi usada na preparação da fonte; execução e build continuam sem dependências npm ou Python.

`tests/fixtures/module-one-pdf.json` registra os 664 fragmentos extraídos e as assinaturas do PDF e da imagem. `tests/fixtures/module-one-comic.json` registra a transcrição visual da HQ. `tests/fixtures/module-one-editorial-adjustments.json` identifica os nove fragmentos removidos ou ajustados nesta revisão, com a justificativa de cada alteração. Os demais fragmentos continuam comparados integralmente com a renderização, normalizando somente espaços de diagramação, caixa, equivalências Unicode e ícones decorativos. As referências históricas da Home e dos outros módulos continuam ativas.

`npm run smoke` testa as interações, verifica as páginas publicadas e gera capturas em `dist/qa/`. Nos cinco vídeos, compara as dimensões dos iframes com as molduras em desktop e celular, verifica proporção e ausência de barras de rolagem. Também confere a ausência de PDF, notas editoriais e avaliação final nas 18 páginas e nos menus. A rede externa é bloqueada nesse teste para separar a verificação do pacote da disponibilidade das plataformas de vídeo.

Para publicar a atualização, gere novamente os pacotes com `npm run build` e substitua os arquivos do recurso pelo conteúdo de `dist/packages/modulo-01.zip`, mantendo `index.html` como principal. Alterações compartilhadas também são distribuídas quando os demais pacotes são regenerados.
