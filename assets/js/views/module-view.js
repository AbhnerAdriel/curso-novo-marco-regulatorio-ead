import {escapeHTML, padId} from '../core/html.js';
import {moduleRoute} from '../core/router.js';
import {projectLinkAttributes} from '../core/project-links.js';
import {readModuleSidebarPreference} from '../core/store.js';
import {icon} from '../components/icons.js';
import {renderContentBlock} from '../components/unit-content.js';

function renderModuleSidebar(module, currentIndex) {
  const collapsed = readModuleSidebarPreference();
  const navigationItems = module.pages.map((item, index) => {
    const title = item.navTitle || item.title || item.label || `Pagina ${item.id}`;
    const isCurrent = index === currentIndex;
    return `
      <li class="module-sidebar__item">
        <a
          class="module-sidebar__link${isCurrent ? ' is-active' : ''}"
          href="${moduleRoute(module.id, item.id)}"
          ${isCurrent ? 'aria-current="page"' : ''}
          aria-label="P&aacute;gina ${escapeHTML(item.id)}: ${escapeHTML(title)}"
          data-sidebar-link
        >
          <span class="module-sidebar__number" aria-hidden="true">${escapeHTML(item.id)}</span>
          <span class="module-sidebar__title">${escapeHTML(title)}</span>
        </a>
      </li>
    `;
  }).join('');

  return `
    <button class="module-mobile-menu-open" type="button" aria-label="Abrir menu do módulo" title="Abrir menu do módulo" aria-controls="module-sidebar-panel" aria-expanded="false" data-sidebar-open>
      ${icon('menu')}
      <span class="sr-only">Menu do m&oacute;dulo</span>
    </button>
    <aside class="module-sidebar" id="module-sidebar-panel" aria-label="Navega&ccedil;&atilde;o do m&oacute;dulo" data-module-sidebar>
      <div class="module-sidebar__header">
        <button
          class="module-sidebar__toggle"
          type="button"
          aria-controls="module-sidebar-nav"
          aria-expanded="${collapsed ? 'false' : 'true'}"
          data-sidebar-toggle
        >
          <span class="module-sidebar__toggle-icon" aria-hidden="true">${icon('arrowLeft')}</span>
          <span class="module-sidebar__toggle-text" data-sidebar-toggle-text>${collapsed ? 'Abrir menu' : 'Recolher menu'}</span>
        </button>
      </div>
      <nav class="module-sidebar__nav" id="module-sidebar-nav" aria-label="T&oacute;picos do m&oacute;dulo" data-sidebar-collapsible>
        <ol class="module-sidebar__list">
          ${navigationItems}
        </ol>
      </nav>
      <div class="module-sidebar__footer" data-sidebar-collapsible>
        <a class="module-sidebar__home" ${projectLinkAttributes('home')} data-sidebar-home>
          ${icon('home')}
          <span>Home do curso</span>
        </a>
      </div>
    </aside>
    <button class="module-sidebar__scrim" type="button" aria-label="Fechar menu do m&oacute;dulo" data-sidebar-close></button>
  `;
}

function renderPageNavigation(module, currentIndex) {
  const previousPage = module.pages[currentIndex - 1];
  const nextPage = module.pages[currentIndex + 1];
  const renderControl = (page, direction) => {
    const isNext = direction === 'next';
    const label = isNext ? 'Avan&ccedil;ar' : 'Retornar';
    const iconName = isNext ? 'arrowRight' : 'arrowLeft';
    const ariaLabel = isNext ? 'Ir para a pr&oacute;xima p&aacute;gina' : 'Retornar para a p&aacute;gina anterior';
    const className = `module-page-pagination__control${isNext ? ' module-page-pagination__control--next' : ''}`;

    if (!page) {
      return `
        <button class="${className} is-disabled" type="button" disabled aria-disabled="true">
          ${icon(iconName)}
          <span>${label}</span>
        </button>
      `;
    }

    return `
      <a
        class="${className}"
        href="${moduleRoute(module.id, page.id)}"
        rel="${isNext ? 'next' : 'prev'}"
        aria-label="${ariaLabel}: ${escapeHTML(page.title)}"
      >
        ${icon(iconName)}
        <span>${label}</span>
      </a>
    `;
  };

  return `
    <nav class="module-page-pagination" aria-label="Navega&ccedil;&atilde;o entre p&aacute;ginas do m&oacute;dulo">
      ${renderControl(previousPage, 'previous')}
      ${renderControl(nextPage, 'next')}
    </nav>
  `;
}

export function modulePageTemplate(module, page, currentIndex) {
  const totalPages = module.pages.length;
  const progress = Math.round(((currentIndex + 1) / totalPages) * 100);
  const indexedBlocks = page.blocks.map((block, index) => ({ block, index }));
  const leadBlocks = indexedBlocks.filter(({ block }) => block.slot === 'lead');
  const contentBlocks = indexedBlocks.filter(({ block }) => block.slot !== 'lead');
  const headingSizeClass = page.headingSize === 'compact'
    ? ' lesson-heading--compact'
    : page.headingSize === 'reduced'
      ? ' lesson-heading--reduced'
      : '';
  const bannerUrl = String(module.banner || '').trim();
  const bannerPosition = String(module.bannerPosition || 'center').trim() || 'center';
  const heroStyle = bannerUrl
    ? ` style="background-image: url('${escapeHTML(bannerUrl)}'); background-position: ${escapeHTML(bannerPosition)}; background-repeat: no-repeat; background-size: cover;"`
    : '';
  return `
    <div class="module-view${readModuleSidebarPreference() ? ' is-sidebar-collapsed' : ''}" data-module-view>
      ${renderModuleSidebar(module, currentIndex)}
      <div class="module-content">
        <header class="module-hero" data-module-hero data-banner="${escapeHTML(bannerUrl)}" data-banner-position="${escapeHTML(bannerPosition)}"${heroStyle}>
          <div class="module-hero__content" data-reveal>
            <p class="module-hero__eyebrow">Módulo ${escapeHTML(module.id)}</p>
            <h1>${escapeHTML(module.title)}</h1>
            <span class="module-hero__line" aria-hidden="true"></span>
          </div>
          <svg class="module-hero__curve" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M0 0 Q500 100 1000 0 V100 H0 Z" />
          </svg>
        </header>

        <main id="conteudo-principal" class="module-main" tabindex="-1">
          <div class="lesson-container module-toolbar">
            <nav class="module-breadcrumb" aria-label="Você está em">
              <ol>
                <li><a ${projectLinkAttributes('home')}>Home</a></li>
                <li><span>Módulo ${escapeHTML(module.id)}</span></li>
                <li aria-current="page"><span>Página ${escapeHTML(page.id)}</span></li>
              </ol>
            </nav>
            <div class="module-progress">
              <div class="module-progress__labels">
                <span>Progresso do módulo</span>
                <strong>${progress}%</strong>
              </div>
              <div class="module-progress__track" role="progressbar" aria-label="Progresso no Módulo ${escapeHTML(module.id)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}">
                <span style="--lesson-progress: ${progress}%"></span>
              </div>
              <p>Página ${escapeHTML(page.id)} de ${padId(totalPages)}</p>
            </div>
          </div>

          <article class="lesson-article" aria-labelledby="lesson-title">
            ${leadBlocks.length ? `
              <div class="lesson-container lesson-media-wrap">
                ${leadBlocks.map(({ block, index }) => renderContentBlock(block, module.id, page.id, index)).join('')}
              </div>
            ` : ''}

            <header class="lesson-container lesson-heading${headingSizeClass}" data-reveal>
              <div class="lesson-heading__index" aria-hidden="true">${escapeHTML(page.id)}</div>
              <div class="lesson-heading__copy">
                <p class="lesson-unit">${escapeHTML(page.unit)}</p>
                <h2 id="lesson-title">${escapeHTML(page.title)}</h2>
                  ${page.topic ? `<p class="learning-topic">${escapeHTML(page.topic)}</p>` : ''}
                <span class="lesson-accent-line" aria-hidden="true"></span>
              </div>
            </header>

            ${contentBlocks.map(({ block, index }) => renderContentBlock(block, module.id, page.id, index)).join('')}
            ${renderPageNavigation(module, currentIndex)}
          </article>
        </main>
      </div>
    </div>
  `;
}

export function moduleUnavailableTemplate(module) {
  return `
    <div class="module-view module-view--empty">
      <header class="module-empty-hero">
        <p>Módulo ${escapeHTML(module.id)}</p>
        <h1>${escapeHTML(module.title)}</h1>
      </header>
      <main id="conteudo-principal" class="module-empty-state" tabindex="-1">
        <p class="module-empty-state__number" aria-hidden="true">${escapeHTML(module.id)}</p>
        <p class="lesson-eyebrow">Conteúdo em preparação</p>
        <h2>Este módulo será disponibilizado em breve.</h2>
        <p>A estrutura de navegação já está pronta para receber as páginas deste módulo.</p>
        <a class="module-empty-state__action" ${projectLinkAttributes('home')}>← Voltar para a Home</a>
      </main>
    </div>
  `;
}

export function moduleMissingPageTemplate(module) {
  const firstPage = module.pages[0];
  return `
    <main id="conteudo-principal" class="course-shell route-view" tabindex="-1">
      <p class="route-view__eyebrow">Módulo ${escapeHTML(module.id)}</p>
      <h1>Página não encontrada</h1>
      <p>Esta página não faz parte do módulo ou ainda não foi publicada.</p>
      <a class="back-home" href="${moduleRoute(module.id, firstPage.id)}">← Ir para a primeira página do módulo</a>
    </main>
  `;
}

