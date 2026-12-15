import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {courseModule} from '../projects/modulo-4/content.js';
import {comic} from '../projects/modulo-4/comic.js';
import {modules} from '../assets/js/data/catalog.js';
import {modulePageTemplate} from '../assets/js/views/module-view.js';
import {renderContentBlock} from '../assets/js/components/unit-content.js';
import {renderFinalAssessment} from '../assets/js/components/learning-resources.js';
import {collectProjectFiles} from '../scripts/build-projects.mjs';

const source = JSON.parse(await readFile(new URL('./fixtures/module-four-pdf.json', import.meta.url), 'utf8'));
const adjustments = JSON.parse(await readFile(new URL('./fixtures/module-four-editorial-adjustments.json', import.meta.url), 'utf8'));
const originalComic = JSON.parse(await readFile(new URL('./fixtures/module-four-comic.json', import.meta.url), 'utf8'));
const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[\s\p{Extended_Pictographic}\uFE0F]/gu, '');
const plainText = html => html.replace(/<[^>]*>/g, ' ').replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#039;', "'");
function renderPages() {
  globalThis.window = {location: {href: 'http://localhost/index.html', pathname: '/index.html', search: ''}};
  globalThis.document = {documentElement: {dataset: {project: 'modulo-4'}}};
  try {return courseModule.pages.map((page, index) => modulePageTemplate(courseModule, page, index));}
  finally {delete globalThis.window; delete globalThis.document;}
}

test('fonte e imagem da HQ do Módulo 04 permanecem íntegras para conferência', async () => {
  assert.equal(source.pageCount, 13);
  assert.equal(source.blocks.length, 261);
  for (const reference of [source, ...source.images]) {
    assert.equal(createHash('sha256').update(await readFile(new URL(`../${reference.file}`, import.meta.url))).digest('hex'), reference.sha256, reference.file);
  }
});

test('todos os fragmentos didáticos aparecem nas páginas do Módulo 04', () => {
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
    const rendered = plainText(renderContentBlock({...comic, panels: [comic.panels[index]]}, '04', '10', 0));
    for (const text of panel.text) assert.ok(rendered.includes(text), `Cena ${index + 1}: ${text}`);
  }
});

test('as referências e as fontes do quadro estão reunidas na última página', () => {
  const pages = renderPages();
  assert.equal(courseModule.pages.at(-1).title, 'Referências');
  assert.ok(courseModule.pages.slice(0, -1).every(page => page.blocks.every(block => block.type !== 'sourceReferences')));
  const last = normalize(plainText(pages.at(-1)));
  for (const block of source.blocks.filter(block => block.page === 13 && block.id >= 'p13-b04' && block.id <= 'p13-b24' || block.id === 'p02-b31')) assert.ok(last.includes(normalize(block.text)), block.id);
});

test('os quatro vídeos, atividades, casos e checklists mantêm o conteúdo', () => {
  const blocks = courseModule.pages.flatMap(page => page.blocks);
  const videos = blocks.filter(block => block.type === 'studyVideo');
  assert.equal(videos.length, 4);
  for (const id of ['466776', '6Lfijnipwfw', 'UV8BoJVlXNk', 'Y2QJXXUbil8']) assert.ok(videos.some(item => item.sourceUrl.includes(id) && item.embedUrl.includes(id)), id);
  assert.deepEqual(blocks.filter(block => block.type === 'sourceQuiz').map(block => block.answer), [1, 0, 1, 1]);
  assert.equal(blocks.filter(block => block.type === 'studyHints').flatMap(block => block.items).length, 3);
  assert.equal(blocks.filter(block => block.type === 'studyChecklist').flatMap(block => block.items).length, 10);
  assert.equal(modules.find(module => module.id === '04').pageCount, courseModule.pages.length);
});

test('as páginas não expõem fonte PDF, notas de produção ou sugestões editoriais de questionário', () => {
  const html = renderPages().join(' ');
  for (const pattern of [/\bPDF\b/i, /origem do conteúdo/i, /material original/i, /a gravar/i, /revise com a coordenação/i, /sugestão: 10 questões/i, /questionário final/i]) assert.doesNotMatch(plainText(html), pattern);
  assert.doesNotMatch(html, /href="[^"]*\.pdf["?#]/i);
});

test('a avaliação antecede as referências e usa a URL da atividade sem alterar o endereço', () => {
  const evaluation = courseModule.pages.at(-2);
  assert.equal(evaluation.title, 'Avaliação da Aprendizagem');
  assert.equal(courseModule.pages.at(-1).title, 'Referências');
  assert.equal(evaluation.blocks.length, 1);
  const block = evaluation.blocks[0];
  assert.equal(block.type, 'finalAssessment');
  const disabled = renderFinalAssessment(block, 'assessment-test', {'avaliacao-final': ''});
  assert.match(disabled, /<button[^>]+disabled[^>]*data-assessment-link/);
  assert.match(disabled, /A avaliação ainda não está disponível/);
  const url = 'https://moodle.example/mod/quiz/view.php?id=34&attempt=2';
  const configured = renderFinalAssessment(block, 'assessment-test', {'avaliacao-final': url});
  assert.ok(configured.includes('href="https://moodle.example/mod/quiz/view.php?id=34&amp;attempt=2"'));
  assert.match(configured, /target="_blank" rel="noopener noreferrer"/);
  assert.doesNotMatch(configured, /ainda não está disponível/);
  assert.match(renderFinalAssessment(block, 'assessment-test', {'avaliacao-final': 'javascript:alert(1)'}), /<button[^>]+disabled/);
});

test('o pacote contém os recursos do Módulo 04 e exclui o PDF de origem', async () => {
  const {files} = await collectProjectFiles('modulo-4');
  for (const file of [comic.originalImage, 'projects/modulo-4/source-content.js', 'projects/modulo-4/comic.js', 'projects/modulo-4/styles.css', 'assets/css/learning-resources.css']) assert.ok(files.includes(file), file);
  assert.ok(!files.includes(source.file));
  assert.ok(files.every(file => !file.startsWith('projects/') || file.startsWith('projects/modulo-4/')));
});
