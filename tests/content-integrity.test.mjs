import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {courseData} from '../assets/js/data/course.js';

// Assinaturas do conteúdo anterior à migração, normalizando apenas os caminhos
// de imagens de assets/ para assets/images/. Incluem textos, URLs e atividades.
const expected = JSON.parse(await readFile(new URL('./fixtures/content-integrity.json', import.meta.url), 'utf8'));
const hash = value => createHash('sha256').update(value).digest('hex');

test('metadados, mídias e todos os conteúdos didáticos permanecem iguais', () => {
  assert.equal(hash(JSON.stringify(courseData.course)), expected.course);
  assert.equal(courseData.modules.length, 4);
  for (const module of courseData.modules) {
    assert.equal(module.pages.length, expected.modules[module.id].pages);
    assert.equal(hash(JSON.stringify(module)), expected.modules[module.id].sha256, `Módulo ${module.id}`);
  }
});

test('todas as imagens originais são preservadas byte a byte', async () => {
  for (const [file, signature] of Object.entries(expected.images)) {
    assert.equal(hash(await readFile(new URL(`../${file}`, import.meta.url))), signature, file);
  }
});
