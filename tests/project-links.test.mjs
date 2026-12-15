import test from 'node:test';
import assert from 'node:assert/strict';
import {projectUrl, safeConnectionUrl, projectLinkAttributes} from '../assets/js/core/project-links.js';
import {parseRoute, resolveProjectRoute, moduleHash, localHash} from '../assets/js/core/router.js';
import {projectIds} from '../course-connections.js';

const location = {pathname: '/moodle/pluginfile.php/101/mod_resource/content/1/index.html', search: '?preview=1'};

test('a avaliação externa não é tratada como projeto nem gera pacote', () => {
  assert.deepEqual(projectIds, ['home', 'modulo-1', 'modulo-2', 'modulo-3', 'modulo-4']);
  assert.equal(projectUrl('avaliacao-final', {currentProject: 'modulo-4', config: {'avaliacao-final': 'https://moodle.example/mod/quiz/view.php?id=34'}}), '');
});

test('paginação mantém o recurso atual e seus parâmetros mesmo com base HTML', () => {
  assert.equal(projectUrl('modulo-2', {currentProject: 'modulo-2', standalone: true, page: '03', location}), `${location.pathname}${location.search}#/modulo/02/pagina/03`);
  assert.equal(localHash('#/biblioteca', location), `${location.pathname}${location.search}#/biblioteca`);
});

test('conexões vazias usam a fonte local e são desativadas na distribuição', () => {
  assert.equal(projectUrl('modulo-2', {currentProject: 'home', standalone: false, config: {}}), './projects/modulo-2/index.html#/modulo/02/pagina/01');
  assert.equal(projectUrl('home', {currentProject: 'modulo-2', standalone: true, config: {}}), '');
  assert.match(projectLinkAttributes('modulo-2', {currentProject: 'home', standalone: true, config: {}}), /aria-disabled="true"/);
});

test('conexões entre recursos mantêm os IDs Moodle e acrescentam a página', () => {
  const config = {'modulo-4': 'https://moodle.example/mod/resource/view.php?id=404#antigo', home: '/mod/resource/view.php?id=400'};
  assert.equal(projectUrl('modulo-4', {currentProject: 'home', config, standalone: true, page: '09'}), 'https://moodle.example/mod/resource/view.php?id=404#/modulo/04/pagina/09');
  assert.equal(projectUrl('home', {currentProject: 'modulo-4', config, standalone: true}), '/mod/resource/view.php?id=400#/');
  for (const value of ['javascript:alert(1)', 'data:text/html,test', '#/', '\nhttps://example.org\u0000']) assert.equal(safeConnectionUrl(value), '');
});

test('rotas antigas e acessos diretos abrem somente o módulo correspondente', () => {
  assert.deepEqual(parseRoute('#/modulo/2'), {name: 'module', moduleId: '02', pageId: '01'});
  const module = {id: '02', pages: [{id: '01'}]};
  assert.deepEqual(resolveProjectRoute(parseRoute(''), {id: 'modulo-2', module}), parseRoute(moduleHash('02')));
  assert.deepEqual(resolveProjectRoute(parseRoute('#/modulo/3'), {id: 'modulo-2', module}), {name: 'notFound'});
  assert.deepEqual(resolveProjectRoute(parseRoute('#/guia'), {id: 'home'}), {name: 'auxiliary', routeName: 'guia'});
});
