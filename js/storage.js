const KEYS = {
  progress: 'businesstalk:progress',
  favorites: 'businesstalk:favorites',
};

// Returns a storage object that definitely works. If the provided storage
// throws (private mode, disabled), fall back to an in-memory shim.
function safeStorage(storage) {
  try {
    const probe = '__businesstalk_probe__';
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return storage;
  } catch {
    const mem = new Map();
    return {
      getItem: (k) => (mem.has(k) ? mem.get(k) : null),
      setItem: (k, v) => mem.set(k, String(v)),
      removeItem: (k) => mem.delete(k),
    };
  }
}

export function createStore(storage) {
  const store = safeStorage(storage);

  const read = (key) => {
    try {
      return new Set(JSON.parse(store.getItem(key)) || []);
    } catch {
      return new Set();
    }
  };
  const write = (key, set) => store.setItem(key, JSON.stringify([...set]));

  const completed = read(KEYS.progress);
  const favorites = read(KEYS.favorites);

  const toggle = (set, key, id) => {
    if (set.has(id)) set.delete(id);
    else set.add(id);
    write(key, set);
    return set.has(id);
  };

  return {
    isComplete: (id) => completed.has(id),
    toggleComplete: (id) => toggle(completed, KEYS.progress, id),
    getCompleted: () => [...completed],
    isFavorite: (id) => favorites.has(id),
    toggleFavorite: (id) => toggle(favorites, KEYS.favorites, id),
    getFavorites: () => [...favorites],
  };
}
