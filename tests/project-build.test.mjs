import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {inflateRawSync} from 'node:zlib';
import {buildAll, buildProject, packageName, collectProjectFiles} from '../scripts/build-projects.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
async function temporary(run) {
  const directory = await fs.mkdtemp(path.join(root, '.tmp-build-test-'));
  try { return await run(directory); }
  finally {
    assert.ok(path.resolve(directory).startsWith(`${root}${path.sep}.tmp-build-test-`));
    await fs.rm(directory, {recursive: true, force: true});
  }
}

test('o build entrega cinco ZIPs autossuficientes, incluindo a Home', async () => temporary(async outputRoot => {
  const results = await buildAll({outputRoot});
  assert.equal(results.length, 5);
  assert.deepEqual((await fs.readdir(path.join(outputRoot, 'packages'))).sort(), ['home.zip', 'modulo-01.zip', 'modulo-02.zip', 'modulo-03.zip', 'modulo-04.zip']);
  for (const result of results) {
    assert.equal(result.zipFile, path.join(outputRoot, 'packages', `${packageName(result.project)}.zip`));
    const html = await fs.readFile(path.join(result.directory, 'index.html'), 'utf8');
    assert.match(html, /data-standalone="true"/);
    assert.doesNotMatch(html, /<base\b/);
    assert.ok(result.files.includes(`projects/${result.project}/project.js`));
    assert.ok(!result.files.includes('assets/js/data/course.js'));
    assert.ok(result.files.every(file => !file.startsWith('projects/') || file.startsWith(`projects/${result.project}/`)));
    for (const file of result.files) assert.ok((await fs.stat(path.join(result.directory, file))).isFile(), file);
    if (result.zipFile) {
      const archive = await fs.readFile(result.zipFile);
      let offset = 0;
      const names = [];
      while (archive.readUInt32LE(offset) === 0x04034b50) {
        assert.equal(archive.readUInt16LE(offset + 8), 8);
        const size = archive.readUInt32LE(offset + 18);
        const nameSize = archive.readUInt16LE(offset + 26);
        const extraSize = archive.readUInt16LE(offset + 28);
        const name = archive.subarray(offset + 30, offset + 30 + nameSize).toString('utf8');
        const dataStart = offset + 30 + nameSize + extraSize;
        names.push(name);
        assert.deepEqual(inflateRawSync(archive.subarray(dataStart, dataStart + size)), await fs.readFile(path.join(result.directory, name)), name);
        offset = dataStart + size;
      }
      assert.deepEqual(names.sort(), [...result.files, 'package-manifest.json'].sort());
      assert.ok(names.includes('index.html'));
      assert.equal(archive.readUInt32LE(offset), 0x02014b50);
    }
  }
  for (const result of results.slice(0, 2)) {
    const first = await fs.readFile(result.zipFile);
    await buildProject(result.project, {outputRoot});
    assert.deepEqual(await fs.readFile(result.zipFile), first, `o ZIP de ${result.project} é reproduzível`);
  }
}));

test('a opção sem ZIP continua disponível para a Home', async () => temporary(async outputRoot => {
  const result = await buildProject('home', {outputRoot, zip: false});
  assert.equal(result.zipFile, null);
  assert.ok((await fs.stat(path.join(result.directory, 'index.html'))).isFile());
  await assert.rejects(fs.access(path.join(outputRoot, 'packages/home.zip')), {code: 'ENOENT'});
}));

test('dependência ausente interrompe a geração antes de apagar a saída anterior', async () => temporary(async sourceRoot => {
  await fs.mkdir(path.join(sourceRoot, 'projects/modulo-1'), {recursive: true});
  await fs.writeFile(path.join(sourceRoot, 'projects/modulo-1/index.html'), '<html><script src="ausente.js"></script></html>');
  const outputRoot = path.join(sourceRoot, 'dist');
  const previous = path.join(outputRoot, 'modulo-01/previous.txt');
  await fs.mkdir(path.dirname(previous), {recursive: true});
  await fs.writeFile(previous, 'preservado');
  await assert.rejects(buildProject('modulo-1', {sourceRoot, outputRoot}), /não encontrado/);
  assert.equal(await fs.readFile(previous, 'utf8'), 'preservado');
}));

test('projetos desconhecidos e limpeza sobre a fonte são rejeitados', async () => {
  assert.throws(() => packageName('../fora'), /desconhecido/);
  await assert.rejects(collectProjectFiles('modulo-5'), /desconhecido/);
  await assert.rejects(buildProject('modulo-1', {outputRoot: root}), /inseguro/);
});

test('mídias externas com assets na URL continuam externas ao pacote', async () => temporary(async sourceRoot => {
  const project = path.join(sourceRoot, 'projects/modulo-1');
  await fs.mkdir(project, {recursive: true});
  await fs.writeFile(path.join(project, 'index.html'), '<html><script type="module" src="./projects/modulo-1/content.js"></script></html>');
  await fs.writeFile(path.join(project, 'content.js'), 'export const courseModule = {id: "01", pages: [], banner: "https://cdn.example/assets/banner.png"};');
  const result = await collectProjectFiles('modulo-1', {sourceRoot});
  assert.deepEqual(result.files, ['projects/modulo-1/content.js']);
}));
