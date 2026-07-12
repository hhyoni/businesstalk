// Validates the content.json structure. Returns an array of human-readable
// error strings; an empty array means the content is valid.
export function validateContent(data) {
  const errors = [];
  if (!data || typeof data !== 'object') return ['root: not an object'];

  if (!Array.isArray(data.categories) || data.categories.length === 0) {
    errors.push('categories: must be a non-empty array');
  }
  if (!Array.isArray(data.situations) || data.situations.length === 0) {
    errors.push('situations: must be a non-empty array');
  }

  const catIds = new Set((data.categories || []).map((c) => c.id));
  (data.categories || []).forEach((c, i) => {
    if (!c.id) errors.push(`categories[${i}]: missing id`);
    if (!c.title) errors.push(`categories[${i}]: missing title`);
  });

  (data.situations || []).forEach((s, i) => {
    const tag = `situations[${i}] (${s.id || '?'})`;
    if (!s.id) errors.push(`${tag}: missing id`);
    if (!catIds.has(s.categoryId)) errors.push(`${tag}: unknown categoryId "${s.categoryId}"`);
    if (!s.title) errors.push(`${tag}: missing title`);

    if (!Array.isArray(s.dialogue) || s.dialogue.length === 0) {
      errors.push(`${tag}: dialogue must be a non-empty array`);
    }
    (s.dialogue || []).forEach((l, j) => {
      if (l.speaker !== 'them' && l.speaker !== 'me') {
        errors.push(`${tag}.dialogue[${j}]: speaker must be "them" or "me"`);
      }
      if (!l.en) errors.push(`${tag}.dialogue[${j}]: missing en`);
      if (!l.ko) errors.push(`${tag}.dialogue[${j}]: missing ko`);
    });

    if (!Array.isArray(s.keyExpressions) || s.keyExpressions.length === 0) {
      errors.push(`${tag}: keyExpressions must be a non-empty array`);
    }
    (s.keyExpressions || []).forEach((k, j) => {
      if (!k.en) errors.push(`${tag}.keyExpressions[${j}]: missing en`);
      if (!k.ko) errors.push(`${tag}.keyExpressions[${j}]: missing ko`);
    });
  });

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
      (Array.isArray(m.cast) ? m.cast : []).forEach((c, i) => {
        if (!c.name) errors.push(`meta.cast[${i}]: missing name`);
        if (!c.role) errors.push(`meta.cast[${i}]: missing role`);
      });
    }
  }

  return errors;
}
