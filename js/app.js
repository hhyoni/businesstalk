import { createStore } from './storage.js';
import { createSpeaker } from './tts.js';
import { searchSituations } from './search.js';
import {
  renderHome, renderSituationList, renderResultList, renderPractice,
} from './render.js';

const appEl = document.getElementById('app');
const toastEl = document.getElementById('toast');

let content = { categories: [], situations: [] };
let store;
let speaker;
let currentSituation = null;

function toast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  setTimeout(() => { toastEl.hidden = true; }, 1800);
}

function byId(list, id) {
  return list.find((item) => item.id === id) || null;
}

function parseQuery(hash) {
  const i = hash.indexOf('?');
  if (i === -1) return '';
  return new URLSearchParams(hash.slice(i + 1)).get('q') || '';
}

function render() {
  const hash = location.hash || '#/';
  currentSituation = null;

  if (hash.startsWith('#/category/')) {
    const cat = byId(content.categories, hash.replace('#/category/', ''));
    appEl.innerHTML = cat
      ? renderSituationList(cat, content.situations, store)
      : renderHome(content.categories, content.situations, store, content.meta);
  } else if (hash.startsWith('#/situation/')) {
    const sit = byId(content.situations, hash.replace('#/situation/', ''));
    if (sit) {
      currentSituation = sit;
      appEl.innerHTML = renderPractice(sit, store);
    } else {
      appEl.innerHTML = renderHome(content.categories, content.situations, store, content.meta);
    }
  } else if (hash === '#/favorites') {
    const favs = store.getFavorites()
      .map((id) => byId(content.situations, id))
      .filter(Boolean);
    appEl.innerHTML = renderResultList('⭐ 즐겨찾기', favs, store);
  } else if (hash.startsWith('#/search')) {
    const q = parseQuery(hash);
    appEl.innerHTML = renderResultList(
      `검색: "${q}"`, searchSituations(content.situations, q), store,
    );
  } else {
    appEl.innerHTML = renderHome(content.categories, content.situations, store, content.meta);
  }
  window.scrollTo(0, 0);
}

// Event delegation for all interactions.
document.addEventListener('click', (e) => {
  const routeEl = e.target.closest('[data-route]');
  if (routeEl) { location.hash = routeEl.dataset.route; return; }

  const scrollEl = e.target.closest('[data-scroll]');
  if (scrollEl) {
    const target = document.getElementById(scrollEl.dataset.scroll);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
    return;
  }

  const speakEl = e.target.closest('[data-speak]');
  if (speakEl && currentSituation) {
    if (!speaker.supported) { toast('이 기기는 음성 재생을 지원하지 않아요.'); return; }
    const line = currentSituation.dialogue[Number(speakEl.dataset.speak)];
    if (line) speaker.speak(line.en);
    return;
  }

  const favEl = e.target.closest('[data-fav]');
  if (favEl) {
    const on = store.toggleFavorite(favEl.dataset.fav);
    favEl.textContent = on ? '⭐' : '☆';
    toast(on ? '즐겨찾기에 추가했어요.' : '즐겨찾기에서 뺐어요.');
    return;
  }

  const doneEl = e.target.closest('[data-done]');
  if (doneEl) {
    const on = store.toggleComplete(doneEl.dataset.done);
    doneEl.textContent = on ? '✓ 완료됨' : '완료 표시';
    toast(on ? '완료로 표시했어요.' : '완료를 취소했어요.');
  }
});

// Search input → navigate to a search route on Enter.
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const input = e.target.closest('#search-input');
  if (!input) return;
  const q = input.value.trim();
  location.hash = q ? `#/search?q=${encodeURIComponent(q)}` : '#/';
});

window.addEventListener('hashchange', render);

async function init() {
  store = createStore(window.localStorage);
  speaker = createSpeaker(window);
  try {
    const res = await fetch('data/content.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    content = await res.json();
  } catch {
    appEl.innerHTML = '<p class="empty">콘텐츠를 불러오지 못했어요. 새로고침해 주세요.</p>';
    return;
  }
  render();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* offline still works once cached */ });
  }
}

init();
