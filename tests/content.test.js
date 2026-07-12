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
  it('has 27 categories', () => {
    expect(content.categories.length).toBe(27);
  });
  it('every situation belongs to a defined category', () => {
    const ids = new Set(content.categories.map((c) => c.id));
    const orphans = content.situations.filter((s) => !ids.has(s.categoryId));
    expect(orphans).toEqual([]);
  });
  it('has 89 situations', () => {
    expect(content.situations.length).toBe(89);
  });
  it('has the expected number of situations per category', () => {
    const expected = {
      airport: 3, greetings: 4, chores: 3, cooking: 3, dining: 3, relax: 3,
      parenting: 12, values: 6, hobbies: 3, health: 3, investing: 3, fashion: 2,
      kculture: 3, aitech: 2, worldaffairs: 2, park: 3, driving: 3, transit: 5,
      grocery: 3, expenses: 2, exercise: 2, academy: 2, activities: 3, daytrip: 4,
      travel: 2, lifebalance: 4, farewell: 1,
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
