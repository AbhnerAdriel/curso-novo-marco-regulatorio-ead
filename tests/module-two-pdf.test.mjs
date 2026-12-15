import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {courseModule} from '../projects/modulo-2/content.js';
import {comic} from '../projects/modulo-2/comic.js';
import {modules} from '../assets/js/data/catalog.js';
import {modulePageTemplate} from '../assets/js/views/module-view.js';
import {renderContentBlock} from '../assets/js/components/unit-content.js';
import {collectProjectFiles} from '../scripts/build-projects.mjs';

const source = JSON.parse(await readFile(new URL('./fixtures/module-two-pdf.json', import.meta.url), 'utf8'));
const adjustments = JSON.parse(await readFile(new URL('./fixtures/module-two-editorial-adjustments.json', import.meta.url), 'utf8'));
const originalComic = JSON.parse(await readFile(new URL('./fixtures/module-two-comic.json', import.meta.url), 'utf8'));
// Normaliza a diagramação, sem retirar palavras, números ou pontuação.
const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[\s\p{Extended_Pictographic}\uFE0F]/gu, '');
const plainText = html => html.replace(/<[^>]*>/g, ' ').replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#039;', "'");
function renderPages() {
  globalThis.window = {location: {href: 'http://localhost/index.html', pathname: '/index.html', search: ''}};
  globalThis.document = {documentElement: {dataset: {project: 'modulo-2'}}};
  try {return courseModule.pages.map((page, index) => modulePageTemplate(courseModule, page, index));}
  finally {delete globalThis.window; delete globalThis.document;}
}

test('a fonte do Módulo 02 e a imagem da HQ permanecem inalteradas para conferência', async () => {
  assert.equal(source.pageCount, 33);
  assert.equal(source.blocks.length, 718);
  for (const reference of [source, source.comicImage]) {
    const bytes = await readFile(new URL(`../${reference.file}`, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), reference.sha256, reference.file);
  }
});

test('todos os trechos didáticos do Módulo 02 aparecem integralmente nas páginas', () => {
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

test('a HQ do Módulo 02 preserva as seis cenas, falas, placas e legendas em texto', () => {
  assert.equal(comic.panels.length, 6);
  assert.equal(comic.heading, originalComic.title);
  for (const [index, panel] of originalComic.panels.entries()) {
    assert.equal(comic.panels[index].caption, panel.caption);
    const rendered = plainText(renderContentBlock({...comic, panels: [comic.panels[index]]}, '02', '09', 0));
    for (const text of panel.text) assert.ok(rendered.includes(text), `Cena ${index + 1}: ${text}`);
  }
});

test('as referências de todas as partes estão reunidas exclusivamente na última página', () => {
  const pages = renderPages();
  assert.equal(courseModule.pages.at(-1).title, 'Referências');
  assert.equal(courseModule.pages.at(-1).navTitle, 'Referências');
  assert.ok(courseModule.pages.slice(0, -1).every(page => page.blocks.every(block => block.type !== 'sourceReferences')));
  const references = normalize(plainText(pages.at(-1)));
  const referenceBlocks = source.blocks.filter(block => (block.page === 30 && block.id >= 'p30-b28')
    || (block.page === 31 && block.id <= 'p31-b09') || (block.page === 32 && block.id >= 'p32-b02' && block.id <= 'p32-b27') || block.page === 33);
  for (const block of referenceBlocks) assert.ok(references.includes(normalize(block.text)), block.id);
  assert.equal(courseModule.pages.at(-1).blocks[0].items.length, 14);
});

test('o Módulo 02 publica seis vídeos e preserva as questões, reflexões e revisões', () => {
  const blocks = courseModule.pages.flatMap(page => page.blocks);
  const videos = blocks.filter(block => block.type === 'studyVideo');
  assert.equal(videos.length, 6);
  for (const id of ['465299', 'qWrsbm9x7sw', 'd3NyHyuyEXc', 'iMEWPD8DrWQ', 'BMj_MvUtxIA', '9ZO07710wy4']) {
    assert.ok(videos.some(video => video.sourceUrl.includes(id) && video.embedUrl.includes(id)), id);
  }
  const quizzes = blocks.filter(block => block.type === 'sourceQuiz');
  assert.equal(quizzes.length, 8);
  assert.deepEqual(quizzes.map(quiz => quiz.answer), [0, 1, 1, 2, 0, 1, 1, 2]);
  assert.equal(blocks.filter(block => block.type === 'studyHints').flatMap(block => block.items).length, 10);
  assert.equal(blocks.filter(block => block.type === 'studyChecklist').flatMap(block => block.items).length, 14);
  assert.equal(modules.find(module => module.id === '02').pageCount, courseModule.pages.length);
});

test('as páginas do Módulo 02 não mencionam PDF, notas de produção ou avaliação final inexistente', () => {
  const html = renderPages().join(' ');
  for (const pattern of [/\bPDF\b/i, /material original/i, /material-base/i, /inserir imagem/i,
    /texto alternativo:/i, /avaliação formativa/i, /questionário do módulo/i]) assert.doesNotMatch(plainText(html), pattern);
  assert.doesNotMatch(html, /href="[^"]*\.pdf["?#]/i);
});

test('o ZIP do Módulo 02 inclui seus recursos e o estilo compartilhado sem publicar a fonte PDF', async () => {
  const {files} = await collectProjectFiles('modulo-2');
  for (const file of [comic.originalImage, 'projects/modulo-2/source-content.js', 'projects/modulo-2/comic.js', 'projects/modulo-2/styles.css', 'assets/css/learning-resources.css']) assert.ok(files.includes(file), file);
  assert.ok(!files.includes(source.file));
  assert.ok(files.every(file => !file.startsWith('projects/') || file.startsWith('projects/modulo-2/')));
});
