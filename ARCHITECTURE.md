# Arquitetura

## Organização adotada

A estrutura segue o projeto PICS de referência: entradas em `projects/<id>/`, componentes comuns em `assets/`, conexões na raiz e geração de distribuições independentes por um script Node. A adaptação mantém quatro módulos, em vez das nove partes do curso de referência. Nenhum conteúdo do PICS é incorporado ao curso de EaD.

Os IDs de desenvolvimento são `modulo-1` a `modulo-4`; as entregas usam `modulo-01` a `modulo-04`. Os IDs didáticos e as rotas continuam com dois dígitos, como `#/modulo/02/pagina/03`.

Cada módulo reúne:

- `index.html`: entrada local, com base para os arquivos compartilhados;
- `project.js`: inicia somente esse projeto e importa seu conteúdo;
- `content.js`: dados completos desse módulo, exportados como `courseModule`.

Os Módulos 01 a 04 organizam suas fontes em 18, 18, 15 e 12 páginas, respectivamente. Em cada projeto, `source-content.js` guarda os trechos integrais extraídos, `content.js` define a sequência pedagógica e `comic.js` transcreve a HQ. Seus `styles.css` importam `assets/css/learning-resources.css`, compartilhando o design dos recursos didáticos. Os PDFs ficam em `assets/documents/` para conferência interna, fora dos pacotes e sem referências nas páginas do aluno. As imagens das HQs acompanham os ZIPs e podem ser ampliadas nas aulas. A última página de cada módulo reúne as referências; a penúltima página do Módulo 04 apresenta o acesso à avaliação final externa.

A Home agrupa suas páginas auxiliares existentes no mesmo documento. O build entrega `dist/home/` e o pacote `dist/packages/home.zip`, pelo mesmo processo usado nos módulos. Ela pode ser publicada como um recurso Arquivo próprio, preservando suas subpastas, e conectar os quatro módulos por URL.

## Responsabilidades compartilhadas

| Caminho | Responsabilidade |
| --- | --- |
| `course-connections.js` | URLs dos projetos, destinos de atividades e chave de preferência local |
| `assets/js/app.js` | Troca de rota, título, anúncio acessível, foco, rolagem e limpeza das interações |
| `assets/js/core/router.js` | Rotas antigas e atuais, projeto permitido e fragmentos no documento atual |
| `assets/js/core/project-links.js` | URLs Moodle, fallback local e conexões desativadas na distribuição |
| `assets/js/core/store.js` | Preferência de recolhimento do menu, tolerando armazenamento indisponível |
| `assets/js/data/catalog.js` | Curso e metadados dos módulos, sem aulas completas |
| `assets/js/data/course.js` | Agregação para testes e ferramentas, fora da distribuição |
| `assets/js/components/unit-content.js` | Renderização dos blocos didáticos originais |
| `assets/js/components/learning-resources.js` | Conversas, HQ em HTML, quadros, questões com feedback, dicas e checklist |
| `assets/css/learning-resources.css` | Estilos dos recursos didáticos compartilhados pelos quatro módulos |
| `assets/js/components/interactions.js` | Carrossel, menu, accordions, pilhas, atividades e acessibilidade |
| `assets/js/views/` | Composição das telas da Home, páginas auxiliares e módulos |
| `assets/css/` e `assets/images/` | Identidade visual e imagens originais |

As entradas usam ES modules nativos e arquivos estáticos. O Node é necessário apenas para desenvolvimento e geração dos pacotes; o Moodle não precisa executar Node.

## Links e rotas

Há três casos de navegação:

1. Página do próprio módulo: mantém `pathname` e parâmetros do documento e altera o fragmento. Funciona tanto com a base local quanto sob `pluginfile.php`.
2. Outro projeto com URL configurada: usa a URL do recurso Moodle e acrescenta o fragmento da página quando necessário.
3. Outro projeto sem URL: usa `projects/<id>/index.html` no desenvolvimento; na distribuição, apresenta o link desativado.

Ao final de cada página, Retornar e Avançar usam as rotas locais do próprio módulo em desktop, tablet e celular. O controle anterior da primeira página e o próximo da última página permanecem visíveis e desativados. Os destinos são derivados da sequência de páginas do módulo.

`connections['avaliacao-final']` recebe a URL da atividade Moodle sem fragmento. O bloco `finalAssessment` abre esse endereço diretamente em nova aba, sem acrescentar rota de módulo. Quando vazio ou inválido, apresenta um botão desativado. A avaliação não é um projeto e não gera um sexto pacote. No Módulo 04, a nova página ocupa a rota `pagina/11`; as referências passaram para `pagina/12`.

`data-standalone="true"` identifica as distribuições. O build remove a base HTML da fonte, coloca `index.html` na raiz do pacote e preserva os caminhos dos módulos JavaScript. Nenhuma saída tenta carregar o conteúdo de outra pasta de módulo.

O `index.html` da raiz do repositório é uma entrada de compatibilidade. Ele encaminha rotas antigas para o projeto correspondente, preservando os parâmetros e fragmentos. As distribuições abrem diretamente o próprio módulo, inclusive sem fragmento.

## Geração dos artefatos

`scripts/build-projects.mjs` parte do HTML de cada projeto, percorre imports JavaScript, estilos e caminhos de arquivos locais encontrados no código e nos dados. Dependências ausentes ou conteúdo importado de outro projeto interrompem a geração. A coleta é concluída antes da limpeza da saída anterior.

Cada pasta gerada contém `index.html`, sua configuração, conteúdo próprio, dependências comuns e `package-manifest.json`. Os ZIPs usam nomes UTF-8, compressão deflate, CRC e data fixa para serem reproduzíveis, sem utilitários externos de compactação. O `index.html` fica na raiz do ZIP.

```text
dist/
  home/
  modulo-01/
  modulo-02/
  modulo-03/
  modulo-04/
  packages/
    home.zip
    modulo-01.zip
    modulo-02.zip
    modulo-03.zip
    modulo-04.zip
```

Cada saída inclui somente o conteúdo de seu projeto e as dependências locais identificadas. Recursos compartilhados podem aparecer em mais de um pacote, permitindo atualização e publicação independentes. Os vídeos, PDFs e outros destinos já hospedados externamente continuam externos e mantêm seus endereços.

## Preservação e verificação

Os metadados do curso, a Home e as imagens originais continuam sendo comparados com as referências anteriores à migração. Os Módulos 01 a 04 são validados contra os 664, 718, 530 e 261 fragmentos textuais de suas respectivas fontes, normalizando espaços de diagramação, caixa e ícones decorativos. Os textos didáticos, números, quadros, respostas, referências e ressalvas precisam aparecer na saída renderizada. As exceções editoriais estão registradas nos arquivos `tests/fixtures/module-*-editorial-adjustments.json`, sem alterar os registros das fontes. Cada HQ foi transcrita e conferida visualmente em seis cenas, com uma referência de teste própria. Os PDFs e as imagens também são verificados por SHA-256. Os testes verificam que as referências dos Módulos 02 a 04 estão na última página.

`npm run check` verifica essas referências, sintaxe, isolamento, arquivos compactados, reprodução dos ZIPs e resolução dos links. `npm run smoke` percorre as 68 telas publicadas no navegador, testa atividades e navegação, verifica imagens locais e simula URLs `mod/resource/view.php` e `pluginfile.php` entre recursos separados. Nos quatro módulos, testa conversas progressivas, navegação das HQs, dicas, questões e listas de conferência, além das páginas em largura de celular. Também verifica o acesso à avaliação com e sem URL, a ausência das notas e referências removidas e mede os 18 players em desktop e celular. Os testes não substituem a conferência dos recursos na instalação Moodle de destino.

As atividades locais continuam sem enviar notas ou conclusão ao servidor Moodle. A reorganização preserva o comportamento original do curso.
