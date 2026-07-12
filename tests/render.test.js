import { describe, it, expect } from 'vitest';
import {
  escapeHtml, categoryProgress, renderBubble, renderHome, renderPractice,
} from '../js/render.js';

const categories = [{ id: 'c1', title: '안부', emoji: '👋', order: 1 }];
const situations = [
  {
    id: 'c1-a', categoryId: 'c1', title: '인사', order: 1,
    dialogue: [
      { speaker: 'them', en: 'Hi', ko: '안녕' },
      { speaker: 'me', en: 'Hello', ko: '안녕하세요' },
    ],
    keyExpressions: [{ en: 'hello', ko: '안녕' }],
  },
];
const storeStub = { isComplete: () => false, isFavorite: () => false };

describe('escapeHtml', () => {
  it('escapes HTML metacharacters', () => {
    expect(escapeHtml('<b>"x"</b>')).toBe('&lt;b&gt;&quot;x&quot;&lt;/b&gt;');
  });
});

describe('categoryProgress', () => {
  it('counts completed situations in the category', () => {
    const sits = [
      { id: 'a', categoryId: 'c1' }, { id: 'b', categoryId: 'c1' }, { id: 'c', categoryId: 'c2' },
    ];
    const store = { isComplete: (id) => id === 'a' };
    expect(categoryProgress({ id: 'c1' }, sits, store)).toEqual({ done: 1, total: 2 });
  });
});

describe('renderBubble', () => {
  it('shows the repeat hint only for the user\'s lines', () => {
    expect(renderBubble({ speaker: 'me', en: 'Hi', ko: '안녕' }, 0)).toContain('따라 말하기');
    expect(renderBubble({ speaker: 'them', en: 'Hi', ko: '안녕' }, 0)).not.toContain('따라 말하기');
  });
});

describe('renderHome', () => {
  it('renders a card per category with progress', () => {
    const html = renderHome(categories, situations, storeStub);
    expect(html).toContain('안부');
    expect(html).toContain('0/1');
  });
});

describe('renderPractice', () => {
  it('renders every dialogue line and the key expressions', () => {
    const html = renderPractice(situations[0], storeStub);
    expect(html).toContain('Hello');
    expect(html).toContain('안녕하세요');
    expect(html).toContain('핵심 표현');
  });
});
