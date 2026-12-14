/**
 * Cole as URLs dos recursos Arquivo do Moodle, sem fragmento #.
 * Depois de alterar, gere e substitua os pacotes publicados.
 * Na fonte, campos vazios usam os projetos locais. Na distribuição, os links
 * para outros projetos ficam desativados enquanto não houver uma URL.
 */
export const connections = Object.freeze({
  home: '',
  'modulo-1': '',
  'modulo-2': '',
  'modulo-3': '',
  'modulo-4': ''
});

export const projectIds = Object.freeze(Object.keys(connections));
export const moduleProjectIds = Object.freeze(projectIds.filter(id => id !== 'home'));

// Destinos já utilizados pelo curso, preservados na reorganização.
export const activities = Object.freeze({
  noticesUrl: 'https://ava.ufpe.br/extensao/mod/forum/view.php?id=559',
  presentationForumUrl: 'https://ava.ufpe.br/extensao/mod/forum/view.php?id=584',
  pedagogicalProjectUrl: 'https://heyzine.com/flip-book/ae961aa546.html'
});

export const settings = Object.freeze({
  sidebarStorageKey: 'novo-marco-ead.module-sidebar-collapsed'
});
