import { describe, it, expect } from 'vitest';
import { createStore } from '../js/storage.js';

function fakeStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
}

describe('createStore', () => {
  it('toggles completion and reports state', () => {
    const store = createStore(fakeStorage());
    expect(store.isComplete('a')).toBe(false);
    expect(store.toggleComplete('a')).toBe(true);
    expect(store.isComplete('a')).toBe(true);
    expect(store.toggleComplete('a')).toBe(false);
    expect(store.isComplete('a')).toBe(false);
  });

  it('persists across store instances using the same storage', () => {
    const s = fakeStorage();
    createStore(s).toggleComplete('a');
    expect(createStore(s).isComplete('a')).toBe(true);
  });

  it('tracks favorites independently from progress', () => {
    const store = createStore(fakeStorage());
    store.toggleFavorite('x');
    expect(store.getFavorites()).toEqual(['x']);
    expect(store.getCompleted()).toEqual([]);
  });

  it('falls back to memory when storage throws', () => {
    const throwing = {
      getItem() { throw new Error('blocked'); },
      setItem() { throw new Error('blocked'); },
      removeItem() { throw new Error('blocked'); },
    };
    const store = createStore(throwing);
    expect(store.toggleComplete('a')).toBe(true);
    expect(store.isComplete('a')).toBe(true);
  });
});
