import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {courseModule} from '../projects/modulo-1/content.js';
import {comic} from '../projects/modulo-1/comic.js';
import {modulePageTemplate} from '../assets/js/views/module-view.js';
import {renderContentBlock} from '../assets/js/components/unit-content.js';
import {collectProjectFiles} from '../scripts/build-projects.mjs';

const source = JSON.parse(await readFile(new URL('./fixtures/module-one-pdf.json', import.meta.url), 'utf8'));
const originalComic = JSON.parse(await readFile(new URL('./fixtures/module-one-comic.json', import.meta.url), 'utf8'));
const adjustments = JSON.parse(await readFile(new URL('./fixtures/module-one-editorial-adjustments.json', import.meta.url), 'utf8'));
// Só normaliza espaços de diagramação, caixa e ícones decorativos. Palavras,
// números, pontuação, referências, respostas e ressalvas não são removidos.
const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[\s\p{Extended_Pictographic}\uFE0F]/gu, '');
const plainText = html => html.replace(/<[^>]*>/g, ' ').replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#039;', "'");

function renderModule() {
  globalThis.window = {location: {href: 'http://localhost/index.html', pathname: '/index.html', search: ''}};
  globalThis.document = {documentElement: {dataset: {project: 'modulo-1'}}};
  try {
    return courseModule.pages.map((page, index) => modulePageTemplate(courseModule, page, index)).join(' ');
  } finally {delete globalThis.window; delete globalThis.document;}
}

test('o PDF de referência permanece inalterado para conferência interna', async () => {
  const bytes = await readFile(new URL(`../${source.file}`, import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), source.sha256);
  assert.equal(source.pageCount, 31);
});

test('o conteúdo didático integral permanece, com os ajustes editoriais solicitados registrados', () => {
  const rendered = normalize(plainText(renderModule()));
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

test('as 18 páginas e seus menus não anunciam PDF, notas editoriais ou avaliação inexistente', () => {
  const html = renderModule();
  const text = plainText(html);
  for (const removed of [/\bPDF\b/i, /material original/i, /material completo para consulta/i, /material-base/i,
    /avaliação formativa/i, /avaliação e referências/i, /questionário do módulo/i,
    /a gravar/i, /substitua (?:o link|pela URL)/i, /texto alternativo:/i]) assert.doesNotMatch(text, removed);
  assert.doesNotMatch(html, /href="[^"]*\.pdf(?:[?#"][^"]*)?/i);
  assert.equal(courseModule.pages.at(-1).title, 'Referências');
  assert.equal(courseModule.pages.at(-1).navTitle, 'Referências');
  assert.equal(courseModule.pages.flatMap(page => page.blocks).filter(block => block.type === 'sourceQuiz').length, 10);
});

test('os seis quadros da HQ têm texto selecionável e alternativa com a imagem original', () => {
  const rendered = plainText(renderContentBlock(comic, '01', '10', 0));
  assert.equal(comic.panels.length, 6);
  assert.ok(rendered.includes(originalComic.title));
  for (const panel of originalComic.panels) {
    assert.ok(rendered.includes(panel.caption));
    for (const phrase of panel.text) assert.ok(rendered.includes(phrase), phrase);
  }
  assert.ok(rendered.includes(comic.attribution));
});

test('a imagem da HQ extraída do PDF preserva seus bytes originais', async () => {
  const bytes = await readFile(new URL(`../${source.comicImage.file}`, import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), source.comicImage.sha256);
});

test('os cinco vídeos fornecidos estão incorporados e têm links de abertura direta', () => {
  const videos = courseModule.pages.flatMap(page => page.blocks).filter(block => block.type === 'studyVideo');
  assert.equal(videos.length, 5);
  for (const id of ['465269', 'WyEV8ixyf-w', 'nOYg_zcdh_M', 'PJHLJ5Gc8K4', '2scAPeR8SQE']) {
    assert.ok(videos.some(video => video.sourceUrl.includes(id) && video.embedUrl.includes(id)));
  }
});

test('a distribuição inclui HQ e estilos próprios, sem publicar o PDF de referência', async () => {
  const {files} = await collectProjectFiles('modulo-1');
  for (const name of [comic.originalImage, 'projects/modulo-1/styles.css', 'projects/modulo-1/source-content.js']) assert.ok(files.includes(name), name);
  assert.ok(!files.includes(source.file));
  assert.ok(files.every(file => !file.startsWith('projects/') || file.startsWith('projects/modulo-1/')));
});
