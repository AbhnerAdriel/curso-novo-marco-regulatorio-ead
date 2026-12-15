# Publicação no Moodle

## 1. Gerar a Home e os quatro módulos

```sh
npm run check
npm run build
```

Os arquivos para anexar são:

| Recurso | ZIP |
| --- | --- |
| Página Inicial | `dist/packages/home.zip` |
| 01 | `dist/packages/modulo-01.zip` |
| 02 | `dist/packages/modulo-02.zip` |
| 03 | `dist/packages/modulo-03.zip` |
| 04 | `dist/packages/modulo-04.zip` |

Cada ZIP tem um `index.html` na raiz e inclui seus próprios scripts, estilos, configuração, conteúdo e imagens necessários. Não compacte diretamente as pastas de `projects/`: elas reutilizam dependências do repositório.

## 2. Publicar os recursos Arquivo

Para a Home e cada módulo, crie um recurso **Arquivo**, envie o ZIP, descompacte-o no gerenciador de arquivos do recurso e defina `index.html` como arquivo principal. Preserve as subpastas da extração.

Use a exibição **Abrir** para que a URL do recurso entregue o documento HTML. Esse fluxo permite que o fragmento de página acompanhe o redirecionamento até `pluginfile.php`, como no teste de conexões. Confira esse comportamento na instalação de destino, especialmente se escolher um modo de exibição com moldura ou incorporação.

Abra cada recurso e copie sua URL, por exemplo `https://seu-moodle.example/mod/resource/view.php?id=101`. Os IDs reais são definidos pelo Moodle, não pelo build.

## 3. Preservar e publicar a Home

O build mantém a página inicial, o guia, os avisos, a biblioteca e os ebooks em `dist/home/` e gera automaticamente `dist/packages/home.zip`. Publique esse ZIP pelo mesmo processo dos módulos: envie, descompacte, preserve as subpastas e selecione o `index.html` da raiz como principal.

`npm run build` gera os cinco pacotes. Para atualizar somente a Home, execute `npm run build -- --project home`. A Home não precisa estar aberta para que um módulo funcione.

## 4. Configurar os destinos definitivos

Preencha `connections` em [course-connections.js](course-connections.js) com a URL da Home e de cada módulo. Use URLs sem fragmentos `#`; a navegação acrescenta a página de destino. O mesmo arquivo mantém em `activities` os links de avisos, fórum de apresentação e projeto pedagógico já usados no curso.

No mesmo objeto, preencha `'avaliacao-final'` com a URL da atividade de avaliação final do Moodle, por exemplo `https://seu-moodle.example/mod/quiz/view.php?id=123`. O botão na página “Avaliação da Aprendizagem” do Módulo 04 abrirá essa URL diretamente. Enquanto o campo estiver vazio, o botão permanecerá desativado. A atividade deve ser configurada no Moodle; esse endereço não gera outro ZIP.

As URLs desses novos recursos começam vazias. Não foram reutilizados IDs do curso PICS. Em pacotes gerados, links para outros projetos ficam desativados enquanto sua URL não estiver configurada. As páginas e atividades do próprio módulo continuam disponíveis.

Depois de preencher os destinos:

```sh
npm run check
npm run build
```

Substitua os arquivos publicados pelas novas saídas, inclusive os da Home. Cada recurso recebe uma cópia da configuração durante o build. Alterar apenas o arquivo do repositório não atualiza recursos já enviados.

## 5. Conferir a publicação

Abra a Home e os quatro recursos com o acesso de um participante. Confira os cards, o retorno à Home, o menu lateral e o avanço entre páginas. Um módulo aberto sem fragmento deve mostrar sua primeira página; uma URL com `#/modulo/02/pagina/03` deve mostrar a página indicada no módulo correto.

Confira os vídeos Eduplay, PDFs, ebooks e outros links externos com as permissões de participante. Esses destinos foram preservados e continuam sujeitos ao acesso dos servidores onde já estavam hospedados.

Se a Home for colocada em um iframe com `sandbox`, o ambiente precisa permitir a abertura de novas abas usada pelos cards. As políticas de incorporação pertencem à configuração do Moodle.

Para a conferência local dos artefatos, execute `npm run smoke`. O relatório e as capturas ficam em `dist/qa/`. O teste simula conexões e caminhos Moodle; a validação da instalação real depende das URLs e permissões nela configuradas.

Os ZIPs são recursos HTML estáticos, como no projeto de referência. As atividades interativas preservam o comportamento original e não registram notas ou conclusão no Moodle.
