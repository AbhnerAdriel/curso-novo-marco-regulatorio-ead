# Arquitetura

## Organização adotada

A estrutura segue o projeto PICS de referência: entradas em `projects/<id>/`, componentes comuns em `assets/`, conexões na raiz e geração de distribuições independentes por um script Node. A adaptação mantém quatro módulos, em vez das nove partes do curso de referência. Nenhum conteúdo do PICS é incorporado ao curso de EaD.

Os IDs de desenvolvimento são `modulo-1` a `modulo-4`; as entregas usam `modulo-01` a `modulo-04`. Os IDs didáticos e as rotas continuam com dois dígitos, como `#/modulo/02/pagina/03`.

Cada módulo reúne:

- `index.html`: entrada local, com base para os arquivos compartilhados;
- `project.js`: inicia somente esse projeto e importa seu conteúdo;
- `content.js`: dados completos desse módulo, exportados como `courseModule`.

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
| `assets/js/components/interactions.js` | Carrossel, menu, accordions, pilhas, atividades e acessibilidade |
| `assets/js/views/` | Composição das telas da Home, páginas auxiliares e módulos |
| `assets/css/` e `assets/images/` | Identidade visual e imagens originais |

As entradas usam ES modules nativos e arquivos estáticos. O Node é necessário apenas para desenvolvimento e geração dos pacotes; o Moodle não precisa executar Node.

## Links e rotas

Há três casos de navegação:

1. Página do próprio módulo: mantém `pathname` e parâmetros do documento e altera o fragmento. Funciona tanto com a base local quanto sob `pluginfile.php`.
2. Outro projeto com URL configurada: usa a URL do recurso Moodle e acrescenta o fragmento da página quando necessário.
3. Outro projeto sem URL: usa `projects/<id>/index.html` no desenvolvimento; na distribuição, apresenta o link desativado.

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

Os quatro objetos de conteúdo e os metadados do curso foram comparados por SHA-256 com a versão anterior, normalizando apenas `assets/` para `assets/images/` nas referências de imagens. As imagens mantêm seus bytes originais. As 47 telas têm referências dos textos apresentados e links externos anteriores à migração.

`npm run check` verifica essas referências, sintaxe, isolamento, arquivos compactados, reprodução dos ZIPs e resolução dos links. `npm run smoke` percorre as 47 telas publicadas no navegador, testa atividades e navegação, verifica imagens locais e simula URLs `mod/resource/view.php` e `pluginfile.php` entre recursos separados. Os testes não substituem a conferência dos recursos na instalação Moodle de destino.

As atividades locais continuam sem enviar notas ou conclusão ao servidor Moodle. A reorganização preserva o comportamento original do curso.
