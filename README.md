# Novo Marco Regulatório da EaD — projetos para Moodle

O curso usa entradas independentes e componentes compartilhados, seguindo a organização do projeto PICS fornecido como referência. O build gera **cinco ZIPs em `dist/packages/`: a Home e os quatro módulos**, além das respectivas pastas independentes. Os quatro módulos foram atualizados a partir das novas fontes fornecidas, mantendo o sistema visual.

| Parte | Entrada para desenvolvimento | Saída para publicação |
| --- | --- | --- |
| Home, guia, avisos, biblioteca e ebooks | `projects/home/index.html` | `dist/packages/home.zip` |
| Módulo 01 | `projects/modulo-1/index.html` | `dist/packages/modulo-01.zip` |
| Módulo 02 | `projects/modulo-2/index.html` | `dist/packages/modulo-02.zip` |
| Módulo 03 | `projects/modulo-3/index.html` | `dist/packages/modulo-03.zip` |
| Módulo 04 | `projects/modulo-4/index.html` | `dist/packages/modulo-04.zip` |

## Executar, conferir e gerar

Use Node.js 22 ou superior. Não há dependências npm para instalar.

```sh
npm start
```

Abra `http://localhost:8080`. O `index.html` da raiz encaminha para a entrada correta e mantém as rotas antigas, como `index.html#/modulo/2`. Sirva os arquivos por HTTP; as entradas usam módulos JavaScript.

```sh
npm run check
npm run build
npm run smoke
```

- `check`: verifica sintaxe, dependências locais, conteúdo preservado, conexões e empacotamento.
- `build`: gera `dist/home/`, as quatro pastas `dist/modulo-01/` a `dist/modulo-04/` e os cinco ZIPs correspondentes em `dist/packages/`.
- `smoke`: confere as 68 telas no Chrome ou Edge, os pacotes servidos isoladamente, a navegação local e conexões entre recursos Moodle simulados. Verifica também as interações dos quatro módulos, a avaliação com e sem endereço, suas páginas em largura de celular e as dimensões dos 18 players. Salva relatório e capturas em `dist/qa/`. As mídias externas são bloqueadas somente nesse teste; sua disponibilidade não é avaliada por ele. Defina `BROWSER_BIN` para escolher o navegador.

Para gerar ou abrir somente um módulo:

```sh
npm run build -- --project modulo-2
npm start -- --dir dist/modulo-02
```

`npm run build -- --project home` atualiza a pasta da Home e gera `dist/packages/home.zip`. A opção `--no-zip` gera apenas as pastas de distribuição.

## Configurar as conexões

Edite [course-connections.js](course-connections.js) com as URLs reais dos recursos Arquivo do Moodle:

```js
export const connections = Object.freeze({
  home: 'https://seu-moodle.example/mod/resource/view.php?id=100',
  'modulo-1': 'https://seu-moodle.example/mod/resource/view.php?id=101',
  'modulo-2': 'https://seu-moodle.example/mod/resource/view.php?id=102',
  'modulo-3': 'https://seu-moodle.example/mod/resource/view.php?id=103',
  'modulo-4': 'https://seu-moodle.example/mod/resource/view.php?id=104'
});
```

Os IDs acima são exemplos. Os destinos dos módulos ficam vazios inicialmente porque os recursos ainda precisam ser identificados na instalação de destino. Os links de avisos, apresentação e projeto pedagógico que já existiam foram mantidos em `activities`.

No desenvolvimento, uma conexão vazia abre a pasta local do outro projeto. Na distribuição, esse link fica desativado até receber uma URL. A paginação dentro do próprio módulo sempre usa seu documento atual, preservando o caminho `pluginfile.php`, os parâmetros e a página de destino. Após alterar a configuração, gere e substitua as saídas publicadas.

Veja [MOODLE-INTEGRATION.md](MOODLE-INTEGRATION.md) para o fluxo de publicação, incluindo a Home.

## Organização e manutenção

```text
course-connections.js        destinos dos recursos e atividades
index.html                   encaminhamento e compatibilidade de rotas
projects/
  home/                      index.html e project.js
  modulo-1/ ... modulo-4/     index.html, project.js e content.js de cada módulo
assets/
  images/                    imagens originais
  css/                       estilos compartilhados
  js/
    app.js                   ciclo de vida da aplicação
    config.js                configuração compartilhada
    core/                    rotas, links, persistência e utilitários
    components/              ícones, blocos didáticos e interações
    data/                    catálogo e agregador para ferramentas
    views/                   Home, páginas auxiliares e módulos
scripts/                     servidor, validação, build e conferência no navegador
tests/                       conteúdo, telas, conexões e pacotes
dist/                        artefatos gerados; não editar
```

Edite o conteúdo de cada módulo em `projects/modulo-N/content.js`. A Home e suas páginas auxiliares são renderizadas em `assets/js/views/home-view.js`. `assets/js/data/catalog.js` guarda os dados do curso e os metadados dos cards, sem carregar as aulas completas dos quatro módulos. `assets/js/data/course.js` agrega todo o conteúdo para ferramentas e testes; não acompanha os pacotes publicados.

Os Módulos 01 a 04 têm, respectivamente, 18, 18, 15 e 12 páginas. Todos encerram nas referências. Em cada projeto, `source-content.js` conserva o texto extraído para a composição em `content.js` e `comic.js` contém a transcrição da HQ. Os arquivos `styles.css` importam `assets/css/learning-resources.css`, mantendo o mesmo design. Conversas, dicas, quadros, questões com feedback, HQ e listas de conferência são renderizados por `assets/js/components/learning-resources.js`. As imagens das HQs acompanham os pacotes. Os PDFs permanecem apenas no repositório para conferência interna, sem links nas aulas nem inclusão nos ZIPs. Os mapas dos Módulos [01](docs/modulo-1-conteudo.md), [02](docs/modulo-2-conteudo.md), [03](docs/modulo-3-conteudo.md) e [04](docs/modulo-4-conteudo.md) documentam a correspondência com as fontes e os ajustes editoriais.

Os cinco vídeos do Módulo 01, seis do Módulo 02, três do Módulo 03 e quatro do Módulo 04 têm incorporação responsiva em 16:9, sem barras de rolagem, e link de abertura direta. A penúltima página do Módulo 04 apresenta a avaliação final para conclusão e certificação. Preencha `connections['avaliacao-final']` em `course-connections.js` com a URL da atividade Moodle e gere novamente o pacote do Módulo 04; enquanto o campo estiver vazio, o botão fica desativado. As questões de prática continuam nas aulas.

Cada página mantém `id`, `label`, `unit`, `title` e `blocks`. A navegação, o total de páginas e o progresso são derivados desse conteúdo. Preserve IDs com dois dígitos e `status: 'published'` para módulos disponíveis. `draft` mantém a tela de preparação em acessos diretos.

Os blocos didáticos e interações existentes continuam em `assets/js/components/unit-content.js` e `interactions.js`. `slot: 'lead'`, `layout: 'section'` e `headingSize` mantêm seus comportamentos anteriores. Para configurar um vídeo, use `embedUrl` HTTPS no bloco correspondente; o vídeo de apresentação fica em `course.presentationVideo` no catálogo. Um endereço vazio mantém o pôster e a indicação de preparação.

A navegação conserva teclado, foco, anúncios acessíveis, menu responsivo, progresso, accordions e preferência de movimento reduzido. Ao final de cada página, os botões Retornar e Avançar aparecem em todos os tamanhos de tela; nas extremidades do módulo, o botão sem destino fica desativado. A primeira página abre no banner; as demais começam na barra de localização do módulo.

As assinaturas históricas em `tests/fixtures/` continuam verificando a Home e as imagens originais. Os quatro módulos são conferidos contra a camada textual das respectivas fontes e as transcrições visuais das HQs; os PDFs e as imagens extraídas também têm suas assinaturas verificadas. Os ajustes editoriais estão registrados nos arquivos `module-*-editorial-adjustments.json`. Uma futura atualização de conteúdo deve revisar a fonte e essas referências em conjunto.

Consulte [ARCHITECTURE.md](ARCHITECTURE.md) para a separação entre conteúdo, renderização, conexões e geração de artefatos.
