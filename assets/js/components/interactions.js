import {readModuleSidebarPreference, writeModuleSidebarPreference} from '../core/store.js';
import {initLearningResources} from './learning-resources.js';

function visibleCards() {
  if (window.innerWidth <= 900) return 1;
  if (window.innerWidth <= 980) return 2;
  return 3;
}


function initCarousel() {
  const carousel = document.querySelector('[data-carousel]');
  if (!carousel) return () => {};

  const track = carousel.querySelector('[data-track]');
  const viewport = carousel.querySelector('.carousel-viewport');
  const cards = [...track.children];
  const prev = carousel.querySelector('[data-prev]');
  const next = carousel.querySelector('[data-next]');
  const status = carousel.querySelector('[data-status]');
  const dotsWrap = carousel.closest('.modules-section').querySelector('[data-dots]');
  const controller = new AbortController();
  const { signal } = controller;
  let index = 0;
  let dragState = null;
  let resizeTimer;
  let snapFrame;
  let suppressClick = false;
  let suppressClickTimer;

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const maxIndex = () => Math.max(0, cards.length - visibleCards());
  const cardStep = () => {
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    return (cards[0]?.getBoundingClientRect().width || 0) + gap;
  };
  const setTrackPosition = (x) => { track.style.transform = `translate3d(${x}px,0,0)`; };
  const currentTrackPosition = () => {
    const transform = getComputedStyle(track).transform;
    if (!transform || transform === 'none') return 0;
    try {
      return new DOMMatrixReadOnly(transform).m41;
    } catch {
      return -index * cardStep();
    }
  };
  const renderDots = () => {
    const total = maxIndex() + 1;
    const focusedDot = document.activeElement?.closest?.('[data-dot]');
    const focusedDotIndex = focusedDot && dotsWrap.contains(focusedDot)
      ? Number(focusedDot.dataset.dot)
      : null;
    const existingDots = [...dotsWrap.querySelectorAll('[data-dot]')];
    if (existingDots.length === total) return;
    dotsWrap.innerHTML = Array.from({ length: total }, (_, dotIndex) =>
      `<button class="carousel-dot" type="button" aria-label="Ir para posição ${dotIndex + 1}" data-dot="${dotIndex}" aria-current="${dotIndex === index ? 'true' : 'false'}"></button>`
    ).join('');
    if (focusedDotIndex !== null) {
      const safeDotIndex = clamp(focusedDotIndex, 0, total - 1);
      dotsWrap.querySelector(`[data-dot="${safeDotIndex}"]`)?.focus({ preventScroll: true });
    }
  };
  const updateCardAccessibility = () => {
    const visibleCount = visibleCards();
    cards.forEach((card, cardIndex) => {
      const isVisible = cardIndex >= index && cardIndex < index + visibleCount;
      card.tabIndex = isVisible ? 0 : -1;
      card.setAttribute('aria-hidden', isVisible ? 'false' : 'true');
    });
  };
  const update = () => {
    const focusedCardIndex = cards.findIndex((card) => card === document.activeElement || card.contains(document.activeElement));
    const visibleCount = visibleCards();
    if (focusedCardIndex >= 0) {
      if (focusedCardIndex < index) index = focusedCardIndex;
      if (focusedCardIndex >= index + visibleCount) index = focusedCardIndex - visibleCount + 1;
    }
    index = clamp(index, 0, maxIndex());
    setTrackPosition(-index * cardStep());
    prev.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index >= maxIndex()));
    status.textContent = `Exibindo módulos ${index + 1} a ${Math.min(cards.length, index + visibleCards())} de ${cards.length}.`;
    dotsWrap.querySelectorAll('[data-dot]').forEach((dot, dotIndex) => dot.setAttribute('aria-current', dotIndex === index ? 'true' : 'false'));
    updateCardAccessibility();
  };
  const clearClickSuppression = () => {
    suppressClick = false;
    clearTimeout(suppressClickTimer);
  };
  const suppressNextPointerClick = () => {
    suppressClick = true;
    clearTimeout(suppressClickTimer);
    suppressClickTimer = setTimeout(clearClickSuppression, 500);
  };
  const positionWithEdgeResistance = (x, step = cardStep()) => {
    const min = -maxIndex() * step;
    if (x > 0) return x * .18;
    if (x < min) return min + (x - min) * .18;
    return x;
  };
  const finishDrag = (event, cancelled = false) => {
    if (!dragState || (event.pointerId != null && event.pointerId !== dragState.pointerId)) return;
    const state = dragState;
    dragState = null;
    if (viewport.hasPointerCapture?.(state.pointerId)) viewport.releasePointerCapture(state.pointerId);
    viewport.classList.remove('is-dragging');
    if (!state.isDragging) return;

    if (!cancelled) {
      const endX = Number.isFinite(event.clientX) ? event.clientX : state.lastX;
      const deltaX = endX - state.startX;
      const currentX = positionWithEdgeResistance(state.baseX + deltaX, state.step);
      const elapsed = Math.max(event.timeStamp - state.startTime, 1);
      const velocityX = Math.abs(deltaX / elapsed);
      const moveThreshold = Math.min(72, state.step * .2);
      let targetIndex = Math.round(-currentX / state.step);
      if (targetIndex === state.startIndex && (Math.abs(deltaX) >= moveThreshold || (Math.abs(deltaX) >= 12 && velocityX >= .45))) {
        targetIndex += deltaX < 0 ? 1 : -1;
      }
      index = clamp(targetIndex, 0, maxIndex());
      suppressNextPointerClick();
    }
    cancelAnimationFrame(snapFrame);
    snapFrame = requestAnimationFrame(() => {
      snapFrame = null;
      update();
    });
  };

  prev.addEventListener('click', () => {
    if (prev.getAttribute('aria-disabled') === 'true') return;
    index = Math.max(0, index - 1);
    update();
  }, { signal });
  next.addEventListener('click', () => {
    if (next.getAttribute('aria-disabled') === 'true') return;
    index = Math.min(maxIndex(), index + 1);
    update();
  }, { signal });
  dotsWrap.addEventListener('click', (event) => {
    const dot = event.target.closest('[data-dot]');
    if (!dot) return;
    index = Number(dot.dataset.dot);
    update();
  }, { signal });
  carousel.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (!event.target.closest('.carousel-btn, .carousel-dot')) return;
    event.preventDefault();
    if (event.key === 'ArrowLeft') prev.click();
    if (event.key === 'ArrowRight') next.click();
  }, { signal });
  viewport.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0) || maxIndex() === 0) return;
    clearClickSuppression();
    const step = cardStep();
    const baseX = currentTrackPosition();
    dragState = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startTime: event.timeStamp,
      lastX: event.clientX,
      baseX,
      step,
      startIndex: clamp(Math.round(-baseX / step), 0, maxIndex()),
      isDragging: false
    };
  }, { signal });
  viewport.addEventListener('pointermove', (event) => {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    const deltaX = event.clientX - dragState.startX;
    const deltaY = event.clientY - dragState.startY;
    if (!dragState.isDragging) {
      if (Math.abs(deltaX) < 8 && Math.abs(deltaY) < 8) return;
      if (Math.abs(deltaY) >= Math.abs(deltaX)) {
        dragState = null;
        return;
      }
      dragState.isDragging = true;
      viewport.classList.add('is-dragging');
      setTrackPosition(dragState.baseX);
      viewport.setPointerCapture?.(event.pointerId);
    }
    if (event.cancelable) event.preventDefault();
    dragState.lastX = event.clientX;
    setTrackPosition(positionWithEdgeResistance(dragState.baseX + deltaX, dragState.step));
  }, { signal });
  viewport.addEventListener('pointerup', (event) => finishDrag(event), { signal });
  viewport.addEventListener('pointercancel', (event) => finishDrag(event, true), { signal });
  viewport.addEventListener('lostpointercapture', (event) => {
    if (event.target === viewport) finishDrag(event, true);
  }, { signal });
  viewport.addEventListener('dragstart', (event) => event.preventDefault(), { signal });
  viewport.addEventListener('click', (event) => {
    if (!suppressClick || event.detail === 0) return;
    event.preventDefault();
    event.stopPropagation();
    clearClickSuppression();
  }, { capture: true, signal });
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    if (dragState) finishDrag({ pointerId: dragState.pointerId }, true);
    resizeTimer = setTimeout(() => { renderDots(); update(); }, 100);
  }, { signal });
  window.addEventListener('blur', () => {
    if (dragState) finishDrag({ pointerId: dragState.pointerId }, true);
  }, { signal });

  renderDots();
  update();
  return () => {
    const activePointerId = dragState?.pointerId;
    dragState = null;
    if (activePointerId != null && viewport.hasPointerCapture?.(activePointerId)) viewport.releasePointerCapture(activePointerId);
    viewport.classList.remove('is-dragging');
    clearTimeout(resizeTimer);
    clearTimeout(suppressClickTimer);
    cancelAnimationFrame(snapFrame);
    controller.abort();
  };
}

export function showVisibleRevealsImmediately(items = [...document.querySelectorAll('[data-reveal]')]) {
  items.forEach((element) => {
    const rect = element.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      element.classList.add('is-visible', 'is-reveal-immediate');
    }
  });
}

function initReveal() {
  const items = [...document.querySelectorAll('[data-reveal]')];
  if (!items.length) return () => {};
  document.documentElement.classList.add('reveal-ready');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach((element) => element.classList.add('is-visible'));
    return () => {};
  }

  const observer = new IntersectionObserver((entries, io) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.16 });
  items
    .filter((element) => !element.classList.contains('is-reveal-immediate'))
    .forEach((element) => observer.observe(element));
  return () => observer.disconnect();
}

function initAccordions() {
  const detailsElements = [...document.querySelectorAll('.lesson-accordion__item')];
  if (!detailsElements.length) return () => {};
  const controller = new AbortController();
  detailsElements.forEach((details) => {
    const summary = details.querySelector('summary');
    const syncState = () => summary?.setAttribute('aria-expanded', String(details.open));
    syncState();
    details.addEventListener('toggle', syncState, { signal: controller.signal });
  });
  return () => controller.abort();
}

function initHorizontalAccordions() {
  const accordions = [...document.querySelectorAll('[data-horizontal-accordion]')];
  if (!accordions.length) return () => {};
  const controller = new AbortController();
  const { signal } = controller;

  accordions.forEach((accordion) => {
    const items = [...accordion.querySelectorAll('[data-horizontal-item]')];
    const triggers = items.map((item) => item.querySelector('.lesson-horizontal-accordion__trigger'));

    const activate = (targetIndex) => {
      items.forEach((item, index) => {
        const isActive = index === targetIndex;
        const trigger = triggers[index];
        const panel = item.querySelector('.lesson-horizontal-accordion__panel');
        item.classList.toggle('is-active', isActive);
        trigger?.setAttribute('aria-expanded', String(isActive));
        if (trigger) {
          const action = isActive ? 'Tópico aberto' : 'Exibir tópico';
          trigger.setAttribute('aria-label', `${action} ${index + 1}: ${trigger.dataset.topicTitle}`);
        }
        panel?.setAttribute('aria-hidden', String(!isActive));
      });
    };

    triggers.forEach((trigger, index) => {
      if (!trigger) return;
      trigger.addEventListener('click', () => activate(index), { signal });
      trigger.addEventListener('keydown', (event) => {
        const keyMoves = {
          ArrowRight: 1,
          ArrowDown: 1,
          ArrowLeft: -1,
          ArrowUp: -1
        };
        let targetIndex;
        if (event.key in keyMoves) targetIndex = (index + keyMoves[event.key] + triggers.length) % triggers.length;
        if (event.key === 'Home') targetIndex = 0;
        if (event.key === 'End') targetIndex = triggers.length - 1;
        if (targetIndex === undefined) return;
        event.preventDefault();
        triggers[targetIndex]?.focus();
      }, { signal });
    });

    const initialIndex = Math.max(0, triggers.findIndex((trigger) => trigger?.getAttribute('aria-expanded') === 'true'));
    activate(initialIndex);
  });

  return () => controller.abort();
}

function initTrueFalseActivities() {
  const forms = [...document.querySelectorAll('[data-true-false]')];
  if (!forms.length) return () => {};
  const controller = new AbortController();
  const { signal } = controller;

  forms.forEach((form) => {
    const inputs = [...form.querySelectorAll('.lesson-quick-check__input')];
    const feedback = form.querySelector('.lesson-quick-check__feedback');
    const result = form.querySelector('[data-feedback-result]');

    const showFeedback = (selectedInput) => {
      const isCorrect = selectedInput.value === form.dataset.correctAnswer;
      form.dataset.state = isCorrect ? 'correct' : 'incorrect';
      inputs.forEach((input) => {
        const option = input.closest('.lesson-quick-check__option');
        option?.classList.toggle('is-selected', input.checked);
        option?.classList.toggle('is-correct', input.checked && isCorrect);
        option?.classList.toggle('is-incorrect', input.checked && !isCorrect);
      });
      if (result) result.textContent = isCorrect ? 'Você acertou.' : 'Você errou.';
      if (feedback) feedback.hidden = false;
    };

    inputs.forEach((input) => {
      input.addEventListener('change', () => showFeedback(input), { signal });
    });
    form.addEventListener('submit', (event) => event.preventDefault(), { signal });
  });

  return () => controller.abort();
}

function initMultipleChoiceActivities() {
  const forms = [...document.querySelectorAll('[data-multiple-choice]')];
  if (!forms.length) return () => {};
  const controller = new AbortController();
  const { signal } = controller;

  forms.forEach((form) => {
    const inputs = [...form.querySelectorAll('.lesson-quick-check__input')];
    const feedback = form.querySelector('.lesson-quick-check__feedback');
    const result = form.querySelector('[data-feedback-result]');
    const explanation = form.querySelector('[data-feedback-explanation]');
    const feedbackLabel = form.querySelector('[data-feedback-label]');

    const showFeedback = (selectedInput) => {
      const isCorrect = selectedInput.value === form.dataset.correctAnswer;
      form.dataset.state = isCorrect ? 'correct' : 'incorrect';
      inputs.forEach((input) => {
        const option = input.closest('.lesson-quick-check__option');
        option?.classList.toggle('is-selected', input.checked);
        option?.classList.toggle('is-correct', input.checked && isCorrect);
        option?.classList.toggle('is-incorrect', input.checked && !isCorrect);
      });
      if (result) result.textContent = isCorrect ? 'Você acertou.' : 'Você errou.';
      if (explanation) {
        explanation.textContent = isCorrect
          ? form.dataset.correctFeedback
          : form.dataset.incorrectFeedback;
      }
      if (feedbackLabel) {
        feedbackLabel.textContent = isCorrect
          ? form.dataset.correctFeedbackLabel
          : form.dataset.incorrectFeedbackLabel;
      }
      if (feedback) feedback.hidden = false;
    };

    inputs.forEach((input) => {
      input.addEventListener('change', () => showFeedback(input), { signal });
    });
    form.addEventListener('submit', (event) => event.preventDefault(), { signal });
  });

  return () => controller.abort();
}

function initStickyStacks() {
  const stacks = [...document.querySelectorAll('[data-sticky-stack]')];
  if (!stacks.length) return () => {};

  const controller = new AbortController();
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = null;

  const update = () => {
    frame = null;
    const enhanced = !motionQuery.matches;
    stacks.forEach((stack) => {
      const cards = [...stack.querySelectorAll('[data-stack-card]')];
      stack.classList.toggle('is-enhanced', enhanced);
      cards.forEach((card, index) => {
        if (!enhanced) {
          card.classList.remove('is-entered', 'is-covered');
          return;
        }

        const rect = card.getBoundingClientRect();
        const stickyTop = Number.parseFloat(getComputedStyle(card).top) || 0;
        const nextCard = cards[index + 1];
        const nextTop = nextCard?.getBoundingClientRect().top;
        card.classList.toggle('is-entered', rect.top < window.innerHeight * .86 && rect.bottom > 0);
        card.classList.toggle('is-covered', Boolean(nextCard && nextTop <= stickyTop + 30));
      });
    });
  };

  const scheduleUpdate = () => {
    if (frame !== null) return;
    frame = requestAnimationFrame(update);
  };

  window.addEventListener('scroll', scheduleUpdate, { passive: true, signal: controller.signal });
  window.addEventListener('resize', scheduleUpdate, { signal: controller.signal });
  motionQuery.addEventListener?.('change', scheduleUpdate, { signal: controller.signal });
  scheduleUpdate();

  return () => {
    controller.abort();
    if (frame !== null) cancelAnimationFrame(frame);
  };
}

function initModuleSidebar() {
  const view = document.querySelector('[data-module-view]');
  const sidebar = view?.querySelector('[data-module-sidebar]');
  if (!view || !sidebar) return () => {};

  const openButton = view.querySelector('[data-sidebar-open]');
  const toggleButton = sidebar.querySelector('[data-sidebar-toggle]');
  const toggleText = sidebar.querySelector('[data-sidebar-toggle-text]');
  const closeButton = view.querySelector('[data-sidebar-close]');
  const collapsibleRegions = [...sidebar.querySelectorAll('[data-sidebar-collapsible]')];
  const mobileQuery = window.matchMedia('(max-width: 767px)');
  const controller = new AbortController();
  const { signal } = controller;

  const focusableSelector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(',');

  const focusablesInside = (container) => [...container.querySelectorAll(focusableSelector)]
    .filter((element) => !element.hidden && element.getAttribute('aria-hidden') !== 'true');

  const setTabDisabled = (element, disabled) => {
    if (disabled) {
      if (!Object.prototype.hasOwnProperty.call(element.dataset, 'sidebarPrevTabindex')) {
        element.dataset.sidebarPrevTabindex = element.getAttribute('tabindex') ?? 'none';
      }
      element.setAttribute('tabindex', '-1');
      return;
    }

    const previous = element.dataset.sidebarPrevTabindex;
    if (previous === undefined) return;
    if (previous === 'none') element.removeAttribute('tabindex');
    else element.setAttribute('tabindex', previous);
    delete element.dataset.sidebarPrevTabindex;
  };

  const setRegionsHidden = (hidden) => {
    collapsibleRegions.forEach((region) => region.setAttribute('aria-hidden', String(hidden)));
    collapsibleRegions.flatMap(focusablesInside).forEach((element) => setTabDisabled(element, hidden));
  };

  const setSidebarInert = (inert) => {
    sidebar.setAttribute('aria-hidden', String(inert));
    if ('inert' in sidebar) sidebar.inert = inert;
    focusablesInside(sidebar).forEach((element) => setTabDisabled(element, inert));
  };

  const setCollapsed = (collapsed, persist = true) => {
    view.classList.toggle('is-sidebar-collapsed', collapsed);
    toggleButton?.setAttribute('aria-expanded', String(!collapsed));
    toggleButton?.setAttribute('aria-label', collapsed ? 'Abrir menu lateral do modulo' : 'Recolher menu lateral do modulo');
    if (toggleText) toggleText.textContent = collapsed ? 'Abrir menu' : 'Recolher menu';
    setRegionsHidden(collapsed);
    if (persist) writeModuleSidebarPreference(collapsed);
  };

  const isMobileOpen = () => view.classList.contains('is-sidebar-mobile-open');

  const syncMobileState = () => {
    const open = isMobileOpen();
    sidebar.setAttribute('aria-hidden', String(!open));
    if ('inert' in sidebar) sidebar.inert = !open;
    openButton?.setAttribute('aria-expanded', String(open));
    toggleButton?.setAttribute('aria-expanded', String(open));
    toggleButton?.setAttribute('aria-label', 'Fechar menu do modulo');
    if (toggleText) toggleText.textContent = 'Fechar menu';
    focusablesInside(sidebar).forEach((element) => setTabDisabled(element, !open));
    document.documentElement.classList.toggle('is-module-nav-modal-open', open);
  };

  const syncLayoutMode = () => {
    if (mobileQuery.matches) {
      view.classList.remove('is-sidebar-collapsed');
      syncMobileState();
      return;
    }

    view.classList.remove('is-sidebar-mobile-open');
    document.documentElement.classList.remove('is-module-nav-modal-open');
    setSidebarInert(false);
    setCollapsed(readModuleSidebarPreference(), false);
    openButton?.setAttribute('aria-expanded', 'false');
  };

  const openMobile = () => {
    view.classList.add('is-sidebar-mobile-open');
    syncMobileState();
    requestAnimationFrame(() => toggleButton?.focus({ preventScroll: true }));
  };

  const closeMobile = (restoreFocus = false) => {
    view.classList.remove('is-sidebar-mobile-open');
    syncMobileState();
    if (restoreFocus) openButton?.focus({ preventScroll: true });
  };

  toggleButton?.addEventListener('click', () => {
    if (mobileQuery.matches) {
      closeMobile(true);
      return;
    }
    setCollapsed(!view.classList.contains('is-sidebar-collapsed'));
  }, { signal });

  openButton?.addEventListener('click', openMobile, { signal });
  closeButton?.addEventListener('click', () => closeMobile(true), { signal });

  sidebar.querySelectorAll('a[href]').forEach((link) => {
    link.addEventListener('click', () => {
      if (mobileQuery.matches) closeMobile(false);
    }, { signal });
  });

  document.addEventListener('keydown', (event) => {
    if (!mobileQuery.matches || !isMobileOpen()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMobile(true);
      return;
    }
    if (event.key !== 'Tab') return;

    const drawerFocusables = focusablesInside(sidebar);
    if (!drawerFocusables.length) return;
    const first = drawerFocusables[0];
    const last = drawerFocusables[drawerFocusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }, { signal });

  mobileQuery.addEventListener?.('change', syncLayoutMode, { signal });
  syncLayoutMode();

  return () => {
    controller.abort();
    document.documentElement.classList.remove('is-module-nav-modal-open');
    if ('inert' in sidebar) sidebar.inert = false;
  };
}

function initGuideNavigation() {
  const guide = document.querySelector('[data-course-guide]');
  if (!guide) return () => {};

  const controller = new AbortController();
  guide.querySelectorAll('[data-guide-target]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const target = document.getElementById(link.dataset.guideTarget);
      if (!target) return;

      target.open = true;
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.querySelector('summary')?.focus({ preventScroll: true });
    }, { signal: controller.signal });
  });

  return () => controller.abort();
}

function initNewTabLinks() {
  const links = document.querySelectorAll('[data-open-new-tab]');
  if (!links.length) return () => {};

  const controller = new AbortController();
  links.forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      const newTab = window.open(link.href, '_blank', 'noopener,noreferrer');
      if (newTab) newTab.opener = null;
    }, { signal: controller.signal });
  });

  return () => controller.abort();
}


export function initInteractions() {
  const cleanup = [initCarousel(), initReveal(), initAccordions(), initStickyStacks(), initHorizontalAccordions(), initTrueFalseActivities(), initMultipleChoiceActivities(), initModuleSidebar(), initGuideNavigation(), initNewTabLinks(), initLearningResources()];
  return () => cleanup.forEach(destroy => destroy());
}
