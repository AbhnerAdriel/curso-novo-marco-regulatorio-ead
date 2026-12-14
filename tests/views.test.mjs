import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {courseData} from '../assets/js/data/course.js';
import {homeTemplate, auxiliaryTemplate} from '../assets/js/views/home-view.js';
import {modulePageTemplate} from '../assets/js/views/module-view.js';

const expected = JSON.parse(await readFile(new URL('./fixtures/view-integrity.json', import.meta.url), 'utf8'));
// As URLs de navegação são editáveis em course-connections.js. Os destinos
// didáticos fixos continuam comparados com a versão anterior à migração.
const configurableDefaults = new Set([
  'https://heyzine.com/flip-book/ae961aa546.html',
  'https://ava.ufpe.br/extensao/mod/forum/view.php?id=559',
  'https://ava.ufpe.br/extensao/mod/forum/view.php?id=584'
]);
expected.home.externalUrls = expected.home.externalUrls.filter(url => !configurableDefaults.has(url));
function signature(html) {
  return {
    textSha256: createHash('sha256').update(html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()).digest('hex'),
    externalUrls: [...html.replace(/<a\b[^>]*\bdata-(?:project|activity)-link="[^\"]*"[^>]*>/g, '').matchAll(/\b(?:href|src)="(https?:[^\"]+)"/g)].map(match => match[1])
  };
}

test('as 47 telas mantêm o texto apresentado e os destinos externos originais', () => {
  globalThis.window = {location: {href: 'http://localhost/index.html', pathname: '/index.html', search: ''}};
  globalThis.document = {documentElement: {dataset: {project: 'home'}}};
  try {
    for (const route of ['home', 'guia', 'avisos', 'biblioteca', 'ebooks']) {
      assert.deepEqual(signature(route === 'home' ? homeTemplate() : auxiliaryTemplate(route)), expected[route], route);
    }
    for (const module of courseData.modules) {
      document.documentElement.dataset.project = `modulo-${Number(module.id)}`;
      module.pages.forEach((page, index) => {
        const key = `modulo-${module.id}/pagina-${page.id}`;
        assert.deepEqual(signature(modulePageTemplate(module, page, index)), expected[key], key);
      });
    }
  } finally {
    delete globalThis.window;
    delete globalThis.document;
  }
});
