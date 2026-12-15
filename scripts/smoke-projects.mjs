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
async function startServer(directory, moodle = false, isolated = false) {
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
      if ((moodle || isolated) && file.endsWith('course-connections.js')) {
        const connections = Object.fromEntries(projectIds.map((id, index) => [id, moodle ? `${origin}/mod/resource/view.php?id=${200 + index}` : '']));
        connections['avaliacao-final'] = moodle ? `${origin}/mod/quiz/view.php?id=999` : '';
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
  const viewport = (mobile, width = mobile ? 390 : 1440) => cdp('Emulation.setDeviceMetricsOverride', {width, height: mobile ? 844 : 1000, deviceScaleFactor: 1, mobile});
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
  const checkPagination = async (module, index, viewportName) => {
    const expected = [module.pages[index - 1]?.id || null, module.pages[index + 1]?.id || null];
    const actual = await evaluate(`(() => {
      const nav = document.querySelector('.module-page-pagination');
      if (!nav) return {error: 'navegação ausente'};
      const controls = [...nav.querySelectorAll('.module-page-pagination__control')];
      return {
        atEnd: nav.parentElement.lastElementChild === nav,
        visible: getComputedStyle(nav).display !== 'none' && nav.getBoundingClientRect().width > 0,
        controls: controls.map(control => {
          const rect = control.getBoundingClientRect();
          const url = control.href ? new URL(control.href) : null;
          return {visible: !!rect.width && !!rect.height && getComputedStyle(control).visibility === 'visible',
            label: control.textContent.trim(), disabled: control.disabled === true,
            sameDocument: !url || (url.pathname === location.pathname && url.search === location.search),
            hash: url?.hash || null, rel: control.getAttribute('rel')};
        })
      };
    })()`);
    const context = `${module.id}/${module.pages[index].id} ${viewportName}`;
    assert.equal(actual.atEnd, true, `navegação ao final: ${context}`);
    assert.equal(actual.visible, true, `navegação visível: ${context}`);
    assert.equal(actual.controls.length, 2, `dois botões: ${context}`);
    for (const [direction, control] of actual.controls.entries()) {
      assert.equal(control.visible, true, `botão visível: ${context}`);
      assert.equal(control.label, direction ? 'Avançar' : 'Retornar', context);
      assert.equal(control.disabled, expected[direction] === null, `limite da navegação: ${context}`);
      assert.equal(control.sameDocument, true, `recurso atual: ${context}`);
      assert.equal(control.hash, expected[direction] ? `#/modulo/${module.id}/pagina/${expected[direction]}` : null, `destino: ${context}`);
      if (expected[direction]) assert.equal(control.rel, direction ? 'next' : 'prev', context);
    }
  };
  const checkVideoFrames = async (name, expected) => {
    const frames = await evaluate(`(() => [...document.querySelectorAll('.learning-section--video iframe')].map(iframe => {
      const frame = iframe.closest('.lesson-media__frame');
      const media = iframe.closest('.lesson-media');
      const player = iframe.getBoundingClientRect();
      const box = frame.getBoundingClientRect();
      const style = getComputedStyle(iframe);
      return {
        title: iframe.title, width: player.width, height: player.height,
        fillsFrame: ['width', 'height', 'top', 'left'].every(key => Math.abs(player[key] - box[key]) < 1),
        responsive: !!media && player.width > 0 && player.width <= innerWidth && Math.abs(player.height - player.width * 9 / 16) < 1,
        scrollState: {scrolling: iframe.getAttribute('scrolling'), overflow: style.overflow, border: style.borderWidth,
          frameOverflow: getComputedStyle(frame).overflow, scrollWidth: frame.scrollWidth, clientWidth: frame.clientWidth,
          scrollHeight: frame.scrollHeight, clientHeight: frame.clientHeight},
        noScrollbars: iframe.getAttribute('scrolling') === 'no' && ['hidden', 'clip'].includes(style.overflow) && style.borderWidth === '0px'
          && getComputedStyle(frame).overflow === 'hidden' && frame.scrollWidth <= frame.clientWidth && frame.scrollHeight <= frame.clientHeight
      };
    }))()`);
    assert.equal(frames.length, expected, `${name}: quantidade de vídeos`);
    for (const [index, frame] of frames.entries()) {
      assert.equal(frame.fillsFrame, true, `${name}: o player deve preencher a moldura (${frame.title})`);
      assert.equal(frame.responsive, true, `${name}: proporção 16:9 responsiva (${frame.title})`);
      assert.equal(frame.noScrollbars, true, `${name}: vídeo sem barras de rolagem (${frame.title}): ${JSON.stringify(frame.scrollState)}`);
      await evaluate(`document.querySelectorAll('.learning-section--video .lesson-media')[${index}].scrollIntoView({block:'start'})`);
      await screenshot(`${name}-video-${index + 1}`);
    }
    return frames;
  };
  await viewport(false);
  return {evaluate, waitFor, viewport, checkImages, checkPagination, checkVideoFrames, screenshot, errors,
    navigate: url => cdp('Page.navigate', {url}),
    close: async () => {listeners.delete(sessionId); await send('Target.closeTarget', {targetId});}};
}

async function isolatedProject(id) {
  const server = await startServer(path.join(root, 'dist', packageName(id)), false, true);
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
      const videoFrameChecks = [];
      for (const [index, page] of module.pages.entries()) {
        if (index) await tab.evaluate("document.querySelector('.module-page-pagination [rel=next]').click()");
        await tab.waitFor(`document.querySelector('#lesson-title')?.textContent === ${JSON.stringify(page.title)}`);
        assert.equal(await tab.evaluate("document.querySelectorAll('[data-sidebar-link]').length"), module.pages.length);
        assert.equal(await tab.evaluate("Number(document.querySelector('[role=progressbar]').getAttribute('aria-valuenow'))"), Math.round(((index + 1) / module.pages.length) * 100));
        assert.equal(await tab.evaluate("[...document.querySelectorAll('[data-sidebar-link]')].every(link => new URL(link.href).pathname === location.pathname)"), true);
        await tab.checkPagination(module, index, 'desktop');
        if (index === 1) {
          await tab.evaluate("document.querySelector('.module-page-pagination [rel=prev]').click()");
          await tab.waitFor(`document.querySelector('#lesson-title')?.textContent === ${JSON.stringify(module.pages[0].title)}`);
          await tab.evaluate("document.querySelector('.module-page-pagination [rel=next]').click()");
          await tab.waitFor(`document.querySelector('#lesson-title')?.textContent === ${JSON.stringify(page.title)}`);
        }
        await tab.checkImages();
        assert.equal(await tab.evaluate(`(() => {
          for (const form of document.querySelectorAll('[data-true-false], [data-multiple-choice]')) {
            form.querySelector('input')?.click();
            if (!['correct', 'incorrect'].includes(form.dataset.state)) return false;
          }
          return true;
        })()`), true, 'atividades precisam responder');
        if (['modulo-1', 'modulo-2', 'modulo-3', 'modulo-4'].includes(id)) {
          assert.equal(await tab.evaluate(`!/\\bPDF\\b|material original|material completo para consulta|material-base|avaliação formativa|avaliação e referências|questionário do módulo|a gravar|substitua (?:o link|pela URL)|texto alternativo:/i.test(document.body.textContent)`), true, `conteúdo de publicação: ${page.title}`);
          assert.equal(await tab.evaluate("[...document.querySelectorAll('a[href]')].some(link => new URL(link.href).pathname.endsWith('.pdf'))"), false, `PDF não deve ser publicado: ${page.title}`);
          const expectedVideos = page.blocks.filter(block => block.type === 'studyVideo').length;
          assert.equal(await tab.evaluate("document.querySelectorAll('.learning-table--comparison').length"), page.blocks.filter(block => block.type === 'sourceTable' && block.variant === 'comparison').length, 'quadro de comparação deve ser renderizado com seu layout');
          videoFrameChecks.push(...(await tab.checkVideoFrames(`${id}-pagina-${page.id}-desktop`, expectedVideos)).map(frame => ({...frame, page: page.id, viewport: 'desktop'})));
          const result = await tab.evaluate(`(() => {
            for (const table of document.querySelectorAll('.learning-table--comparison')) {
              const columns = [...table.rows[0].cells].map(cell => cell.getBoundingClientRect().width);
              if (columns.length !== 2 || Math.abs(columns[0] - columns[1]) > 1) return 'Colunas da comparação precisam ter larguras iguais';
            }
            for (const quiz of document.querySelectorAll('[data-source-quiz]')) {
              const inputs = [...quiz.querySelectorAll('input')];
              inputs.find(input => input.value !== quiz.dataset.correctAnswer).click();
              if (quiz.dataset.state !== 'incorrect') return 'Feedback de revisão ausente';
              inputs.find(input => input.value === quiz.dataset.correctAnswer).click();
              if (quiz.dataset.state !== 'correct' || !quiz.querySelector('details').open) return 'Resposta correta não reconhecida';
            }
            for (const answer of document.querySelectorAll('[data-study-answer]')) {
              answer.querySelector('summary').click();
              if (!answer.open || !answer.textContent.includes('Resposta correta:')) return 'Resposta expansível indisponível';
            }
            for (const chat of document.querySelectorAll('[data-study-chat]')) {
              const messages = [...chat.querySelectorAll('[data-chat-message]')];
              if (messages.some(message => message.hidden)) return 'Conversa incompleta no estado inicial';
              chat.querySelector('[data-chat-start]').click();
              if (messages.filter(message => !message.hidden).length !== 1) return 'Início da conversa';
              chat.querySelector('[data-chat-next]').click();
              if (messages.filter(message => !message.hidden).length !== 2) return 'Avanço da conversa';
              if (messages.length > 2) chat.querySelector('[data-chat-all]').click();
              if (messages.some(message => message.hidden)) return 'Conversa completa';
            }
            for (const comic of document.querySelectorAll('[data-study-comic]')) {
              const panels = [...comic.querySelectorAll('[data-comic-panel]')];
              if (panels.length !== 6 || panels.some(panel => panel.hidden)) return 'HQ incompleta';
              comic.querySelector('[data-comic-mode]').click();
              if (panels.filter(panel => !panel.hidden).length !== 1) return 'Modo de uma cena';
              comic.querySelector('[data-comic-next]').click();
              if (panels[1].hidden) return 'Próxima cena';
              comic.querySelector('[data-comic-prev]').click();
              if (panels[0].hidden) return 'Cena anterior';
              comic.querySelector('[data-comic-mode]').click();
              if (panels.some(panel => panel.hidden)) return 'Retorno à HQ completa';
            }
            for (const checklist of document.querySelectorAll('[data-study-checklist]')) {
              checklist.querySelector('input').click();
              if (!checklist.querySelector('[data-checklist-status]').textContent.startsWith('1 de')) return 'Checklist';
            }
            for (const hint of document.querySelectorAll('.learning-hints details')) {
              hint.querySelector('summary').click();
              if (!hint.open) return 'Dica indisponível';
            }
            return 'OK';
          })()`);
          assert.equal(result, 'OK', page.title);
          if (id === 'modulo-4' && page.title === 'Avaliação da Aprendizagem') {
            assert.equal(await tab.evaluate("document.querySelector('[data-assessment-link]')?.disabled"), true, 'atividade sem URL fica indisponível');
            assert.equal(await tab.evaluate("document.querySelector('[data-assessment-link]')?.hasAttribute('href')"), false);
            await tab.evaluate("document.querySelector('.learning-assessment').scrollIntoView({block:'start'})");
            await tab.screenshot('modulo-4-avaliacao-desktop');
          }
          await tab.viewport(true);
          assert.equal(await tab.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), true, `largura mobile: ${page.title}`);
          if (id === 'modulo-4' && page.title === 'Avaliação da Aprendizagem') {
            await tab.evaluate("document.querySelector('.learning-assessment').scrollIntoView({block:'start'})");
            await tab.screenshot('modulo-4-avaliacao-mobile');
          }
          await tab.checkPagination(module, index, 'celular');
          if (index === 1) {
            await tab.evaluate("document.querySelector('.module-page-pagination [rel=prev]').click()");
            await tab.waitFor(`document.querySelector('#lesson-title')?.textContent === ${JSON.stringify(module.pages[0].title)}`);
            await tab.evaluate("document.querySelector('.module-page-pagination [rel=next]').click()");
            await tab.waitFor(`document.querySelector('#lesson-title')?.textContent === ${JSON.stringify(page.title)}`);
          }
          videoFrameChecks.push(...(await tab.checkVideoFrames(`${id}-pagina-${page.id}-mobile`, expectedVideos)).map(frame => ({...frame, page: page.id, viewport: 'mobile'})));
          const mobileCaptures = id === 'modulo-1' ? [1, 2, 7, 10, 11, 14, 17] : id === 'modulo-2' ? [1, 3, 5, 6, 8, 9, 11, 14, 15, 16, 18] : id === 'modulo-3' ? [1, 3, 4, 6, 7, 9, 11, 12, 13, 14, 15] : [1, 2, 3, 5, 6, 7, 8, 9, 10, 11];
          if (mobileCaptures.includes(index + 1)) {
            await tab.evaluate("document.querySelector('.learning-chat, .learning-table-wrap, .learning-comic, .learning-checklist, .learning-hints, .learning-references, .learning-quiz')?.scrollIntoView({block:'start'})");
            await tab.screenshot(`${id}-pagina-${page.id}-mobile`);
          }
          await tab.viewport(false);
          const desktopCaptures = id === 'modulo-1' ? [1, 10, 14] : id === 'modulo-2' ? [1, 3, 5, 9, 14, 18] : id === 'modulo-3' ? [1, 3, 4, 7, 9, 11, 15] : [1, 2, 3, 5, 8, 10, 11];
          if (desktopCaptures.includes(index + 1)) {
            await tab.evaluate("document.querySelector('.learning-chat, .learning-comic, .learning-table-wrap, .learning-hints, .learning-references')?.scrollIntoView({block:'start'})");
            await tab.screenshot(`${id}-pagina-${page.id}-desktop`);
          }
          if (index === 1) {
            await tab.evaluate("document.querySelector('.module-page-pagination').scrollIntoView({block:'end'})");
            await tab.screenshot(`${id}-navegacao-desktop`);
            await tab.viewport(true);
            await tab.evaluate("document.querySelector('.module-page-pagination').scrollIntoView({block:'end'})");
            await tab.screenshot(`${id}-navegacao-mobile`);
            await tab.viewport(true, 320);
            await tab.checkPagination(module, index, 'celular estreito');
            assert.equal(await tab.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), true, 'largura celular estreito');
            await tab.viewport(false, 768);
            await tab.checkPagination(module, index, 'tablet');
            assert.equal(await tab.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), true, 'largura tablet');
            await tab.viewport(false);
          }
        }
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
      if (id === 'modulo-1') assert.equal(videoFrameChecks.length, 10, 'os cinco vídeos devem ser verificados em desktop e mobile');
      if (id === 'modulo-2') assert.equal(videoFrameChecks.length, 12, 'os seis vídeos devem ser verificados em desktop e mobile');
      if (id === 'modulo-3') assert.equal(videoFrameChecks.length, 6, 'os três vídeos devem ser verificados em desktop e mobile');
      if (id === 'modulo-4') assert.equal(videoFrameChecks.length, 8, 'os quatro vídeos devem ser verificados em desktop e mobile');
      return {project: id, status: 'passed', pages: module.pages.length, videoFrameChecks};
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
  const server = await startServer(root, false, true);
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
      if (module.id === '04') {
        await tab.evaluate("document.querySelector('[data-sidebar-link][href$=\"pagina/11\"]').click()");
        await tab.waitFor("document.querySelector('#lesson-title')?.textContent === 'Avaliação da Aprendizagem'");
        assert.equal(await tab.evaluate("document.querySelector('[data-assessment-link]')?.href"), `${server.origin}/mod/quiz/view.php?id=999`);
        assert.equal(await tab.evaluate("document.querySelector('[data-assessment-link]')?.target"), '_blank');
      }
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
  else console.log(`Conferência concluída: ${5 + courseData.modules.reduce((sum, module) => sum + module.pages.length, 0)} telas, fonte local e conexões Moodle simuladas. Capturas em dist/qa/.`);
} finally {
  if (socket?.readyState === WebSocket.OPEN) {await send('Browser.close').catch(() => {}); socket.close();}
  for (const {reject, timer} of pending.values()) {clearTimeout(timer); reject(new Error('Navegador encerrado'));}
  if (browser.exitCode === null) browser.kill();
  if (path.dirname(path.resolve(profile)) === path.resolve(tmpdir()) && path.basename(profile).startsWith('ead-project-smoke-')) {
    await fs.rm(profile, {recursive: true, force: true, maxRetries: 5, retryDelay: 200}).catch(() => {});
  }
}
