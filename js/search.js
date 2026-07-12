// Case-insensitive search across situation title, dialogue (en/ko), and
// key expressions. A blank query returns an empty list.
export function searchSituations(situations, query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return [];

  const hit = (text) => text.toLowerCase().includes(q);

  return situations.filter((s) => {
    if (hit(s.title)) return true;
    if (s.dialogue.some((l) => hit(l.en) || hit(l.ko))) return true;
    if (s.keyExpressions.some((k) => hit(k.en) || hit(k.ko))) return true;
    return false;
  });
}
