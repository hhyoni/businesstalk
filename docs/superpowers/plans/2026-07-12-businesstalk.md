# BusinessTalk Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build BusinessTalk — a business-English situational practice PWA — by cloning SmallTalk into a new standalone repo, extending the schema with an optional story `meta` block, adding a cinematic-hero intro screen, and replacing all content with 22 categories / 88 R&D-centered business situations.

**Architecture:** Full clone of SmallTalk (data-driven vanilla-JS PWA, no build step) into `D:\project\businesstalk` as a separate git repo. Reuse all JS/CSS/tests/PWA infra unchanged except: (1) `contentSchema.js` gains optional `meta` validation, (2) `render.js`/`app.js`/`styles.css` gain a story block on the home screen, (3) branding files (`index.html`, `manifest.json`, `sw.js`, `README.md`, `package.json`, icon) are rebranded, (4) `data/content.json` + `tests/content.test.js` are replaced with the new content.

**Tech Stack:** Vanilla ES modules, Vitest, Web Speech API (TTS), Service Worker PWA. No framework, no bundler.

## Global Constraints

- **Target directory:** `D:\project\businesstalk` (bash path `/d/project/businesstalk`), a **separate git repo**. Do not modify the SmallTalk repo during execution.
- **No build step.** Plain static files served from repo root.
- **Content schema unchanged** for situations: each situation is `{ id, categoryId, title, order, dialogue: [{speaker: "them"|"me", en, ko}], keyExpressions: [{en, ko}] }`. Only an **optional top-level `meta`** block is added.
- **Category count:** exactly **22**. **Situation count:** exactly **88**. Per-category counts are fixed in Appendix A.
- **`me` speaker is always the protagonist (You / 유나, R&D researcher)**; `them` is the counterpart. Every situation must contain at least one `me` line and one `them` line.
- **Difficulty/tone:** practical intermediate-high to advanced business English. Formal register for meetings/presentations/negotiations/patents; relaxed for networking/small talk.
- **Korean:** natural learner-oriented translation alongside every English line and key expression.
- **World bible (characters/company) in Appendix B is canonical** — keep names, roles, and company facts consistent across all 88 situations.
- **Model strategy:** author bulk dialogue with **Fable 5** subagents (one per category); use **Opus 4.8** for schema, render code, and the content review pass.
- **Every commit must leave `npm test` green.**

---

## File Structure

New repo `D:\project\businesstalk`, mirroring SmallTalk:

- `index.html` — app shell (rebranded)
- `manifest.json`, `sw.js`, `icons/icon.svg` — PWA (rebranded, cache reset)
- `css/styles.css` — styles + **new** `.story` / `.cast-*` rules
- `js/app.js` — router (pass `content.meta` into `renderHome`)
- `js/render.js` — **new** `renderStory(meta)`; `renderHome` gains a `meta` param
- `js/contentSchema.js` — **new** optional `meta` validation
- `js/tts.js`, `js/storage.js`, `js/search.js` — unchanged
- `data/content.json` — **replaced**: `meta` + 22 categories + 88 situations
- `tests/content.test.js` — **replaced** counts/map (22 / 88)
- `tests/contentSchema.test.js` — **extended** with `meta` cases
- `tests/render.test.js` — **extended** with `renderStory` cases
- `tests/search.test.js`, `tests/storage.test.js`, `tests/tts.test.js`, `tests/smoke.test.js` — unchanged
- `README.md` — rebranded
- `package.json` — name → `businesstalk`
- `docs/superpowers/specs/2026-07-12-businesstalk-design.md`, `docs/superpowers/plans/2026-07-12-businesstalk.md` — copied for reference

---

## Task 1: Bootstrap the BusinessTalk repo from SmallTalk

**Files:**
- Create: entire `D:\project\businesstalk` tree (copied from SmallTalk)

**Interfaces:**
- Produces: a working clone whose `npm test` passes with SmallTalk's original content (baseline before rebranding).

- [ ] **Step 1: Copy source files (exclude git, deps, scratch, SmallTalk-only docs)**

```bash
mkdir -p /d/project/businesstalk
cp -r /d/project/smalltalk/css \
      /d/project/smalltalk/icons \
      /d/project/smalltalk/js \
      /d/project/smalltalk/tests \
      /d/project/smalltalk/data \
      /d/project/smalltalk/index.html \
      /d/project/smalltalk/manifest.json \
      /d/project/smalltalk/sw.js \
      /d/project/smalltalk/package.json \
      /d/project/smalltalk/package-lock.json \
      /d/project/smalltalk/.gitignore \
      /d/project/businesstalk/
mkdir -p /d/project/businesstalk/docs/superpowers/specs /d/project/businesstalk/docs/superpowers/plans
cp /d/project/smalltalk/docs/superpowers/specs/2026-07-12-businesstalk-design.md /d/project/businesstalk/docs/superpowers/specs/
cp /d/project/smalltalk/docs/superpowers/plans/2026-07-12-businesstalk.md /d/project/businesstalk/docs/superpowers/plans/
```

- [ ] **Step 2: Init repo and install deps**

```bash
cd /d/project/businesstalk && git init && npm install
```

- [ ] **Step 3: Run the baseline test suite**

Run: `cd /d/project/businesstalk && npm test`
Expected: PASS (all existing SmallTalk tests green — content is still SmallTalk's at this point).

- [ ] **Step 4: Commit the baseline clone**

```bash
cd /d/project/businesstalk && git add -A && git commit -m "chore: bootstrap BusinessTalk from SmallTalk clone"
```

---

## Task 2: Extend the schema with an optional `meta` block

**Files:**
- Modify: `js/contentSchema.js` (add `meta` validation before `return errors`)
- Test: `tests/contentSchema.test.js`

**Interfaces:**
- Consumes: existing `validateContent(data)` → `string[]`.
- Produces: `validateContent` now also accepts an optional `data.meta` of shape `{ company: string, synopsis: string, tagline?: string, cast: [{ name: string, role: string, note?: string }] }`. Absence of `meta` is valid. Presence with missing `company`/`synopsis`/non-empty `cast[]`/`cast[].name`/`cast[].role` produces errors.

- [ ] **Step 1: Write failing tests for `meta` validation**

Add these cases inside `tests/contentSchema.test.js` (append to the existing `describe('validateContent', …)` block):

```js
  it('accepts valid content with a meta block', () => {
    const withMeta = JSON.parse(JSON.stringify(valid));
    withMeta.meta = {
      company: 'Vireo Wellness',
      tagline: '글로벌로 뻗어가는 K-웰니스 기업, 그리고 당신',
      synopsis: 'R&D센터 연구원인 당신의 이야기.',
      cast: [{ name: 'You (유나)', role: 'R&D 연구원', note: '주인공' }],
    };
    expect(validateContent(withMeta)).toEqual([]);
  });
  it('flags a meta block missing company', () => {
    const bad = JSON.parse(JSON.stringify(valid));
    bad.meta = { synopsis: 'x', cast: [{ name: 'A', role: 'B' }] };
    expect(validateContent(bad).some((e) => e.includes('meta') && e.includes('company'))).toBe(true);
  });
  it('flags a meta block with empty cast', () => {
    const bad = JSON.parse(JSON.stringify(valid));
    bad.meta = { company: 'X', synopsis: 'y', cast: [] };
    expect(validateContent(bad).some((e) => e.includes('cast'))).toBe(true);
  });
  it('flags a cast member missing role', () => {
    const bad = JSON.parse(JSON.stringify(valid));
    bad.meta = { company: 'X', synopsis: 'y', cast: [{ name: 'A' }] };
    expect(validateContent(bad).some((e) => e.includes('meta.cast[0]') && e.includes('role'))).toBe(true);
  });
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `cd /d/project/businesstalk && npx vitest run tests/contentSchema.test.js`
Expected: FAIL — the new `meta` cases fail (validation not implemented yet).

- [ ] **Step 3: Implement `meta` validation**

In `js/contentSchema.js`, insert this block immediately before `return errors;`:

```js
  if (data.meta !== undefined) {
    const m = data.meta;
    if (!m || typeof m !== 'object') {
      errors.push('meta: must be an object when present');
    } else {
      if (!m.company) errors.push('meta: missing company');
      if (!m.synopsis) errors.push('meta: missing synopsis');
      if (!Array.isArray(m.cast) || m.cast.length === 0) {
        errors.push('meta: cast must be a non-empty array');
      }
      (m.cast || []).forEach((c, i) => {
        if (!c.name) errors.push(`meta.cast[${i}]: missing name`);
        if (!c.role) errors.push(`meta.cast[${i}]: missing role`);
      });
    }
  }
```

- [ ] **Step 4: Run the schema tests to verify they pass**

Run: `cd /d/project/businesstalk && npx vitest run tests/contentSchema.test.js`
Expected: PASS (all cases, including the original ones).

- [ ] **Step 5: Commit**

```bash
cd /d/project/businesstalk && git add js/contentSchema.js tests/contentSchema.test.js && git commit -m "feat: validate optional meta/cast block in content schema"
```

---

## Task 3: Story intro screen (`renderStory`) + home wiring + CSS

**Files:**
- Modify: `js/render.js` (add `renderStory`, extend `renderHome` signature)
- Modify: `js/app.js` (pass `content.meta` to `renderHome`)
- Modify: `css/styles.css` (append story styles)
- Test: `tests/render.test.js`

**Interfaces:**
- Consumes: `escapeHtml` (existing, exported from `render.js`); `meta` shape from Task 2.
- Produces:
  - `renderStory(meta)` → HTML string. Returns `''` when `meta` is falsy. Otherwise a `<section class="story">` containing `meta.company`, optional `meta.tagline`, `meta.synopsis`, and one `.cast-card` per `meta.cast[]` entry (name + role), followed by a `연습 시작하기` CTA anchor to `#categories`.
  - `renderHome(categories, situations, store, meta)` → HTML string, now prepending `renderStory(meta)` and giving the category grid `id="categories"`.

- [ ] **Step 1: Write failing tests for `renderStory` and `renderHome` meta wiring**

Append to `tests/render.test.js`. Also update the existing import line to include `renderStory`:

```js
// change the import at the top to:
import {
  escapeHtml, categoryProgress, renderBubble, renderHome, renderPractice, renderStory,
} from '../js/render.js';
```

```js
const meta = {
  company: 'Vireo Wellness',
  tagline: '글로벌로 뻗어가는 K-웰니스 기업, 그리고 당신',
  synopsis: 'R&D센터 연구원인 당신의 이야기.',
  cast: [
    { name: 'You (유나)', role: 'R&D 연구원', note: '주인공' },
    { name: 'Dr. Weber', role: '해외 원료사 수석연구원' },
  ],
};

describe('renderStory', () => {
  it('renders the company, synopsis, and every cast member', () => {
    const html = renderStory(meta);
    expect(html).toContain('Vireo Wellness');
    expect(html).toContain('R&D센터 연구원인 당신의 이야기.');
    expect(html).toContain('You (유나)');
    expect(html).toContain('Dr. Weber');
    expect(html).toContain('연습 시작하기');
  });
  it('returns an empty string when meta is missing', () => {
    expect(renderStory(null)).toBe('');
    expect(renderStory(undefined)).toBe('');
  });
});

describe('renderHome with meta', () => {
  it('includes the story block when meta is provided', () => {
    const html = renderHome(categories, situations, storeStub, meta);
    expect(html).toContain('Vireo Wellness');
    expect(html).toContain('안부'); // category still rendered
  });
  it('omits the story block when meta is absent', () => {
    const html = renderHome(categories, situations, storeStub);
    expect(html).not.toContain('Vireo Wellness');
    expect(html).toContain('안부');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd /d/project/businesstalk && npx vitest run tests/render.test.js`
Expected: FAIL — `renderStory` is not exported; `renderHome` ignores `meta`.

- [ ] **Step 3: Implement `renderStory` and extend `renderHome` in `js/render.js`**

Add this exported function (e.g., directly above `renderHome`):

```js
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
    <a class="story-cta" href="#categories">연습 시작하기 →</a>
  </section>`;
}
```

Then change `renderHome`'s signature and body. Replace the current `export function renderHome(categories, situations, store) {` line with:

```js
export function renderHome(categories, situations, store, meta) {
```

and change the returned template's opening so the story block precedes the search bar and the grid gets an id. Replace:

```js
  return `<section class="screen home">
    <div class="search-bar">
```

with:

```js
  return `<section class="screen home">
    ${renderStory(meta)}
    <div class="search-bar">
```

and replace `<div class="cat-grid">${cards}</div>` with `<div class="cat-grid" id="categories">${cards}</div>`.

- [ ] **Step 4: Wire `content.meta` into the router in `js/app.js`**

There are three `renderHome(content.categories, content.situations, store)` call sites (lines ~40, ~47, ~60). Update **all three** to pass `content.meta`:

```js
renderHome(content.categories, content.situations, store, content.meta)
```

- [ ] **Step 5: Append story styles to `css/styles.css`**

```css
/* --- Story / intro screen --- */
.story { margin-bottom: 18px; }
.story-hero {
  background: linear-gradient(160deg, #14352f, var(--bg));
  border: 1px solid var(--line); border-radius: 16px; padding: 18px;
}
.story-brand {
  margin: 0; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: var(--muted);
}
.story-tagline { margin: 8px 0; font-size: 18px; line-height: 1.35; color: var(--text); }
.story-synopsis { margin: 0; font-size: 13px; line-height: 1.6; color: var(--muted); }
.cast-list { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
.cast-card {
  display: flex; align-items: center; gap: 10px;
  background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 10px 12px;
}
.cast-avatar {
  width: 36px; height: 36px; border-radius: 50%; flex: 0 0 36px;
  background: linear-gradient(135deg, #34d0a6, #1c6f59);
}
.cast-info { display: flex; flex-direction: column; }
.cast-name { font-size: 13px; font-weight: 700; color: var(--text); }
.cast-role { font-size: 11px; color: var(--accent); }
.story-cta {
  display: block; text-align: center; margin-top: 14px; padding: 12px;
  background: var(--accent); color: #04231b; font-weight: 800; font-size: 14px;
  border-radius: 12px; text-decoration: none;
}
```

- [ ] **Step 6: Run the full suite to verify green**

Run: `cd /d/project/businesstalk && npm test`
Expected: PASS (render tests plus all others — content is still the copied SmallTalk content, which has no `meta`, so `renderHome` omits the story correctly).

- [ ] **Step 7: Commit**

```bash
cd /d/project/businesstalk && git add js/render.js js/app.js css/styles.css tests/render.test.js && git commit -m "feat: cinematic-hero story intro on the home screen"
```

---

## Task 4: Author content Cluster A — R&D core (6 categories, 32 situations)

This task replaces the copied SmallTalk content with the new BusinessTalk content, starting with the R&D-focused categories, and rewrites `tests/content.test.js` to expect **only the categories authored so far**. Later content tasks append more categories and bump the expected map.

**Files:**
- Modify/replace: `data/content.json` (write `meta` + all 22 categories now; add Cluster A situations)
- Modify/replace: `tests/content.test.js` (expected map = Cluster A categories only, total 32)

**Interfaces:**
- Consumes: schema from Task 2 (`meta` optional), Appendix A (counts), Appendix B (world bible), Appendix C (situation seeds).
- Produces: a valid `content.json` whose `situations` cover exactly the Cluster A categories with the Appendix-A counts.

**Cluster A categories & counts:** `rnd`(8), `techsales`(5), `techpt`(4), `tour`(6), `conference`(4), `sourcing`(5) = **32**.

- [ ] **Step 1: Write `meta` + all 22 categories into `data/content.json`**

Replace the whole file's top with the `meta` block (from Appendix B) and the `categories` array (all 22, from Appendix A, in the listed order). Start `situations` as an empty array for now — it will be filled in Step 3.

- [ ] **Step 2: Dispatch Fable 5 subagents to author Cluster A situations**

For **each** Cluster A category, dispatch one **Fable 5** subagent (`Agent` tool, `model: "fable"`). Give each subagent: the category id + Korean title, its situation seeds from **Appendix C** (id, Korean title, one-line scenario), the world bible (**Appendix B**), the style rules (Global Constraints), and the exact schema. Instruct it to return a JSON array of fully-authored situation objects — 6–10 `dialogue` turns each (alternating `them`/`me`, `me` = protagonist), 3–5 `keyExpressions` — matching the model example below.

**Model example (the quality/format bar — one fully-authored situation):**

```json
{
  "id": "rnd-standup",
  "categoryId": "rnd",
  "title": "주간 연구 진행 상황 공유",
  "order": 1,
  "dialogue": [
    { "speaker": "them", "en": "Let's do a quick round — where are we on the new joint-health formulation?", "ko": "간단히 한 바퀴 돌죠 — 새 관절 건강 제형은 어디까지 왔나요?" },
    { "speaker": "me", "en": "We wrapped up the second round of prototypes last week and sent them for stability testing.", "ko": "지난주에 2차 시제품을 마무리해서 안정성 시험에 넘겼습니다." },
    { "speaker": "them", "en": "Any red flags so far?", "ko": "지금까지 문제 될 만한 건 없고요?" },
    { "speaker": "me", "en": "Nothing major. We're seeing slight discoloration at high humidity, so I'm tweaking the coating.", "ko": "큰 건 없습니다. 고습도에서 약간의 변색이 있어서 코팅을 조정하고 있어요." },
    { "speaker": "them", "en": "Good. Can you have preliminary data by the Friday review?", "ko": "좋네요. 금요일 리뷰 전까지 예비 데이터 낼 수 있을까요?" },
    { "speaker": "me", "en": "That's doable. I'll circulate a summary the day before so everyone can take a look.", "ko": "가능합니다. 하루 전에 요약본을 돌려서 다들 미리 보실 수 있게 할게요." }
  ],
  "keyExpressions": [
    { "en": "Let's do a quick round", "ko": "간단히 한 바퀴 돌자(돌아가며 공유하자)" },
    { "en": "any red flags", "ko": "문제 될 만한 점/경고 신호가 있나요" },
    { "en": "that's doable", "ko": "가능합니다/할 수 있어요" },
    { "en": "I'll circulate a summary", "ko": "요약본을 돌리겠습니다(공유하겠습니다)" }
  ]
}
```

- [ ] **Step 3: Assemble the returned situations into `data/content.json`**

Concatenate all Cluster A subagent outputs into the `situations` array, in category order, with `order` set sequentially within each category (1..N). Ensure ids are unique and each `categoryId` matches a defined category.

- [ ] **Step 4: Rewrite `tests/content.test.js` for the current (Cluster A) state**

Replace the counts and the expected map so they reflect only the authored categories:

```js
  it('has 22 categories', () => {
    expect(content.categories.length).toBe(22);
  });
  it('has 32 situations', () => {
    expect(content.situations.length).toBe(32);
  });
  it('has the expected number of situations per category', () => {
    const expected = {
      rnd: 8, techsales: 5, techpt: 4, tour: 6, conference: 4, sourcing: 5,
    };
    const counts = {};
    for (const s of content.situations) {
      counts[s.categoryId] = (counts[s.categoryId] || 0) + 1;
    }
    expect(counts).toEqual(expected);
  });
```

Keep the existing `passes schema validation`, `every situation belongs to a defined category`, and `has unique situation ids` tests unchanged.

- [ ] **Step 5: Run the suite**

Run: `cd /d/project/businesstalk && npm test`
Expected: PASS — schema valid (including `meta`), 22 categories, 32 situations, per-category map matches.

- [ ] **Step 6: Commit**

```bash
cd /d/project/businesstalk && git add data/content.json tests/content.test.js && git commit -m "content: add meta, 22 categories, and R&D-core situations (cluster A)"
```

---

## Task 5: Author content Cluster B — other job roles (7 categories, 25 situations)

**Files:**
- Modify: `data/content.json` (append Cluster B situations)
- Modify: `tests/content.test.js` (add Cluster B categories to the expected map; total 57)

**Interfaces:**
- Consumes: same appendices as Task 4.
- Produces: `content.json` now covering Clusters A+B.

**Cluster B categories & counts:** `marketing`(4), `brand`(3), `quality`(4), `hr`(3), `admin`(3), `pr`(3), `patent`(5) = **25**. Running total = **57**.

- [ ] **Step 1: Dispatch Fable 5 subagents for each Cluster B category**

Same procedure as Task 4 Step 2, using the Cluster B seeds in Appendix C and the same world bible/style/schema.

- [ ] **Step 2: Append the returned situations into `data/content.json`**

Insert after the Cluster A situations, keeping per-category `order` sequential and ids unique.

- [ ] **Step 3: Update `tests/content.test.js`**

Change the situation count to 57 and extend the expected map:

```js
  it('has 57 situations', () => {
    expect(content.situations.length).toBe(57);
  });
```

```js
    const expected = {
      rnd: 8, techsales: 5, techpt: 4, tour: 6, conference: 4, sourcing: 5,
      marketing: 4, brand: 3, quality: 4, hr: 3, admin: 3, pr: 3, patent: 5,
    };
```

- [ ] **Step 4: Run the suite**

Run: `cd /d/project/businesstalk && npm test`
Expected: PASS — 22 categories, 57 situations, map matches.

- [ ] **Step 5: Commit**

```bash
cd /d/project/businesstalk && git add data/content.json tests/content.test.js && git commit -m "content: add other job-role situations (cluster B)"
```

---

## Task 6: Author content Cluster C — activities (9 categories, 31 situations)

**Files:**
- Modify: `data/content.json` (append Cluster C situations)
- Modify: `tests/content.test.js` (complete the expected map; total 88)

**Interfaces:**
- Consumes: same appendices.
- Produces: the **complete** `content.json` — 22 categories, 88 situations.

**Cluster C categories & counts:** `meeting`(4), `videocall`(3), `onboarding`(3), `expo`(5), `partnership`(4), `negotiation`(3), `interview`(3), `networking`(3), `businesstrip`(3) = **31**. Final total = **88**.

- [ ] **Step 1: Dispatch Fable 5 subagents for each Cluster C category**

Same procedure, using Cluster C seeds in Appendix C.

- [ ] **Step 2: Append the returned situations into `data/content.json`**

- [ ] **Step 3: Update `tests/content.test.js` to the final map**

```js
  it('has 88 situations', () => {
    expect(content.situations.length).toBe(88);
  });
```

```js
    const expected = {
      rnd: 8, techsales: 5, techpt: 4, tour: 6, conference: 4, sourcing: 5,
      marketing: 4, brand: 3, quality: 4, hr: 3, admin: 3, pr: 3, patent: 5,
      meeting: 4, videocall: 3, onboarding: 3, expo: 5, partnership: 4,
      negotiation: 3, interview: 3, networking: 3, businesstrip: 3,
    };
```

- [ ] **Step 4: Run the suite**

Run: `cd /d/project/businesstalk && npm test`
Expected: PASS — 22 categories, 88 situations, full map matches.

- [ ] **Step 5: Commit**

```bash
cd /d/project/businesstalk && git add data/content.json tests/content.test.js && git commit -m "content: add activity-based situations (cluster C) — 88 total"
```

---

## Task 7: Content review & consistency pass (Opus 4.8)

**Files:**
- Modify: `data/content.json` (fixes only)

**Interfaces:**
- Consumes: the complete `content.json`.
- Produces: reviewed `content.json`, unchanged schema/counts.

- [ ] **Step 1: Review all 88 situations against a checklist (Opus 4.8)**

Read `data/content.json` and check every situation for: (a) world-bible consistency (company = Vireo Wellness; character names/roles per Appendix B; protagonist is always `me`); (b) natural, register-appropriate English; (c) accurate, natural Korean; (d) domain accuracy of R&D/regulatory/patent terms; (e) 6–10 dialogue turns and 3–5 key expressions; (f) no duplicated dialogue across situations. Fix issues in place. Do **not** change ids, categoryIds, counts, or the `order` sequence.

- [ ] **Step 2: Run the suite**

Run: `cd /d/project/businesstalk && npm test`
Expected: PASS (counts and schema unchanged).

- [ ] **Step 3: Commit**

```bash
cd /d/project/businesstalk && git add data/content.json && git commit -m "content: consistency and accuracy review pass"
```

---

## Task 8: Rebrand shell, PWA, and docs

**Files:**
- Modify: `index.html`, `manifest.json`, `sw.js`, `package.json`, `README.md`, `css/styles.css` (accent), `icons/icon.svg`

**Interfaces:**
- Consumes: nothing new.
- Produces: BusinessTalk branding; PWA cache reset so returning users get fresh content.

- [ ] **Step 1: `index.html` — title and header**

Change `<title>SmallTalk — 상황별 영어 회화</title>` to `<title>BusinessTalk — 비즈니스 영어 회화</title>` and the header `<h1 data-route="#/">SmallTalk</h1>` to `<h1 data-route="#/">BusinessTalk</h1>`. Keep `lang="ko"`.

- [ ] **Step 2: `manifest.json` — name and colors**

Set `"name": "BusinessTalk — 비즈니스 영어 회화"` and `"short_name": "BusinessTalk"`. Leave `background_color`/`theme_color` at `#0f1117` (dark theme retained).

- [ ] **Step 3: `sw.js` — reset the cache name**

Change `const CACHE = 'smalltalk-v4';` to `const CACHE = 'businesstalk-v1';`. Leave the `ASSETS` list unchanged (paths are identical).

- [ ] **Step 4: `css/styles.css` — mint accent**

Change the accent in `:root` from `--accent: #3b6ef0;` to `--accent: #2ecc9b;` and `--me: #3b6ef0;` to `--me: #1f8f6f;` (wellness/mint tone for the protagonist's speech bubbles). Leave other variables unchanged.

- [ ] **Step 5: `package.json` — name**

Change `"name": "smalltalk"` to `"name": "businesstalk"`.

- [ ] **Step 6: `README.md` — rebrand**

Rewrite the README for BusinessTalk: describe it as a business-English situational practice PWA set at a fictional wellness company (Vireo Wellness), 22 categories / 88 situations, same local-run/test/deploy instructions, and the note that changing content requires bumping the `sw.js` `CACHE` version. Keep the same section structure as SmallTalk's README.

- [ ] **Step 7: `icons/icon.svg` — accent tweak (optional but included)**

Open `icons/icon.svg` and update any brand-blue fill to the mint accent `#2ecc9b` so the installed-app icon matches. If the icon has no color to change, leave it.

- [ ] **Step 8: Run the suite**

Run: `cd /d/project/businesstalk && npm test`
Expected: PASS (branding changes don't touch tested logic).

- [ ] **Step 9: Commit**

```bash
cd /d/project/businesstalk && git add -A && git commit -m "chore: rebrand shell, PWA, and docs to BusinessTalk"
```

---

## Task 9: Final end-to-end verification

**Files:** none (verification only).

- [ ] **Step 1: Full test run**

Run: `cd /d/project/businesstalk && npm test`
Expected: PASS — every suite green.

- [ ] **Step 2: Serve and smoke-test in a browser**

```bash
cd /d/project/businesstalk && python -m http.server 8000
```
Open `http://localhost:8000`. Verify: (a) the home screen shows the Vireo Wellness story hero + cast cards + "연습 시작하기"; (b) the CTA/anchor reaches the category grid (22 categories); (c) opening an R&D situation shows dialogue bubbles with 🔊 듣기 and Korean lines; (d) TTS plays an English line; (e) search for an English term (e.g. `stability`) and a Korean term returns matching situations; (f) favorite + complete toggles work and persist on reload.

- [ ] **Step 3: Verify offline/PWA**

In DevTools → Application, confirm the service worker registers and `businesstalk-v1` cache is populated. Reload offline; the app still loads.

- [ ] **Step 4: Finalize**

If anything fails, use superpowers:systematic-debugging before proceeding. Otherwise the branch is complete — hand off to superpowers:finishing-a-development-branch.

---

## Appendix A: Categories (id, title, emoji, order, situation count)

| order | id | title | emoji | count |
|---|---|---|---|---|
| 1 | rnd | R&D 연구·개발 | 🔬 | 8 |
| 2 | techsales | 기술영업 | 🤝 | 5 |
| 3 | marketing | 마케팅 | 📣 | 4 |
| 4 | brand | 브랜드·제품기획 | ✨ | 3 |
| 5 | quality | 인증·품질·규제 | 📋 | 4 |
| 6 | hr | 인사·채용 | 👥 | 3 |
| 7 | admin | 총무·구매 | 🗂️ | 3 |
| 8 | pr | 대외홍보·PR | 📰 | 3 |
| 9 | meeting | 팀 회의 | 🗓️ | 4 |
| 10 | videocall | 화상회의·콜 | 💻 | 3 |
| 11 | onboarding | 신입·온보딩 교육 | 🎓 | 3 |
| 12 | tour | 외빈 투어·R&D센터 소개 | 🏢 | 6 |
| 13 | expo | 박람회·전시회 | 🎪 | 5 |
| 14 | techpt | 제품·기술 프레젠테이션 | 🧪 | 4 |
| 15 | patent | 특허·지식재산 | 📜 | 5 |
| 16 | partnership | 기업 간 협업·제휴 | 🔗 | 4 |
| 17 | negotiation | 협상·계약 | 📝 | 3 |
| 18 | interview | 인터뷰(언론/사내) | 🎙️ | 3 |
| 19 | networking | 비즈니스 네트워킹·스몰토크 | ☕ | 3 |
| 20 | businesstrip | 해외 출장·방문 | ✈️ | 3 |
| 21 | conference | 학회·논문 발표 | 🎤 | 4 |
| 22 | sourcing | 원료 소싱·공급망 | 🌿 | 5 |

Total: 22 categories, 88 situations. `order` is the category's position above; write categories in this order in `content.json`.

## Appendix B: World bible (meta block)

```json
{
  "appName": "BusinessTalk",
  "company": "Vireo Wellness",
  "tagline": "글로벌로 뻗어가는 K-웰니스 기업, 그리고 당신",
  "synopsis": "글로벌로 뻗어가는 K-웰니스 기업 Vireo. R&D센터 연구원인 당신은 신제품과 기술을 세계에 영어로 소개한다 — 실험실에서, 회의실에서, 박람회장에서.",
  "cast": [
    { "name": "You (유나)", "role": "Vireo R&D센터 연구원", "note": "주인공 — 모든 대화의 '나(me)'" },
    { "name": "Dr. Weber", "role": "해외 원료사(독일) 수석연구원", "note": "R&D 공동개발·원료 소싱·특허" },
    { "name": "David", "role": "미국 유통사 기술구매 담당", "note": "기술영업·제품/기술 설명" },
    { "name": "Emma", "role": "사내 글로벌 마케팅/브랜드 매니저(영국)", "note": "마케팅·브랜드·박람회" },
    { "name": "Ms. Tanaka", "role": "해외 인증·규제 컨설턴트", "note": "인증·클레임·특허·박람회" },
    { "name": "Mr. Klein", "role": "R&D센터장/임원", "note": "팀회의·외빈 투어·인터뷰" }
  ]
}
```

**Company facts (keep consistent):** Vireo Wellness makes health functional foods (건강기능식품), cosmetics (화장품), and wellness products; recently expanding globally. The protagonist works in the R&D center developing formulations and functional ingredients. Counterparts are foreign buyers, raw-material suppliers, certification bodies, partners, and internal global colleagues. Use the cast above where a named counterpart fits; use anonymous roles (a visitor, a new hire, an interviewer, a booth guest) otherwise.

## Appendix C: Situation seeds (id · 한국어 제목 · scenario)

Each line is one situation. Author 6–10 dialogue turns + 3–5 key expressions per the schema and style rules. `order` runs 1..N within each category.

### Cluster A — R&D core (32)

**rnd (8)**
1. `rnd-standup` · 주간 연구 진행 상황 공유 · weekly R&D progress standup with the team lead.
2. `rnd-formulation` · 신제품 제형 개발 논의 · discussing a new supplement/cosmetic formulation approach.
3. `rnd-stability` · 안정성 시험 결과 리뷰 · reviewing stability-test results and next steps.
4. `rnd-ingredient` · 신규 기능성 원료 검토 · evaluating a new functional ingredient's efficacy and fit.
5. `rnd-labissue` · 실험 재현성 트러블슈팅 · troubleshooting an experiment that failed to reproduce.
6. `rnd-scaleup` · 생산팀과 스케일업 협의 · aligning with manufacturing on scaling a formulation to production.
7. `rnd-clinical` · 임상시험 설계 논의 · planning a clinical trial to support an efficacy claim.
8. `rnd-safety` · 실험실 안전·장비 브리핑 · briefing a colleague on lab safety rules and equipment use.

**techsales (5)**
1. `techsales-inquiry` · 고객사 기술 문의 응대 · responding to a client's incoming technical inquiry (David).
2. `techsales-spec` · 제품 스펙·기전 설명 · explaining product spec and mechanism of action to a buyer.
3. `techsales-samples` · 샘플 제공·후속 논의 · arranging product samples and follow-up testing.
4. `techsales-objection` · 경쟁사 대비 우위 설명 · handling objections and comparing against competitors.
5. `techsales-oem` · 맞춤 개발/OEM 논의 · discussing a custom/OEM development request.

**techpt (4)**
1. `techpt-open` · 발표 오프닝·어젠다 · opening a product/technology presentation and setting the agenda.
2. `techpt-tech` · 핵심 기술·데이터 설명 · presenting the core technology and supporting data.
3. `techpt-qa` · 발표 후 Q&A 대응 · fielding technical questions after the talk.
4. `techpt-close` · 마무리·다음 단계 제안 · closing and proposing next steps.

**tour (6)**
1. `tour-welcome` · 외빈 영접·일정 안내 · greeting visiting guests and walking them through the day's agenda.
2. `tour-company` · 회사 개요 소개 · giving a short company overview to visitors (Mr. Klein present).
3. `tour-rndcenter` · R&D센터 투어 안내 · guiding guests through the R&D center.
4. `tour-lab` · 실험실·설비 설명 · explaining lab equipment and what each area does.
5. `tour-pilot` · 파일럿 생산라인 설명 · explaining the pilot production line.
6. `tour-wrapup` · 투어 마무리·Q&A·배웅 · wrapping up, answering questions, and seeing guests off.

**conference (4)**
1. `conference-oral` · 구두 발표 진행 · delivering a conference oral presentation of research findings.
2. `conference-poster` · 포스터 발표·설명 · explaining a research poster to visitors.
3. `conference-qa` · 발표 후 질의응답 · answering audience questions after the presentation.
4. `conference-network` · 연구자 네트워킹·협업 타진 · networking with fellow researchers and exploring collaboration.

**sourcing (5)**
1. `sourcing-inquiry` · 원료 스펙·가격 문의 · inquiring with a supplier about ingredient spec and price (Dr. Weber's company).
2. `sourcing-coa` · 규격서·COA·안정성 확인 · verifying specifications, COA, and stability data.
3. `sourcing-moq` · 물량·MOQ·리드타임 협의 · negotiating quantity, MOQ, and lead time.
4. `sourcing-risk` · 대체 원료·공급망 리스크 논의 · discussing alternative ingredients and supply-chain risk.
5. `sourcing-audit` · 공급사 실사·감사 · conducting a supplier audit/visit.

### Cluster B — other job roles (25)

**marketing (4)**
1. `marketing-campaign` · 글로벌 캠페인 기획 회의 · planning a global marketing campaign (Emma).
2. `marketing-claim` · 마케팅 문구·효능 클레임 검토 · reviewing marketing claims for regulatory compliance.
3. `marketing-influencer` · 해외 인플루언서 협업 논의 · discussing an overseas influencer collaboration.
4. `marketing-launch` · 신제품 출시 계획 조율 · coordinating a product launch timeline.

**brand (3)**
1. `brand-story` · 브랜드 스토리·포지셔닝 논의 · shaping brand story and positioning for overseas markets.
2. `brand-packaging` · 해외향 패키지 디자인 리뷰 · reviewing packaging design for export.
3. `brand-guideline` · 브랜드 가이드라인 설명 · explaining brand guidelines to a partner.

**quality (4)**
1. `quality-cert` · 해외 인증 절차 문의 · asking a consultant about an overseas certification process (Ms. Tanaka).
2. `quality-audit` · 고객사 품질 감사 대응 · hosting a client's quality audit.
3. `quality-coa` · 규격서·시험성적서 논의 · discussing COA and test reports.
4. `quality-claim` · 품질 이슈·클레임 대응 · handling a quality issue/complaint.

**hr (3)**
1. `hr-interview` · 외국인 지원자 면접 · interviewing a foreign job candidate (you as interviewer).
2. `hr-offer` · 채용 오퍼·조건 협의 · discussing an offer and terms with a candidate.
3. `hr-review` · 성과 면담·피드백 · a performance review / feedback conversation.

**admin (3)**
1. `admin-vendor` · 사무 비품 공급업체 협의 · negotiating with an office-supplies vendor.
2. `admin-travel` · 출장 준비·예약 요청 · arranging business-trip logistics and bookings.
3. `admin-facility` · 시설·총무 이슈 처리 · resolving a facilities/general-affairs issue.

**pr (3)**
1. `pr-press` · 보도자료 관련 기자 응대 · responding to a reporter about a press release.
2. `pr-mediareq` · 언론 인터뷰 요청 조율 · coordinating a media interview request.
3. `pr-issue` · 이슈 대응 커뮤니케이션 · handling issue/crisis communication.

**patent (5)**
1. `patent-idea` · 발명 아이디어·선행기술 논의 · discussing an invention and prior art with a patent attorney.
2. `patent-draft` · 명세서 초안 검토 · reviewing a patent specification draft.
3. `patent-office` · 거절이유(OA) 대응 논의 · discussing how to respond to an office action.
4. `patent-license` · 특허 라이선싱 논의 · discussing licensing a patent.
5. `patent-design` · 침해·회피 설계 검토 · reviewing infringement risk and design-around options.

### Cluster C — activities (31)

**meeting (4)**
1. `meeting-kickoff` · 프로젝트 킥오프 · kicking off a new cross-functional project.
2. `meeting-status` · 주간 상태 회의·액션아이템 · a weekly status meeting assigning action items.
3. `meeting-decision` · 의견 조율·의사결정 · aligning differing opinions to reach a decision.
4. `meeting-retro` · 회고·개선 논의 · a retrospective on what to improve.

**videocall (3)**
1. `videocall-setup` · 접속·오디오 문제 해결 · sorting out connection/audio issues and opening small talk.
2. `videocall-timezone` · 시차 조율·일정 잡기 · finding a meeting time across time zones.
3. `videocall-followup` · 콜 후 후속조치 정리 · summarizing follow-ups at the end of a call.

**onboarding (3)**
1. `onboarding-welcome` · 신입 환영·팀 소개 · welcoming a new hire and introducing the team.
2. `onboarding-tour` · 사내 시설·시스템 안내 · showing a new hire facilities and systems.
3. `onboarding-firsttask` · 첫 업무·기대치 설명 · explaining a new hire's first task and expectations.

**expo (5)**
1. `expo-booth` · 부스 방문객 응대·인사 · greeting visitors at the trade-show booth.
2. `expo-pitch` · 제품 엘리베이터 피치 · giving a quick elevator pitch for a product.
3. `expo-demo` · 제품 시연·체험 안내 · running a product demo/sampling at the booth.
4. `expo-lead` · 명함 교환·후속 약속 · exchanging cards and setting up follow-up.
5. `expo-market` · 경쟁사 동향·시장 잡담 · chatting about competitors and market trends.

**partnership (4)**
1. `partnership-intro` · 제휴 첫 미팅·소개 · a first partnership meeting and introductions.
2. `partnership-scope` · 협업 범위·역할 논의 · defining collaboration scope and roles.
3. `partnership-joint` · 공동개발(MOU) 논의 · discussing a joint-development MOU.
4. `partnership-terms` · 조건·다음 단계 정리 · settling terms and next steps.

**negotiation (3)**
1. `negotiation-price` · 단가·물량 협상 · negotiating unit price and volume.
2. `negotiation-terms` · 계약 조건 조율 · working through contract terms.
3. `negotiation-close` · 합의·클로징 · reaching agreement and closing.

**interview (3)**
1. `interview-media` · 언론 인터뷰 응답 · answering a journalist's questions about a product/technology.
2. `interview-webinar` · 업계 웨비나·팟캐스트 출연 · appearing on an industry webinar/podcast.
3. `interview-internal` · 사내 인터뷰·사보 · an internal interview for the company newsletter.

**networking (3)**
1. `networking-intro` · 컨퍼런스 첫 인사·자기소개 · introducing yourself at a conference.
2. `networking-dinner` · 비즈니스 디너 스몰토크 · small talk at a business dinner.
3. `networking-reconnect` · 재회·후속 연락 · reconnecting with a contact and following up.

**businesstrip (3)**
1. `businesstrip-arrival` · 공항·호텔 체크인 · airport and hotel check-in on a business trip.
2. `businesstrip-visit` · 해외 공장·파트너 방문 · visiting an overseas factory/partner site.
3. `businesstrip-dinner` · 현지 파트너와 식사·문화 · dinner and cultural small talk with a local partner.

---

## Self-Review Notes

- **Spec coverage:** architecture/clone (Task 1), optional `meta` schema (Task 2, spec §4), story intro screen A (Task 3, spec §7), all 22 categories + 88 situations with R&D emphasis (Tasks 4–6, spec §5, Appendix A/C), content design principles + review (Tasks 4–7, spec §6), reused features unchanged (verified Task 9, spec §8), tests updated (Tasks 2–6, spec §9), branding/PWA/README (Task 8, spec §10). Model strategy (Opus/Fable) encoded in Global Constraints and Tasks 4–7.
- **Counts:** Cluster A 32 + B 25 + C 31 = 88; categories 6 + 7 + 9 = 22. Per-category map in Task 6 matches Appendix A.
- **Types:** `renderStory(meta)` and `renderHome(categories, situations, store, meta)` signatures are consistent between Task 3's implementation, its tests, and the app.js call sites. `meta` shape is identical in Task 2 (schema), Task 3 (render), and Appendix B.
