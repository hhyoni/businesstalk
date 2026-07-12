export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

export function categoryProgress(category, situations, store) {
  const inCat = situations.filter((s) => s.categoryId === category.id);
  const done = inCat.filter((s) => store.isComplete(s.id)).length;
  return { done, total: inCat.length };
}

const byOrder = (a, b) => (a.order || 0) - (b.order || 0);

export function renderStory(meta) {
  if (!meta) return '';
  const cast = (meta.cast || []).map((c) => `<div class="cast-card">
      <span class="cast-avatar" aria-hidden="true"></span>
      <span class="cast-info">
        <span class="cast-name">${escapeHtml(c.name)}</span>
        <span class="cast-role">${escapeHtml(c.role)}</span>
      </span>
    </div>`).join('');
  return `<section class="story">
    <div class="story-hero">
      <p class="story-brand">${escapeHtml(meta.company)}</p>
      ${meta.tagline ? `<h2 class="story-tagline">${escapeHtml(meta.tagline)}</h2>` : ''}
      <p class="story-synopsis">${escapeHtml(meta.synopsis)}</p>
    </div>
    <div class="cast-list">${cast}</div>
    <button class="story-cta" type="button" data-scroll="categories">연습 시작하기 →</button>
  </section>`;
}

export function renderHome(categories, situations, store, meta) {
  const cards = [...categories].sort(byOrder).map((c) => {
    const { done, total } = categoryProgress(c, situations, store);
    return `<button class="cat-card" data-route="#/category/${c.id}">
      <span class="cat-emoji">${escapeHtml(c.emoji)}</span>
      <span class="cat-title">${escapeHtml(c.title)}</span>
      <span class="cat-progress">${done}/${total}</span>
    </button>`;
  }).join('');
  return `<section class="screen home">
    ${renderStory(meta)}
    <div class="search-bar">
      <input id="search-input" type="search" placeholder="상황·표현 검색" autocomplete="off" />
    </div>
    <div class="quick-links">
      <button class="quick-link" data-route="#/favorites">⭐ 즐겨찾기</button>
    </div>
    <div class="cat-grid" id="categories">${cards}</div>
  </section>`;
}

function situationRow(s, store) {
  const done = store.isComplete(s.id) ? '✓' : '';
  const fav = store.isFavorite(s.id) ? '⭐' : '';
  return `<button class="sit-row" data-route="#/situation/${s.id}">
    <span class="sit-title">${escapeHtml(s.title)}</span>
    <span class="sit-flags">${fav}${done}</span>
  </button>`;
}

export function renderSituationList(category, situations, store) {
  const rows = situations
    .filter((s) => s.categoryId === category.id)
    .sort(byOrder)
    .map((s) => situationRow(s, store))
    .join('');
  return `<section class="screen list">
    <header class="screen-top">
      <button class="back" data-route="#/">←</button>
      <h2>${escapeHtml(category.emoji)} ${escapeHtml(category.title)}</h2>
    </header>
    <div class="sit-list">${rows}</div>
  </section>`;
}

export function renderResultList(title, situations, store) {
  const rows = situations.map((s) => situationRow(s, store)).join('');
  const body = rows || '<p class="empty">결과가 없어요.</p>';
  return `<section class="screen list">
    <header class="screen-top">
      <button class="back" data-route="#/">←</button>
      <h2>${escapeHtml(title)}</h2>
    </header>
    <div class="sit-list">${body}</div>
  </section>`;
}

export function renderBubble(line, index) {
  const side = line.speaker === 'me' ? 'me' : 'them';
  const repeatHint = side === 'me' ? ' · 🎙 따라 말하기' : '';
  return `<div class="bubble ${side}">
    <button class="play" data-speak="${index}">🔊 듣기${repeatHint}</button>
    <p class="en">${escapeHtml(line.en)}</p>
    <p class="ko">${escapeHtml(line.ko)}</p>
  </div>`;
}

export function renderPractice(situation, store) {
  const bubbles = situation.dialogue.map((l, i) => renderBubble(l, i)).join('');
  const keys = situation.keyExpressions.map((k) => `<li>
    <span class="kk-en">${escapeHtml(k.en)}</span>
    <span class="kk-ko">${escapeHtml(k.ko)}</span>
  </li>`).join('');
  const favLabel = store.isFavorite(situation.id) ? '⭐' : '☆';
  const doneLabel = store.isComplete(situation.id) ? '✓ 완료됨' : '완료 표시';
  return `<section class="screen practice">
    <header class="screen-top">
      <button class="back" data-route="#/category/${situation.categoryId}">←</button>
      <h2>${escapeHtml(situation.title)}</h2>
      <div class="practice-actions">
        <button class="fav-btn" data-fav="${situation.id}">${favLabel}</button>
        <button class="done-btn" data-done="${situation.id}">${doneLabel}</button>
      </div>
    </header>
    <div class="dialogue">${bubbles}</div>
    <div class="keybox">
      <h3>핵심 표현</h3>
      <ul>${keys}</ul>
    </div>
  </section>`;
}
