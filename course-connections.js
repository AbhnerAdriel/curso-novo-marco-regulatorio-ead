/**
 * Cole as URLs dos recursos Arquivo e da avaliação final no Moodle, sem fragmento #.
 * Depois de alterar, gere e substitua os pacotes publicados.
 * Na fonte, conexões vazias de projetos usam os projetos locais. Na distribuição,
 * links para projetos sem URL ficam desativados. A avaliação também fica
 * desativada enquanto não houver uma URL em 'avaliacao-final'.
 */
export const connections = Object.freeze({
  home: 'https://ava.ufpe.br/extensao/mod/resource/view.php?id=1052',
  'modulo-1': 'https://ava.ufpe.br/extensao/mod/resource/view.php?id=1079',
  'modulo-2': 'https://ava.ufpe.br/extensao/mod/resource/view.php?id=1080',
  'modulo-3': 'https://ava.ufpe.br/extensao/mod/resource/view.php?id=1081',
  'modulo-4': 'https://ava.ufpe.br/extensao/mod/resource/view.php?id=1082',
  'avaliacao-final': 'https://ava.ufpe.br/extensao/mod/quiz/view.php?id=1051'
});

// A avaliação é uma atividade do Moodle, não um projeto com pacote próprio.
export const projectIds = Object.freeze(['home', 'modulo-1', 'modulo-2', 'modulo-3', 'modulo-4']);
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
