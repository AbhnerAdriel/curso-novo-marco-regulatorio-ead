import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {courseModule} from '../projects/modulo-3/content.js';
import {comic} from '../projects/modulo-3/comic.js';
import {modules} from '../assets/js/data/catalog.js';
import {modulePageTemplate} from '../assets/js/views/module-view.js';
import {renderContentBlock} from '../assets/js/components/unit-content.js';
import {collectProjectFiles} from '../scripts/build-projects.mjs';

const source = JSON.parse(await readFile(new URL('./fixtures/module-three-pdf.json', import.meta.url), 'utf8'));
const adjustments = JSON.parse(await readFile(new URL('./fixtures/module-three-editorial-adjustments.json', import.meta.url), 'utf8'));
const originalComic = JSON.parse(await readFile(new URL('./fixtures/module-three-comic.json', import.meta.url), 'utf8'));
const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[\s\p{Extended_Pictographic}\uFE0F]/gu, '');
const plainText = html => html.replace(/<[^>]*>/g, ' ').replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#039;', "'");
function renderPages() {
  globalThis.window = {location: {href: 'http://localhost/index.html', pathname: '/index.html', search: ''}};
  globalThis.document = {documentElement: {dataset: {project: 'modulo-3'}}};
  try {return courseModule.pages.map((page, index) => modulePageTemplate(courseModule, page, index));}
  finally {delete globalThis.window; delete globalThis.document;}
}

test('fonte e imagem da HQ do Módulo 03 permanecem íntegras para conferência', async () => {
  assert.equal(source.pageCount, 25);
  assert.equal(source.blocks.length, 530);
  for (const reference of [source, ...source.images]) {
    assert.equal(createHash('sha256').update(await readFile(new URL(`../${reference.file}`, import.meta.url))).digest('hex'), reference.sha256, reference.file);
  }
});

test('todos os fragmentos didáticos aparecem nas páginas do Módulo 03', () => {
  const rendered = normalize(plainText(renderPages().join(' ')));
  for (const [id, adjustment] of Object.entries(adjustments)) {
    assert.ok(source.blocks.some(block => block.id === id), id);
    assert.ok(adjustment.reason, id);
  }
  const missing = source.blocks.filter(block => {
    const text = Object.hasOwn(adjustments, block.id) ? adjustments[block.id].text : block.text;
    return text !== null && normalize(text) && !rendered.includes(normalize(text));
  });
  assert.deepEqual(missing.map(block => `${block.id}: ${block.text}`), []);
});

test('a HQ preserva as falas, placas e legendas de todas as seis cenas', () => {
  assert.equal(comic.panels.length, 6);
  assert.equal(comic.heading, originalComic.title);
  for (const [index, panel] of originalComic.panels.entries()) {
    assert.equal(comic.panels[index].caption, panel.caption);
    const rendered = plainText(renderContentBlock({...comic, panels: [comic.panels[index]]}, '03', '07', 0));
    for (const text of panel.text) assert.ok(rendered.includes(text), `Cena ${index + 1}: ${text}`);
  }
});

test('referências e indicações bibliográficas estão reunidas na última página', () => {
  const pages = renderPages();
  assert.equal(courseModule.pages.at(-1).title, 'Referências');
  assert.ok(courseModule.pages.slice(0, -1).every(page => page.blocks.every(block => block.type !== 'sourceReferences')));
  const last = normalize(plainText(pages.at(-1)));
  for (const block of source.blocks.filter(block => block.page === 25 && block.id >= 'p25-b02' && block.id <= 'p25-b26')) {
    const expected = Object.hasOwn(adjustments, block.id) ? adjustments[block.id].text : block.text;
    assert.ok(last.includes(normalize(expected)), block.id);
  }
  for (const term of ['O Marco Regulatório dos cursos de graduação a distância', 'Guia — Novo Marco Regulatório', 'Volume 2, páginas 15-16', 'Volume 2, páginas 20-21']) assert.ok(last.includes(normalize(term)), term);
});

test('três vídeos, atividades, reflexões e checklist reproduzem o conteúdo', () => {
  const blocks = courseModule.pages.flatMap(page => page.blocks);
  const videos = blocks.filter(block => block.type === 'studyVideo');
  assert.equal(videos.length, 3);
  for (const id of ['465302', '6Lfijnipwfw', 'UV8BoJVlXNk']) assert.ok(videos.some(item => item.sourceUrl.includes(id) && item.embedUrl.includes(id)), id);
  assert.deepEqual(blocks.filter(block => block.type === 'sourceQuiz').map(block => block.answer), [1, 1, 1, 2, 1, 1, 2]);
  assert.equal(blocks.filter(block => block.type === 'studyAnswer').length, 1);
  assert.equal(blocks.filter(block => block.type === 'studyHints').flatMap(block => block.items).length, 5);
  assert.equal(blocks.filter(block => block.type === 'studyChecklist').flatMap(block => block.items).length, 17);
  assert.equal(modules.find(module => module.id === '03').pageCount, courseModule.pages.length);
});

test('as páginas não expõem o PDF de origem, instruções editoriais ou avaliação final inexistente', () => {
  const html = renderPages().join(' ');
  for (const pattern of [/\bPDF\b/i, /material original/i, /material-base/i, /a gravar/i, /imagem de referência/i, /formato Questão de múltipla/i, /avaliação formativa/i, /questionário do módulo/i]) assert.doesNotMatch(plainText(html), pattern);
  assert.doesNotMatch(html, /href="[^"]*\.pdf["?#]/i);
});

test('o pacote contém os recursos do Módulo 03 e exclui o PDF de origem', async () => {
  const {files} = await collectProjectFiles('modulo-3');
  for (const file of [comic.originalImage, 'projects/modulo-3/source-content.js', 'projects/modulo-3/comic.js', 'projects/modulo-3/styles.css', 'assets/css/learning-resources.css']) assert.ok(files.includes(file), file);
  assert.ok(!files.includes(source.file));
  assert.ok(files.every(file => !file.startsWith('projects/') || file.startsWith('projects/modulo-3/')));
});
