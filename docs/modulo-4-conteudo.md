# Módulo 04 — conteúdo e conferência da fonte

O PDF de 13 páginas fornecido para autoria permanece em `assets/documents/modulo-4/tutoria-na-pratica.pdf` para conferência interna. Ele não acompanha o ZIP nem é mencionado nas aulas. Seus 261 fragmentos textuais foram organizados nas páginas do módulo, preservando o conteúdo didático e reunindo as referências na última página. Uma página de acesso à avaliação final foi acrescentada posteriormente, totalizando 12 páginas.

| Página | Conteúdo | Páginas da fonte |
| --- | --- | --- |
| 01 | Conversa da equipe, objetivos e vídeo de boas-vindas | 1 |
| 02 | Papéis da equipe, quadro e atribuições da tutoria | 2–3 |
| 03 | Três casos práticos, duas questões e síntese | 4–5 |
| 04 | Vídeos de revisão sobre mediação e papéis | 5 |
| 05 | Acompanhamento contínuo do estudante | 6 |
| 06 | Avaliações presenciais e apoio à aplicação | 7 |
| 07 | Frequência, atividades síncronas, questão e vídeo | 7–8 |
| 08 | Checklist de cinco ações de conformidade | 9 |
| 09 | Retomada da situação-problema e síntese | 9–10 |
| 10 | HQ com seis cenas e imagem ampliável | 10–12 |
| 11 | Apresentação e acesso à avaliação da aprendizagem do curso | conteúdo acrescentado |
| 12 | Referências e fonte do quadro de funções | 2, 13 |

As quatro URLs de vídeo foram fornecidas pelo solicitante e usam o mesmo player responsivo dos módulos anteriores. A observação de que o vídeo do IFRO é anterior ao decreto e serve à parte pedagógica foi mantida junto ao vídeo. A conversa permite leitura progressiva; a HQ mantém as falas, placas e legendas das seis cenas em texto selecionável e tem imagem ampliável.

Os três casos preservam suas situações e orientações em controles expansíveis. As três questões de verdadeiro ou falso e a retomada de múltipla escolha conservam alternativas, respostas e feedbacks. As ações de acompanhamento e conformidade têm marcação local, sem envio de notas ao Moodle. O quadro mantém todas as funções e células; sua atribuição bibliográfica está junto às referências finais.

O título “A tutoria na prática: papéis, acompanhamento e conformidade” reproduz o conteúdo do módulo. O título do card existente na Home foi preservado. O arquivo `content.js` compõe as aulas a partir de `source-content.js`; `comic.js` transcreve a HQ; e `styles.css` importa o sistema visual compartilhado com os demais módulos.

O texto sobre a origem da elaboração, notas de produção e instruções editoriais não são exibidos. A sugestão de questionário final sem questões nem atividade configurada foi retirada da transcrição. Depois, a pedido do solicitante, foi criada uma página com apresentação da avaliação final e botão ligado a `connections['avaliacao-final']`, sem definir questões ou critérios não informados. Enquanto o endereço estiver vazio, o botão fica desativado. Os ajustes da fonte estão registrados em `tests/fixtures/module-four-editorial-adjustments.json`, sem modificar a fonte.

`tests/fixtures/module-four-pdf.json` registra os 261 trechos e as assinaturas SHA-256 da fonte e da imagem. A página 11 contém a HQ como imagem, conferida separadamente com `tests/fixtures/module-four-comic.json`. Os testes verificam a presença de todos os trechos didáticos após os ajustes registrados, as referências, as atividades, os vídeos e o isolamento do pacote. `npm run smoke` verifica também as interações, os quatro players em desktop e celular e as conexões Moodle simuladas. A rede externa é bloqueada no teste de navegador; a reprodução efetiva depende das plataformas dos vídeos.

Para publicar, gere os pacotes com `npm run build` e substitua o recurso Moodle pelo conteúdo de `dist/packages/modulo-04.zip`, mantendo `index.html` como arquivo principal.
