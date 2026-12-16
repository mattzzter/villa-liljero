(() => {
  const KEY = 'villaLiljeroTheme';
  function applyTheme(theme) {
    const mode = theme === 'dark' ? 'dark' : 'light';
    document.body.setAttribute('data-theme', mode);
    const button = document.getElementById('themeToggle');
    if (button) {
      button.textContent = mode === 'dark' ? '☀️ Light mode' : '🌙 Dark mode';
      button.setAttribute('aria-label', mode === 'dark' ? 'Byt till ljust läge' : 'Byt till mörkt läge');
      button.setAttribute('aria-pressed', String(mode === 'dark'));
    }
    try { localStorage.setItem(KEY, mode); } catch (e) {}
  }
  function init() {
    const button = document.getElementById('themeToggle');
    if (!button) return;
    // Move button to the end of body so page wrappers cannot cover it.
    document.body.appendChild(button);
    button.addEventListener('click', () => {
      const current = document.body.getAttribute('data-theme') || 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
    let saved = 'light';
    try { saved = localStorage.getItem(KEY) || 'light'; } catch (e) {}
    applyTheme(saved);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
