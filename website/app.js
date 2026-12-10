const tabs = [...document.querySelectorAll('[data-preview]')];
const names = { day: 'Home', projects: 'Projects', graph: 'Graph' };

function selectPreview(tab, focus = false) {
  for (const item of tabs) {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  }
  const view = tab.dataset.preview;
  document.getElementById('preview-breadcrumb').textContent = `Scope / ${names[view]}`;
  const sidebar = [...document.querySelectorAll('.sidebar-items > span')];
  for (const item of sidebar) item.classList.remove('active');
  sidebar[view === 'day' ? 0 : view === 'projects' ? 1 : 7].classList.add('active');
  if (focus) tab.focus();
}

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener('click', () => selectPreview(tab));
  tab.addEventListener('keydown', (event) => {
    const offsets = { ArrowRight: 1, ArrowLeft: -1 };
    let next;
    if (event.key in offsets) next = (index + offsets[event.key] + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      selectPreview(tabs[next], true);
    }
  });
}

// Generated at deployment so visitors never depend on GitHub API rate limits.
async function loadRelease() {
  try {
    const response = await fetch('release.json', { cache: 'no-cache' });
    if (!response.ok) return;
    const release = await response.json();
    const url = new URL(release.downloadUrl);
    if (url.protocol !== 'https:' || url.hostname !== 'github.com' || !url.pathname.startsWith('/neal-jpg/scope/releases/download/')) return;
    const notes = new URL(release.releaseUrl);
    if (notes.protocol !== 'https:' || notes.hostname !== 'github.com' || !notes.pathname.startsWith('/neal-jpg/scope/releases/')) return;
    document.getElementById('mac-download').href = url.href;
    document.getElementById('release-notes').href = notes.href;
    document.getElementById('release-description').textContent = `Version ${String(release.version).replace(/^v/, '')} · Apple silicon`;
    const format = url.pathname.toLowerCase().endsWith('.dmg') ? 'DMG' : 'ZIP';
    const size = Number.isFinite(release.size) && release.size > 0 ? ` · ${(release.size / 1_000_000).toFixed(1)} MB` : '';
    document.getElementById('release-size').textContent = `Apple silicon (M1 or later) · ${format} download${size}`;
  } catch {
    // The static latest-release link remains usable offline or if metadata fails.
  }
}
loadRelease();
