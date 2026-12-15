import {escapeHTML, padId} from '../core/html.js';
import {safeConnectionUrl} from '../core/project-links.js';
import {connections} from '../../../course-connections.js';

export const learningResourceTypes = new Set(['sourceTable', 'sourceList', 'sourceQuote', 'sourceReferences', 'studyVideo', 'studyConversation', 'studyHints', 'studyMilestones', 'sourceQuiz', 'studyAnswer', 'studyChecklist', 'comicStory', 'finalAssessment']);
const characters = {
  marina: {name: 'MARINA', role: 'TUTORA', initial: 'M', color: '#d6004c'},
  helena: {name: 'PROF.ª HELENA', role: 'PROFESSORA REGENTE', initial: 'H', color: '#245575'},
  davi: {name: 'DAVI', role: 'COORDENADOR DE CURSO', initial: 'D', color: '#2e6549'}
};
const paragraphs = values => (values || []).map(value => `<p>${escapeHTML(value)}</p>`).join('');
const heading = (id, title, eyebrow = '') => `<header class="learning-heading">${eyebrow ? `<p class="lesson-eyebrow">${escapeHTML(eyebrow)}</p>` : ''}<h3 id="${id}">${escapeHTML(title)}</h3><span class="lesson-accent-line" aria-hidden="true"></span></header>`;
const section = (id, title, body, modifier = '', eyebrow = '') => `<section class="learning-section ${modifier}" aria-labelledby="${id}"><div class="lesson-container">${heading(id, title, eyebrow)}${body}</div></section>`;

function avatar(key) {
  const person = characters[key];
  return `<span class="learning-avatar learning-avatar--${key}" aria-hidden="true">${person.initial}</span>`;
}

function illustration(key) {
  const person = characters[key];
  const hair = key === 'helena' ? '#b6b8bb' : key === 'marina' ? '#48291f' : '#202222';
  return `<svg class="comic-person" viewBox="0 0 100 150" aria-hidden="true" focusable="false">
    <path d="M16 145v-45c0-19 68-19 68 0v45Z" fill="${person.color}"/>
    ${key === 'marina' ? `<path d="M23 47c-7 12-9 39 3 53 9 12 39 12 48-1 11-15 7-46 0-53Z" fill="${hair}"/>` : ''}
    <path d="M44 78h12v20H44Z" fill="#edb894"/>
    <ellipse cx="50" cy="55" rx="25" ry="29" fill="${key === 'helena' ? '#bb8064' : '#f0c6a4'}"/>
    <path d="M23 52a27 29 0 0 1 54 0Z" fill="${hair}"/>
    <circle cx="41" cy="57" r="2" fill="#262626"/><circle cx="59" cy="57" r="2" fill="#262626"/>
    ${key === 'helena' ? '<g fill="none" stroke="#262626" stroke-width="2"><circle cx="40" cy="57" r="7"/><circle cx="60" cy="57" r="7"/><path d="M47 57h6"/></g>' : ''}
    <path d="M42 70q8 7 16 0" fill="none" stroke="#853c2d" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}

function renderConversation(block, id) {
  return section(id, block.heading, `<div class="learning-chat" data-study-chat>
    <div class="learning-chat__top"><span aria-hidden="true">● ● ●</span><span>Equipe UAB/UFPE</span></div>
    <ol class="learning-chat__messages">${block.messages.map((message, index) => {
      const person = characters[message.character];
      return `<li class="learning-chat__message learning-chat__message--${message.character}" data-chat-message>
        ${avatar(message.character)}<div class="learning-chat__bubble"><p class="learning-chat__author">${person.name} · ${person.role}</p><p>${escapeHTML(message.text)}</p></div>
      </li>`;
    }).join('')}</ol>
    <div class="learning-controls" data-chat-controls hidden>
      <button class="learning-button" type="button" data-chat-start>Ler mensagem por mensagem</button>
      <button class="learning-button" type="button" data-chat-next hidden>Próxima mensagem</button>
      <button class="learning-button learning-button--quiet" type="button" data-chat-all hidden>Ver conversa completa</button>
      <span class="learning-status" data-chat-status aria-live="polite"></span>
    </div></div>`, 'learning-section--conversation', 'Entre a equipe');
}

function renderComic(block, id) {
  return section(id, block.heading, `<div class="learning-comic" data-study-comic>
    <div class="learning-controls" data-comic-controls hidden>
      <button class="learning-button" type="button" data-comic-mode>Uma cena por vez</button>
      <button class="learning-button learning-button--quiet" type="button" data-comic-prev hidden>← Cena anterior</button>
      <button class="learning-button" type="button" data-comic-next hidden>Próxima cena →</button>
      <span class="learning-status" data-comic-status aria-live="polite">6 cenas · leitura completa</span>
    </div>
    <ol class="learning-comic__grid">${block.panels.map((panel, index) => `<li class="learning-comic__panel" data-comic-panel>
      <article aria-label="Cena ${index + 1}: ${escapeHTML(panel.caption)}">
        <p class="learning-comic__number">Cena ${padId(index + 1)}</p>
        <div class="learning-comic__dialogue">${panel.messages.map(message => `<div class="learning-comic__speech learning-comic__speech--${message.character}"><p class="learning-comic__speaker">${characters[message.character].name}</p><p>${escapeHTML(message.text)}</p></div>`).join('')}</div>
        ${panel.sign ? `<div class="learning-comic__sign">${panel.sign.map(line => `<p>${escapeHTML(line)}</p>`).join('')}</div>` : ''}
        <div class="learning-comic__cast">${panel.characters.map(key => illustration(key)).join('')}</div>
        <p class="learning-comic__caption">${escapeHTML(panel.caption)}</p>
      </article></li>`).join('')}</ol>
    <p class="learning-footnote">${escapeHTML(block.attribution)}</p>
    <details class="learning-disclosure"><summary>Ampliar a HQ</summary><p>Abra a imagem para ampliar todos os detalhes.</p><a href="${escapeHTML(block.originalImage)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHTML(block.originalImage)}" alt="${escapeHTML(block.originalAlt)}" loading="lazy" width="1800" height="2720" /></a></details>
  </div>`, 'learning-section--comic', block.eyebrow);
}

export function renderFinalAssessment(block, id, config = connections) {
  const url = safeConnectionUrl(config['avaliacao-final']);
  const action = url
    ? `<a class="learning-assessment__action" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer" data-assessment-link>Acessar a avaliação <span aria-hidden="true">↗</span><span class="sr-only"> (abre em nova aba)</span></a>`
    : `<button class="learning-assessment__action" type="button" disabled aria-describedby="${id}-status" data-assessment-link>Acessar a avaliação <span aria-hidden="true">↗</span></button><p class="learning-assessment__status" id="${id}-status">A avaliação ainda não está disponível.</p>`;
  return section(id, block.heading, `<div class="learning-assessment"><div class="learning-assessment__copy">${paragraphs(block.paragraphs)}</div><div class="learning-assessment__actions">${action}</div></div>`, 'learning-section--assessment', 'Etapa final');
}

export function renderLearningResource(block, moduleId, pageId, blockIndex) {
  const id = `resource-${moduleId}-${pageId}-${blockIndex}`;
  switch (block.type) {
    case 'studyConversation': return renderConversation(block, id);
    case 'comicStory': return renderComic(block, id);
    case 'finalAssessment': return renderFinalAssessment(block, id);
    case 'sourceList': return section(id, block.heading, `<ul class="learning-list${block.layout === 'cards' ? ' learning-list--cards' : ''}">${block.items.map((item, index) => `<li><span class="learning-list__index" aria-hidden="true">${padId(index + 1)}</span><p>${escapeHTML(item)}</p></li>`).join('')}</ul>`);
    case 'sourceTable': return section(id, block.heading, `<p class="learning-table__hint">Deslize o quadro para comparar todas as colunas.</p><div class="learning-table-wrap" role="region" aria-labelledby="${id}" tabindex="0"><table class="learning-table${block.variant === 'timeline' ? ' learning-table--timeline' : block.variant === 'comparison' ? ' learning-table--comparison' : ''}">
      <thead><tr>${block.headers.map(value => `<th scope="col">${escapeHTML(value)}</th>`).join('')}</tr></thead>
      <tbody>${block.rows.map((row, index) => `<tr>${row.map((value, cell) => cell === 0 ? `<th scope="row">${escapeHTML(value)}</th>` : `<td>${block.bars && cell === 1 ? `<span class="learning-table__bar" style="--bar-width:${block.bars[index] / Math.max(...block.bars) * 100}%" aria-hidden="true"></span>` : ''}<span>${escapeHTML(value)}</span></td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>${block.caption ? `<p class="learning-footnote">${escapeHTML(block.caption)}</p>` : ''}`, 'learning-section--table');
    case 'sourceQuote': return `<div class="lesson-container"><blockquote class="learning-quote">${paragraphs(block.paragraphs)}<cite>${escapeHTML(block.citation)}</cite></blockquote></div>`;
    case 'sourceReferences': return section(id, block.heading, `<ol class="learning-references">${block.items.map(item => typeof item === 'string' ? `<li>${escapeHTML(item)}</li>` : `<li><a href="${escapeHTML(item.href)}" target="_blank" rel="noopener noreferrer">${escapeHTML(item.label)}</a></li>`).join('')}</ol>`);
    case 'studyVideo': return section(id, block.title, `<p class="learning-video__byline">${escapeHTML(block.byline)}</p><figure class="lesson-media"><div class="lesson-media__frame"><iframe src="${escapeHTML(block.embedUrl)}" title="${escapeHTML(block.title)}" loading="lazy" scrolling="no" frameborder="0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div></figure>${block.description ? `<p class="learning-video__description">${escapeHTML(block.description)}</p>` : ''}<a class="learning-video__external" href="${escapeHTML(block.sourceUrl)}" target="_blank" rel="noopener noreferrer">Abrir vídeo em nova aba <span aria-hidden="true">↗</span></a>`, 'learning-section--video', block.eyebrow);
    case 'studyHints': return section(id, block.heading, `<div class="learning-hints">${block.items.map(item => `<article><h4>${escapeHTML(item.question)}</h4><details class="learning-disclosure"><summary>Ver dica</summary><p>${escapeHTML(item.hint)}</p></details></article>`).join('')}</div>`);
    case 'studyMilestones': return section(id, block.heading, `<ol class="learning-milestones">${block.items.map(item => `<li><h4>${escapeHTML(item.title)}</h4>${paragraphs(item.paragraphs)}</li>`).join('')}</ol>`);
    case 'sourceQuiz': return section(id, block.heading, `<form class="learning-quiz" data-source-quiz data-correct-answer="${block.answer}"><fieldset><legend>${escapeHTML(block.question)}</legend><div class="learning-quiz__options">${block.options.map((option, index) => `<label><input type="radio" name="${id}" value="${index}" /><span>${escapeHTML(option)}</span></label>`).join('')}</div></fieldset><p class="learning-quiz__result" data-source-quiz-result aria-live="polite"></p><details class="learning-disclosure" data-source-quiz-feedback><summary>Ver resposta e feedback</summary>${paragraphs(block.feedback)}${block.extraFeedback ? `<p>${escapeHTML(block.extraFeedback)}</p>` : ''}</details></form>`, 'learning-section--quiz');
    case 'studyAnswer': return section(id, block.heading, `<div class="learning-quiz"><p><strong>${escapeHTML(block.question)}</strong></p><details class="learning-disclosure" data-study-answer><summary>Ver resposta e feedback</summary>${paragraphs(block.feedback)}</details></div>`, 'learning-section--quiz');
    case 'studyChecklist': return section(id, block.heading, `<div class="learning-checklist" data-study-checklist><p class="learning-status" data-checklist-status aria-live="polite">0 de ${block.items.length} itens conferidos</p><ol>${block.items.map(item => `<li><label><input type="checkbox" /><span><strong>${escapeHTML(item.title)}</strong><span>${escapeHTML(item.text)}</span></span></label></li>`).join('')}</ol></div>`);
    default: return '';
  }
}

export function initLearningResources(root = document) {
  const controller = new AbortController();
  const options = {signal: controller.signal};
  for (const chat of root.querySelectorAll('[data-study-chat]')) {
    const messages = [...chat.querySelectorAll('[data-chat-message]')];
    const start = chat.querySelector('[data-chat-start]');
    const next = chat.querySelector('[data-chat-next]');
    const all = chat.querySelector('[data-chat-all]');
    const status = chat.querySelector('[data-chat-status]');
    let visible = messages.length;
    const update = () => {
      messages.forEach((message, index) => {message.hidden = index >= visible;});
      status.textContent = `${visible} de ${messages.length} mensagens`;
      next.hidden = visible === messages.length;
      all.hidden = visible === messages.length;
      start.hidden = visible !== messages.length;
    };
    chat.querySelector('[data-chat-controls]').hidden = false;
    start.addEventListener('click', () => {visible = 1; update(); next.focus();}, options);
    next.addEventListener('click', () => {visible = Math.min(visible + 1, messages.length); update(); if (next.hidden) start.focus();}, options);
    all.addEventListener('click', () => {visible = messages.length; update(); start.focus();}, options);
  }
  for (const comic of root.querySelectorAll('[data-study-comic]')) {
    const panels = [...comic.querySelectorAll('[data-comic-panel]')];
    const toggle = comic.querySelector('[data-comic-mode]');
    const prev = comic.querySelector('[data-comic-prev]');
    const next = comic.querySelector('[data-comic-next]');
    const status = comic.querySelector('[data-comic-status]');
    let scene = 0;
    let single = false;
    const update = () => {
      comic.classList.toggle('is-single-scene', single);
      panels.forEach((panel, index) => {panel.hidden = single && index !== scene;});
      toggle.textContent = single ? 'Ver todas as cenas' : 'Uma cena por vez';
      toggle.setAttribute('aria-pressed', String(single));
      prev.hidden = next.hidden = !single;
      prev.disabled = scene === 0;
      next.disabled = scene === panels.length - 1;
      status.textContent = single ? `Cena ${scene + 1} de ${panels.length}` : `${panels.length} cenas · leitura completa`;
    };
    comic.querySelector('[data-comic-controls]').hidden = false;
    toggle.addEventListener('click', () => {single = !single; update();}, options);
    prev.addEventListener('click', () => {scene = Math.max(0, scene - 1); update(); if (prev.disabled) toggle.focus();}, options);
    next.addEventListener('click', () => {scene = Math.min(panels.length - 1, scene + 1); update(); if (next.disabled) toggle.focus();}, options);
    update();
  }
  for (const quiz of root.querySelectorAll('[data-source-quiz]')) {
    quiz.addEventListener('submit', event => event.preventDefault(), options);
    quiz.addEventListener('change', event => {
      if (!event.target.matches('input[type=radio]')) return;
      const correct = event.target.value === quiz.dataset.correctAnswer;
      quiz.dataset.state = correct ? 'correct' : 'incorrect';
      quiz.querySelector('[data-source-quiz-result]').textContent = correct ? 'Você acertou. Confira a explicação.' : 'Reveja sua resposta com a explicação abaixo.';
      quiz.querySelector('[data-source-quiz-feedback]').open = true;
    }, options);
  }
  for (const checklist of root.querySelectorAll('[data-study-checklist]')) {
    checklist.addEventListener('change', () => {
      const inputs = [...checklist.querySelectorAll('input[type=checkbox]')];
      checklist.querySelector('[data-checklist-status]').textContent = `${inputs.filter(input => input.checked).length} de ${inputs.length} itens conferidos`;
    }, options);
  }
  return () => controller.abort();
}
