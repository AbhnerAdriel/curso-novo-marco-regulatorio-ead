// Node >= 22 e Chrome/Edge; CDP nativo, sem dependências npm.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {projectIds, packageName} from './build-projects.mjs';
import {courseData} from '../assets/js/data/course.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const qa = path.join(root, 'dist/qa');
const profile = await fs.mkdtemp(path.join(tmpdir(), 'ead-project-smoke-'));
const candidates = [process.env.BROWSER_BIN,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/chromium', '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
let executable;
for (const candidate of candidates) {
  try { await fs.access(candidate); executable = candidate; break; } catch { /* Próximo. */ }
}
if (!executable) throw new Error('Chrome/Edge não encontrado. Defina BROWSER_BIN.');
const browser = spawn(executable, ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], {windowsHide: true, stdio: 'ignore'});
const pending = new Map();
const listeners = new Map();
let sequence = 0;
let socket;
function send(method, params = {}, sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    const timer = setTimeout(() => {pending.delete(id); reject(new Error(`Tempo esgotado: ${method}`));}, 15000);
    pending.set(id, {resolve, reject, timer});
    socket.send(JSON.stringify({id, method, params, ...(sessionId ? {sessionId} : {})}));
  });
}

const types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp'};
async function startServer(directory, moodle = false) {
  let origin;
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname === '/favicon.ico') {res.writeHead(204); res.end(); return;}
      let pathname = decodeURIComponent(url.pathname);
      if (moodle) {
        if (pathname === '/mod/resource/view.php') {
          const id = Number(url.searchParams.get('id'));
          if (id < 200 || id >= 200 + projectIds.length) throw new Error('Recurso ausente');
          res.writeHead(302, {location: `/pluginfile.php/${id}/mod_resource/content/1/index.html`}); res.end(); return;
        }
        const match = pathname.match(/^\/pluginfile\.php\/(\d+)\/mod_resource\/content\/1\/(.+)$/);
        if (!match) throw new Error('Arquivo ausente');
        const project = projectIds[Number(match[1]) - 200];
        if (!project) throw new Error('Projeto ausente');
        pathname = `/dist/${packageName(project)}/${match[2]}`;
      }
      const file = path.resolve(directory, `.${pathname === '/' ? '/index.html' : pathname}`);
      const relative = path.relative(directory, file);
      if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) throw new Error('Caminho inválido');
      let content = await fs.readFile(file);
      if (moodle && file.endsWith('course-connections.js')) {
        const connections = Object.fromEntries(projectIds.map((id, index) => [id, `${origin}/mod/resource/view.php?id=${200 + index}`]));
        content = Buffer.from(content.toString('utf8').replace(/export const connections = Object\.freeze\(\{[\s\S]*?\}\);/, `export const connections = Object.freeze(${JSON.stringify(connections)});`));
      }
      res.writeHead(200, {'content-type': types[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store'});
      res.end(content);
    } catch {res.writeHead(404); res.end();}
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  return {origin, close: async () => {server.closeAllConnections(); await new Promise(resolve => server.close(resolve));}};
}

async function tabFor(origin) {
  const {targetId} = await send('Target.createTarget', {url: 'about:blank'});
  const {sessionId} = await send('Target.attachToTarget', {targetId, flatten: true});
  const cdp = (method, params) => send(method, params, sessionId);
  const errors = [];
  listeners.set(sessionId, message => {
    const p = message.params;
    if (message.method === 'Network.responseReceived' && p.response.url.startsWith(origin) && p.response.status >= 400) errors.push(`HTTP ${p.response.status}: ${p.response.url}`);
    if (message.method === 'Runtime.exceptionThrown') {
      const urls = [p.exceptionDetails.url, ...(p.exceptionDetails.stackTrace?.callFrames || []).map(frame => frame.url)].filter(Boolean);
      if (!urls.length || urls.some(url => url.startsWith(origin))) errors.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text);
    }
    if (message.method === 'Fetch.requestPaused') {
      const local = p.request.url.startsWith(origin) || /^(?:data:|blob:|about:)/.test(p.request.url);
      cdp(local ? 'Fetch.continueRequest' : 'Fetch.failRequest', {requestId: p.requestId, ...(local ? {} : {errorReason: 'Aborted'})}).catch(() => {});
    }
  });
  await cdp('Runtime.enable');
  await cdp('Network.enable');
  await cdp('Fetch.enable', {patterns: [{urlPattern: '*', requestStage: 'Request'}]});
  await cdp('Emulation.setEmulatedMedia', {features: [{name: 'prefers-reduced-motion', value: 'reduce'}]});
  const evaluate = async expression => {
    const response = await cdp('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true});
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
    return response.result.value;
  };
  const waitFor = async expression => {
    for (let i = 0; i < 120; i++) {
      if (await evaluate(expression)) return;
      await delay(50);
    }
    throw new Error(`Não carregou: ${expression}; ${errors.join('; ')}`);
  };
  const viewport = mobile => cdp('Emulation.setDeviceMetricsOverride', {width: mobile ? 390 : 1440, height: mobile ? 844 : 1000, deviceScaleFactor: 1, mobile});
  const checkImages = async () => {
    const broken = await evaluate(`(async () => {
      const images = [...document.images];
      for (const image of images) image.loading = 'eager';
      await Promise.all(images.map(image => image.decode().catch(() => {})));
      return images.filter(image => !image.complete || !image.naturalWidth).map(image => image.src);
    })()`);
    assert.deepEqual(broken, [], 'imagens locais precisam carregar');
  };
  const screenshot = async name => {
    const result = await cdp('Page.captureScreenshot', {format: 'png'});
    await fs.writeFile(path.join(qa, `${name}.png`), Buffer.from(result.data, 'base64'));
  };
  await viewport(false);
  return {evaluate, waitFor, viewport, checkImages, screenshot, errors,
    navigate: url => cdp('Page.navigate', {url}),
    close: async () => {listeners.delete(sessionId); await send('Target.closeTarget', {targetId});}};
}

async function isolatedProject(id) {
  const server = await startServer(path.join(root, 'dist', packageName(id)));
  const tab = await tabFor(server.origin);
  try {
    await tab.navigate(`${server.origin}/index.html`);
    if (id === 'home') {
      await tab.waitFor("document.querySelector('#course-title')");
      assert.equal(await tab.evaluate("document.querySelectorAll('.module-card[aria-disabled=true]').length"), 4);
      for (const route of ['home', 'guia', 'avisos', 'biblioteca', 'ebooks']) {
        await tab.evaluate(`location.hash = ${JSON.stringify(route === 'home' ? '#/' : `#/${route}`)}`);
        await tab.waitFor(`document.title.startsWith(${JSON.stringify({home: 'Home', guia: 'Guia do Curso', avisos: 'Avisos', biblioteca: 'Biblioteca', ebooks: 'Ebooks'}[route])})`);
        await tab.checkImages();
      }
      await tab.evaluate("location.hash = '#/'");
      await tab.waitFor("document.querySelector('#course-title')");
    } else {
      const module = courseData.modules.find(item => Number(item.id) === Number(id.slice(-1)));
      for (const [index, page] of module.pages.entries()) {
        if (index) await tab.evaluate(`document.querySelector('[data-sidebar-link][href$="pagina/${page.id}"]').click()`);
        await tab.waitFor(`document.querySelector('#lesson-title')?.textContent === ${JSON.stringify(page.title)}`);
        assert.equal(await tab.evaluate("document.querySelectorAll('[data-sidebar-link]').length"), module.pages.length);
        assert.equal(await tab.evaluate("Number(document.querySelector('[role=progressbar]').getAttribute('aria-valuenow'))"), Math.round(((index + 1) / module.pages.length) * 100));
        assert.equal(await tab.evaluate("[...document.querySelectorAll('[data-sidebar-link]')].every(link => new URL(link.href).pathname === location.pathname)"), true);
        await tab.checkImages();
        assert.equal(await tab.evaluate(`(() => {
          for (const form of document.querySelectorAll('[data-true-false], [data-multiple-choice]')) {
            form.querySelector('input')?.click();
            if (!['correct', 'incorrect'].includes(form.dataset.state)) return false;
          }
          return true;
        })()`), true, 'atividades precisam responder');
        assert.equal(await tab.evaluate("document.querySelector('[data-sidebar-home]').hasAttribute('href')"), false);
        if (index === 0) {
          await tab.screenshot(`${id}-desktop`);
          await tab.viewport(true);
          assert.equal(await tab.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), true, 'largura mobile');
          await tab.evaluate("document.querySelector('[data-sidebar-open]').click()");
          assert.equal(await tab.evaluate("document.querySelector('[data-module-view]').classList.contains('is-sidebar-mobile-open')"), true);
          await tab.evaluate("document.querySelector('[data-sidebar-close]').click()");
          await tab.screenshot(`${id}-mobile`);
          await tab.viewport(false);
        }
      }
      return {project: id, status: 'passed', pages: module.pages.length};
    }
    await tab.screenshot('home-desktop');
    await tab.viewport(true);
    assert.equal(await tab.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), true);
    await tab.screenshot('home-mobile');
    return {project: id, status: 'passed', pages: 5};
  } finally {
    const errors = [...tab.errors];
    await tab.close();
    await server.close();
    assert.deepEqual(errors, [], 'erros locais no navegador');
  }
}

async function sourcePreview() {
  const server = await startServer(root);
  const tab = await tabFor(server.origin);
  try {
    await tab.navigate(`${server.origin}/index.html`);
    await tab.waitFor("document.querySelector('#course-title')");
    assert.equal(await tab.evaluate("[...document.querySelectorAll('.module-card')].every(link => link.href.includes('/projects/modulo-'))"), true);
    for (const module of courseData.modules) {
      await tab.navigate(`${server.origin}/index.html?preview=1#/modulo/${Number(module.id)}`);
      await tab.waitFor(`document.querySelector('#lesson-title')?.textContent === ${JSON.stringify(module.pages[0].title)}`);
      assert.equal(await tab.evaluate('location.search'), '?preview=1');
      assert.equal(await tab.evaluate('location.pathname'), `/projects/modulo-${Number(module.id)}/index.html`);
      await tab.evaluate("document.querySelectorAll('[data-sidebar-link]')[1].click()");
      await tab.waitFor(`document.querySelector('#lesson-title')?.textContent === ${JSON.stringify(module.pages[1].title)}`);
      await tab.evaluate("document.querySelector('[data-sidebar-home]').click()");
      await tab.waitFor("document.querySelector('#course-title')");
    }
    await tab.navigate(`${server.origin}/index.html#/biblioteca`);
    await tab.waitFor("document.querySelector('#library-title')");
    return {project: 'source-preview', status: 'passed', legacyRedirects: 6};
  } finally {const errors = [...tab.errors]; await tab.close(); await server.close(); assert.deepEqual(errors, []);}
}

async function moodleConnections() {
  const server = await startServer(root, true);
  const tab = await tabFor(server.origin);
  try {
    await tab.navigate(`${server.origin}/mod/resource/view.php?id=200`);
    await tab.waitFor("document.querySelector('#course-title')");
    const links = await tab.evaluate("[...document.querySelectorAll('.module-card')].map(link => ({href:link.href,target:link.target}))");
    assert.equal(links.length, 4);
    for (const [index, link] of links.entries()) {
      assert.equal(link.target, '_blank');
      assert.equal(link.href, `${server.origin}/mod/resource/view.php?id=${201 + index}#/modulo/0${index + 1}/pagina/01`);
      await tab.navigate(link.href);
      const module = courseData.modules[index];
      await tab.waitFor(`document.querySelector('#lesson-title')?.textContent === ${JSON.stringify(module.pages[0].title)}`);
      await tab.checkImages();
      await tab.evaluate("document.querySelectorAll('[data-sidebar-link]')[1].click()");
      await tab.waitFor(`document.querySelector('#lesson-title')?.textContent === ${JSON.stringify(module.pages[1].title)}`);
      assert.equal(await tab.evaluate('location.pathname'), `/pluginfile.php/${201 + index}/mod_resource/content/1/index.html`);
      await tab.evaluate("document.querySelector('[data-sidebar-home]').click()");
      await tab.waitFor("document.querySelector('#course-title')");
    }
    return {project: 'moodle-connections', status: 'passed', resourceLinks: 4};
  } finally {const errors = [...tab.errors]; await tab.close(); await server.close(); assert.deepEqual(errors, []);}
}

const results = [];
try {
  let endpoint;
  for (let i = 0; i < 100; i++) {
    try {
      const [port, pathname] = (await fs.readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')).trim().split('\n');
      endpoint = `ws://127.0.0.1:${port}${pathname.trim()}`; break;
    } catch {await delay(100);}
  }
  if (!endpoint) throw new Error('Não foi possível iniciar o navegador headless.');
  socket = new WebSocket(endpoint);
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    const request = pending.get(message.id);
    if (!request) {listeners.get(message.sessionId)?.(message); return;}
    clearTimeout(request.timer); pending.delete(message.id);
    if (message.error) request.reject(new Error(message.error.message));
    else request.resolve(message.result);
  });
  await new Promise((resolve, reject) => {socket.addEventListener('open', resolve, {once: true}); socket.addEventListener('error', reject, {once: true});});
  await fs.mkdir(qa, {recursive: true});
  for (const [id, run] of [...projectIds.map(id => [id, () => isolatedProject(id)]), ['source-preview', sourcePreview], ['moodle-connections', moodleConnections]]) {
    try {const result = await run(); results.push(result); console.log(`${id}: OK`);}
    catch (error) {results.push({project: id, status: 'failed', error: error.message}); console.error(`${id}: ${error.message}`);}
  }
  await fs.writeFile(path.join(qa, 'smoke-report.json'), JSON.stringify(results, null, 2) + '\n');
  if (results.some(result => result.status === 'failed')) process.exitCode = 1;
  else console.log('Conferência concluída: 47 telas, fonte local e conexões Moodle simuladas. Capturas em dist/qa/.');
} finally {
  if (socket?.readyState === WebSocket.OPEN) {await send('Browser.close').catch(() => {}); socket.close();}
  for (const {reject, timer} of pending.values()) {clearTimeout(timer); reject(new Error('Navegador encerrado'));}
  if (browser.exitCode === null) browser.kill();
  if (path.dirname(path.resolve(profile)) === path.resolve(tmpdir()) && path.basename(profile).startsWith('ead-project-smoke-')) {
    await fs.rm(profile, {recursive: true, force: true, maxRetries: 5, retryDelay: 200}).catch(() => {});
  }
}
