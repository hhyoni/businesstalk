import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { validateContent } from '../js/contentSchema.js';

const content = JSON.parse(
  readFileSync(new URL('../data/content.json', import.meta.url), 'utf-8'),
);

describe('content.json', () => {
  it('passes schema validation', () => {
    expect(validateContent(content)).toEqual([]);
  });
  it('has 22 categories', () => {
    expect(content.categories.length).toBe(22);
  });
  it('every situation belongs to a defined category', () => {
    const ids = new Set(content.categories.map((c) => c.id));
    const orphans = content.situations.filter((s) => !ids.has(s.categoryId));
    expect(orphans).toEqual([]);
  });
  it('has 88 situations', () => {
    expect(content.situations.length).toBe(88);
  });
  it('has the expected number of situations per category', () => {
    const expected = {
      rnd: 8, techsales: 5, techpt: 4, tour: 6, conference: 4, sourcing: 5,
      marketing: 4, brand: 3, quality: 4, hr: 3, admin: 3, pr: 3, patent: 5,
      meeting: 4, videocall: 3, onboarding: 3, expo: 5, partnership: 4,
      negotiation: 3, interview: 3, networking: 3, businesstrip: 3,
    };
    const counts = {};
    for (const s of content.situations) {
      counts[s.categoryId] = (counts[s.categoryId] || 0) + 1;
    }
    expect(counts).toEqual(expected);
  });
  it('has unique situation ids', () => {
    const ids = content.situations.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
