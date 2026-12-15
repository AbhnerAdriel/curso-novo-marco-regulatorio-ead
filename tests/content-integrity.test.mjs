import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {courseData} from '../assets/js/data/course.js';

// Assinaturas do conteúdo anterior à migração, normalizando apenas os caminhos
// de imagens de assets/ para assets/images/. Incluem textos, URLs e atividades.
const expected = JSON.parse(await readFile(new URL('./fixtures/content-integrity.json', import.meta.url), 'utf8'));
const hash = value => createHash('sha256').update(value).digest('hex');

test('metadados do curso e a estrutura dos quatro módulos permanecem válidos', () => {
  assert.equal(hash(JSON.stringify(courseData.course)), expected.course);
  assert.deepEqual(courseData.modules.map(module => module.id), ['01', '02', '03', '04']);
  for (const module of courseData.modules) {
    assert.equal(module.status, 'published');
    assert.ok(module.pages.length > 0, `Módulo ${module.id}`);
  }
});

test('todas as imagens originais são preservadas byte a byte', async () => {
  for (const [file, signature] of Object.entries(expected.images)) {
    assert.equal(hash(await readFile(new URL(`../${file}`, import.meta.url))), signature, file);
  }
});
