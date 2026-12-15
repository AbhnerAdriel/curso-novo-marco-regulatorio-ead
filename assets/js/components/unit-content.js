import {escapeHTML, padId} from '../core/html.js';
import {icon, lessonIcon} from './icons.js';
import {learningResourceTypes, renderLearningResource} from './learning-resources.js';

function safeEmbedUrl(value) {
  if (!value) return '';
  try {
    const parsed = new URL(value, window.location.href);
    return parsed.protocol === 'https:' ? parsed.href : '';
  } catch {
    return '';
  }
}

export function renderVideoBlock(block) {
  const embedUrl = safeEmbedUrl(block.embedUrl);
  const title = escapeHTML(block.title || 'Vídeo');
  const description = escapeHTML(block.description || 'Conteúdo audiovisual');
  const poster = String(block.poster || '').trim();
  if (embedUrl) {
    return `
      <figure class="lesson-media lesson-media--video" data-reveal>
        <div class="lesson-media__frame">
          <iframe
            src="${escapeHTML(embedUrl)}"
            title="${title}: ${description}"
            loading="lazy"
            scrolling="no"
            frameborder="0"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen></iframe>
        </div>
        <figcaption><span>${title}</span>${description}</figcaption>
      </figure>
    `;
  }

  return `
    <figure class="lesson-media lesson-media--video" data-reveal>
      <div class="lesson-media__frame lesson-video-placeholder">
        ${poster
          ? `<img src="${escapeHTML(poster)}" alt="${escapeHTML(block.posterAlt || '')}" width="2172" height="724" />`
          : '<div class="lesson-video-placeholder__backdrop" aria-hidden="true"></div>'}
        <div class="lesson-video-placeholder__shade" aria-hidden="true"></div>
        <div class="lesson-video-placeholder__copy">
          <span class="lesson-video-placeholder__play" aria-hidden="true">${icon('play')}</span>
          <p class="lesson-video-placeholder__provider">${escapeHTML(block.provider || 'Vídeo')}</p>
          <p class="lesson-video-placeholder__title">${title}</p>
          <p class="lesson-video-placeholder__status">Conteúdo audiovisual em preparação</p>
        </div>
      </div>
      <figcaption><span>${title}</span>${description}</figcaption>
    </figure>
  `;
}

function renderContentImageBlock(block) {
  const source = String(block.src || '').trim();
  if (!source) return '';
  const caption = String(block.caption || '').trim();
  const captionTitle = String(block.captionTitle || 'Imagem de apoio').trim();

  return `
    <figure class="lesson-content-image lesson-container${caption ? ' lesson-content-image--with-caption' : ''}" data-reveal>
      <img src="${escapeHTML(source)}" alt="${escapeHTML(block.alt || '')}" loading="lazy" decoding="async" />
      ${caption ? `<figcaption><span>${escapeHTML(captionTitle)}</span>${escapeHTML(caption)}</figcaption>` : ''}
    </figure>
  `;
}

function safeExternalUrl(value) {
  if (!value) return '';
  try {
    const parsed = new URL(value, window.location.href);
    return parsed.protocol === 'https:' ? parsed.href : '';
  } catch {
    return '';
  }
}

function renderImagePlaceholderBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `image-placeholder-${moduleId}-${pageId}-${blockIndex}`;
  return `
    <section class="lesson-image-placeholder" aria-labelledby="${headingId}">
      <figure class="lesson-container lesson-image-placeholder__figure" data-reveal>
        <div class="lesson-image-placeholder__surface">
          <span class="lesson-image-placeholder__index" aria-hidden="true">IMG</span>
          <span class="lesson-image-placeholder__icon" aria-hidden="true">${lessonIcon('book')}</span>
          <div>
            <p class="lesson-eyebrow">Imagem a inserir</p>
            <h3 id="${headingId}">${escapeHTML(block.heading || 'Imagem de apoio')}</h3>
            <p>${escapeHTML(block.description || 'Este espaço corresponde a uma imagem presente no material-fonte.')}</p>
          </div>
        </div>
        <figcaption>${escapeHTML(block.caption || 'Legenda da imagem a inserir.')}</figcaption>
      </figure>
    </section>
  `;
}

function renderAssessmentPlaceholderBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `assessment-placeholder-${moduleId}-${pageId}-${blockIndex}`;
  const paragraphs = Array.isArray(block.paragraphs) ? block.paragraphs : [];
  const status = String(block.status || 'Avaliação final').trim();
  const actionUrl = safeExternalUrl(block.actionHref);
  const actionLabel = String(block.actionLabel || 'Acessar avaliação final').trim();
  return `
    <section class="lesson-assessment-placeholder" aria-labelledby="${headingId}">
      <div class="lesson-container lesson-assessment-placeholder__layout" data-reveal>
        <div class="lesson-assessment-placeholder__marker" aria-hidden="true">40H</div>
        <div class="lesson-assessment-placeholder__identity">
          <span class="lesson-assessment-placeholder__icon" aria-hidden="true">${lessonIcon('activity')}</span>
          <div>
            <p class="lesson-eyebrow">Avaliação final</p>
            <h3 id="${headingId}">${escapeHTML(block.heading || 'Avaliação final somativa')}</h3>
          </div>
        </div>
        <div class="lesson-assessment-placeholder__copy">
          <p class="lesson-assessment-placeholder__status">${escapeHTML(status)}</p>
          ${paragraphs.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join('')}
          ${actionUrl ? `
            <a class="lesson-assessment-placeholder__action" href="${escapeHTML(actionUrl)}" target="_blank" rel="noopener noreferrer">
              <span>${escapeHTML(actionLabel)}</span>
              <span class="lesson-assessment-placeholder__action-icon" aria-hidden="true">↗</span>
              <span class="sr-only"> (abre em uma nova aba)</span>
            </a>
          ` : ''}
        </div>
      </div>
    </section>
  `;
}

function renderResourceLinksBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `resource-links-${moduleId}-${pageId}-${blockIndex}`;
  const links = Array.isArray(block.links) ? block.links : [];
  const validLinks = links
    .map((link) => ({ ...link, href: safeExternalUrl(link.href) }))
    .filter((link) => link.href);
  if (!validLinks.length) return '';

  return `
    <aside class="lesson-resource-links" aria-labelledby="${headingId}">
      <div class="lesson-container lesson-resource-links__layout" data-reveal>
        <div class="lesson-resource-links__heading">
          <span class="lesson-resource-links__icon" aria-hidden="true">${lessonIcon(block.icon || 'book')}</span>
          <div>
            <p class="lesson-eyebrow">${escapeHTML(block.eyebrow || 'Saiba mais')}</p>
            <h3 id="${headingId}">${escapeHTML(block.heading || 'Documentos para consulta')}</h3>
            ${block.description ? `<p>${escapeHTML(block.description)}</p>` : ''}
          </div>
        </div>
        <ul class="lesson-resource-links__list">
          ${validLinks.map((link, index) => `
            <li>
              <span aria-hidden="true">${padId(index + 1)}</span>
              <a href="${escapeHTML(link.href)}" target="_blank" rel="noopener noreferrer">
                <span>${escapeHTML(link.label)}</span>
                ${icon('arrowUpRight')}
              </a>
            </li>
          `).join('')}
        </ul>
      </div>
    </aside>
  `;
}

function renderNarrativeBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `presentation-${moduleId}-${pageId}-${blockIndex}`;
  const paragraphs = Array.isArray(block.paragraphs) ? block.paragraphs : [];
  const inlineNotes = Array.isArray(block.inlineNotes) ? block.inlineNotes : [];
  return `
    <section class="lesson-narrative${block.surface === 'white' ? ' lesson-narrative--white' : ''}" aria-labelledby="${headingId}">
      <div class="lesson-container lesson-narrative__grid">
        <header class="lesson-narrative__heading" data-reveal>
          <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
          <span class="lesson-accent-line" aria-hidden="true"></span>
        </header>
        <div class="lesson-prose" data-reveal>
          ${paragraphs.map((paragraph, index) => `<p>${escapeHTML(paragraph)}</p>${renderInlineKnowledgeNotes(inlineNotes, moduleId, pageId, blockIndex, index)}`).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderRegulatoryNoticePanel(block, headingId, inline = false) {
  const statements = Array.isArray(block.statements) ? block.statements : [];

  return `
      <div class="${inline ? '' : 'lesson-container '}lesson-regulatory-notice__panel"${inline ? '' : ' data-reveal'}>
        <span class="lesson-regulatory-notice__icon" aria-hidden="true">${lessonIcon(block.icon || 'book')}</span>
        <div class="lesson-regulatory-notice__content">
          <h3 id="${headingId}">${escapeHTML(block.label || 'Olho na norma')}</h3>
          <div class="lesson-regulatory-notice__statements">
            ${statements.map((statement) => `<p>${escapeHTML(statement)}</p>`).join('')}
          </div>
        </div>
      </div>`;
}

function renderRegulatoryNoticeBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `regulatory-notice-${moduleId}-${pageId}-${blockIndex}`;

  return `
    <section class="lesson-regulatory-notice" aria-labelledby="${headingId}">
      ${renderRegulatoryNoticePanel(block, headingId)}
    </section>`;
}

function renderAttentionNoticeBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `attention-notice-${moduleId}-${pageId}-${blockIndex}`;
  const paragraphs = Array.isArray(block.paragraphs) ? block.paragraphs : [];

  return `
    <section class="lesson-attention-notice" aria-labelledby="${headingId}">
      <div class="lesson-container lesson-attention-notice__panel" data-reveal>
        <span class="lesson-attention-notice__icon" aria-hidden="true">${lessonIcon(block.icon || 'attention')}</span>
        <div class="lesson-attention-notice__content">
          <h3 id="${headingId}">${escapeHTML(block.label || 'Atenção')}</h3>
          ${paragraphs.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join('')}
        </div>
      </div>
    </section>`;
}

function renderAccordionGroup(block, moduleId, pageId, blockIndex) {
  const groupId = `objetivos-${moduleId}-${pageId}-${blockIndex}`;
  const items = Array.isArray(block.items) ? block.items : [];
  const isStaticList = block.display === 'list';
  return `
    <section class="lesson-objectives lesson-container${isStaticList ? ' lesson-objectives--static-list' : ''}" aria-labelledby="${groupId}" data-reveal>
      <header class="lesson-objectives__heading">
        <p class="lesson-eyebrow">${escapeHTML(block.eyebrow || 'Para orientar seus estudos')}</p>
        <h3 id="${groupId}">${escapeHTML(block.label)}</h3>
      </header>
      ${isStaticList ? `
        <ol class="lesson-objectives__static-list">
          ${items.map((item, index) => `
            <li>
              <span class="lesson-objectives__static-index" aria-hidden="true">${padId(index + 1)}</span>
              <div class="lesson-objectives__static-content">
                <p class="lesson-objectives__static-title">${escapeHTML(item.title)}</p>
                ${item.paragraphs?.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join('') || ''}
                ${item.list?.length ? `
                  <ul class="lesson-list">
                    ${item.list.map((listItem) => `<li>${escapeHTML(listItem)}</li>`).join('')}
                  </ul>
                ` : ''}
              </div>
            </li>
          `).join('')}
        </ol>
      ` : `
        <div class="lesson-accordion">
          ${items.map((item, index) => {
          const contentId = `${item.id}-${moduleId}-${pageId}-${blockIndex}-content`;
          return `
            <details class="lesson-accordion__item">
              <summary aria-expanded="false" aria-controls="${contentId}">
                <span class="lesson-accordion__index">${padId(index + 1)}</span>
                <span class="lesson-accordion__title">${escapeHTML(item.title)}</span>
                <span class="lesson-accordion__toggle" aria-hidden="true"></span>
              </summary>
              <div class="lesson-accordion__content" id="${contentId}">
                ${item.paragraphs?.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join('') || ''}
                ${item.list?.length ? `
                  <ul class="lesson-list">
                    ${item.list.map((listItem) => `<li>${escapeHTML(listItem)}</li>`).join('')}
                  </ul>
                ` : ''}
              </div>
            </details>
          `;
        }).join('')}
        </div>
      `}
    </section>
  `;
}

function renderScenarioBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `scenario-${moduleId}-${pageId}-${blockIndex}`;
  return `
    <section class="lesson-scenario" aria-labelledby="${headingId}">
      <h3 class="sr-only" id="${headingId}">Contexto da situação-problema</h3>
      <div class="lesson-container lesson-scenario__layout">
        <div class="lesson-scenario__marker" aria-hidden="true" data-reveal>
          <span></span>
          <span></span>
          <span></span>
        </div>
        <div class="lesson-scenario__prose" data-reveal>
          ${block.paragraphs.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderStickyStackBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `reflection-${moduleId}-${pageId}-${blockIndex}`;
  return `
    <section class="lesson-reflection" aria-labelledby="${headingId}">
      <header class="lesson-container lesson-reflection__heading${block.showCount === false ? ' lesson-reflection__heading--without-count' : ''}" data-reveal>
        ${block.showCount === false ? '' : `<p class="lesson-reflection__count" aria-hidden="true">${padId(block.items.length)}</p>`}
        <div>
          <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
          <span class="lesson-accent-line" aria-hidden="true"></span>
        </div>
      </header>
      <ol class="lesson-container lesson-reflection__stack" data-sticky-stack aria-label="Questões para reflexão">
        ${block.items.map((item, index) => `
          <li
            class="lesson-reflection__item"
            id="${escapeHTML(item.id)}-${moduleId}-${pageId}-${blockIndex}"
            data-stack-card
            style="--stack-index: ${index}; --stack-offset: ${index * 14}px;">
            <article class="lesson-reflection__card">
              <p class="lesson-reflection__index" aria-hidden="true">${padId(index + 1)}</p>
              <h4>${escapeHTML(item.text)}</h4>
              <span class="lesson-reflection__edge" aria-hidden="true"></span>
            </article>
          </li>
        `).join('')}
      </ol>
    </section>
  `;
}

function renderEbookReadingBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `ebook-${moduleId}-${pageId}-${blockIndex}`;
  const volumes = Array.isArray(block.volumes) ? block.volumes : [];
  return `
    <section class="lesson-ebook" aria-labelledby="${headingId}">
      <div class="lesson-container">
        <header class="lesson-ebook__intro" data-reveal>
          <span class="lesson-ebook__icon" aria-hidden="true">${lessonIcon('book')}</span>
          <div>
            <p class="lesson-eyebrow">Leitura orientada</p>
            <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
            <p>${escapeHTML(block.introduction)}</p>
          </div>
        </header>

        <div class="lesson-ebook__volumes" data-reveal>
          ${volumes.map((volume, volumeIndex) => {
            const contentId = `${volume.id}-${moduleId}-${pageId}-${blockIndex}-content`;
            const entries = Array.isArray(volume.entries) ? volume.entries : [];
            const itemLabel = entries.length === 1 ? 'trecho selecionado' : 'trechos selecionados';
            return `
              <details class="lesson-accordion__item lesson-ebook__volume">
                <summary aria-expanded="false" aria-controls="${contentId}">
                  <span class="lesson-accordion__index">${padId(volumeIndex + 1)}</span>
                  <span class="lesson-ebook__volume-heading">
                    <span class="lesson-accordion__title">${escapeHTML(volume.title)}</span>
                    <span class="lesson-ebook__volume-meta">${padId(entries.length)} ${itemLabel}</span>
                  </span>
                  <span class="lesson-accordion__toggle" aria-hidden="true"></span>
                </summary>
                <div class="lesson-accordion__content lesson-ebook__content" id="${contentId}">
                  <table class="lesson-ebook__table">
                    <caption class="sr-only">Páginas e conteúdos indicados em ${escapeHTML(volume.title)}</caption>
                    <thead>
                      <tr>
                        <th scope="col">Páginas</th>
                        <th scope="col">Conteúdo</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${entries.map((entry) => `
                        <tr>
                          <th scope="row">${escapeHTML(entry.pages)}</th>
                          <td>${escapeHTML(entry.content)}</td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              </details>
            `;
          }).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderConceptIntroBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `concept-${moduleId}-${pageId}-${blockIndex}`;
  const paragraphs = Array.isArray(block.paragraphs) ? block.paragraphs : [];
  return `
    <section class="lesson-concept" aria-labelledby="${headingId}">
      <div class="lesson-container lesson-concept__layout">
        <header class="lesson-concept__heading" data-reveal>
          <p class="lesson-eyebrow">Conceito em foco</p>
          <p class="lesson-concept__mark" aria-hidden="true">EaD</p>
          <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
          <span class="lesson-accent-line" aria-hidden="true"></span>
        </header>
        <div class="lesson-concept__prose" data-reveal>
          ${paragraphs.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join('')}
        </div>
      </div>
    </section>
  `;
}

function knowledgeNoteVariant(block) {
  return ['ebook', 'practice', 'tutoring'].includes(block.variant) ? block.variant : 'concept';
}

function renderKnowledgeNotePanel(block, headingId, inline = false) {
  const paragraphs = Array.isArray(block.paragraphs) ? block.paragraphs : [];
  const variant = knowledgeNoteVariant(block);
  const fallbackIcon = variant === 'ebook' ? 'book' : variant === 'practice' ? 'presence' : 'autonomy';

  return `
      <div class="${inline ? '' : 'lesson-container '}lesson-knowledge-note__panel"${inline ? '' : ' data-reveal'}>
        <span class="lesson-knowledge-note__icon" aria-hidden="true">${lessonIcon(block.icon || fallbackIcon)}</span>
        <div class="lesson-knowledge-note__content">
          <h3 id="${headingId}">${escapeHTML(block.label || 'Nota de estudo')}</h3>
          ${paragraphs.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join('')}
          ${block.source ? `<cite class="lesson-knowledge-note__source">${escapeHTML(block.source)}</cite>` : ''}
        </div>
      </div>`;
}

function renderKnowledgeNoteBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `knowledge-note-${moduleId}-${pageId}-${blockIndex}`;
  const variant = knowledgeNoteVariant(block);

  return `
    <section class="lesson-knowledge-note lesson-knowledge-note--${variant}" aria-labelledby="${headingId}">
      ${renderKnowledgeNotePanel(block, headingId)}
    </section>`;
}

function renderDataFocusPanel(block, headingId, inline = false) {
  const paragraphs = Array.isArray(block.paragraphs) ? block.paragraphs : [];

  return `
      <div class="${inline ? '' : 'lesson-container '}lesson-data-focus__panel"${inline ? '' : ' data-reveal'}>
        <span class="lesson-data-focus__icon" aria-hidden="true">${lessonIcon(block.icon || 'tracking')}</span>
        <div class="lesson-data-focus__content">
          <h3 id="${headingId}">${escapeHTML(block.label || 'Dados em foco')}</h3>
          ${paragraphs.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join('')}
          ${block.source ? `<cite class="lesson-data-focus__source">${escapeHTML(block.source)}</cite>` : ''}
        </div>
      </div>`;
}

function renderDataFocusBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `data-focus-${moduleId}-${pageId}-${blockIndex}`;
  return `
    <section class="lesson-data-focus" aria-labelledby="${headingId}">
      ${renderDataFocusPanel(block, headingId)}
    </section>`;
}

function renderComparisonPromptPanel(block, headingId, inline = false) {
  const paragraphs = Array.isArray(block.paragraphs) ? block.paragraphs : [];

  return `
      <div class="${inline ? '' : 'lesson-container '}lesson-comparison-prompt__panel"${inline ? '' : ' data-reveal'}>
        <span class="lesson-comparison-prompt__icon" aria-hidden="true">${lessonIcon(block.icon || 'flexibility')}</span>
        <div class="lesson-comparison-prompt__content">
          <h3 id="${headingId}">${escapeHTML(block.label || 'Compare')}</h3>
          ${paragraphs.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join('')}
        </div>
      </div>`;
}

function renderInlineKnowledgeNotes(notes, moduleId, pageId, blockIndex, paragraphIndex) {
  return notes
    .filter((note) => Number(note.afterParagraph) === paragraphIndex)
    .map((note, noteIndex) => {
      const isRegulatoryNotice = note.type === 'regulatoryNotice';
      const isComparisonPrompt = note.type === 'comparisonPrompt';
      const isDataFocus = note.type === 'dataFocus';
      const headingPrefix = isRegulatoryNotice
        ? 'regulatory-notice'
        : isComparisonPrompt
          ? 'comparison-prompt'
          : isDataFocus
            ? 'data-focus'
            : 'knowledge-note';
      const headingId = `${headingPrefix}-${moduleId}-${pageId}-${blockIndex}-inline-${paragraphIndex}-${noteIndex}`;
      if (isRegulatoryNotice) {
        return `
          <section class="lesson-regulatory-notice lesson-regulatory-notice--inline" aria-labelledby="${headingId}">
            ${renderRegulatoryNoticePanel(note, headingId, true)}
          </section>`;
      }
      if (isDataFocus) {
        return `
          <section class="lesson-data-focus lesson-data-focus--inline" aria-labelledby="${headingId}">
            ${renderDataFocusPanel(note, headingId, true)}
          </section>`;
      }
      if (isComparisonPrompt) {
        return `
          <section class="lesson-comparison-prompt lesson-comparison-prompt--inline" aria-labelledby="${headingId}">
            ${renderComparisonPromptPanel(note, headingId, true)}
          </section>`;
      }

      const variant = knowledgeNoteVariant(note);
      return `
        <section class="lesson-knowledge-note lesson-knowledge-note--${variant} lesson-knowledge-note--inline" aria-labelledby="${headingId}">
          ${renderKnowledgeNotePanel(note, headingId, true)}
        </section>`;
    })
    .join('');
}

function renderSplitNarrativeBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `split-narrative-${moduleId}-${pageId}-${blockIndex}`;
  const paragraphs = Array.isArray(block.paragraphs) ? block.paragraphs : [];
  const inlineNotes = Array.isArray(block.inlineNotes) ? block.inlineNotes : [];
  return `
    <section class="lesson-split-narrative" aria-labelledby="${headingId}">
      <h3 class="sr-only" id="${headingId}">${escapeHTML(block.accessibleHeading || 'Conteúdo de aprofundamento')}</h3>
      <div class="lesson-container lesson-split-narrative__layout">
        <div class="lesson-split-narrative__lead" data-reveal>
          <p>${escapeHTML(block.lead)}</p>
          <span class="lesson-accent-line" aria-hidden="true"></span>
        </div>
        <div class="lesson-split-narrative__prose" data-reveal>
          ${paragraphs.map((paragraph, index) => `<p>${escapeHTML(paragraph)}</p>${renderInlineKnowledgeNotes(inlineNotes, moduleId, pageId, blockIndex, index)}`).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderVerticalTimelineBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `timeline-${moduleId}-${pageId}-${blockIndex}`;
  const items = Array.isArray(block.items) ? block.items : [];
  return `
    <section class="lesson-timeline" aria-labelledby="${headingId}">
      <div class="lesson-container lesson-timeline__layout">
        <header class="lesson-timeline__heading" data-reveal>
          <p class="lesson-eyebrow">${escapeHTML(block.eyebrow || 'Linha do tempo')}</p>
          <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
          <span class="lesson-accent-line" aria-hidden="true"></span>
        </header>
        <ol class="lesson-timeline__list" data-reveal>
          ${items.map((item, index) => `
            <li class="lesson-timeline__item" id="${escapeHTML(item.id)}-${moduleId}-${pageId}-${blockIndex}">
              <span class="lesson-timeline__index" aria-hidden="true">${padId(index + 1)}</span>
              <span class="lesson-timeline__node" aria-hidden="true"></span>
              <p class="lesson-timeline__title">${escapeHTML(item.title)}</p>
            </li>
          `).join('')}
        </ol>
      </div>
    </section>
  `;
}

function renderHorizontalAccordionBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `characteristics-${moduleId}-${pageId}-${blockIndex}`;
  const instructionId = `${headingId}-instruction`;
  const items = Array.isArray(block.items) ? block.items : [];
  const activeId = items.some((item) => item.id === block.activeItem) ? block.activeItem : items[0]?.id;
  return `
    <section class="lesson-characteristics" aria-labelledby="${headingId}">
      <div class="lesson-container">
        <header class="lesson-characteristics__heading" data-reveal>
          <p class="lesson-eyebrow">Elementos da modalidade</p>
          <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
          <p id="${instructionId}">${escapeHTML(block.instruction)}</p>
          <span class="lesson-accent-line" aria-hidden="true"></span>
        </header>

        <div class="lesson-horizontal-accordion" data-horizontal-accordion aria-describedby="${instructionId}" data-reveal>
          ${items.map((item, index) => {
            const isActive = item.id === activeId;
            const controlId = `${item.id}-${moduleId}-${pageId}-${blockIndex}-control`;
            const panelId = `${item.id}-${moduleId}-${pageId}-${blockIndex}-panel`;
            return `
              <article class="lesson-horizontal-accordion__item${isActive ? ' is-active' : ''}" data-horizontal-item>
                <button
                  class="lesson-horizontal-accordion__trigger"
                  id="${controlId}"
                  type="button"
                  data-topic-title="${escapeHTML(item.title)}"
                  aria-label="${isActive ? 'Tópico aberto' : 'Exibir tópico'} ${index + 1}: ${escapeHTML(item.title)}"
                  aria-expanded="${isActive ? 'true' : 'false'}"
                  aria-controls="${panelId}">
                  <span class="lesson-horizontal-accordion__icon" aria-hidden="true">${lessonIcon(item.icon)}</span>
                  <span class="lesson-horizontal-accordion__trigger-title" aria-hidden="true">${escapeHTML(item.title)}</span>
                  <span class="lesson-horizontal-accordion__number" aria-hidden="true">${padId(index + 1)}</span>
                </button>
                <div
                  class="lesson-horizontal-accordion__panel"
                  id="${panelId}"
                  role="region"
                  aria-labelledby="${controlId}"
                  aria-hidden="${isActive ? 'false' : 'true'}">
                  <p class="lesson-horizontal-accordion__panel-index">Tópico ${padId(index + 1)}</p>
                  <h4>${escapeHTML(item.title)}</h4>
                  <p>${escapeHTML(item.description)}</p>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderTrueFalseBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `activity-${moduleId}-${pageId}-${blockIndex}`;
  const feedbackId = `${headingId}-feedback`;
  const inputName = `${headingId}-answer`;
  return `
    <section class="lesson-quick-check" aria-labelledby="${headingId}">
      <div class="lesson-container">
        <article class="lesson-quick-check__panel" data-reveal>
          <header class="lesson-quick-check__heading">
            <span class="lesson-quick-check__icon" aria-hidden="true">${lessonIcon('activity')}</span>
            <div>
              <p class="lesson-eyebrow">Verifique sua compreensão</p>
              <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
            </div>
          </header>

          <form class="lesson-quick-check__form" data-true-false data-correct-answer="${String(Boolean(block.correctAnswer))}">
            <fieldset>
              <legend>
                <span class="lesson-quick-check__legend-label">Questão</span>
                <span class="lesson-quick-check__question">${escapeHTML(block.question)}</span>
              </legend>
              <div class="lesson-quick-check__options">
                <label class="lesson-quick-check__option">
                  <input class="lesson-quick-check__input" type="radio" name="${inputName}" value="true" />
                  <span><span aria-hidden="true">V</span>Verdadeiro</span>
                </label>
                <label class="lesson-quick-check__option">
                  <input class="lesson-quick-check__input" type="radio" name="${inputName}" value="false" />
                  <span><span aria-hidden="true">F</span>Falso</span>
                </label>
              </div>
            </fieldset>
            <div class="lesson-quick-check__feedback" id="${feedbackId}" role="status" aria-live="polite" aria-atomic="true" hidden>
              <p class="lesson-quick-check__result">
                <strong data-feedback-result></strong>
                <span>Resposta correta: ${escapeHTML(block.correctAnswerLabel)}.</span>
              </p>
              <p><strong class="lesson-quick-check__feedback-label">Feedback:</strong> ${escapeHTML(block.explanation)}</p>
            </div>
          </form>
        </article>
      </div>
    </section>
  `;
}

function renderRegulationContextBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `regulation-context-${moduleId}-${pageId}-${blockIndex}`;
  const paragraphs = Array.isArray(block.paragraphs) ? block.paragraphs : [];
  const inlineNotes = Array.isArray(block.inlineNotes) ? block.inlineNotes : [];
  const showHeading = block.showHeading !== false;
  const sectionLabel = escapeHTML(block.heading || 'Contexto de expansão, qualidade e regulação');
  const sectionLabelAttribute = showHeading
    ? `aria-labelledby="${headingId}"`
    : `aria-label="${sectionLabel}"`;
  const headingMarkup = showHeading ? `
        <header class="lesson-regulation-context__heading" data-reveal>
          <p class="lesson-eyebrow">Ponto de transição</p>
          <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
          <p class="lesson-regulation-context__axis" aria-hidden="true">
            <span>Expansão</span>
            <span>Qualidade</span>
          </p>
        </header>` : '';
  return `
    <section class="lesson-regulation-context${showHeading ? '' : ' lesson-regulation-context--without-heading'}" ${sectionLabelAttribute}>
      <div class="lesson-container lesson-regulation-context__layout">
        ${headingMarkup}
        <div class="lesson-regulation-context__prose" data-reveal>
          ${paragraphs.map((paragraph, index) => `<p>${escapeHTML(paragraph)}</p>${renderInlineKnowledgeNotes(inlineNotes, moduleId, pageId, blockIndex, index)}`).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderRegulationComparisonBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `regulation-comparison-${moduleId}-${pageId}-${blockIndex}`;
  const items = Array.isArray(block.items) ? block.items : [];
  return `
    <section class="lesson-regulation-map" aria-labelledby="${headingId}">
      <div class="lesson-container">
        <header class="lesson-regulation-map__heading" data-reveal>
          <p class="lesson-eyebrow">${escapeHTML(block.eyebrow || 'Infográfico')}</p>
          <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
          <p>Compare a situação de cada marco e sua contribuição para a construção da regulação da EaD.</p>
        </header>
        <div class="lesson-regulation-map__labels" aria-hidden="true">
          <span>Marco histórico</span>
          <span>Situação atual</span>
          <span>Contribuição para a trajetória</span>
        </div>
        <ol class="lesson-regulation-map__list" data-reveal>
          ${items.map((item) => `
            <li class="lesson-regulation-map__item${item.current ? ' is-current' : ''}" id="${escapeHTML(item.id)}-${moduleId}-${pageId}-${blockIndex}">
              <p class="lesson-regulation-map__year" aria-hidden="true">${escapeHTML(item.year)}</p>
              <div class="lesson-regulation-map__decree">
                <span class="lesson-regulation-map__mobile-label">Marco histórico</span>
                <h4>${escapeHTML(item.title)}</h4>
              </div>
              <div class="lesson-regulation-map__status">
                <span class="lesson-regulation-map__mobile-label">Situação atual</span>
                <strong>${escapeHTML(item.status)}</strong>
              </div>
              <div class="lesson-regulation-map__contribution">
                <span class="lesson-regulation-map__mobile-label">Contribuição para a trajetória</span>
                <p>${escapeHTML(item.contribution)}</p>
              </div>
            </li>
          `).join('')}
        </ol>
      </div>
    </section>
  `;
}

function renderOfferFormatsBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `offer-formats-${moduleId}-${pageId}-${blockIndex}`;
  const items = Array.isArray(block.items) ? block.items : [];
  return `
    <section class="lesson-offer-formats" aria-labelledby="${headingId}">
      <div class="lesson-container">
        <header class="lesson-offer-formats__heading" data-reveal>
          <div>
            <p class="lesson-eyebrow">${escapeHTML(block.eyebrow || 'Infográfico comparativo')}</p>
            <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
          </div>
          <p>${escapeHTML(block.introduction)}</p>
        </header>

        <ol class="lesson-offer-formats__list" data-reveal>
          ${items.map((item, index) => `
            <li class="lesson-offer-formats__item" id="${escapeHTML(item.id)}-${moduleId}-${pageId}-${blockIndex}" style="--i: ${index};">
              <div class="lesson-offer-formats__identity">
                <span class="lesson-offer-formats__index" aria-hidden="true">${padId(index + 1)}</span>
                <div>
                  <h4>${escapeHTML(item.title)}</h4>
                  <p>${escapeHTML(item.legalBasis)}</p>
                </div>
              </div>
              <div class="lesson-offer-formats__metrics" aria-label="${escapeHTML(item.title)}">
                <div class="lesson-offer-formats__metric lesson-offer-formats__metric--primary">
                  <span>${escapeHTML(item.primaryLabel)}</span>
                  <strong>${escapeHTML(item.primaryValue)}</strong>
                  <p>${escapeHTML(item.primaryText)}</p>
                </div>
                <div class="lesson-offer-formats__metric">
                  <span>${escapeHTML(item.complementLabel)}</span>
                  <strong>${escapeHTML(item.complementValue)}</strong>
                  <p>${escapeHTML(item.complementText)}</p>
                </div>
              </div>
              <p class="lesson-offer-formats__note">${escapeHTML(item.note)}</p>
            </li>
          `).join('')}
        </ol>
      </div>
    </section>
  `;
}

function renderCourseRestrictionsBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `course-restrictions-${moduleId}-${pageId}-${blockIndex}`;
  const groups = Array.isArray(block.groups) ? block.groups : [];
  const transitionItems = Array.isArray(block.transition?.items) ? block.transition.items : [];
  return `
    <section class="lesson-course-restrictions" aria-labelledby="${headingId}">
      <div class="lesson-container">
        <header class="lesson-course-restrictions__heading" data-reveal>
          <div class="lesson-course-restrictions__identity">
            <span class="lesson-course-restrictions__icon" aria-hidden="true">${lessonIcon(block.icon || 'presence')}</span>
            <div>
              <p class="lesson-eyebrow">${escapeHTML(block.eyebrow || 'Mapa normativo')}</p>
              <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
            </div>
          </div>
          <p>${escapeHTML(block.introduction)}</p>
        </header>

        <div class="lesson-course-restrictions__grid" data-reveal>
          ${groups.map((group, index) => `
            <article class="lesson-course-restrictions__group${group.emphasis ? ' is-emphasis' : ''}" id="${escapeHTML(group.id)}-${moduleId}-${pageId}-${blockIndex}" style="--i: ${index};">
              <p class="lesson-course-restrictions__law">${escapeHTML(group.law)}</p>
              <h4>${escapeHTML(group.title)}</h4>
              <p>${escapeHTML(group.description)}</p>
              <ul>
                ${(Array.isArray(group.items) ? group.items : []).map((item) => `<li>${escapeHTML(item)}</li>`).join('')}
              </ul>
            </article>
          `).join('')}
        </div>

        ${block.transition ? `
          <aside class="lesson-course-restrictions__transition" aria-labelledby="${headingId}-transition" data-reveal>
            <p class="lesson-course-restrictions__transition-mark" aria-hidden="true">${escapeHTML(block.transition.mark || '2025')}</p>
            <div class="lesson-course-restrictions__transition-copy">
              <p class="lesson-eyebrow">${escapeHTML(block.transition.eyebrow || 'Regra de transição')}</p>
              <h4 id="${headingId}-transition">${escapeHTML(block.transition.heading)}</h4>
              <ul>
                ${transitionItems.map((item) => `<li>${escapeHTML(item)}</li>`).join('')}
              </ul>
            </div>
          </aside>
        ` : ''}
      </div>
    </section>
  `;
}

function renderRoleComparisonBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `role-comparison-${moduleId}-${pageId}-${blockIndex}`;
  const left = block.left && typeof block.left === 'object' ? block.left : {};
  const right = block.right && typeof block.right === 'object' ? block.right : {};
  const rows = Array.isArray(block.rows) ? block.rows : [];

  return `
    <section class="lesson-role-matrix" aria-labelledby="${headingId}">
      <div class="lesson-container">
        <header class="lesson-role-matrix__heading" data-reveal>
          <div>
            <p class="lesson-eyebrow">${escapeHTML(block.eyebrow || 'Compare')}</p>
            <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
          </div>
          <p>${escapeHTML(block.introduction || '')}</p>
        </header>
        <div class="lesson-role-matrix__table" role="table" aria-label="${escapeHTML(block.heading)}" data-reveal>
          <div class="lesson-role-matrix__row lesson-role-matrix__row--header" role="row">
            <span role="columnheader">Critério</span>
            <strong role="columnheader">${escapeHTML(left.title || 'Mediador pedagógico')}</strong>
            <strong role="columnheader">${escapeHTML(right.title || 'Tutor')}</strong>
          </div>
          ${rows.map((row, index) => `
            <div class="lesson-role-matrix__row" role="row">
              <h4 role="rowheader"><span aria-hidden="true">${padId(index + 1)}</span>${escapeHTML(row.label)}</h4>
              <div role="cell" data-role="${escapeHTML(left.title || 'Mediador pedagógico')}">
                <p>${escapeHTML(row.left)}</p>
              </div>
              <div role="cell" data-role="${escapeHTML(right.title || 'Tutor')}">
                <p>${escapeHTML(row.right)}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderMultipleChoiceBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `multiple-choice-${moduleId}-${pageId}-${blockIndex}`;
  const feedbackId = `${headingId}-feedback`;
  const inputName = `${headingId}-answer`;
  const options = Array.isArray(block.options) ? block.options : [];
  return `
    <section class="lesson-quick-check lesson-quick-check--multiple" aria-labelledby="${headingId}">
      <div class="lesson-container">
        <article class="lesson-quick-check__panel" data-reveal>
          <header class="lesson-quick-check__heading">
            <span class="lesson-quick-check__icon" aria-hidden="true">${lessonIcon('activity')}</span>
            <div>
              <p class="lesson-eyebrow">${escapeHTML(block.eyebrow || 'Aplique o que você estudou')}</p>
              <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
            </div>
          </header>

          <form
            class="lesson-quick-check__form"
            data-multiple-choice
            data-correct-answer="${escapeHTML(block.correctAnswer)}"
            data-correct-feedback="${escapeHTML(block.correctFeedback)}"
            data-incorrect-feedback="${escapeHTML(block.incorrectFeedback)}"
            data-correct-feedback-label="${escapeHTML(block.correctFeedbackLabel || 'Feedback:')}"
            data-incorrect-feedback-label="${escapeHTML(block.incorrectFeedbackLabel || 'Feedback:')}">
            <fieldset>
              <legend>
                <span class="lesson-quick-check__legend-label">Questão</span>
                <span class="lesson-quick-check__question">${escapeHTML(block.question)}</span>
              </legend>
              <div class="lesson-quick-check__options lesson-quick-check__options--multiple">
                ${options.map((option) => `
                  <label class="lesson-quick-check__option">
                    <input class="lesson-quick-check__input" type="radio" name="${inputName}" value="${escapeHTML(option.id)}" />
                    <span><span aria-hidden="true">${escapeHTML(option.label)}</span>${escapeHTML(option.text)}</span>
                  </label>
                `).join('')}
              </div>
            </fieldset>
            <div class="lesson-quick-check__feedback" id="${feedbackId}" role="status" aria-live="polite" aria-atomic="true" hidden>
              <p class="lesson-quick-check__result">
                <strong data-feedback-result></strong>
                <span>Resposta correta: ${escapeHTML(block.correctAnswerLabel)}.</span>
              </p>
              <p><strong class="lesson-quick-check__feedback-label" data-feedback-label>Feedback:</strong> <span data-feedback-explanation></span></p>
            </div>
          </form>
        </article>
      </div>
    </section>
  `;
}

function renderSummaryNotePanel(block, headingId) {
  const paragraphs = Array.isArray(block.paragraphs) ? block.paragraphs : [];

  return `
    <div class="lesson-container lesson-summary-note__panel" data-reveal>
      <span class="lesson-summary-note__icon" aria-hidden="true">${block.icon === 'layers' ? icon('layers') : lessonIcon(block.icon || 'book')}</span>
      <div class="lesson-summary-note__content">
        <h3 id="${headingId}">${escapeHTML(block.label || 'Em resumo')}</h3>
        ${paragraphs.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join('')}
      </div>
    </div>`;
}

function renderSummaryBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `summary-${moduleId}-${pageId}-${blockIndex}`;
  const summaryNote = block.summaryNote && typeof block.summaryNote === 'object' ? block.summaryNote : null;
  const summaryNoteId = `${headingId}-note`;
  const items = Array.isArray(block.items) ? block.items : [];
  return `
    ${summaryNote ? `
      <section class="lesson-summary-note" aria-labelledby="${summaryNoteId}">
        ${renderSummaryNotePanel(summaryNote, summaryNoteId)}
      </section>` : ''}
    <section class="lesson-summary" aria-labelledby="${headingId}">
      <div class="lesson-container lesson-summary__layout">
        <header class="lesson-summary__heading" data-reveal>
          <div>
            <p class="lesson-eyebrow">${escapeHTML(block.eyebrow || 'Síntese')}</p>
            <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
            <span class="lesson-accent-line" aria-hidden="true"></span>
          </div>
        </header>
        <ol class="lesson-summary__list" data-reveal>
          ${items.map((item, index) => `
            <li>
              <span aria-hidden="true">${padId(index + 1)}</span>
              <p>${escapeHTML(item)}</p>
            </li>
          `).join('')}
        </ol>
      </div>
    </section>
  `;
}

function renderCaseStudyBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `case-study-${moduleId}-${pageId}-${blockIndex}`;
  const captionId = `${headingId}-caption`;
  const detailsId = `${headingId}-details`;
  const paragraphs = Array.isArray(block.paragraphs) ? block.paragraphs : [];
  const accessibleDetails = Array.isArray(block.accessibleDetails) ? block.accessibleDetails : [];
  const image = String(block.image || '').trim();
  const mediaMarkup = image ? `
        <figure class="lesson-case-study__figure" data-reveal aria-describedby="${captionId} ${detailsId}">
          <div class="lesson-case-study__media">
            <img
              src="${escapeHTML(image)}"
              alt="${escapeHTML(block.imageAlt)}"
              width="${escapeHTML(block.imageWidth)}"
              height="${escapeHTML(block.imageHeight)}"
              loading="lazy"
              decoding="async" />
          </div>
          <figcaption id="${captionId}">${escapeHTML(block.caption)}</figcaption>
          <div class="sr-only" id="${detailsId}">
            <ul>${accessibleDetails.map((item) => `<li>${escapeHTML(item)}</li>`).join('')}</ul>
          </div>
        </figure>` : '';
  return `
    <section class="lesson-case-study" aria-labelledby="${headingId}">
      <div class="lesson-container">
        ${mediaMarkup}

        <div class="lesson-case-study__layout">
          <header class="lesson-case-study__heading" data-reveal>
            <p class="lesson-eyebrow">Análise de cenário</p>
            <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
            <span class="lesson-accent-line" aria-hidden="true"></span>
          </header>
          <div class="lesson-case-study__prose" data-reveal>
            ${paragraphs.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join('')}
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderQuestionPromptsBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `question-prompts-${moduleId}-${pageId}-${blockIndex}`;
  const items = Array.isArray(block.items) ? block.items : [];
  return `
    <section class="lesson-question-prompts" aria-labelledby="${headingId}">
      <div class="lesson-container lesson-question-prompts__layout">
        <header class="lesson-question-prompts__heading" data-reveal>
          <span class="lesson-question-prompts__icon" aria-hidden="true">${lessonIcon('questions')}</span>
          <p class="lesson-eyebrow">Antes de prosseguir</p>
          <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
          <p>${escapeHTML(block.introduction)}</p>
        </header>
        <ol class="lesson-question-prompts__list" data-reveal>
          ${items.map((item, index) => `
            <li>
              <span aria-hidden="true">${padId(index + 1)}</span>
              <p>${escapeHTML(item)}</p>
            </li>
          `).join('')}
        </ol>
      </div>
    </section>
  `;
}

function renderChapterDividerBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `chapter-divider-${moduleId}-${pageId}-${blockIndex}`;
  const sizeClass = block.size === 'reduced' ? ' lesson-chapter-divider--reduced' : '';
  return `
    <section class="lesson-chapter-divider${sizeClass}" aria-labelledby="${headingId}">
      <div class="lesson-container lesson-chapter-divider__layout" data-reveal>
        <p class="lesson-chapter-divider__number" aria-hidden="true">${escapeHTML(block.number || '01')}</p>
        <div>
          <p class="lesson-eyebrow">${escapeHTML(block.eyebrow || 'Capítulo')}</p>
          <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
          <span class="lesson-accent-line" aria-hidden="true"></span>
        </div>
      </div>
    </section>
  `;
}

function renderActivityComparisonBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `activity-comparison-${moduleId}-${pageId}-${blockIndex}`;
  const items = Array.isArray(block.items) ? block.items : [];
  return `
    <section class="lesson-activity-comparison" aria-labelledby="${headingId}">
      <div class="lesson-container">
        <header class="lesson-activity-comparison__heading" data-reveal>
          <div>
            <p class="lesson-eyebrow">${escapeHTML(block.eyebrow || 'Comparativo')}</p>
            <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
          </div>
          <p>${escapeHTML(block.introduction)}</p>
        </header>

        <ol class="lesson-activity-comparison__list" data-reveal>
          ${items.map((item, index) => `
            <li class="lesson-activity-comparison__item" id="${escapeHTML(item.id)}-${moduleId}-${pageId}-${blockIndex}">
              <p class="lesson-activity-comparison__index" aria-hidden="true">${padId(index + 1)}</p>
              <div class="lesson-activity-comparison__name">
                <h4>${escapeHTML(item.title)}</h4>
                <p>${escapeHTML(item.legalBasis)}</p>
              </div>
              <dl class="lesson-activity-comparison__conditions">
                <div>
                  <dt>Espaço</dt>
                  <dd>${escapeHTML(item.space)}</dd>
                </div>
                <div>
                  <dt>Tempo</dt>
                  <dd>${escapeHTML(item.time)}</dd>
                </div>
              </dl>
              <div class="lesson-activity-comparison__example">
                <p class="lesson-activity-comparison__label">Exemplo</p>
                <p>${escapeHTML(item.example)}</p>
              </div>
            </li>
          `).join('')}
        </ol>
      </div>
    </section>
  `;
}

function renderMediatedActivityFocusBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `mediated-activity-${moduleId}-${pageId}-${blockIndex}`;
  const criteria = Array.isArray(block.criteria) ? block.criteria : [];
  const paragraphs = Array.isArray(block.paragraphs) ? block.paragraphs : [];
  const inlineNotes = Array.isArray(block.inlineNotes) ? block.inlineNotes : [];
  const examples = Array.isArray(block.examples) ? block.examples : [];
  const conceptNote = block.conceptNote && typeof block.conceptNote === 'object' ? block.conceptNote : null;
  const conceptNoteId = `${headingId}-concept-note`;
  const conceptNoteMarkup = conceptNote ? `
            <section class="lesson-knowledge-note lesson-knowledge-note--${knowledgeNoteVariant(conceptNote)} lesson-knowledge-note--inline lesson-mediated-focus__concept-note" aria-labelledby="${conceptNoteId}">
              ${renderKnowledgeNotePanel(conceptNote, conceptNoteId, true)}
            </section>` : '';
  const practiceNote = block.practiceNote && typeof block.practiceNote === 'object' ? block.practiceNote : null;
  const practiceNoteId = `${headingId}-practice-note`;
  const practiceNoteMarkup = practiceNote ? `
            <section class="lesson-knowledge-note lesson-knowledge-note--${knowledgeNoteVariant(practiceNote)} lesson-knowledge-note--inline lesson-mediated-focus__practice-note" aria-labelledby="${practiceNoteId}">
              ${renderKnowledgeNotePanel(practiceNote, practiceNoteId, true)}
            </section>` : '';
  return `
    <section class="lesson-mediated-focus" aria-labelledby="${headingId}">
      <div class="lesson-container">
        <header class="lesson-mediated-focus__heading" data-reveal>
          <div class="lesson-mediated-focus__identity">
            <span class="lesson-mediated-focus__icon" aria-hidden="true">${lessonIcon('mediation')}</span>
            <div>
              <p class="lesson-eyebrow">${escapeHTML(block.eyebrow || 'Conceito em foco')}</p>
              <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
            </div>
          </div>
          <p>${escapeHTML(block.definition)}</p>
        </header>

        <ol class="lesson-mediated-focus__criteria" data-reveal aria-label="Condições da atividade síncrona mediada">
          ${criteria.map((criterion, index) => `
            <li>
              <span aria-hidden="true">${padId(index + 1)}</span>
              <h4>${escapeHTML(criterion.title)}</h4>
              <p>${escapeHTML(criterion.description)}</p>
            </li>
          `).join('')}
        </ol>

        <div class="lesson-mediated-focus__body">
          <div class="lesson-mediated-focus__prose" data-reveal>
            ${conceptNoteMarkup}
            ${paragraphs.map((paragraph, index) => `<p>${escapeHTML(paragraph)}</p>${renderInlineKnowledgeNotes(inlineNotes, moduleId, pageId, blockIndex, index)}`).join('')}
          </div>
          <div class="lesson-mediated-focus__support">
            <aside class="lesson-mediated-focus__practice" aria-labelledby="${headingId}-practice" data-reveal>
              <p class="lesson-eyebrow">Na prática</p>
              <h4 id="${headingId}-practice">${escapeHTML(block.practiceHeading)}</h4>
              <p>${escapeHTML(block.practiceIntroduction)}</p>
              <ul>
                ${examples.map((example) => `<li>${escapeHTML(example)}</li>`).join('')}
              </ul>
              <p class="lesson-mediated-focus__conclusion">${escapeHTML(block.practiceConclusion)}</p>
            </aside>
            ${practiceNoteMarkup}
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderProfessionalRolesBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `professional-roles-${moduleId}-${pageId}-${blockIndex}`;
  const comparisonId = `${headingId}-comparison`;
  const poloId = `${headingId}-polo`;
  const paragraphs = Array.isArray(block.paragraphs) ? block.paragraphs : [];
  const inlineNotes = Array.isArray(block.inlineNotes) ? block.inlineNotes : [];
  const roles = Array.isArray(block.roles) ? block.roles : [];
  const criteria = Array.isArray(block.criteria) ? block.criteria : [];
  const conceptNote = block.conceptNote && typeof block.conceptNote === 'object' ? block.conceptNote : null;
  const conceptNoteId = `${headingId}-concept-note`;
  const conceptNoteMarkup = conceptNote ? `
              <section class="lesson-knowledge-note lesson-knowledge-note--${knowledgeNoteVariant(conceptNote)} lesson-knowledge-note--inline" aria-labelledby="${conceptNoteId}">
                ${renderKnowledgeNotePanel(conceptNote, conceptNoteId, true)}
              </section>` : '';
  const regulatoryNotice = block.regulatoryNotice && typeof block.regulatoryNotice === 'object' ? block.regulatoryNotice : null;
  const regulatoryNoticeId = `${headingId}-regulatory-notice`;
  const regulatoryNoticeMarkup = regulatoryNotice ? `
        <section class="lesson-regulatory-notice lesson-regulatory-notice--inline lesson-professional-roles__regulatory-note" aria-labelledby="${regulatoryNoticeId}" data-reveal>
          ${renderRegulatoryNoticePanel(regulatoryNotice, regulatoryNoticeId, true)}
        </section>` : '';
  const comparisonPrompt = block.comparisonPrompt && typeof block.comparisonPrompt === 'object' ? block.comparisonPrompt : null;
  const comparisonPromptId = `${headingId}-comparison-prompt`;
  const comparisonPromptMarkup = comparisonPrompt ? `
        <section class="lesson-comparison-prompt lesson-comparison-prompt--inline lesson-professional-roles__comparison-prompt" aria-labelledby="${comparisonPromptId}" data-reveal>
          ${renderComparisonPromptPanel(comparisonPrompt, comparisonPromptId, true)}
        </section>` : '';
  const poloNote = block.poloNote && typeof block.poloNote === 'object' ? block.poloNote : null;
  const poloNoteId = `${headingId}-polo-note`;
  const poloNoteMarkup = poloNote ? `
        <section class="lesson-knowledge-note lesson-knowledge-note--${knowledgeNoteVariant(poloNote)} lesson-knowledge-note--inline lesson-professional-roles__polo-note" aria-labelledby="${poloNoteId}" data-reveal>
          ${renderKnowledgeNotePanel(poloNote, poloNoteId, true)}
        </section>` : '';
  return `
    <section class="lesson-professional-roles" aria-labelledby="${headingId}">
      <div class="lesson-container">
        <header class="lesson-professional-roles__heading" data-reveal>
          <div class="lesson-professional-roles__identity">
            <span class="lesson-professional-roles__icon" aria-hidden="true">${lessonIcon('mediation')}</span>
            <div>
              <p class="lesson-eyebrow">${escapeHTML(block.eyebrow || 'Organização da equipe')}</p>
              <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
            </div>
          </div>
          <div class="lesson-professional-roles__intro">
            ${conceptNoteMarkup}
            <p>${escapeHTML(block.introduction)}</p>
          </div>
        </header>

        ${regulatoryNoticeMarkup}
        <div class="lesson-professional-roles__prose" data-reveal>
          ${paragraphs.map((paragraph, index) => `<p>${escapeHTML(paragraph)}</p>${renderInlineKnowledgeNotes(inlineNotes, moduleId, pageId, blockIndex, index)}`).join('')}
        </div>

        ${comparisonPromptMarkup}
        <div class="lesson-professional-roles__comparison" aria-labelledby="${comparisonId}" data-reveal>
          <header class="lesson-professional-roles__comparison-heading">
            <div>
              <p class="lesson-eyebrow">Quadro comparativo</p>
              <h4 id="${comparisonId}">${escapeHTML(block.comparisonHeading)}</h4>
            </div>
            <p>${escapeHTML(block.comparisonIntroduction)}</p>
          </header>
          <div class="lesson-role-comparison" role="table" aria-label="Comparação entre tutor e mediador pedagógico">
            <div class="lesson-role-comparison__row lesson-role-comparison__row--header" role="row">
              <span role="columnheader">Critério</span>
              ${roles.map((role) => `<strong role="columnheader">${escapeHTML(role.title)}</strong>`).join('')}
            </div>
            ${criteria.map((criterion, criterionIndex) => `
              <div class="lesson-role-comparison__row" role="row">
                <h5 role="rowheader"><span aria-hidden="true">${padId(criterionIndex + 1)}</span>${escapeHTML(criterion.label)}</h5>
                ${roles.map((role, roleIndex) => `
                  <div role="cell" data-role-label="${escapeHTML(role.title)}">
                    <span class="lesson-role-comparison__mobile-label">${escapeHTML(role.title)}</span>
                    <p>${escapeHTML(criterion.values?.[roleIndex] || '')}</p>
                  </div>
                `).join('')}
              </div>
            `).join('')}
          </div>
        </div>

        <aside class="lesson-professional-roles__polo" aria-labelledby="${poloId}" data-reveal>
          <div class="lesson-professional-roles__polo-heading">
            <span class="lesson-professional-roles__polo-icon" aria-hidden="true">${lessonIcon('spatial')}</span>
            <div>
              <p class="lesson-eyebrow">Unidade descentralizada</p>
              <h4 id="${poloId}">${escapeHTML(block.poloHeading)}</h4>
            </div>
          </div>
          <p>${escapeHTML(block.poloText)}</p>
        </aside>
        ${poloNoteMarkup}
      </div>
    </section>
  `;
}

function renderReferencesBlock(block, moduleId, pageId, blockIndex) {
  const headingId = `references-${moduleId}-${pageId}-${blockIndex}`;
  const groups = Array.isArray(block.groups) ? block.groups : [];
  const showCount = block.showCount !== false;
  const referenceCount = groups.reduce((total, group) => total + (Array.isArray(group.items) ? group.items.length : 0), 0);
  let referenceIndex = 0;
  const groupsMarkup = groups.map((group, groupIndex) => {
    const groupId = `${headingId}-${group.id || groupIndex}`;
    const items = Array.isArray(group.items) ? group.items : [];
    return `
      <section class="lesson-reference-group" aria-labelledby="${groupId}" data-reveal>
        <header class="lesson-reference-group__heading">
          <span aria-hidden="true">${padId(groupIndex + 1)}</span>
          <h4 id="${groupId}">${escapeHTML(group.label)}</h4>
        </header>
        <ol class="lesson-reference-group__list">
          ${items.map((item) => {
            referenceIndex += 1;
            const href = safeExternalUrl(item.href);
            return `
              <li>
                <span class="lesson-reference-group__index" aria-hidden="true">${padId(referenceIndex)}</span>
                <div>
                  <p class="lesson-reference-group__type">${escapeHTML(item.type)}</p>
                  <p class="lesson-reference-group__citation">${escapeHTML(item.text)}</p>
                  ${href ? `<a class="lesson-reference-group__link" href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer">${escapeHTML(item.linkLabel || 'Acessar documento')} ${icon('arrowUpRight')}</a>` : ''}
                </div>
              </li>
            `;
          }).join('')}
        </ol>
      </section>
    `;
  }).join('');

  return `
    <section class="lesson-references" aria-labelledby="${headingId}">
      <div class="lesson-container">
        <header class="lesson-references__heading" data-reveal>
          <div>
            <p class="lesson-eyebrow">${escapeHTML(block.eyebrow || 'Base documental')}</p>
            <h3 id="${headingId}">${escapeHTML(block.heading)}</h3>
            <span class="lesson-accent-line" aria-hidden="true"></span>
          </div>
          <div class="lesson-references__intro${showCount ? '' : ' lesson-references__intro--without-count'}">
            ${showCount ? `<p class="lesson-references__count" aria-hidden="true">${padId(referenceCount)}</p>` : ''}
            <p>${escapeHTML(block.introduction)}</p>
          </div>
        </header>
        <div class="lesson-references__groups">
          ${groupsMarkup}
        </div>
      </div>
    </section>
  `;
}

export function renderContentBlock(block, moduleId, pageId, blockIndex = 0) {
  if (learningResourceTypes.has(block.type)) return renderLearningResource(block, moduleId, pageId, blockIndex);
  if (block.type === 'video') {
    const media = renderVideoBlock(block);
    if (block.layout === 'section') {
      return `<div class="lesson-video-section"><div class="lesson-container">${media}</div></div>`;
    }
    return media;
  }
  if (block.type === 'contentImage') return renderContentImageBlock(block);
  if (block.type === 'imagePlaceholder') return renderImagePlaceholderBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'assessmentPlaceholder') return renderAssessmentPlaceholderBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'resourceLinks') return renderResourceLinksBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'narrative') return renderNarrativeBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'regulatoryNotice') return renderRegulatoryNoticeBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'attentionNotice') return renderAttentionNoticeBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'accordionGroup') return renderAccordionGroup(block, moduleId, pageId, blockIndex);
  if (block.type === 'scenario') return renderScenarioBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'stickyStack') return renderStickyStackBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'ebookReading') return renderEbookReadingBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'conceptIntro') return renderConceptIntroBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'knowledgeNote') return renderKnowledgeNoteBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'dataFocus') return renderDataFocusBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'splitNarrative') return renderSplitNarrativeBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'verticalTimeline') return renderVerticalTimelineBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'horizontalAccordion') return renderHorizontalAccordionBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'trueFalse') return renderTrueFalseBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'regulationContext') return renderRegulationContextBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'regulationComparison') return renderRegulationComparisonBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'offerFormats') return renderOfferFormatsBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'courseRestrictions') return renderCourseRestrictionsBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'roleComparison') return renderRoleComparisonBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'multipleChoice') return renderMultipleChoiceBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'summary') return renderSummaryBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'caseStudy') return renderCaseStudyBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'questionPrompts') return renderQuestionPromptsBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'chapterDivider') return renderChapterDividerBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'activityComparison') return renderActivityComparisonBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'mediatedActivityFocus') return renderMediatedActivityFocusBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'professionalRoles') return renderProfessionalRolesBlock(block, moduleId, pageId, blockIndex);
  if (block.type === 'references') return renderReferencesBlock(block, moduleId, pageId, blockIndex);
  return '';
}

