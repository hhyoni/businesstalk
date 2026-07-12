import { describe, it, expect } from 'vitest';
import { searchSituations } from '../js/search.js';

const data = [
  {
    id: 's1', title: '마트에서 찾기',
    dialogue: [{ speaker: 'me', en: 'Where is the flour?', ko: '밀가루 어디 있어요?' }],
    keyExpressions: [{ en: 'aisle 5', ko: '5번 통로' }],
  },
  {
    id: 's2', title: '운동 제안',
    dialogue: [{ speaker: 'me', en: 'Want to work out?', ko: '운동할래요?' }],
    keyExpressions: [{ en: 'work out', ko: '운동하다' }],
  },
];

describe('searchSituations', () => {
  it('returns [] for a blank query', () => {
    expect(searchSituations(data, '   ')).toEqual([]);
  });
  it('matches the Korean title', () => {
    expect(searchSituations(data, '마트').map((s) => s.id)).toEqual(['s1']);
  });
  it('matches English dialogue case-insensitively', () => {
    expect(searchSituations(data, 'FLOUR').map((s) => s.id)).toEqual(['s1']);
  });
  it('matches a key expression', () => {
    expect(searchSituations(data, 'work out').map((s) => s.id)).toEqual(['s2']);
  });
});
