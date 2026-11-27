'use strict';

const panels = [...document.querySelectorAll('[data-panel]')];
const chapterLinks = [...document.querySelectorAll('[data-chapter]')];
const main = document.getElementById('main');
const oldRoutes = {'pavilion-moodboard': 'pavilion', study: 'pavilion', exchange: 'two-roses', connections: 'two-roses', sketches: 'two-roses', materials: 'images', archive: 'images'};

function routeToChapter(scroll) {
  const hash = location.hash.slice(1);
  if (hash === 'hub' || new URLSearchParams(location.search).get('view') === 'hub') {
    location.replace(new URL('guide.html', location.href).href);
    return;
  }
  const pavilionViews = {
    'pavilion-plan': 'plan', 'pavilion-3d': '3d',
    'pavilion-entrance': 'entrance', 'pavilion-immersive': 'immersive',
    'pavilion-workstation': 'workstation', 'pavilion-screens': 'screens',
    'pavilion-projection': 'screens'
  };
  const view = pavilionViews[hash];
  const detailId = view ? 'pavilion-3d' : hash === 'rose-touch-film' ? hash : null;
  const detail = detailId ? document.getElementById(detailId) : null;
  const id = detail?.closest('[data-panel]').id || oldRoutes[hash] || hash;
  const active = panels.find(panel => panel.id === id) || panels[0];
  for (const panel of panels) {
    panel.hidden = panel !== active;
    if (panel.hidden) panel.querySelectorAll('video').forEach(video => video.pause());
  }
  for (const link of chapterLinks) {
    if (link.dataset.chapter === active.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (active.id === 'pavilion') {
    const viewer = active.querySelector('[data-pavilion-viewer]');
    viewer.dataset.routeView = view || '3d';
    viewer.dispatchEvent(new Event('pavilion:open-' + viewer.dataset.routeView));
  }
  const heading = active.querySelector('h1, h2');
  document.title = heading.textContent + ' — Minnie Park · Now or Never 2027';
  if (detail) {
    if (view==='screens' || view==='workstation') return;
    requestAnimationFrame(() => {
      if (location.hash.slice(1) === hash) detail.scrollIntoView({block: 'start'});
    });
    if (scroll) detail.focus({preventScroll: true});
  } else if (scroll) {
    window.scrollTo(0, 0);
    heading.tabIndex = -1;
    heading.focus({preventScroll: true});
  }
}

window.addEventListener('hashchange', () => routeToChapter(true));
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
routeToChapter(false);
