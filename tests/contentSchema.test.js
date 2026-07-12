import { describe, it, expect } from 'vitest';
import { validateContent } from '../js/contentSchema.js';

const valid = {
  categories: [{ id: 'greetings', title: '안부 묻기', emoji: '👋', order: 1 }],
  situations: [{
    id: 'greetings-hello',
    categoryId: 'greetings',
    title: '처음 인사',
    order: 1,
    dialogue: [
      { speaker: 'them', en: 'Hi!', ko: '안녕하세요!' },
      { speaker: 'me', en: 'Nice to meet you.', ko: '만나서 반가워요.' },
    ],
    keyExpressions: [{ en: 'nice to meet you', ko: '만나서 반가워요' }],
  }],
};

describe('validateContent', () => {
  it('returns no errors for valid content', () => {
    expect(validateContent(valid)).toEqual([]);
  });
  it('flags an unknown categoryId', () => {
    const bad = JSON.parse(JSON.stringify(valid));
    bad.situations[0].categoryId = 'nope';
    expect(validateContent(bad).some((e) => e.includes('unknown categoryId'))).toBe(true);
  });
  it('flags an invalid speaker', () => {
    const bad = JSON.parse(JSON.stringify(valid));
    bad.situations[0].dialogue[0].speaker = 'x';
    expect(validateContent(bad).some((e) => e.includes('speaker'))).toBe(true);
  });
  it('flags a missing ko translation', () => {
    const bad = JSON.parse(JSON.stringify(valid));
    bad.situations[0].dialogue[0].ko = '';
    expect(validateContent(bad).some((e) => e.includes('missing ko'))).toBe(true);
  });
  it('flags empty keyExpressions', () => {
    const bad = JSON.parse(JSON.stringify(valid));
    bad.situations[0].keyExpressions = [];
    expect(validateContent(bad).some((e) => e.includes('keyExpressions'))).toBe(true);
  });
});
