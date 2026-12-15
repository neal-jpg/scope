const preview = document.getElementById('app-preview');
const frame = document.getElementById('scope-preview');
const viewTabs = [...document.querySelectorAll('[data-app-view]')];
let currentView = 'workspace';

function sizePreview() {
  preview.style.setProperty('--preview-scale', String(preview.clientWidth / 1200));
}
function selectView(view, focus = false) {
  currentView = view;
  for (const tab of viewTabs) {
    const selected = tab.dataset.appView === view;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    if (selected) {
      preview.setAttribute('aria-labelledby', tab.id);
      if (focus) tab.focus();
    }
  }
  preview.classList.toggle('is-portal', view === 'portal');
  const source = view === 'portal' ? 'demo/?portal=tasks&showcase=portal' : 'demo/?showcase=workspace';
  if (frame.getAttribute('src') !== source) frame.setAttribute('src', source);
  frame.title = view === 'portal' ? 'Interactive Scope task timer Portal' : 'Interactive Scope sample workspace';
  sizePreview();
}
for (const [index, tab] of viewTabs.entries()) {
  tab.addEventListener('click', () => selectView(tab.dataset.appView));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') next = 1 - index;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = viewTabs.length - 1;
    if (next !== undefined) { event.preventDefault(); selectView(viewTabs[next].dataset.appView, true); }
  });
}
document.querySelector('[data-show-portal]').addEventListener('click', () => {
  selectView('portal', true);
  document.getElementById('live-demo').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
});
new ResizeObserver(sizePreview).observe(preview);
selectView(matchMedia('(max-width: 760px)').matches ? 'portal' : currentView);
