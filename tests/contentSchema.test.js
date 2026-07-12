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
  it('flags a non-array cast without throwing', () => {
    const bad = JSON.parse(JSON.stringify(valid));
    bad.meta = { company: 'X', synopsis: 'y', cast: 'not-an-array' };
    let result;
    expect(() => { result = validateContent(bad); }).not.toThrow();
    expect(result.some((e) => e.includes('cast'))).toBe(true);
  });
});
