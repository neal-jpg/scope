(function () {
  const key = 'scope-site-theme-v1';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let preference = 'system';
  try { preference = localStorage.getItem(key) || 'system'; } catch { /* Session-only preference. */ }
  if (!['light', 'dark', 'system'].includes(preference)) preference = 'system';

  function apply(notify = true) {
    const theme = preference === 'system' ? (system.matches ? 'dark' : 'light') : preference;
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#141725' : '#f8f9fc');
    for (const button of document.querySelectorAll('[data-theme-toggle]')) {
      button.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
      button.setAttribute('aria-pressed', String(theme === 'dark'));
      button.title = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;
    }
    if (notify) window.dispatchEvent(new CustomEvent('scope-site-theme-change', { detail: theme }));
  }

  window.scopeTheme = {
    get value() { return document.documentElement.dataset.theme; },
    set(value) {
      if (!['light', 'dark', 'system'].includes(value)) return;
      preference = value;
      try { localStorage.setItem(key, value); } catch { /* Still works in this tab. */ }
      apply();
    },
    toggle() { this.set(this.value === 'dark' ? 'light' : 'dark'); },
  };
  apply(false);
  document.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('[data-theme-toggle]')) window.scopeTheme.toggle();
  });
  document.addEventListener('DOMContentLoaded', () => apply(false));
  system.addEventListener('change', () => { if (preference === 'system') apply(); });
  window.addEventListener('storage', (event) => {
    if (event.key !== key) return;
    preference = ['light', 'dark'].includes(event.newValue) ? event.newValue : 'system';
    apply();
  });
})();
