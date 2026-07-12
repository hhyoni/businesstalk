import { describe, it, expect } from 'vitest';
import {
  escapeHtml, categoryProgress, renderBubble, renderHome, renderPractice, renderStory,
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
    expect(html).toContain('R&amp;D센터 연구원인 당신의 이야기.');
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

  it('gives the category grid the id the story CTA targets', () => {
    const html = renderHome(categories, situations, storeStub, meta);
    expect(html).toContain('id="categories"');
  });
});
