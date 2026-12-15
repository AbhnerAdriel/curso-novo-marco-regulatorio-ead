# Módulo 03 — conteúdo e conferência da fonte

O PDF de 25 páginas fornecido para autoria permanece em `assets/documents/modulo-3/licenciaturas-e-tutor.pdf` para conferência interna. Ele não acompanha o ZIP nem é mencionado nas aulas. Seus 530 fragmentos textuais foram organizados em 15 páginas, preservando o conteúdo didático e reunindo as referências na última página.

| Página | Conteúdo | Páginas da fonte |
| --- | --- | --- |
| 01 | Conversa da equipe e vídeo de boas-vindas | 1 |
| 02 | Resolução CNE/CP nº 4/2024 e objetivos | 2–3 |
| 03 | Núcleos formativos, quadro e questão | 4–6 |
| 04 | Atividades Curriculares de Extensão e questão | 7–8 |
| 05 | Estágio, imersão progressiva e questão | 9 |
| 06 | Retomada dos núcleos formativos | 9–10 |
| 07 | HQ com seis cenas e imagem ampliável | 10–12 |
| 08 | Adequação dos PPCs e leitura orientada | 13 |
| 09 | Situação-problema e cinco reflexões | 14–16 |
| 10 | Vedação, situações de transição e questão | 15–17 |
| 11 | Checklist de 11 passos e questão | 18–20 |
| 12 | O papel do tutor, dois vídeos e questão | 21–22 |
| 13 | Retomada da situação-problema | 22–23 |
| 14 | Síntese, leitura orientada e encerramento | 23–24 |
| 15 | Referências e indicações de leitura | 6, 8, 9, 17, 20, 25 |

As três URLs de vídeo foram fornecidas pelo solicitante e usam o mesmo player responsivo dos módulos anteriores. A conversa permite leitura progressiva; a HQ mantém as seis cenas, falas, placas e legendas em texto selecionável, além da imagem ampliável. O quadro dos núcleos preserva as células e oferece rolagem contida no celular. Os 11 passos da adequação e os seis itens da síntese têm marcação local, sem envio de notas ao Moodle.

As quatro questões de verdadeiro ou falso e as duas retomadas com alternativas conservam as respostas e feedbacks. Na questão sobre as ACEx da página 04, foram acrescentadas quatro alternativas a pedido do solicitante, com a opção B correta e o feedback preservado. A pergunta sobre a sigla ASM continua com resposta expansível, pois a fonte não fornece alternativas. As cinco reflexões mantêm as dicas. A fonte também contém um título de situação-problema na Unidade 1, sem enunciado adicional; a retomada preserva as alternativas e a resposta fornecidas.

As referências bibliográficas e indicações de leitura foram reunidas na página 15. Os nomes do artigo “O Marco Regulatório dos cursos de graduação a distância” e do “Guia — Novo Marco Regulatório” foram mantidos ali sem criar links: os convites de acesso da fonte não contêm endereços. As demais ligações normativas explicitadas no projeto são acessíveis na mesma seção.

`projects/modulo-3/source-content.js` registra a extração por página; `content.js` compõe as aulas; `comic.js` transcreve a HQ; e `styles.css` importa o sistema visual compartilhado com os Módulos 01 e 02. As instruções de produção, notas editoriais e marcadores de navegação substituídos pela interface estão registrados em `tests/fixtures/module-three-editorial-adjustments.json`, sem modificar o registro da fonte. A referência da Portaria 506 mantém a citação e não apresenta a anotação editorial de conferência.

`tests/fixtures/module-three-pdf.json` registra os 530 trechos e as assinaturas SHA-256 da fonte e da imagem. A página 11 contém a HQ como imagem, conferida separadamente com `tests/fixtures/module-three-comic.json`. Os testes verificam a presença de todos os trechos didáticos após os ajustes registrados, as referências, as atividades, os vídeos e o isolamento do pacote. `npm run smoke` verifica também as interações, os três players em desktop e celular e as conexões Moodle simuladas. A rede externa é bloqueada no teste de navegador; a reprodução efetiva depende das plataformas dos vídeos.

Para publicar, gere os pacotes com `npm run build` e substitua o recurso Moodle pelo conteúdo de `dist/packages/modulo-03.zip`, mantendo `index.html` como arquivo principal.
