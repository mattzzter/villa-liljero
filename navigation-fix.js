/* Fixes hash changes caused by legacy anchor and URL scripts. */
(() => {
  const pages = ['hem', 'kontakt', 'airbnb', 'blogg', 'galleri&läge'];
  function currentIndex() {
    const active = document.querySelector('#myLinks .nav-link.activeclass');
    const i = active ? pages.indexOf(active.id) : -1;
    if (i >= 0) return i;
    const saved = pages.indexOf(localStorage.getItem('villaLiljeroLastPage'));
    if (saved >= 0) return saved;
    const current = pages.indexOf(window.currentPage);
    return current >= 0 ? current : 0;
  }
  function setPageUrl(page) {
    // Hem is the root URL; each other page gets exactly one hash, e.g. #kontakt.
    const url = location.pathname + location.search + (page === 'hem' ? '' : `#${page}`);
    history.replaceState({ page }, '', url);
  }
  function go(index) {
    const page = pages[Math.max(0, Math.min(pages.length - 1, index))];
    if (typeof window.navigate !== 'function') return;
    window.navigate(page);
    window.currentPage = page;
    localStorage.setItem('villaLiljeroLastPage', page);
    setPageUrl(page);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }
  window.previousPage = () => go(currentIndex() - 1);
  window.nextPage = () => go(currentIndex() + 1);
  document.addEventListener('click', event => {
    const prev = event.target.closest('#previousPage');
    const next = event.target.closest('#nextPage');
    if (prev || next) {
      event.preventDefault(); event.stopImmediatePropagation();
      go(currentIndex() + (prev ? -1 : 1)); return;
    }
    const nav = event.target.closest('#myLinks .nav-link');
    if (nav) {
      event.preventDefault(); event.stopImmediatePropagation();
      const i = pages.indexOf(nav.id); if (i >= 0) go(i); return;
    }
    if (event.target.closest('a[href="#"]')) event.preventDefault();
  }, true);
  // Normalize the address to the currently selected page on initial load.
  const initialPage = pages[currentIndex()];
  if (initialPage) setPageUrl(initialPage);
})();
