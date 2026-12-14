import {padId} from './core/html.js';
import {parseRoute, resolveProjectRoute} from './core/router.js';
import {bindProjectLinks, projectLinkAttributes} from './core/project-links.js';
import {initInteractions, showVisibleRevealsImmediately} from './components/interactions.js';

export function startProject({id, courseData, view}) {
  const modules = courseData.modules;
  const courseTitle = courseData.course.title;
  const {homeTemplate, auxiliaryTemplate = notFoundTemplate, modulePageTemplate, moduleUnavailableTemplate, moduleMissingPageTemplate} = view;
  let destroyInteractions = () => {};
  let destroyLinks = () => {};
  function setModuleBanner() {
    const hero = document.querySelector('[data-module-hero]');
    if (!hero) return;
    const banner = hero.dataset.banner;
    if (banner) hero.style.setProperty('--module-banner', `url("${new URL(banner, document.baseURI).href.replaceAll('"', '\\"')}")`);
    hero.style.setProperty('--module-banner-position', hero.dataset.bannerPosition || 'center');
  }

  function setPageMeta(title, themeColor, routeName) {
    document.title = title;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColor);
    document.documentElement.dataset.view = routeName;
  }

  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';

  let hasRendered = false;
  let routePositionFrame = null;
  function render() {
    const route = resolveProjectRoute(parseRoute(window.location.hash), {id, module: modules[0]});
    const app = document.getElementById('app');
    const announcer = document.getElementById('route-announcer');
    const isRouteChange = hasRendered;
    let template;
    let pageTitle;
    let announcement;
    let themeColor = '#FFFFFF';
    let modulePageIndex = null;


    destroyInteractions();
    destroyLinks();

    if (route.name === 'home') {
      template = homeTemplate();
      pageTitle = `Home | ${courseTitle}`;
      announcement = 'Home do curso carregada.';
    } else if (route.name === 'module') {
      const module = modules.find((item) => item.id === route.moduleId);
      if (!module) {
        template = auxiliaryTemplate('notFound');
        pageTitle = `Conteúdo não encontrado | ${courseTitle}`;
        announcement = 'Conteúdo não encontrado.';
      } else if (module.status !== 'published' || !module.pages.length) {
        template = moduleUnavailableTemplate(module);
        pageTitle = `Módulo ${module.id} em preparação | ${courseTitle}`;
        announcement = `Módulo ${module.id}. Conteúdo em preparação.`;
        themeColor = '#1F1F1F';
      } else {
        const pageIndex = module.pages.findIndex((page) => page.id === route.pageId);
        if (pageIndex < 0) {
          template = moduleMissingPageTemplate(module);
          pageTitle = `Página não encontrada | Módulo ${module.id}`;
          announcement = `Página não encontrada no Módulo ${module.id}.`;
        } else {
          const page = module.pages[pageIndex];
          modulePageIndex = pageIndex;
          template = modulePageTemplate(module, page, pageIndex);
          pageTitle = `${page.title} | Módulo ${module.id}`;
          announcement = `Módulo ${module.id}, página ${page.id} de ${padId(module.pages.length)} carregada.`;
          themeColor = '#173047';
        }
      }
    } else if (route.name === 'auxiliary') {
      template = auxiliaryTemplate(route.routeName);
      const routeTitles = { guia: 'Guia do Curso', avisos: 'Avisos', biblioteca: 'Biblioteca', ebooks: 'Ebooks' };
      pageTitle = `${routeTitles[route.routeName]} | ${courseTitle}`;
      announcement = `${routeTitles[route.routeName]} carregado.`;
    } else {
      template = auxiliaryTemplate('notFound');
      pageTitle = `Conteúdo não encontrado | ${courseTitle}`;
      announcement = 'Conteúdo não encontrado.';
    }

    if (routePositionFrame !== null) cancelAnimationFrame(routePositionFrame);
    app.innerHTML = template;
    setPageMeta(pageTitle, themeColor, route.name);
    setModuleBanner();

    const isModulePage = modulePageIndex !== null;
    const shouldPositionRoute = isModulePage || isRouteChange;
    const landingTarget = isModulePage && modulePageIndex > 0
      ? document.getElementById('conteudo-principal')
      : null;
    const getLandingTop = () => landingTarget
      ? Math.max(0, landingTarget.getBoundingClientRect().top + window.scrollY)
      : 0;
    const positionRoute = () => {
      window.scrollTo({ top: getLandingTop(), left: 0, behavior: 'auto' });
      if (isModulePage) showVisibleRevealsImmediately();
    };
    if (shouldPositionRoute) {
      document.documentElement.classList.add('is-route-positioning');
      positionRoute();
    }


    destroyLinks = bindProjectLinks();
    destroyInteractions = initInteractions();

    routePositionFrame = requestAnimationFrame(() => {
      if (shouldPositionRoute) positionRoute();
      if (isRouteChange) {
        document.getElementById('conteudo-principal')?.focus({ preventScroll: true });
        if (announcer) announcer.textContent = announcement;
      }
      if (!shouldPositionRoute) {
        routePositionFrame = null;
        return;
      }
      routePositionFrame = requestAnimationFrame(() => {
        positionRoute();
        document.documentElement.classList.remove('is-route-positioning');
        routePositionFrame = null;
      });
    });
    hasRendered = true;
  }

  document.querySelector('.skip-link')?.addEventListener('click', (event) => {
    const main = document.getElementById('conteudo-principal');
    if (!main) return;
    event.preventDefault();
    main.focus({ preventScroll: true });
    const targetTop = main.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: targetTop, left: 0, behavior: 'auto' });
  });

  window.addEventListener('hashchange', render);

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', render, {once: true});
  } else {
    render();
  }

}

function notFoundTemplate() {
  return `<main id="conteudo-principal" class="course-shell route-view" tabindex="-1">
    <p class="route-view__eyebrow">Erro 404</p>
    <h1>Conteúdo não encontrado</h1>
    <p>A rota informada não existe neste curso.</p>
    <a class="back-home" ${projectLinkAttributes('home')}>← Voltar para a Home</a>
  </main>`;
}
