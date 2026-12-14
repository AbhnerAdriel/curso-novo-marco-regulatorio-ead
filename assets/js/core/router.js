import {padId} from './html.js';

export function moduleProjectId(moduleId) {
  return `modulo-${Number(moduleId)}`;
}

export function moduleHash(moduleId, pageId = '01') {
  return `#/modulo/${padId(moduleId)}/pagina/${padId(pageId)}`;
}

// O <base> da fonte aponta para a raiz; as âncoras devem manter o documento atual.
export function localHash(hash = '#/', location = globalThis.window?.location) {
  return location ? `${location.pathname}${location.search}${hash}` : hash;
}

export function moduleRoute(moduleId, pageId = '01') {
  return localHash(moduleHash(moduleId, pageId));
}

export function parseRoute(hash) {
  const normalized = (hash || '#/').replace(/^#\/?/, '').replace(/\/+$/, '');
  if (!normalized || normalized === 'home') return {name: 'home'};
  if (['guia', 'avisos', 'biblioteca', 'ebooks'].includes(normalized)) return {name: 'auxiliary', routeName: normalized};
  const match = normalized.match(/^modulo\/(\d{1,3})(?:\/pagina\/(\d{1,3}))?$/);
  if (match) return {name: 'module', moduleId: padId(match[1]), pageId: padId(match[2] || '01')};
  return {name: 'notFound'};
}

export function resolveProjectRoute(route, {id, module = null}) {
  if (id === 'home') return ['home', 'auxiliary'].includes(route.name) ? route : {name: 'notFound'};
  if (module && moduleProjectId(module.id) === id) {
    if (route.name === 'home') return {name: 'module', moduleId: module.id, pageId: module.pages[0]?.id || '01'};
    if (route.name === 'module' && route.moduleId === module.id) return route;
  }
  return {name: 'notFound'};
}
