import {connections, projectIds} from '../../../course-connections.js';
import {escapeHTML} from './html.js';
import {localHash, moduleHash} from './router.js';

export function safeConnectionUrl(value) {
  if (typeof value !== 'string') return '';
  const url = value.trim();
  if (!url || url.startsWith('#') || /[\u0000-\u001f\u007f]/.test(url)) return '';
  try {
    const parsed = new URL(url, 'https://moodle.invalid/');
    return ['http:', 'https:'].includes(parsed.protocol) ? url : '';
  } catch { return ''; }
}

export function projectUrl(id, {
  page = '01',
  hash = '',
  currentProject = globalThis.document?.documentElement?.dataset?.project || 'home',
  standalone = globalThis.document?.documentElement?.dataset?.standalone === 'true',
  config = connections,
  location = globalThis.window?.location
} = {}) {
  if (!projectIds.includes(id)) return '';
  const fragment = id === 'home' ? hash || '#/' : moduleHash(id.slice('modulo-'.length).padStart(2, '0'), page);
  if (id === currentProject) return localHash(fragment, location);
  const configured = safeConnectionUrl(config[id]);
  if (configured) return `${configured.replace(/#.*$/, '')}${fragment}`;
  if (standalone) return '';
  return `./projects/${id}/index.html${fragment}`;
}

export function projectLinkAttributes(id, options = {}) {
  const url = projectUrl(id, options);
  return `data-project-link="${escapeHTML(id)}" data-project-page="${escapeHTML(options.page || '01')}" ${url
    ? `href="${escapeHTML(url)}"`
    : 'aria-disabled="true" tabindex="-1" title="Link ainda não configurado."'}`;
}

export function bindProjectLinks(root = document) {
  for (const link of root.querySelectorAll('[data-project-link]')) {
    const url = projectUrl(link.dataset.projectLink, {page: link.dataset.projectPage});
    if (url) link.setAttribute('href', url);
    else {
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
      link.setAttribute('tabindex', '-1');
      link.setAttribute('title', 'Link ainda não configurado.');
    }
  }
  for (const link of root.querySelectorAll('a[href^="#"]')) {
    link.setAttribute('href', localHash(link.getAttribute('href')));
  }
  return () => {};
}
