import fs from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {projectIds, connections, activities} from '../course-connections.js';
import {safeConnectionUrl} from '../assets/js/core/project-links.js';
import {courseData} from '../assets/js/data/course.js';
import {collectProjectFiles} from './build-projects.mjs';

async function javascriptFiles(directory) {
  const files = [];
  for (const entry of await fs.readdir(directory, {withFileTypes: true})) {
    const name = `${directory}/${entry.name}`;
    if (entry.isDirectory()) files.push(...await javascriptFiles(name));
    else if (/\.(?:m?js)$/.test(name)) files.push(name);
  }
  return files;
}

for (const file of ['course-connections.js', ...await javascriptFiles('assets/js'), ...await javascriptFiles('projects'), ...await javascriptFiles('scripts')]) {
  const result = spawnSync(process.execPath, ['--check', file], {encoding: 'utf8', windowsHide: true});
  if (result.status !== 0) throw new Error(result.stderr || `Falha de sintaxe: ${file}`);
}
for (const [key, value] of Object.entries({...connections, ...activities})) {
  if (value && (!safeConnectionUrl(value) || value.includes('#'))) throw new Error(`URL inválida ou com fragmento em ${key}`);
}
if (courseData.modules.length !== 4) throw new Error('O curso precisa manter seus quatro módulos.');
for (const module of courseData.modules) {
  const ids = new Set();
  for (const page of module.pages) {
    if (!/^\d{2}$/.test(page.id) || ids.has(page.id) || !Array.isArray(page.blocks)) throw new Error(`Página inválida em Módulo ${module.id}: ${page.id}`);
    ids.add(page.id);
  }
}
for (const id of projectIds) {
  const collected = await collectProjectFiles(id);
  console.log(`${id}: entrada e ${collected.files.length} dependências verificadas`);
}
const missing = Object.entries(connections).filter(([, url]) => !url).map(([id]) => id);
if (missing.length) console.log(`Conexões Moodle a preencher antes da publicação: ${missing.join(', ')}`);
