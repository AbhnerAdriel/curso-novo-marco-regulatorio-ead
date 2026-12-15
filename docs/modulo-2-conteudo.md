# Módulo 02 — conteúdo e conferência da fonte

Fonte de autoria: `Modulo_2_Regulacao_e_Novo_Marco.pdf`, fornecido pelo solicitante, com 33 páginas. A cópia em `assets/documents/modulo-2/regulacao-e-novo-marco.pdf` fica apenas para conferência interna: não é citada nas aulas nem incluída no ZIP.

O conteúdo didático foi organizado em 18 páginas HTML, usando os mesmos componentes e estilos do Módulo 01. Os textos, citações, objetivos, perguntas, alternativas, respostas, quadros e ressalvas foram preservados integralmente. As referências de todas as partes foram reunidas na página 18. A avaliação da aprendizagem continua como tema da legislação; não foi criado nem anunciado um questionário final do curso.

| Página HTML | Conteúdo | Páginas da fonte |
| --- | --- | --- |
| 01 | Boas-vindas, conversa da equipe e vídeo de abertura | 1 |
| 02 | Apresentação e objetivos da Unidade 1 | 2–3 |
| 03 | Situação-problema e cinco reflexões com dicas | 3–5 |
| 04 | Definição, três formatos e dois vídeos de visão geral | 6 |
| 05 | Percentuais e infográfico comparativo em quadro acessível | 7–8 |
| 06 | Vedações por área e duas questões com feedback | 9–10 |
| 07 | Infraestrutura da sede e do polo, vídeo e questão | 11–12 |
| 08 | Retomada da situação-problema e revisão da Unidade 1 | 13–14 |
| 09 | HQ completa em seis cenas e imagem ampliável | 14–16 |
| 10 | Apresentação e objetivos da Unidade 2 | 17–18 |
| 11 | Situação-problema e cinco reflexões com dicas | 18–20 |
| 12 | Corpo docente e questão com feedback | 21–22 |
| 13 | Mediação pedagógica, tutoria e atribuições | 23–24 |
| 14 | Quadro comparativo completo e questão com feedback | 24–26 |
| 15 | Avaliação da aprendizagem, frequência e questão | 27–28 |
| 16 | Retomada da situação-problema e revisão da Unidade 2 | 29–30 |
| 17 | Para ir além: webinars sobre regulamentação e transição | 31 |
| 18 | Todas as referências bibliográficas | 30–33 |

## Recursos e apresentação

- A conversa de abertura mantém as três mensagens e pode ser lida mensagem por mensagem.
- A HQ conserva todas as falas, placas e legendas das seis cenas, com texto selecionável e opção de leitura por cena. A imagem extraída também pode ser ampliada.
- Os dois quadros mantêm todas as células. A rolagem horizontal no celular fica restrita aos quadros. As barras no comparativo representam os percentuais mínimos presenciais informados: 70%, 30% e 10%.
- As dez reflexões conservam as dicas expansíveis. As seis questões de verdadeiro ou falso e duas questões de múltipla escolha conservam respostas e feedbacks.
- As duas sínteses da fonte aparecem integralmente em listas de conferência, com seis e oito itens. Marcar itens apenas acompanha a leitura local e não gera nota no Moodle.
- Os seis vídeos usam os endereços enviados pelo solicitante, em molduras responsivas 16:9, sem barras de rolagem e com link para abrir em nova aba.
- A última página reúne 14 entradas bibliográficas. Foram conservadas as versões das referências institucionais presentes na fonte; a citação abreviada do Decreto nº 12.456 está contemplada na entrada completa.

Seis trechos removidos ou ajustados estão registrados em `tests/fixtures/module-two-editorial-adjustments.json`: as duas linhas da seção “Como ler os ícones”, retirada da primeira página a pedido do solicitante; o traço de duração não informada do vídeo de abertura; as duas linhas de instrução de ampliação/texto alternativo; e a instrução “inserir imagem de abertura para Situação-problema”. O texto alternativo da HQ permanece no atributo `alt`. Nenhum desses ajustes resume conteúdo didático.

## Arquivos e verificação

`projects/modulo-2/source-content.js` registra a extração por página; `content.js` compõe as aulas e declara os dados dos quadros; `comic.js` registra a transcrição visual da HQ. `styles.css` importa `assets/css/learning-resources.css`, compartilhado com o Módulo 01. Execução e build continuam sem dependências npm ou Python; a extração foi apenas uma etapa de autoria.

`tests/fixtures/module-two-pdf.json` conserva os 718 trechos extraídos e as assinaturas SHA-256 da fonte e da imagem. A página 15 contém apenas a imagem da HQ, sem camada textual. `tests/fixtures/module-two-comic.json` registra separadamente a transcrição visual das seis cenas.

Os testes verificam todos os trechos didáticos na saída renderizada, normalizando somente espaços de diagramação, caixa, equivalências Unicode e ícones decorativos. Também verificam as referências na última página, os seis vídeos, as atividades e a exclusão do PDF do pacote. A Home continua comparada com os registros anteriores; os Módulos 01, 03 e 04 conservam suas próprias conferências de conteúdo.

`npm run smoke` percorre as 18 páginas em desktop e celular, testa conversas, HQ, questões, dicas e listas de conferência, mede os seis players e simula as conexões Moodle. A rede externa é bloqueada nesse teste; ele verifica o pacote e o layout, sem depender da disponibilidade dos serviços de vídeo. As capturas ficam em `dist/qa/`.

Para publicar, execute `npm run build` e substitua os arquivos do recurso Moodle pelo conteúdo de `dist/packages/modulo-02.zip`, mantendo `index.html` como arquivo principal.
