function scrollToTopArrow() {
  window.__villaScrollArrowLocked = true;
  window.scrollTo({ top: 0, behavior: 'auto' });
  window.clearTimeout(window.__villaScrollArrowUnlockTimer);
  window.__villaScrollArrowUnlockTimer = window.setTimeout(() => {
    window.__villaScrollArrowLocked = false;
  }, 1400);
}

function scrollToBottomArrow() {
  window.__villaScrollArrowLocked = true;
  window.scrollTo({
    top: document.documentElement.scrollHeight,
    behavior: 'auto'
  });
  window.clearTimeout(window.__villaScrollArrowUnlockTimer);
  window.__villaScrollArrowUnlockTimer = window.setTimeout(() => {
    window.__villaScrollArrowLocked = false;
  }, 1400);
}

function activateScrollArrow(element, action) {
  if (!element) return;

  element.addEventListener('click', action);
  element.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      action();
    }
  });
}

function initScrollArrows() {
  const topArrow = document.getElementById('scrolltotoparrow');
  const bottomArrow = document.getElementById('scrolltobottomarrow');

  activateScrollArrow(topArrow, scrollToTopArrow);
  activateScrollArrow(bottomArrow, scrollToBottomArrow);

  const updateArrowVisibility = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (topArrow) topArrow.classList.toggle('is-hidden', window.scrollY <= 4);
    if (bottomArrow) bottomArrow.classList.toggle('is-hidden', window.scrollY >= maxScroll - 4);
  };

  window.addEventListener('scroll', updateArrowVisibility, { passive: true });
  window.addEventListener('resize', updateArrowVisibility);
  updateArrowVisibility();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initScrollArrows, { once: true });
} else {
  initScrollArrows();
}

